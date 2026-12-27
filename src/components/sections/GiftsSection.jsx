import { motion, useReducedMotion } from 'framer-motion';
import { weddingConfig } from '../../data/weddingConfig.js';
import { EDITORIAL_EASE, useSvgDraw } from '../../hooks/useSvgDraw.js';
import { FloralDivider } from '../ui/FloralDivider.jsx';

function GiftBoxLineIcon() {
  const draw = useSvgDraw();

  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" fill="none" className="w-14 h-14">
      <motion.rect
        {...draw}
        x="11"
        y="24"
        width="42"
        height="10"
        rx="2"
        stroke="#6A2931"
        strokeWidth="1.6"
      />
      <motion.path
        {...draw}
        d="M15 34V52C15 53.6 16.4 55 18 55H46C47.6 55 49 53.6 49 52V34"
        stroke="#6A2931"
        strokeWidth="1.6"
      />
      <motion.path {...draw} d="M32 24V55" stroke="#C6B7A2" strokeWidth="1.6" />
      <motion.path
        {...draw}
        d="M32 24C27 14 17 12 17 18C17 22 24 24 32 24ZM32 24C37 14 47 12 47 18C47 22 40 24 32 24Z"
        stroke="#C6B7A2"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GiftsSection({ onOpenGifts }) {
  const prefersReduced = useReducedMotion();
  const { gifts } = weddingConfig;

  return (
    <section
      id="regalos"
      aria-label="Mesa de regalos"
      className="relative w-full text-center"
    >
      <FloralDivider position="top" />

      <div className="relative bg-marfil paper-grain px-6 py-8 flex flex-col items-center gap-4">
        <motion.div
          initial={{ opacity: 0, y: prefersReduced ? 0 : 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
          className="flex flex-col items-center gap-3.5"
        >
          <span className="font-sans text-[11px] font-semibold tracking-[0.22em] uppercase text-burdeo-700">
            {gifts.eyebrow}
          </span>

          <h2 className="font-serif text-[38px] leading-none font-semibold text-burdeo-900">
            {gifts.title}
          </h2>

          <p className="font-sans text-[14.5px] leading-relaxed text-tinta max-w-[320px]">
            {gifts.message}
          </p>

          <div className="py-1.5">
            <GiftBoxLineIcon />
          </div>

          <button
            type="button"
            onClick={onOpenGifts}
            className="w-full max-w-[245px] min-h-[46px] inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-burdeo-900 hover:bg-burdeo-700 text-marfil font-serif text-[17px] font-semibold tracking-wide shadow-tarjeta transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arena focus-visible:ring-offset-2 focus-visible:ring-offset-marfil"
          >
            Ver datos de regalo
          </button>
        </motion.div>
      </div>

      <FloralDivider position="bottom" />
    </section>
  );
}
