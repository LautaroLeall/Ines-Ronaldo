import { motion } from 'framer-motion';
import { weddingConfig } from '../../data/weddingConfig.js';
import { useSvgDraw } from '../../hooks/useSvgDraw.js';
import { TiltCard3D } from '../ui/TiltCard3D.jsx';
import { ScrollRevealFlorals } from '../ui/ScrollRevealFlorals.jsx';

function MusicNotesIcon() {
  const draw = useSvgDraw({ amount: 0.45 });
  return (
    <svg viewBox="0 0 64 56" aria-hidden="true" fill="none" className="w-14 h-12">
      <motion.path
        {...draw}
        d="M22 40V14L44 10V36"
        stroke="#6A2931"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <motion.path
        {...draw}
        d="M22 21L44 17"
        stroke="#C6B7A2"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <motion.circle {...draw} cx="17" cy="40" r="5" stroke="#6A2931" strokeWidth="1.6" />
      <motion.circle {...draw} cx="39" cy="36" r="5" stroke="#6A2931" strokeWidth="1.6" />
      <motion.path
        {...draw}
        d="M52 12V18M49 15H55"
        stroke="#C6B7A2"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Ilustración combinada de Traje Formal y Vestido de Gala con trazo animado SVG.
 */
function SuitAndDressIcon() {
  const draw = useSvgDraw();
  return (
    <svg viewBox="0 0 96 68" aria-hidden="true" fill="none" className="w-24 h-16">
      {/* Traje (izquierda) */}
      <motion.path
        {...draw}
        d="M18 10L10 15L8 34L13 36L15 58H37L39 36L44 34L42 15L34 10L26 27L18 10Z"
        stroke="#6A2931"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <motion.path
        {...draw}
        d="M22 9L26 15L30 9M26 15V26"
        stroke="#C6B7A2"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Vestido de gala (derecha) */}
      <motion.path
        {...draw}
        d="M62 10V16M74 10V16"
        stroke="#C6B7A2"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <motion.path
        {...draw}
        d="M60 16C63 19 66 19 68 17C70 19 73 19 76 16L74 27H62L60 16Z"
        stroke="#6A2931"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <motion.path
        {...draw}
        d="M62 27L51 58C60 61 76 61 85 58L74 27"
        stroke="#6A2931"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <motion.path
        {...draw}
        d="M61.5 27H74.5M65 29L60 58M71 29L76 58"
        stroke="#C6B7A2"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ClipboardTipsIcon() {
  const draw = useSvgDraw();
  return (
    <svg viewBox="0 0 56 64" aria-hidden="true" fill="none" className="w-12 h-14">
      <motion.rect
        {...draw}
        x="10"
        y="12"
        width="36"
        height="44"
        rx="5"
        stroke="#6A2931"
        strokeWidth="1.6"
      />
      <motion.rect
        {...draw}
        x="20"
        y="7"
        width="16"
        height="8"
        rx="3"
        stroke="#C6B7A2"
        strokeWidth="1.6"
      />
      <motion.path
        {...draw}
        d="M21 34L26 39L36 27"
        stroke="#6A2931"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function InfoCardsStack({ onOpenMusic, onOpenDressCode, onOpenTips }) {
  const cards = [
    {
      id: 'musica',
      title: 'Música',
      badge: null,
      icon: <MusicNotesIcon />,
      description:
        '¿Cuál es la canción que no puede faltar en la lista de reproducción de la fiesta?',
      cta: 'Sugerir canción',
      onClick: onOpenMusic,
    },
    {
      id: 'dress-code',
      title: 'Dress Code',
      badge: weddingConfig.dressCode.label,
      icon: <SuitAndDressIcon />,
      description: 'Traje formal y vestido elegante · Conocé los colores reservados para los novios',
      cta: 'Ver guía y colores',
      onClick: onOpenDressCode,
    },
    {
      id: 'tips',
      title: 'Tips y Notas',
      badge: null,
      icon: <ClipboardTipsIcon />,
      description: 'Información adicional a considerar',
      cta: 'Ver más',
      onClick: onOpenTips,
    },
  ];

  return (
    <section
      id="detalles"
      aria-label="Música, Dress Code y Tips"
      className="relative w-full px-5 py-16 flex flex-col gap-9"
    >
      <ScrollRevealFlorals variant="wide" />
      {cards.map((card, index) => (
        <TiltCard3D key={card.id} delay={index * 0.06}>
          <div className="flex flex-col items-center gap-3.5 py-1">
            <h2 className="font-serif text-[34px] leading-none font-semibold text-burdeo-900">
              {card.title}
            </h2>

            {card.badge && (
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-champagne/65 border border-arena font-sans text-[11px] font-semibold tracking-[0.14em] uppercase text-burdeo-900">
                {card.badge}
              </span>
            )}

            <div className="py-1 flex items-center justify-center">{card.icon}</div>

            <p className="font-sans text-[15px] leading-relaxed text-tinta max-w-[275px]">
              {card.description}
            </p>

            <button
              type="button"
              onClick={card.onClick}
              className="mt-1 w-full max-w-[235px] min-h-[46px] inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-burdeo-900 hover:bg-burdeo-700 text-marfil font-serif text-[17px] font-semibold tracking-wide shadow-tarjeta transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arena focus-visible:ring-offset-2 focus-visible:ring-offset-marfil"
            >
              {card.cta}
            </button>
          </div>
        </TiltCard3D>
      ))}
    </section>
  );
}
