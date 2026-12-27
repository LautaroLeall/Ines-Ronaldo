import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { weddingConfig } from '../../data/weddingConfig.js';
import { ResilientImage } from './ResilientImage.jsx';

/**
 * Ornamentos botánicos reactivos al scroll detrás de las secciones oscuras:
 * rosas burdeo, arcos finos en arena y destellos que aparecen suavemente al entrar
 * en pantalla y se desvanecen al seguir bajando.
 */
export function ScrollRevealFlorals({ variant = 'dual' }) {
  const containerRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const isSubtle = variant === 'subtle';
  const showLeft = variant === 'dual' || variant === 'left' || variant === 'wide' || isSubtle;
  const showRight = variant === 'dual' || variant === 'right' || variant === 'wide' || isSubtle;

  // Aparecen suavemente al entrar y se desvanecen al salir del viewport
  const peakOpacity = isSubtle ? 0.34 : 0.9;
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.25, 0.72, 1],
    [0, peakOpacity, peakOpacity * 0.95, 0]
  );
  const leftX = useTransform(scrollYProgress, [0, 0.45, 1], [-28, 0, -22]);
  const rightX = useTransform(scrollYProgress, [0, 0.45, 1], [28, 0, 22]);
  const leftY = useTransform(scrollYProgress, [0, 1], [32, -38]);
  const rightY = useTransform(scrollYProgress, [0, 1], [-24, 36]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.88, 1.04, 0.9]);
  const ringRotate = useTransform(scrollYProgress, [0, 1], [-12, 14]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
    >
      {/* Aro ornamental arena que aparece detrás de la tarjeta al scrollear */}
      <motion.div
        style={
          prefersReduced
            ? { opacity: 0.2 }
            : { opacity, rotate: ringRotate, scale }
        }
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] rounded-full border border-arena/22"
      >
        <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-champagne/65" />
        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-2 h-2 rotate-45 bg-champagne/65" />
      </motion.div>

      {/* Ramo vertical burdeo izquierdo */}
      {showLeft && (
        <motion.div
          style={
            prefersReduced
              ? { opacity: isSubtle ? 0.22 : 0.45 }
              : { opacity, x: leftX, y: leftY, scale }
          }
          className={`absolute ${isSubtle ? 'top-2 -left-16 w-28' : 'top-8 -left-12 w-36'
            }`}
        >
          <ResilientImage
            src={weddingConfig.assets.floralVertical}
            alt=""
            className="w-full h-auto object-contain rotate-12 drop-shadow-[0_12px_22px_rgba(18,4,8,0.55)]"
          />
        </motion.div>
      )}

      {/* Ramo vertical burdeo derecho */}
      {showRight && (
        <motion.div
          style={
            prefersReduced
              ? { opacity: isSubtle ? 0.22 : 0.45 }
              : { opacity, x: rightX, y: rightY, scale }
          }
          className={`absolute ${isSubtle ? 'bottom-2 -right-16 w-28' : 'bottom-8 -right-12 w-36'
            }`}
        >
          <ResilientImage
            src={weddingConfig.assets.floralGarland}
            alt=""
            className="w-full h-auto object-contain -rotate-12 -scale-x-100 drop-shadow-[0_12px_22px_rgba(18,4,8,0.55)]"
          />
        </motion.div>
      )}

      {/* Acento central extra para secciones altas (como InfoCardsStack o Eventos) */}
      {variant === 'wide' && (
        <motion.div
          style={
            prefersReduced
              ? { opacity: 0.35 }
              : { opacity, x: rightX, scale }
          }
          className="absolute top-[46%] -right-10 w-32 opacity-70"
        >
          <ResilientImage
            src={weddingConfig.assets.floralCluster}
            alt=""
            className="w-full h-auto object-contain rotate-[18deg] drop-shadow-[0_10px_18px_rgba(18,4,8,0.5)]"
          />
        </motion.div>
      )}
    </div>
  );
}
