import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle2, Heart, Info, Loader2, Minus, Plus, RefreshCw, Users, X } from 'lucide-react';
import { toast } from 'sonner';
import { weddingConfig } from '../../data/weddingConfig.js';
import {
  isSheetsConfigured,
  lookupRsvpInSheet,
  submitRsvpToSheet,
} from '../../services/sheetsApi.js';
import { fireBurdeoConfetti } from '../../utils/confetti.js';
import {
  MAX_COMPANIONS,
  MAX_TOTAL_PEOPLE,
  findLocalRsvpByName,
  normalizeMatchKey,
  saveLocalRsvpToIndex,
  validateRealFullName,
  validateRsvpForm,
} from '../../utils/rsvpValidation.js';
import { EditorialSelect } from '../ui/EditorialSelect.jsx';
import { InteractiveSheet } from '../ui/InteractiveSheet.jsx';

function normalizeCompanionsArray(list) {
  const arr = Array.from({ length: MAX_COMPANIONS }, () => '');
  if (Array.isArray(list)) {
    for (let i = 0; i < MAX_COMPANIONS; i += 1) {
      arr[i] = typeof list[i] === 'string' ? list[i] : '';
    }
  } else if (typeof list === 'string' && list.trim()) {
    list
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, MAX_COMPANIONS)
      .forEach((name, idx) => {
        arr[idx] = name;
      });
  }
  return arr;
}

