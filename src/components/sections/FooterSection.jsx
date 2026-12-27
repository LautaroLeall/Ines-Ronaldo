import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Mail } from 'lucide-react';
import { weddingConfig } from '../../data/weddingConfig.js';
import { FloralDivider } from '../ui/FloralDivider.jsx';

export function FooterSection({ onReplayEnvelope }) {
  const prefersReduced = useReducedMotion();

  return (
    <footer
      aria-label="Cierre de la invitación"
      className="relative w-full bg-marfil paper-grain text-center pt-6 pb-20"
    >
      <motion.div
        initial={{ opacity: 0, y: prefersReduced ? 0 : 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="px-6 flex flex-col items-center gap-3"
      >
        <div className="flex flex-col items-center gap-2">
          <span className="font-serif text-[46px] leading-none font-semibold text-burdeo-900">
            {weddingConfig.couple.partner1}
          </span>
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-burdeo-700 border border-arena/70 text-marfil font-serif not-italic text-[24px] leading-none font-medium"
          >
            &amp;
          </span>
          <span className="font-serif text-[46px] leading-none font-semibold text-burdeo-900">
            {weddingConfig.couple.partner2}
          </span>
        </div>

        <span className="h-px w-24 bg-arena my-3" aria-hidden="true" />

        <p className="font-serif text-[28px] italic text-burdeo-700 font-medium">
          ¡Los esperamos!
        </p>

        {onReplayEnvelope && (
          <button
            type="button"
            onClick={onReplayEnvelope}
            className="mt-3 min-h-[40px] inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-arena/90 bg-champagne/35 hover:bg-champagne/70 font-sans text-xs font-medium text-burdeo-900 transition-colors cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5 text-burdeo-700" aria-hidden="true" />
            <span>Volver a abrir el sobre</span>
          </button>
        )}
      </motion.div>

      <FloralDivider position="inline" className="my-5" />

      {/* Crédito clickeable del estudio */}
      <div className="px-6 pt-1 flex items-center justify-center">
        <p className="font-sans text-xs text-tinta-suave inline-flex items-center gap-1.5">
          <span>Desarrollado con</span>
          <Heart className="w-3.5 h-3.5 text-burdeo-700 fill-burdeo-700 inline" aria-hidden="true" />
          <span>por</span>
          <a
            href={weddingConfig.links.developerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-burdeo-900 underline decoration-arena underline-offset-4 hover:text-burdeo-700 transition-colors"
          >
            {weddingConfig.links.developerName}
          </a>
        </p>
      </div>
    </footer>
  );
}
