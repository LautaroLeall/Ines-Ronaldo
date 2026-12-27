import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ClipboardList, Copy, Heart } from 'lucide-react';
import { toast } from 'sonner';
import { weddingConfig } from '../../data/weddingConfig.js';
import { InteractiveSheet } from '../ui/InteractiveSheet.jsx';
import { ResilientImage } from '../ui/ResilientImage.jsx';

async function copyTextSafe(value) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return true;
  }
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand('copy');
  document.body.removeChild(textarea);
  return copied;
}

export function GiftsDrawer({ isOpen, onClose }) {
  const [copiedField, setCopiedField] = useState(null);
  const timerRef = useRef(null);
  const { gifts, assets, couple } = weddingConfig;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async (fieldKey, toastLabel, value) => {
    try {
      await copyTextSafe(value);
      setCopiedField(fieldKey);
      toast.success(`${toastLabel} copiado al portapapeles`);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setCopiedField((current) => (current === fieldKey ? null : current));
        timerRef.current = null;
      }, 2400);
    } catch {
      toast.error('No pudimos copiar automáticamente. Podés mantener presionado para copiar.');
    }
  };

  const bankRows = [
    { label: 'Titular', value: gifts.holder, tabular: false, strong: false },
    { label: 'RUT', value: gifts.rutDisplay, tabular: true, strong: false },
    { label: 'N° de Cuenta', value: gifts.accountNumber, tabular: true, strong: true },
    { label: 'Correo', value: gifts.email, tabular: false, strong: false },
  ];

  const fullTransferBlock = [
    gifts.holder,
    gifts.rutCopy,
    gifts.bank,
    gifts.accountType,
    gifts.accountNumber,
    gifts.email,
  ].join('\n');

  return (
    <InteractiveSheet
      isOpen={isOpen}
      onClose={onClose}
      title={gifts.title}
      subtitle={gifts.eyebrow}
    >
      <div className="flex flex-col gap-5 text-center">
        {/* Encabezado estilo Scarlett & Byron adaptado a paleta Burdeo */}
        <div className="flex flex-col items-center gap-2.5 pt-1">
          <div className="w-14 h-14 rounded-full bg-burdeo-900 border-2 border-arena shadow-lacre p-2 flex items-center justify-center">
            <ResilientImage
              src={assets.waxSealHeart}
              alt={`Sello de lacre de ${couple.fullNames}`}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <span className="font-sans text-[10.5px] font-semibold tracking-[0.22em] uppercase text-burdeo-700">
              {gifts.eyebrow}
            </span>
            <h4 className="font-serif text-[26px] leading-tight font-semibold tracking-wide uppercase text-burdeo-900">
              {gifts.title}
            </h4>
          </div>
        </div>

        {/* Mensaje emotivo completo */}
        <div className="flex flex-col gap-2.5 px-1">
          <p className="font-sans text-[14px] leading-relaxed font-medium text-tinta">
            {gifts.message}
          </p>
          <p className="font-sans text-[13px] leading-relaxed text-tinta-suave">
            {gifts.submessage}
          </p>
        </div>

        {/* Tarjeta bancaria estructurada (Banco Prepago Tenpo · Cuenta Vista) */}
        <div className="rounded-2xl bg-[#FFFDF9] border border-arena shadow-[0_12px_28px_-14px_rgba(83,27,36,0.22)] px-4 py-4 flex flex-col gap-3">
          <div className="flex flex-col items-center text-center pb-3 border-b border-arena/65">
            <p className="font-serif text-[20px] leading-snug font-semibold tracking-[0.06em] uppercase text-burdeo-900">
              {gifts.bank}
            </p>
            <span className="mt-1 inline-flex items-center rounded-full bg-champagne/75 border border-arena px-3 py-0.5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase text-burdeo-900">
              {gifts.accountType}
            </span>
          </div>

          <dl className="flex flex-col divide-y divide-arena/45">
            {bankRows.map((row) => (
              <div
                key={row.label}
                className="py-2 first:pt-0 last:pb-0 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-left"
              >
                <dt className="font-sans text-[11px] font-semibold tracking-[0.1em] uppercase text-tinta-suave shrink-0">
                  {row.label}
                </dt>
                <dd
                  className={`font-sans text-[13.5px] text-right break-all ${row.tabular ? 'tabular-nums' : ''
                    } ${row.strong
                      ? 'font-bold text-burdeo-900 tracking-[0.04em] text-[14.5px]'
                      : 'font-medium text-tinta'
                    }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Botones de copiado rápido en 1 clic */}
        <div className="flex flex-col gap-2.5">
          {/* Botón principal: Copiar N° de Cuenta */}
          <button
            type="button"
            onClick={() => handleCopy('account', 'Número de cuenta', gifts.accountNumber)}
            className="w-full min-h-[48px] rounded-xl bg-burdeo-900 hover:bg-burdeo-700 text-marfil border border-burdeo-900 shadow-tarjeta px-4 py-2.5 inline-flex items-center justify-center gap-2 font-sans text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer"
          >
            <AnimatePresence mode="wait" initial={false}>
              {copiedField === 'account' ? (
                <motion.span
                  key="acc-ok"
                  initial={{ scale: 0.88, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.88, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="inline-flex items-center gap-2 text-champagne"
                >
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>¡Cuenta copiada!</span>
                </motion.span>
              ) : (
                <motion.span
                  key="acc-copy"
                  initial={{ scale: 0.88, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.88, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="inline-flex items-center gap-2"
                >
                  <Copy className="w-4 h-4 shrink-0 text-champagne" aria-hidden="true" />
                  <span>Copiar cuenta</span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* Fila secundaria: Copiar RUT y Copiar Correo */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleCopy('rut', 'RUT', gifts.rutCopy)}
              className="min-h-[44px] rounded-xl bg-[#FFFDF9] hover:bg-champagne/55 text-burdeo-900 border border-arena px-3 py-2 inline-flex items-center justify-center gap-1.5 font-sans text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
            >
              {copiedField === 'rut' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>¡RUT copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-burdeo-700 shrink-0" aria-hidden="true" />
                  <span>Copiar RUT</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleCopy('email', 'Correo', gifts.email)}
              className="min-h-[44px] rounded-xl bg-[#FFFDF9] hover:bg-champagne/55 text-burdeo-900 border border-arena px-3 py-2 inline-flex items-center justify-center gap-1.5 font-sans text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
            >
              {copiedField === 'email' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>¡Correo copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-burdeo-700 shrink-0" aria-hidden="true" />
                  <span>Copiar correo</span>
                </>
              )}
            </button>
          </div>

          {/* Copiar todos los datos juntos (ideal para "Pegar datos" en apps bancarias de Chile) */}
          <button
            type="button"
            onClick={() => handleCopy('all', 'Todos los datos de transferencia', fullTransferBlock)}
            className="w-full min-h-[42px] rounded-xl bg-champagne/45 hover:bg-champagne/80 text-burdeo-900 border border-arena/85 px-4 py-2 inline-flex items-center justify-center gap-1.5 font-sans text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
          >
            {copiedField === 'all' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>¡Datos completos copiados!</span>
              </>
            ) : (
              <>
                <ClipboardList className="w-3.5 h-3.5 text-burdeo-700 shrink-0" aria-hidden="true" />
                <span>Copiar todos los datos</span>
              </>
            )}
          </button>
        </div>

        {/* Cierre emotivo */}
        {gifts.closing && (
          <div className="pt-3 border-t border-arena/60 flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-2" aria-hidden="true">
              <span className="h-px w-10 bg-arena" />
              <Heart className="w-3.5 h-3.5 text-burdeo-700 fill-burdeo-700/25" />
              <span className="h-px w-10 bg-arena" />
            </div>
            <p className="font-serif text-[22px] italic text-burdeo-900">{gifts.closing}</p>
          </div>
        )}
      </div>
    </InteractiveSheet>
  );
}