export function RsvpFormDrawer({ isOpen, onClose, savedRsvp, onRsvpSaved }) {
  const [attending, setAttending] = useState(savedRsvp?.attending ?? true);
  const [fullName, setFullName] = useState(savedRsvp?.fullName ?? '');
  const [guestsCount, setGuestsCount] = useState(() =>
    Math.max(1, Math.min(MAX_TOTAL_PEOPLE, savedRsvp?.guestsCount || 1))
  );
  const [companionNames, setCompanionNames] = useState(() =>
    normalizeCompanionsArray(savedRsvp?.companionNames || savedRsvp?.companions)
  );
  const [dietary, setDietary] = useState(savedRsvp?.dietary ?? 'Estándar');
  const [dietaryDetail, setDietaryDetail] = useState(savedRsvp?.dietaryDetail ?? '');
  const [message, setMessage] = useState(savedRsvp?.message ?? '');
  const [website, setWebsite] = useState(''); // honeypot anti-bot

  const [touched, setTouched] = useState({
    fullName: false,
    companions: Array.from({ length: MAX_COMPANIONS }, () => false),
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Estado de verificación en vivo de invitado existente en Excel / local
  const [isCheckingExisting, setIsCheckingExisting] = useState(false);
  const [existingRecord, setExistingRecord] = useState(null);
  const lastLookupKeyRef = useRef('');

  useEffect(() => {
    if (isOpen && savedRsvp) {
      setAttending(savedRsvp.attending ?? true);
      setFullName(savedRsvp.fullName ?? '');
      setGuestsCount(Math.max(1, Math.min(MAX_TOTAL_PEOPLE, savedRsvp.guestsCount || 1)));
      setCompanionNames(
        normalizeCompanionsArray(savedRsvp.companionNames || savedRsvp.companions)
      );
      setDietary(savedRsvp.dietary && savedRsvp.dietary !== '-' ? savedRsvp.dietary : 'Estándar');
      setDietaryDetail(savedRsvp.dietaryDetail ?? '');
      setMessage(savedRsvp.message ?? '');
      setExistingRecord(savedRsvp);
      lastLookupKeyRef.current = normalizeMatchKey(savedRsvp.fullName);
    }
  }, [isOpen, savedRsvp]);

  const requiredCompanions = attending ? Math.max(0, guestsCount - 1) : 0;

  // Validación en tiempo real del titular y cada uno de los hasta 2 acompañantes
  const runLiveValidation = (overrides = {}) => {
    const state = {
      fullName,
      attending,
      guestsCount,
      companionNames,
      dietary,
      dietaryDetail,
      message,
      ...overrides,
    };
    const result = validateRsvpForm(state);
    setErrors(result.errors);
    return result;
  };

  const applyFoundRecord = (record) => {
    if (!record) return;
    setExistingRecord(record);
    setAttending(Boolean(record.attending));
    setGuestsCount(
      record.attending
        ? Math.max(1, Math.min(MAX_TOTAL_PEOPLE, Number(record.guestsCount) || 1))
        : 1
    );
    setCompanionNames(
      normalizeCompanionsArray(record.companionNames || record.companions)
    );
    setDietary(record.dietary && record.dietary !== '-' ? record.dietary : 'Estándar');
    setDietaryDetail(record.dietaryDetail || '');
    setMessage(record.message || '');
    setErrors({});
  };

  const handleFullNameBlur = async () => {
    setTouched((prev) => ({ ...prev, fullName: true }));
    const check = validateRealFullName(fullName, { isCompanion: false });
    if (!check.valid) {
      setErrors((prev) => ({ ...prev, fullName: check.error }));
      setExistingRecord(null);
      return;
    }

    // Capitalizar suavemente el nombre real al salir del campo
    if (check.formatted && check.formatted !== fullName) {
      setFullName(check.formatted);
    }

    const matchKey = normalizeMatchKey(check.formatted);
    if (!matchKey || matchKey === lastLookupKeyRef.current) return;
    lastLookupKeyRef.current = matchKey;

    // 1. Verificar primero en Google Sheets en vivo si está configurado
    if (isSheetsConfigured()) {
      setIsCheckingExisting(true);
      try {
        const res = await lookupRsvpInSheet(check.formatted);
        if (res.ok && res.found && res.record) {
          applyFoundRecord(res.record);
          toast.message('Encontramos tu registro anterior. Podés editarlo y actualizarlo.');
          return;
        }
      } finally {
        setIsCheckingExisting(false);
      }
    }

    // 2. Respaldo en índice local del navegador (detecta si ya respondió en este dispositivo)
    const localFound = findLocalRsvpByName(check.formatted);
    if (localFound) {
      applyFoundRecord(localFound);
      toast.message('Encontramos tu respuesta anterior. Al enviar la vamos a actualizar.');
    } else {
      setExistingRecord(null);
    }
  };

  const handleFullNameChange = (value) => {
    setFullName(value);
    if (touched.fullName || errors.fullName) {
      const check = validateRealFullName(value, { isCompanion: false });
      setErrors((prev) => ({ ...prev, fullName: check.valid ? '' : check.error }));
    }
  };

  const handleCompanionChange = (index, value) => {
    const nextList = [...companionNames];
    nextList[index] = value;
    setCompanionNames(nextList);

    if (touched.companions[index] || errors.companionNames?.[index]) {
      const result = validateRsvpForm({
        fullName,
        attending,
        guestsCount,
        companionNames: nextList,
        dietary,
        dietaryDetail,
        message,
      });
      setErrors((prev) => ({ ...prev, companionNames: result.errors.companionNames }));
    }
  };

  const handleCompanionBlur = (index) => {
    const nextTouched = [...touched.companions];
    nextTouched[index] = true;
    setTouched((prev) => ({ ...prev, companions: nextTouched }));

    const nextList = [...companionNames];
    const check = validateRealFullName(nextList[index], {
      isCompanion: true,
      companionIndex: index,
    });
    if (check.valid && check.formatted) {
      nextList[index] = check.formatted;
      setCompanionNames(nextList);
    }

    const result = validateRsvpForm({
      fullName,
      attending,
      guestsCount,
      companionNames: nextList,
      dietary,
      dietaryDetail,
      message,
    });
    setErrors((prev) => ({ ...prev, companionNames: result.errors.companionNames }));
  };

  const handleGuestsCountChange = (nextCount) => {
    const clamped = Math.max(1, Math.min(MAX_TOTAL_PEOPLE, nextCount));
    setGuestsCount(clamped);
    if (errors.companionNames) {
      const result = validateRsvpForm({
        fullName,
        attending,
        guestsCount: clamped,
        companionNames,
        dietary,
        dietaryDetail,
        message,
      });
      setErrors((prev) => ({ ...prev, companionNames: result.errors.companionNames }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setTouched({
      fullName: true,
      companions: Array.from({ length: MAX_COMPANIONS }, () => true),
    });
    const validation = runLiveValidation();
    if (!validation.valid) {
      toast.error('Revisá los campos marcados antes de enviar tu confirmación.');
      return;
    }

    setIsSubmitting(true);

    const previousName = existingRecord?.fullName || savedRsvp?.fullName || '';
    const record = {
      fullName: validation.formattedFullName,
      attending,
      guestsCount: validation.guestsCount,
      companionNames: validation.formattedCompanions,
      companions: validation.formattedCompanions.join(', '),
      dietary: attending ? dietary : '-',
      dietaryDetail: attending && dietary !== 'Estándar' ? dietaryDetail.trim() : '',
      message: message.trim(),
      updatedAt: Date.now(),
    };

    try {
      let action = existingRecord ? 'updated' : 'created';

      if (isSheetsConfigured()) {
        const result = await submitRsvpToSheet({
          ...record,
          previousFullName: previousName,
          website,
        });
        if (!result.ok) {
          toast.error(result.error || 'No pudimos guardar tu confirmación. Intentá nuevamente.');
          setIsSubmitting(false);
          return;
        }
        action = result.action || action;
      } else {
        const localExisting = findLocalRsvpByName(record.fullName);
        if (localExisting) action = 'updated';
      }

      const finalRecord = { ...record, action };
      saveLocalRsvpToIndex(finalRecord, previousName);
      setExistingRecord(finalRecord);
      onRsvpSaved?.(finalRecord);
      onClose();

      if (attending) {
        fireBurdeoConfetti({
          particleCount: 65,
          spread: 76,
          origin: { x: 0.5, y: 0.62 },
        });
        toast.success(
          action === 'updated'
            ? '¡Actualizamos tu confirmación y tus acompañantes en la lista!'
            : '¡Gracias por confirmar! Qué alegría celebrar este día junto a vos.'
        );
      } else {
        toast.message(
          action === 'updated'
            ? 'Actualizamos tu estado a "No podré asistir". ¡Te vamos a tener muy presente!'
            : 'Gracias por avisarnos. ¡Te vamos a tener muy presente en nuestro corazón!'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const fullNameCheck = validateRealFullName(fullName, { isCompanion: false });

  return (
    <InteractiveSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Confirmar asistencia"
      subtitle={`Boda de ${weddingConfig.couple.fullNames} · Máximo ${MAX_COMPANIONS} acompañantes`}
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 text-left">
        {/* Aviso: Celebración solo para adultos (sin niños) */}
        {weddingConfig.rsvp?.adultsOnlyNotice && (
          <div className="rounded-xl bg-champagne/45 border border-arena/85 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-burdeo-900">
            <Heart
              className="w-4 h-4 text-burdeo-700 fill-burdeo-700/20 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-0.5">
              <span className="font-sans font-semibold uppercase tracking-[0.08em] text-[10.5px] text-burdeo-900">
                {weddingConfig.rsvp.adultsOnlyBadge}
              </span>
              <p className="font-sans text-xs leading-relaxed text-tinta">
                {weddingConfig.rsvp.adultsOnlyNotice}
              </p>
            </div>
          </div>
        )}
        {/* Campo honeypot invisible anti-bots */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          aria-hidden="true"
          className="hidden"
        />

        {/* Nombre y apellido del titular (1er invitado) */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="rsvp-full-name"
              className="font-sans text-xs font-medium text-burdeo-900"
            >
              Tu nombre y apellido (1.ª persona) *
            </label>
            {isCheckingExisting && (
              <span className="inline-flex items-center gap-1 font-sans text-[11px] text-burdeo-700">
                <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                <span>Verificando...</span>
              </span>
            )}
          </div>

          <div className="relative">
            <input
              id="rsvp-full-name"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => handleFullNameChange(e.target.value)}
              onBlur={handleFullNameBlur}
              placeholder="Ej. Martina Gómez"
              aria-invalid={Boolean(errors.fullName)}
              className={`w-full min-h-[46px] rounded-xl bg-white/90 border px-4 pr-10 py-2.5 text-[16px] text-tinta placeholder:text-tinta-suave/65 focus:outline-none focus:ring-2 ${errors.fullName
                  ? 'border-burdeo-700 focus:border-burdeo-700 focus:ring-burdeo-700/20'
                  : fullNameCheck.valid
                    ? 'border-emerald-700/60 focus:border-emerald-700 focus:ring-emerald-700/15'
                    : 'border-arena focus:border-burdeo-700 focus:ring-burdeo-700/20'
                }`}
            />
            {fullNameCheck.valid && !errors.fullName && (
              <CheckCircle2
                aria-hidden="true"
                className="w-4 h-4 text-emerald-700 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
            )}
          </div>

          {errors.fullName ? (
            <span role="alert" className="font-sans text-xs text-burdeo-700">
              {errors.fullName}
            </span>
          ) : (
            <span className="font-sans text-[11px] text-tinta-suave">
              Escribí tu nombre y apellido real (en mayúsculas o minúsculas).
            </span>
          )}
        </div>

        {/* Aviso si encontramos un registro existente en Excel o local */}
        <AnimatePresence>
          {existingRecord && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="rounded-xl bg-champagne/65 border border-arena px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-burdeo-900"
            >
              <RefreshCw className="w-4 h-4 text-burdeo-700 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-sans leading-relaxed">
                <strong>Registro encontrado:</strong> si cambiás si asistís o tus acompañantes, al
                enviar <strong>actualizamos tu invitación</strong> sin duplicarla.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Selector Asisto / No podré asistir */}
        <div className="flex flex-col gap-1.5">
          <span className="font-sans text-xs font-medium text-burdeo-900">
            ¿Venís a festejar con nosotros?
          </span>
          <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Asistencia">
            <button
              type="button"
              role="radio"
              aria-checked={attending}
              onClick={() => setAttending(true)}
              className={`min-h-[46px] rounded-xl px-3 py-2.5 border font-sans text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${attending
                  ? 'bg-burdeo-900 text-marfil border-burdeo-900 shadow-sm'
                  : 'bg-white/80 text-tinta border-arena hover:bg-champagne/40'
                }`}
            >
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>¡Sí, confirmo!</span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={!attending}
              onClick={() => {
                setAttending(false);
                setErrors((prev) => ({
                  ...prev,
                  companionNames: undefined,
                  dietaryDetail: undefined,
                }));
              }}
              className={`min-h-[46px] rounded-xl px-3 py-2.5 border font-sans text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${!attending
                  ? 'bg-burdeo-900 text-marfil border-burdeo-900 shadow-sm'
                  : 'bg-white/80 text-tinta border-arena hover:bg-champagne/40'
                }`}
            >
              <X className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>No podré asistir</span>
            </button>
          </div>
        </div>

        {/* Campos condicionales si confirma asistencia */}
        {attending && (
          <>
            {/* Cantidad total de personas: 1 a 3 (titular + hasta 2 acompañantes) */}
            <div className="flex items-center justify-between rounded-xl bg-champagne/35 border border-arena/80 px-4 py-3">
              <div className="flex flex-col">
                <span className="font-sans text-xs font-medium text-burdeo-900 inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-burdeo-700" aria-hidden="true" />
                  <span>Cantidad de personas</span>
                </span>
                <span className="font-sans text-[11px] text-tinta-suave">
                  Vos + hasta {MAX_COMPANIONS} acompañantes (máx. {MAX_TOTAL_PEOPLE})
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Restar una persona"
                  disabled={guestsCount <= 1}
                  onClick={() => handleGuestsCountChange(guestsCount - 1)}
                  className="w-9 h-9 rounded-full border border-arena bg-marfil hover:bg-champagne disabled:opacity-40 flex items-center justify-center text-burdeo-900 cursor-pointer"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="font-serif text-2xl font-semibold text-burdeo-900 w-6 text-center tabular-nums">
                  {guestsCount}
                </span>
                <button
                  type="button"
                  aria-label="Sumar una persona"
                  disabled={guestsCount >= MAX_TOTAL_PEOPLE}
                  onClick={() => handleGuestsCountChange(guestsCount + 1)}
                  className="w-9 h-9 rounded-full border border-arena bg-marfil hover:bg-champagne disabled:opacity-40 flex items-center justify-center text-burdeo-900 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Inputs individuales para cada acompañante (cuando guestsCount es 2 o 3) */}
            <AnimatePresence initial={false}>
              {requiredCompanions > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="rounded-2xl bg-champagne/25 border border-arena/75 p-4 flex flex-col gap-3">
                    <div className="flex items-center gap-1.5 text-burdeo-900">
                      <Info className="w-3.5 h-3.5 text-burdeo-700 shrink-0" aria-hidden="true" />
                      <span className="font-sans text-xs font-semibold">
                        Datos de tus {requiredCompanions}{' '}
                        {requiredCompanions === 1 ? 'acompañante' : 'acompañantes'}
                      </span>
                    </div>

                    {Array.from({ length: requiredCompanions }).map((_, idx) => {
                      const compValue = companionNames[idx] || '';
                      const compErr = errors.companionNames?.[idx] || '';
                      const compLive = validateRealFullName(compValue, {
                        isCompanion: true,
                        companionIndex: idx,
                      });
                      const isDupOfGuest =
                        compLive.valid &&
                        normalizeMatchKey(compValue) === normalizeMatchKey(fullName);

                      return (
                        <div key={`companion-${idx}`} className="flex flex-col gap-1">
                          <label
                            htmlFor={`rsvp-companion-${idx}`}
                            className="font-sans text-[11.5px] font-medium text-burdeo-900"
                          >
                            Acompañante {idx + 1} ({idx + 2}.ª persona) — Nombre y apellido *
                          </label>
                          <div className="relative">
                            <input
                              id={`rsvp-companion-${idx}`}
                              type="text"
                              required
                              value={compValue}
                              onChange={(e) => handleCompanionChange(idx, e.target.value)}
                              onBlur={() => handleCompanionBlur(idx)}
                              placeholder={`Ej. ${['Lucas Pérez', 'Camila Sosa'][idx] || 'Lucas Pérez'
                                }`}
                              aria-invalid={Boolean(compErr)}
                              className={`w-full min-h-[46px] rounded-xl bg-white/95 border px-4 pr-10 py-2.5 text-[16px] text-tinta placeholder:text-tinta-suave/60 focus:outline-none focus:ring-2 ${compErr
                                  ? 'border-burdeo-700 focus:border-burdeo-700 focus:ring-burdeo-700/20'
                                  : compLive.valid && !isDupOfGuest
                                    ? 'border-emerald-700/60 focus:border-emerald-700 focus:ring-emerald-700/15'
                                    : 'border-arena focus:border-burdeo-700 focus:ring-burdeo-700/20'
                                }`}
                            />
                            {compLive.valid && !compErr && !isDupOfGuest && (
                              <CheckCircle2
                                aria-hidden="true"
                                className="w-4 h-4 text-emerald-700 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                              />
                            )}
                          </div>
                          {compErr && (
                            <span role="alert" className="font-sans text-xs text-burdeo-700">
                              {compErr}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Menú / Restricciones con selector editorial en paleta Burdeo */}
            <div className="flex flex-col gap-1.5">
              <label
                id="rsvp-dietary-label"
                htmlFor="rsvp-dietary"
                className="font-sans text-xs font-medium text-burdeo-900"
              >
                Menú / Restricción alimentaria
              </label>
              <EditorialSelect
                id="rsvp-dietary"
                labelId="rsvp-dietary-label"
                value={dietary}
                onChange={(nextValue) => {
                  setDietary(nextValue);
                  if (errors.dietaryDetail) {
                    setErrors((prev) => ({ ...prev, dietaryDetail: '' }));
                  }
                }}
              />
            </div>

            {dietary !== 'Estándar' && (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="rsvp-dietary-detail"
                  className="font-sans text-xs font-medium text-burdeo-900"
                >
                  Detalle del menú especial {dietary === 'Otro' ? '*' : '(opcional)'}
                </label>
                <input
                  id="rsvp-dietary-detail"
                  type="text"
                  value={dietaryDetail}
                  onChange={(e) => {
                    setDietaryDetail(e.target.value);
                    if (errors.dietaryDetail) {
                      setErrors((prev) => ({ ...prev, dietaryDetail: '' }));
                    }
                  }}
                  placeholder="Ej. Sin TACC para 1 persona"
                  aria-invalid={Boolean(errors.dietaryDetail)}
                  className="w-full min-h-[46px] rounded-xl bg-white/90 border border-arena px-4 py-2.5 text-[16px] text-tinta placeholder:text-tinta-suave/65 focus:outline-none focus:border-burdeo-700 focus:ring-2 focus:ring-burdeo-700/20"
                />
                {errors.dietaryDetail && (
                  <span role="alert" className="font-sans text-xs text-burdeo-700">
                    {errors.dietaryDetail}
                  </span>
                )}
              </div>
            )}
          </>
        )}

        {/* Dedicatoria / Mensaje */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="rsvp-message" className="font-sans text-xs font-medium text-burdeo-900">
            Mensaje para {weddingConfig.couple.partner1} y {weddingConfig.couple.partner2} (opcional)
          </label>
          <textarea
            id="rsvp-message"
            rows={3}
            maxLength={260}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Dejales un saludo lindo para este día..."
            className="w-full rounded-xl bg-white/90 border border-arena px-4 py-2.5 text-[16px] text-tinta placeholder:text-tinta-suave/65 focus:outline-none focus:border-burdeo-700 focus:ring-2 focus:ring-burdeo-700/20 resize-none"
          />
          {errors.message && (
            <span role="alert" className="font-sans text-xs text-burdeo-700">
              {errors.message}
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-burdeo-900 hover:bg-burdeo-700 disabled:opacity-65 text-marfil font-serif text-[18px] font-semibold tracking-wide shadow-tarjeta transition-colors cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Guardando respuesta...</span>
            </>
          ) : (
            <span>
              {existingRecord
                ? 'Actualizar confirmación'
                : attending
                  ? 'Enviar confirmación'
                  : 'Enviar respuesta'}
            </span>
          )}
        </button>
      </form>
    </InteractiveSheet>
  );
}
