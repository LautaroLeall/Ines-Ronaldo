import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { weddingConfig } from '../../data/weddingConfig.js';
import { FloatingParticles } from '../ui/FloatingParticles.jsx';

const EASE = [0.22, 1, 0.36, 1];

export function HeroEditorial() {
  const prefersReduced = useReducedMotion();

  const handleScrollDown = () => {
    const target = document.getElementById('cuenta-regresiva');
    if (target) {
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="portada"
      aria-label={`Portada de la boda de ${weddingConfig.couple.fullNames}`}
      className="relative min-h-[100dvh] w-full flex flex-col justify-between px-5 pt-6 pb-10 text-marfil overflow-hidden"
    >
      <FloatingParticles />

      {/* Barra superior estilo revista editorial con líneas horizontales que se dibujan desde el centro */}
      <header className="relative z-20 w-full">
        <motion.div
          initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.75, ease: EASE }}
          className="h-px w-full bg-arena/80 origin-center"
        />

        <motion.div
          initial={{ opacity: 0, y: prefersReduced ? 0 : -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
          className="grid grid-cols-3 items-center py-3 text-center"
        >
          <div className="flex flex-col items-center leading-tight">
            <span className="font-serif text-[15px] font-semibold tracking-wide text-marfil">
              {weddingConfig.couple.partner1} &amp;
            </span>
            <span className="font-serif text-[15px] font-semibold tracking-wide text-marfil">
              {weddingConfig.couple.partner2}
            </span>
          </div>

          <div className="flex flex-col items-center leading-tight px-1">
            <span className="font-sans text-[11px] font-medium tracking-[0.14em] uppercase text-champagne/95">
              {weddingConfig.couple.headerTagline}
            </span>
          </div>

          <div className="flex flex-col items-center leading-tight">
            <span className="font-serif text-[15px] font-semibold tracking-wide text-marfil">
              {weddingConfig.date.monthLabel}
            </span>
            <span className="font-serif text-[15px] font-semibold tracking-wide text-champagne">
              {weddingConfig.date.yearLabel}
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.75, delay: 0.1, ease: EASE }}
          className="h-px w-full bg-arena/80 origin-center"
        />
      </header>

      {/* Bloque central de nombres con entrada escalonada */}
      <div className="relative z-20 my-auto py-12 flex flex-col items-center text-center">
        <motion.h1
          initial={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, y: 22, filter: 'blur(6px)' }
          }
          animate={
            prefersReduced
              ? { opacity: 1 }
              : { opacity: 1, y: 0, filter: 'blur(0px)' }
          }
          transition={{ duration: 0.8, delay: 0.32, ease: EASE }}
          className="flex flex-col items-center gap-2 drop-shadow-[0_6px_24px_rgba(22,5,9,0.55)]"
        >
          <span className="font-serif text-[52px] sm:text-[58px] leading-[0.98] font-semibold tracking-tight text-marfil">
            {weddingConfig.couple.partner1}
          </span>

          <motion.span
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.52, ease: EASE }}
            aria-hidden="true"
            className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-burdeo-700/95 border border-arena text-marfil font-serif not-italic text-[28px] leading-none font-medium shadow-lacre my-0.5"
          >
            &amp;
          </motion.span>

          <span className="font-serif text-[52px] sm:text-[58px] leading-[0.98] font-semibold tracking-tight text-marfil">
            {weddingConfig.couple.partner2}
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: prefersReduced ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.7, ease: EASE }}
          className="font-serif text-[30px] sm:text-[34px] font-semibold tracking-wide text-champagne mt-5 drop-shadow-[0_4px_14px_rgba(22,5,9,0.45)]"
        >
          {weddingConfig.couple.heroTitle}
        </motion.p>

        <motion.div
          initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.65, delay: 0.85, ease: EASE }}
          aria-hidden="true"
          className="h-px w-20 bg-arena/80 my-4 origin-center"
        />

        <motion.p
          initial={{ opacity: 0, y: prefersReduced ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.92, ease: EASE }}
          className="font-sans text-[15px] leading-relaxed font-light text-marfil/95 max-w-[300px] drop-shadow-[0_2px_10px_rgba(22,5,9,0.6)]"
        >
          {weddingConfig.couple.heroQuote}
        </motion.p>
      </div>

      {/* Flecha animada para continuar bajando */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 1.1 }}
        className="relative z-20 flex justify-center pb-2"
      >
        <motion.button
          type="button"
          onClick={handleScrollDown}
          aria-label="Deslizar hacia la cuenta regresiva"
          animate={prefersReduced ? undefined : { y: [0, 7, 0] }}
          transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
          className="w-11 h-11 rounded-full flex items-center justify-center text-champagne hover:text-marfil hover:bg-burdeo-900/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arena"
        >
          <ChevronDown className="w-7 h-7 stroke-[1.5]" aria-hidden="true" />
        </motion.button>
      </motion.div>
    </section>
  );
}
