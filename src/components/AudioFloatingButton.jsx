import { motion } from 'framer-motion';
import { Music2, Pause } from 'lucide-react';
import { weddingConfig } from '../data/weddingConfig.js';

export function AudioFloatingButton({ isPlaying, onTogglePlay }) {
  return (
    <motion.button
      type="button"
      onClick={onTogglePlay}
      initial={{ opacity: 0, y: 18, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      whileTap={{ scale: 0.94 }}
      aria-pressed={isPlaying}
      aria-label={
        isPlaying
          ? `Pausar música: ${weddingConfig.audio.title}`
          : `Reproducir música: ${weddingConfig.audio.title}`
      }
      className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-30 min-h-[44px] inline-flex items-center gap-2.5 pl-3.5 pr-4 py-2 rounded-full bg-burdeo-900/95 hover:bg-burdeo-700 text-marfil border border-arena/70 shadow-lacre backdrop-blur-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arena focus-visible:ring-offset-2 focus-visible:ring-offset-burdeo-950 ${isPlaying ? 'is-playing' : ''
        }`}
    >
      {/* Ecualizador animado (4 barras) cuando suena / ícono musical en pausa */}
      <span
        aria-hidden="true"
        className="flex items-end justify-center gap-[2.5px] w-5 h-4 shrink-0"
      >
        {isPlaying ? (
          <>
            <span className="eq-bar w-[2.5px] h-full rounded-full bg-champagne" />
            <span className="eq-bar w-[2.5px] h-full rounded-full bg-arena" />
            <span className="eq-bar w-[2.5px] h-full rounded-full bg-champagne" />
            <span className="eq-bar w-[2.5px] h-full rounded-full bg-arena" />
          </>
        ) : (
          <Music2 className="w-4 h-4 text-champagne" />
        )}
      </span>

      <span className="flex flex-col items-start text-left leading-none">
        <span className="font-sans text-[11px] font-medium tracking-wide text-marfil">
          {isPlaying ? 'Pausar' : 'Escuchar'}
        </span>
      </span>

      {isPlaying && (
        <Pause className="w-3.5 h-3.5 text-arena shrink-0 ml-0.5" aria-hidden="true" />
      )}
    </motion.button>
  );
}
