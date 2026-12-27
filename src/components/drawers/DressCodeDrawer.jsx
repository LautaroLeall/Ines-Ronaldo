import { Ban, Sparkles } from 'lucide-react';
import { weddingConfig } from '../../data/weddingConfig.js';
import { InteractiveSheet } from '../ui/InteractiveSheet.jsx';

function SuitIllustration() {
  return (
    <svg
      viewBox="0 0 64 80"
      aria-hidden="true"
      fill="none"
      className="w-14 h-16 mx-auto"
    >
      {/* Hombros y saco de traje formal */}
      <path
        d="M20 12L10 18L7 42L14 44L16 72H48L50 44L57 42L54 18L44 12L32 34L20 12Z"
        fill="rgba(83, 27, 36, 0.08)"
        stroke="#531B24"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {/* Solapas del saco */}
      <path
        d="M20 12L25 32L32 34L39 32L44 12"
        stroke="#6A2931"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Cuello camisa y corbata fina */}
      <path
        d="M25 10L32 17L39 10"
        stroke="#C6B7A2"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 17L29.5 27L32 33L34.5 27L32 17Z"
        fill="#6A2931"
        stroke="#531B24"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Pañuelo de bolsillo y botones */}
      <path d="M40 28H45" stroke="#C6B7A2" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="32" cy="43" r="1.4" fill="#531B24" />
      <circle cx="32" cy="51" r="1.4" fill="#531B24" />
      <path d="M32 57V72" stroke="#C6B7A2" strokeWidth="1.3" />
    </svg>
  );
}

function DressIllustration() {
  return (
    <svg
      viewBox="0 0 64 80"
      aria-hidden="true"
      fill="none"
      className="w-14 h-16 mx-auto"
    >
      {/* Tirantes finos y escote elegante */}
      <path
        d="M24 10V17M40 10V17"
        stroke="#C6B7A2"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Corsage y cintura entallada */}
      <path
        d="M22 17C26 21 29 21 32 18C35 21 38 21 42 17L39 31H25L22 17Z"
        fill="rgba(231, 216, 195, 0.45)"
        stroke="#531B24"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {/* Cinturón / lazo sutil en arena */}
      <path d="M24.5 31H39.5" stroke="#C6B7A2" strokeWidth="2.2" strokeLinecap="round" />
      {/* Falda larga fluida de gala con pliegues */}
      <path
        d="M25 31L11 71C22 74 42 74 53 71L39 31"
        fill="rgba(83, 27, 36, 0.08)"
        stroke="#531B24"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M29 33L23 72M35 33L41 72"
        stroke="#C6B7A2"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

const SUGGESTED_TONES = [
  { name: 'Negro clásico', color: '#221D1E' },
  { name: 'Azul noche', color: '#1C2C4C' },
  { name: 'Verde esmeralda', color: '#1F4D3E' },
  { name: 'Champagne / Arena', color: '#D8C5AC' },
  { name: 'Rosa viejo', color: '#C28D94' },
  { name: 'Gris grafito', color: '#52525B' },
];

export function DressCodeDrawer({ isOpen, onClose }) {
  const { dressCode } = weddingConfig;
  const reservedColors = Array.isArray(dressCode.reservedColors) ? dressCode.reservedColors : [];

  return (
    <InteractiveSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Dress Code"
      subtitle="Orientación de vestimenta para nuestra celebración"
    >
      <div className="flex flex-col gap-5 text-left">
        {/* Emblema principal: Elegante / Formal */}
        <div className="rounded-2xl bg-champagne/45 border border-arena p-5 text-center flex flex-col items-center gap-1.5">
          <Sparkles className="w-5 h-5 text-burdeo-700" aria-hidden="true" />
          <span className="font-sans text-[10.5px] font-semibold tracking-[0.22em] uppercase text-tinta-suave">
            Código de vestimenta
          </span>
          <p className="font-serif text-[32px] leading-tight font-semibold text-burdeo-900">
            {dressCode.label}
          </p>
        </div>

        {/* Formato visual de Traje y Vestido */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#FFFDF9] border border-arena/85 p-4 flex flex-col items-center text-center gap-2 shadow-sm">
            <SuitIllustration />
            <h4 className="font-serif text-[20px] leading-none font-semibold text-burdeo-900 pt-1">
              {dressCode.menTitle}
            </h4>
            <p className="font-sans text-xs leading-relaxed text-tinta-suave">
              {dressCode.menNotes}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FFFDF9] border border-arena/85 p-4 flex flex-col items-center text-center gap-2 shadow-sm">
            <DressIllustration />
            <h4 className="font-serif text-[20px] leading-none font-semibold text-burdeo-900 pt-1">
              {dressCode.womenTitle}
            </h4>
            <p className="font-sans text-xs leading-relaxed text-tinta-suave">
              {dressCode.womenNotes}
            </p>
          </div>
        </div>

        {/* Colores reservados (Novia: Blanco / Marfil · Novio: Burdeo) */}
        <div className="rounded-2xl bg-[#FFFDF9] border border-arena p-4 flex flex-col gap-3">
          <div className="flex items-center gap-1.5 text-burdeo-900">
            <Ban className="w-4 h-4 text-burdeo-700 shrink-0" aria-hidden="true" />
            <p className="font-sans text-xs font-semibold tracking-[0.12em] uppercase">
              Colores reservados para los novios
            </p>
          </div>

          <p className="font-sans text-[13px] leading-relaxed text-tinta-suave">
            {dressCode.notes}
          </p>

          <div className="flex flex-col gap-2">
            {reservedColors.map((tone) => (
              <div
                key={tone.name}
                className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-marfil/70 border border-arena/75"
              >
                <div className="inline-flex items-center gap-2.5">
                  <span
                    style={{ background: tone.swatch }}
                    className={`w-5 h-5 rounded-full shrink-0 ${tone.border ? 'border border-arena shadow-inner' : 'ring-1 ring-burdeo-900/20'
                      }`}
                  />
                  <span className="font-sans text-[13px] font-medium text-tinta">
                    {tone.name}
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-champagne/70 border border-arena/70 font-sans text-[10px] font-semibold tracking-[0.1em] uppercase text-burdeo-900">
                  Reservado {tone.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Tonos sugeridos sin conflicto con los colores reservados */}
        <div className="flex flex-col gap-2.5 pt-0.5">
          <p className="font-sans text-xs font-semibold tracking-[0.14em] uppercase text-burdeo-900">
            Tonos sugeridos para invitados
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_TONES.map((tone) => (
              <div
                key={tone.name}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-champagne/30 border border-arena/70 text-xs font-sans text-tinta"
              >
                <span
                  style={{ backgroundColor: tone.color }}
                  className="w-3.5 h-3.5 rounded-full border border-arena/50"
                />
                <span>{tone.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </InteractiveSheet>
  );
}
