import { motion } from 'framer-motion';
import { CalendarPlus, MapPin } from 'lucide-react';
import { weddingConfig } from '../../data/weddingConfig.js';
import { useSvgDraw } from '../../hooks/useSvgDraw.js';
import { TiltCard3D } from '../ui/TiltCard3D.jsx';
import { ResilientImage } from '../ui/ResilientImage.jsx';
import { ScrollRevealFlorals } from '../ui/ScrollRevealFlorals.jsx';

function CelebrationGlassesIcon() {
  const pathProps = useSvgDraw({ duration: 1.1, amount: 0.5 });

  return (
    <svg
      viewBox="0 0 88 76"
      aria-hidden="true"
      className="w-20 h-18 mx-auto text-burdeo-700"
      fill="none"
    >
      {/* Destellos dorados arriba del brindis */}
      <motion.path
        {...pathProps}
        d="M44 6V14M33 10L37 16M55 10L51 16"
        stroke="#C6B7A2"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Copa izquierda */}
      <motion.path
        {...pathProps}
        d="M26 22L38 26L34 43C32.7 48.2 28.2 50.6 24 49.4C19.8 48.2 17.5 43.8 18.8 38.6L26 22Z"
        stroke="#6A2931"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <motion.path
        {...pathProps}
        d="M24 49.5L19 66M13 64.5L25 67.5"
        stroke="#6A2931"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Copa derecha */}
      <motion.path
        {...pathProps}
        d="M62 22L50 26L54 43C55.3 48.2 59.8 50.6 64 49.4C68.2 48.2 70.5 43.8 69.2 38.6L62 22Z"
        stroke="#6A2931"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <motion.path
        {...pathProps}
        d="M64 49.5L69 66M75 64.5L63 67.5"
        stroke="#6A2931"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Nivel champagne */}
      <motion.path
        {...pathProps}
        d="M22.5 34H36M52 34H65.5"
        stroke="#C6B7A2"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function EventCard({ variant, eventData }) {
  const { date } = weddingConfig;

  const handleGoToCalendar = () => {
    const el = document.getElementById('calendario');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <TiltCard3D>
      <div className="flex flex-col items-center gap-4">
        {/* Ilustración superior */}
        <div className="h-20 flex items-center justify-center">
          {variant === 'ceremony' ? (
            <ResilientImage
              src={weddingConfig.assets.rings}
              alt="Anillos de casamiento dorados"
              className="w-24 h-20 object-contain drop-shadow-[0_8px_14px_rgba(83,27,36,0.18)]"
            />
          ) : (
            <CelebrationGlassesIcon />
          )}
        </div>

        {/* Título de sección */}
        <h2 className="font-serif text-[32px] leading-none font-semibold tracking-[0.08em] uppercase text-burdeo-900">
          {eventData.title}
        </h2>

        <span className="h-px w-full bg-arena/65" aria-hidden="true" />

        {/* Bloque fecha editorial: MES / DÍA — NÚMERO — HORA / AÑO */}
        <div className="w-full flex flex-col items-center gap-2 py-1">
          <span className="font-serif text-sm tracking-[0.26em] uppercase text-burdeo-700 font-medium">
            {date.monthLabel}
          </span>

          <div className="w-full grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div className="flex flex-col items-center gap-1.5">
              <span className="font-sans text-[11px] font-medium tracking-[0.14em] uppercase text-tinta-suave">
                {date.dayName}
              </span>
              <span className="h-px w-full bg-arena" aria-hidden="true" />
            </div>

            <span className="font-serif text-[52px] leading-none font-semibold text-burdeo-900 px-2">
              {date.dayNumber}
            </span>

            <div className="flex flex-col items-center gap-1.5">
              <span className="font-sans text-[11px] font-medium tracking-[0.12em] uppercase text-tinta-suave">
                {eventData.time}
              </span>
              <span className="h-px w-full bg-arena" aria-hidden="true" />
            </div>
          </div>

          <span className="font-serif text-base tracking-[0.22em] text-tinta-suave">
            {date.yearLabel}
          </span>
        </div>

        {/* Lugar y dirección */}
        <div className="flex flex-col items-center gap-1 pt-1">
          <p className="font-serif text-[22px] font-semibold text-burdeo-900 leading-snug">
            {eventData.venueName}
          </p>
          <p className="font-sans text-xs text-tinta-suave max-w-[260px] leading-relaxed">
            {eventData.address}
          </p>
        </div>

        {/* Botones de acción */}
        <div className="w-full flex flex-col items-center gap-2.5 pt-2">
          <a
            href={eventData.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full max-w-[240px] min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-burdeo-900 hover:bg-burdeo-700 text-marfil font-serif text-[17px] font-semibold tracking-wide shadow-tarjeta transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arena focus-visible:ring-offset-2 focus-visible:ring-offset-marfil"
          >
            <MapPin className="w-4 h-4 shrink-0 text-champagne" aria-hidden="true" />
            <span>¿Cómo llegar?</span>
          </a>

          <button
            type="button"
            onClick={handleGoToCalendar}
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-full border border-arena/90 bg-champagne/40 hover:bg-champagne/75 text-burdeo-900 font-sans text-xs font-medium tracking-wide transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burdeo-700"
          >
            <CalendarPlus className="w-3.5 h-3.5 text-burdeo-700 shrink-0" aria-hidden="true" />
            <span>Agendar</span>
          </button>
        </div>
      </div>
    </TiltCard3D>
  );
}

export function EventCardSection() {
  return (
    <section
      id="eventos"
      aria-label="Detalles de Ceremonia y Celebración"
      className="relative w-full px-5 py-16 flex flex-col gap-9"
    >
      <ScrollRevealFlorals variant="wide" />
      <EventCard variant="ceremony" eventData={weddingConfig.ceremony} />
      <EventCard variant="celebration" eventData={weddingConfig.celebration} />
    </section>
  );
}
