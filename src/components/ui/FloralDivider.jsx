import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { weddingConfig } from '../../data/weddingConfig.js';
import { ResilientImage } from './ResilientImage.jsx';

const GARLAND_CLUSTERS = [
  { id: 'c1', className: 'w-28 h-20 -ml-6 rotate-[14deg] translate-y-1' },
  { id: 'c2', className: 'w-32 h-22 -ml-10 -rotate-[10deg] -translate-y-1' },
  { id: 'c3', className: 'w-36 h-24 -ml-10 rotate-[4deg] translate-y-0.5 z-10' },
  { id: 'c4', className: 'w-32 h-22 -ml-10 rotate-[11deg] -translate-y-1 -scale-x-100' },
  { id: 'c5', className: 'w-28 h-20 -ml-10 -mr-6 -rotate-[14deg] translate-y-1 -scale-x-100' },
];

/**
 * Transición botánica orgánica y animada entre el fondo burdeo oscuro y las bandas marfil:
 * - position="top": curva suave de transparente -> marfil con ola champagne, línea arena y guirnalda continua de 5 ramos.
 * - position="bottom": curva suave de marfil -> transparente con ola champagne, línea arena y guirnalda continua.
 * - position="inline": separador floral delicado dentro de una misma superficie marfil (ej. entre Confirmación y Footer).
 */
export function FloralDivider({ position = 'top', className = '' }) {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const floralY = useTransform(
    scrollYProgress,
    [0, 1],
    position === 'bottom' ? [8, -8] : [-8, 8]
  );
  const floralScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1.03, 0.97]);
  const waveShift = useTransform(scrollYProgress, [0, 1], [-6, 6]);

  if (position === 'inline') {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={`pointer-events-none select-none relative z-20 w-full py-4 flex items-center justify-center overflow-x-clip ${className}`}
      >
        <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-transparent via-arena to-transparent" />
        <motion.div
          style={prefersReduced ? undefined : { y: floralY, scale: floralScale }}
          className="relative z-10 flex items-center justify-center"
        >
          {GARLAND_CLUSTERS.slice(1, 4).map((cluster) => (
            <ResilientImage
              key={cluster.id}
              src={weddingConfig.assets.floralCluster}
              alt=""
              className={`${cluster.className} object-contain drop-shadow-[0_6px_12px_rgba(83,27,36,0.2)]`}
            />
          ))}
        </motion.div>
      </div>
    );
  }

  const isTop = position === 'top';

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none select-none relative z-20 w-full h-28 overflow-x-clip ${isTop ? '-mb-px' : '-mt-px'
        } ${className}`}
    >
      {/* Bruma degradada suave para evitar cualquier corte brusco entre burdeo y marfil */}
      <div
        className={`absolute inset-x-0 h-full ${isTop
            ? 'bottom-0 bg-gradient-to-b from-transparent via-[#531B24]/25 to-transparent'
            : 'top-0 bg-gradient-to-t from-transparent via-[#531B24]/25 to-transparent'
          }`}
      />

      {/* Doble ola orgánica SVG (champagne traslúcido + marfil sólido + trazo fino arena) */}
      <svg
        viewBox="0 0 460 112"
        preserveAspectRatio="none"
        className={`absolute inset-x-0 w-full h-full ${isTop ? 'bottom-0' : 'top-0'}`}
      >
        {isTop ? (
          <>
            {/* Ola secundaria suave champagne/arena */}
            <path
              d="M0 64 Q115 16 230 50 T460 40 L460 112 L0 112 Z"
              fill="rgba(231, 216, 195, 0.28)"
            />
            {/* Ola principal marfil */}
            <path
              d="M0 78 Q120 26 235 58 T460 56 L460 112 L0 112 Z"
              fill="#F3ECE2"
            />
            {/* Línea arena fina acompañando la cresta */}
            <path
              d="M0 78 Q120 26 235 58 T460 56"
              fill="none"
              stroke="#C6B7A2"
              strokeOpacity="0.85"
              strokeWidth="1.5"
            />
          </>
        ) : (
          <>
            {/* Ola secundaria suave champagne/arena */}
            <path
              d="M0 0 L460 0 L460 72 Q345 104 230 66 T0 52 Z"
              fill="rgba(231, 216, 195, 0.28)"
            />
            {/* Ola principal marfil */}
            <path
              d="M0 0 L460 0 L460 56 Q340 94 225 56 T0 36 Z"
              fill="#F3ECE2"
            />
            {/* Línea arena fina acompañando el borde inferior */}
            <path
              d="M0 36 Q115 80 225 56 T460 56"
              fill="none"
              stroke="#C6B7A2"
              strokeOpacity="0.85"
              strokeWidth="1.5"
            />
          </>
        )}
      </svg>

      {/* Guirnalda floral burdeo continua de borde a borde con bloom reactivo al scroll */}
      <motion.div
        style={prefersReduced ? undefined : { y: floralY, scale: floralScale }}
        className={`absolute inset-x-0 flex items-center justify-center ${isTop ? 'top-2' : 'bottom-2'
          }`}
      >
        <motion.div
          style={prefersReduced ? undefined : { x: waveShift }}
          className="flex items-center justify-center w-full"
        >
          {GARLAND_CLUSTERS.map((cluster) => (
            <ResilientImage
              key={cluster.id}
              src={weddingConfig.assets.floralCluster}
              alt=""
              className={`${cluster.className} object-contain shrink-0 drop-shadow-[0_8px_14px_rgba(42,12,18,0.28)]`}
            />
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
