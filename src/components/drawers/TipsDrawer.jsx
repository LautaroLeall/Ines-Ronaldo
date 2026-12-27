import { Check } from 'lucide-react';
import { weddingConfig } from '../../data/weddingConfig.js';
import { InteractiveSheet } from '../ui/InteractiveSheet.jsx';

export function TipsDrawer({ isOpen, onClose }) {
  return (
    <InteractiveSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Tips y Notas"
      subtitle="Algunos detalles útiles para disfrutar sin preocupaciones"
    >
      <ul className="flex flex-col gap-3.5 text-left">
        {weddingConfig.tips.map((tip, index) => (
          <li
            key={index}
            className="flex items-start gap-3.5 rounded-2xl bg-champagne/35 border border-arena/75 p-4"
          >
            <span
              aria-hidden="true"
              className="mt-0.5 w-6 h-6 rounded-full bg-burdeo-900 text-marfil flex items-center justify-center shrink-0"
            >
              <Check className="w-3.5 h-3.5" />
            </span>
            <p className="font-sans text-[14.5px] leading-relaxed text-tinta">{tip}</p>
          </li>
        ))}
      </ul>
    </InteractiveSheet>
  );
}
