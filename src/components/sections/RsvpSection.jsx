import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Heart } from 'lucide-react';
import { weddingConfig } from '../../data/weddingConfig.js';
import { EDITORIAL_EASE, useSvgDraw } from '../../hooks/useSvgDraw.js';
import { FloralDivider } from '../ui/FloralDivider.jsx';

function ChecklistLineIcon() {
  const draw = useSvgDraw();

  return (
    <svg viewBox="0 0 64 56" aria-hidden="true" fill="none" className="w-14 h-12">
      <motion.path
        {...draw}
        d="M12 14L16 18L23 11M12 28L16 32L23 25M12 42L16 46L23 39"
        stroke="#6A2931"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <motion.path
        {...draw}
        d="M31 15H52M31 29H52M31 43H45"
        stroke="#C6B7A2"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function RsvpSection({ savedRsvp, onOpenRsvp }) {
  const prefersReduced = useReducedMotion();
  const { rsvp, date } = weddingConfig;

  return (
    <section
      id="confirmacion"
      aria-label="Confirmación de asistencia"
      className="relative w-full text-center"
    >
      <FloralDivider position="top" />

      <div className="relative bg-marfil paper-grain px-6 pt-8 pb-4 flex flex-col items-center gap-4">
        <motion.div
          initial={{ opacity: 0, y: prefersReduced ? 0 : 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
          className="flex flex-col items-center gap-4 w-full"
        >
          <h2 className="font-serif text-[38px] leading-none font-semibold text-burdeo-900">
            Confirmación
          </h2>

          <p className="font-sans text-[15px] leading-relaxed text-tinta max-w-[300px]">
            ¿Nos acompañás en este día tan especial?
          </p>

          <div className="py-1">
            <ChecklistLineIcon />
          </div>

          {/* Aviso afectuoso: Celebración sin niños (solo adultos) */}
          {rsvp?.adultsOnlyBadge && (
            <div className="w-full max-w-[340px] rounded-2xl bg-[#FFFDF9] border border-arena px-4 py-3.5 flex flex-col items-center gap-1.5 shadow-sm">
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-champagne/75 border border-arena/80 font-sans text-[9.5px] font-semibold tracking-[0.14em] uppercase text-burdeo-900">
                <Heart className="w-3 h-3 text-burdeo-700 fill-burdeo-700/25" aria-hidden="true" />
                <span>{rsvp.adultsOnlyBadge}</span>
              </span>
              {rsvp.adultsOnlySubnote && (
                <p className="font-sans text-xs leading-relaxed italic text-tinta-suave">
                  {rsvp.adultsOnlySubnote}
                </p>
              )}
            </div>
          )}

          {savedRsvp && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-champagne/65 border border-arena text-xs font-sans text-burdeo-900">
              <CheckCircle2 className="w-4 h-4 text-burdeo-700 shrink-0" aria-hidden="true" />
              <span>
                Ya recibimos tu respuesta ({savedRsvp.attending ? 'Asistís' : 'No podés asistir'})
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenRsvp}
            className="mt-1 w-full max-w-[250px] min-h-[48px] inline-flex items-center justify-center px-6 py-3 rounded-xl bg-burdeo-900 hover:bg-burdeo-700 text-marfil font-serif text-[18px] font-semibold tracking-wide shadow-tarjeta transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arena focus-visible:ring-offset-2 focus-visible:ring-offset-marfil"
          >
            {savedRsvp ? 'Actualizar confirmación' : 'Confirmar asistencia'}
          </button>

          {date.rsvpDeadline && date.rsvpDeadline !== 'A confirmar' && (
            <p className="font-sans text-xs text-tinta-suave pt-1">
              Confirmación disponible hasta: {date.rsvpDeadline}
            </p>
          )}
        </motion.div>

        <FloralDivider position="inline" className="mt-4" />
      </div>
    </section>
  );
}
