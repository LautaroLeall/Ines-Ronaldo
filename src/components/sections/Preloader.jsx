import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { weddingConfig } from '../../data/weddingConfig.js';

function preloadImage(url) {
  return new Promise((resolve) => {
    if (!url) {
      resolve();
      return;
    }
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = url;
  });
}

export function Preloader({ onComplete }) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    let isMounted = true;
    const minDuration = prefersReduced ? 420 : 1250;
    const maxDuration = 2800;

    const minTimer = new Promise((resolve) => {
      window.setTimeout(resolve, minDuration);
    });

    const criticalImages = [
      weddingConfig.assets.waxSealHeart,
      weddingConfig.assets.floralCluster,
      weddingConfig.assets.floralGarland,
    ];

    const preloadAll = Promise.all(criticalImages.map(preloadImage));

    const finish = () => {
      if (isMounted) onComplete();
    };

    const safetyTimeoutId = window.setTimeout(finish, maxDuration);

    Promise.all([minTimer, preloadAll]).then(() => {
      window.clearTimeout(safetyTimeoutId);
      finish();
    });

    return () => {
      isMounted = false;
      window.clearTimeout(safetyTimeoutId);
    };
  }, [onComplete, prefersReduced]);

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={`Cargando invitación de ${weddingConfig.couple.fullNames}`}
      initial={{ opacity: 1, scale: 1 }}
      exit={{
        opacity: 0,
        scale: prefersReduced ? 1 : 1.04,
        transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] },
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-burdeo-950 lg:bg-transparent"
    >
      <div className="relative w-full max-w-[460px] h-dvh bg-marfil paper-grain shadow-editorial flex flex-col items-center justify-center px-6 overflow-hidden">
        {/* Halo radial sutil en champagne */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(231,216,195,0.55)_0%,rgba(243,236,226,0)_62%)]"
        />

        <div className="relative flex flex-col items-center justify-center gap-5">
          {/* Corazón latiendo en burdeo-700 con halo expansivo en arena */}
          <div className="relative flex items-center justify-center w-24 h-24">
            {!prefersReduced && (
              <>
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.85, opacity: 0.55 }}
                  animate={{ scale: [0.9, 1.55], opacity: [0.55, 0] }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  className="absolute inset-2 rounded-full border border-arena"
                />
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.85, opacity: 0.45 }}
                  animate={{ scale: [0.9, 1.38], opacity: [0.45, 0] }}
                  transition={{
                    duration: 1.5,
                    delay: 0.45,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  className="absolute inset-3 rounded-full bg-arena/25"
                />
              </>
            )}

            <motion.svg
              viewBox="0 0 64 64"
              aria-hidden="true"
              animate={prefersReduced ? { scale: 1 } : { scale: [1, 1.18, 1] }}
              transition={{
                duration: 1.25,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="relative z-10 w-14 h-14 drop-shadow-[0_8px_18px_rgba(106,41,49,0.28)]"
            >
              <path
                d="M32 54.5C32 54.5 9 39.6 9 23.2C9 15.8 14.8 10 22 10C26.7 10 30.6 12.6 32 16.5C33.4 12.6 37.3 10 42 10C49.2 10 55 15.8 55 23.2C55 39.6 32 54.5 32 54.5Z"
                fill="#6A2931"
              />
            </motion.svg>
          </div>

          {/* Monograma y leyenda sutil */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="flex flex-col items-center gap-1.5 text-center"
          >
            <p className="font-serif text-2xl font-semibold tracking-[0.18em] text-burdeo-900">
              {weddingConfig.couple.monogram}
            </p>
            <span className="h-px w-12 bg-arena" aria-hidden="true" />
            <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-tinta-suave">
              Preparando nuestra invitación
            </p>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
