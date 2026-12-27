import { motion, useReducedMotion } from 'framer-motion';
import { Camera } from 'lucide-react';
import { toast } from 'sonner';
import { weddingConfig } from '../../data/weddingConfig.js';
import { ScrollRevealFlorals } from '../ui/ScrollRevealFlorals.jsx';

export function PhotoUploadSection() {
  const prefersReduced = useReducedMotion();
  const folderUrl = weddingConfig.links?.photosDriveFolderUrl?.trim();

  const handleOpenAlbum = () => {
    if (folderUrl && /^https?:\/\//i.test(folderUrl)) {
      window.open(folderUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    toast.message('El álbum colaborativo se habilitará muy pronto para subir tus fotos de la fiesta.');
  };

  return (
    <section
      id="album-fotos"
      aria-label="Álbum colaborativo de fotos"
      className="relative w-full px-6 py-24 text-center text-marfil"
    >
      <ScrollRevealFlorals variant="subtle" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_78%_68%_at_50%_50%,rgba(42,12,18,0.62),transparent_78%)] z-[1]"
      />
      <motion.div
        initial={{ opacity: 0, y: prefersReduced ? 0 : 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center gap-5"
      >
        <h2 className="font-serif text-[38px] sm:text-[42px] leading-[1.08] font-semibold text-marfil drop-shadow-[0_4px_16px_rgba(22,5,9,0.55)] max-w-[330px]">
          Compartimos este día junto a vos
        </h2>

        <span className="h-px w-16 bg-arena/80" aria-hidden="true" />

        <p className="font-sans text-[15px] leading-relaxed text-marfil/90 max-w-[300px] drop-shadow-[0_2px_10px_rgba(22,5,9,0.55)]">
          Subí las fotos y videos que saques durante nuestra boda para que podamos atesorar cada
          recuerdo.
        </p>

        <button
          type="button"
          onClick={handleOpenAlbum}
          className="mt-2 w-full max-w-[230px] min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-champagne hover:bg-marfil text-burdeo-900 border border-arena font-serif text-[17px] font-semibold tracking-wide shadow-lacre transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marfil"
        >
          <Camera className="w-4 h-4 text-burdeo-700 shrink-0" aria-hidden="true" />
          <span>Subir fotos</span>
        </button>
      </motion.div>
    </section>
  );
}
