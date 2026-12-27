import { useReducedMotion } from 'framer-motion';

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

/**
 * Props reutilizables para íconos lineales SVG que se dibujan suavemente al entrar en vista,
 * respetando automáticamente `prefers-reduced-motion`.
 */
export function useSvgDraw({ duration = 1, amount = 0.5 } = {}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return {};

  return {
    initial: { pathLength: 0, opacity: 0.4 },
    whileInView: { pathLength: 1, opacity: 1 },
    viewport: { once: true, amount },
    transition: { duration, ease: EDITORIAL_EASE },
  };
}
