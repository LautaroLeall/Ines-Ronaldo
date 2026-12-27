import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { weddingConfig } from '../../data/weddingConfig.js';
import { useCountdown } from '../../hooks/useCountdown.js';
import { FloralDivider } from '../ui/FloralDivider.jsx';

function FlipDigit({ value, label }) {
  const prefersReduced = useReducedMotion();

  return (
    <div className="flex flex-col items-center justify-center px-2">
      <div className="relative h-11 min-w-[48px] flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 14, rotateX: -55 }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 1, y: 0, rotateX: 0 }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: -14, rotateX: 55 }
            }
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif text-[36px] sm:text-[40px] leading-none font-semibold text-burdeo-900 tabular-nums"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="font-sans text-[12px] tracking-wide text-tinta-suave mt-1">
        {label}
      </span>
    </div>
  );
}

export function CountdownSection() {
  const prefersReduced = useReducedMotion();
  const { days, hours, minutes, seconds, isFinished } = useCountdown(
    weddingConfig.date.isoStart
  );

  return (
    <section
      id="cuenta-regresiva"
      aria-label="Cuenta regresiva para la boda"
      className="relative w-full text-center"
    >
      <FloralDivider position="top" />

      <div className="relative bg-marfil paper-grain px-5 py-7 flex flex-col items-center gap-6">
        <motion.div
          initial={{ opacity: 0, y: prefersReduced ? 0 : 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full flex flex-col items-center gap-6"
        >
          <h2 className="font-serif text-[38px] leading-none font-semibold text-burdeo-900">
            {isFinished ? '¡Llegó el gran día!' : 'Faltan'}
          </h2>

          {!isFinished && (
            <div className="w-full max-w-[360px] grid grid-cols-4 divide-x divide-arena/90 items-center py-1">
              <FlipDigit value={days} label="Días" />
              <FlipDigit value={hours} label="hr" />
              <FlipDigit value={minutes} label="min" />
              <FlipDigit value={seconds} label="seg" />
            </div>
          )}

          {/* Corazón animado en burdeo-700 */}
          <motion.svg
            viewBox="0 0 64 64"
            aria-hidden="true"
            animate={prefersReduced ? undefined : { scale: [1, 1.14, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="w-8 h-8 text-burdeo-700 drop-shadow-[0_4px_10px_rgba(106,41,49,0.22)]"
          >
            <path
              d="M32 54.5C32 54.5 9 39.6 9 23.2C9 15.8 14.8 10 22 10C26.7 10 30.6 12.6 32 16.5C33.4 12.6 37.3 10 42 10C49.2 10 55 15.8 55 23.2C55 39.6 32 54.5 32 54.5Z"
              fill="currentColor"
            />
          </motion.svg>
        </motion.div>
      </div>

      <FloralDivider position="bottom" />
    </section>
  );
}
