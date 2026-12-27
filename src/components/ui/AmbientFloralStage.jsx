import { useReducedMotion } from 'framer-motion';

const FALLING_PETALS = [
  { id: 1, left: '6%', size: 15, duration: '12s', delay: '-1s', color: '#B86F7A', opacity: 0.72 },
  { id: 2, left: '19%', size: 12, duration: '15s', delay: '-5s', color: '#D7B8BC', opacity: 0.62 },
  { id: 3, left: '34%', size: 16, duration: '13.5s', delay: '-9s', color: '#6A2931', opacity: 0.76 },
  { id: 4, left: '51%', size: 13, duration: '16.5s', delay: '-3s', color: '#E7D8C3', opacity: 0.56 },
  { id: 5, left: '67%', size: 15, duration: '12.8s', delay: '-7s', color: '#B86F7A', opacity: 0.7 },
  { id: 6, left: '81%', size: 12, duration: '14.2s', delay: '-2s', color: '#D7B8BC', opacity: 0.64 },
  { id: 7, left: '92%', size: 14, duration: '15.8s', delay: '-10s', color: '#6A2931', opacity: 0.72 },
  { id: 8, left: '26%', size: 11, duration: '17s', delay: '-12s', color: '#E7D8C3', opacity: 0.52 },
  { id: 9, left: '74%', size: 13, duration: '13.2s', delay: '-6s', color: '#B86F7A', opacity: 0.66 },
];

const TWINKLES = [
  { id: 1, top: '12%', left: '14%', size: 6, duration: '3.6s', delay: '0s' },
  { id: 2, top: '24%', left: '84%', size: 7, duration: '4.2s', delay: '-1.1s' },
  { id: 3, top: '38%', left: '9%', size: 5, duration: '3.9s', delay: '-2.2s' },
  { id: 4, top: '52%', left: '90%', size: 6, duration: '4.6s', delay: '-0.8s' },
  { id: 5, top: '67%', left: '12%', size: 7, duration: '3.4s', delay: '-1.7s' },
  { id: 6, top: '79%', left: '86%', size: 5, duration: '4.4s', delay: '-2.6s' },
  { id: 7, top: '89%', left: '22%', size: 6, duration: '3.8s', delay: '-0.5s' },
  { id: 8, top: '18%', left: '54%', size: 5, duration: '4.8s', delay: '-2.1s' },
  { id: 9, top: '61%', left: '48%', size: 5, duration: '4.1s', delay: '-1.3s' },
];

/**
 * Escenario animado ligero dentro de la columna editorial (sin bordes cuadrados):
 * pétalos burdeo/rosa cayendo, destellos cálidos champagne y auras suaves.
 */
export function AmbientFloralStage() {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-[460px] z-[1] overflow-hidden"
    >
      {/* Auras cálidas sutiles que respiran lentamente en el fondo */}
      <div
        className={`absolute -top-24 -left-20 w-72 h-72 rounded-full bg-burdeo-700/28 blur-3xl ${prefersReduced ? '' : 'ambient-breathe'
          }`}
      />
      <div
        className={`absolute top-1/2 -right-24 w-72 h-72 rounded-full bg-champagne/12 blur-3xl ${prefersReduced ? '' : 'ambient-breathe-slow'
          }`}
      />
      <div
        className={`absolute -bottom-24 left-1/4 w-64 h-64 rounded-full bg-rosa-botanico/18 blur-3xl ${prefersReduced ? '' : 'ambient-breathe'
          }`}
      />

      {/* Destellos champagne que aparecen y desaparecen */}
      {!prefersReduced &&
        TWINKLES.map((star) => (
          <svg
            key={star.id}
            viewBox="0 0 24 24"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size * 2.2}px`,
              height: `${star.size * 2.2}px`,
              animationDuration: star.duration,
              animationDelay: star.delay,
            }}
            className="sparkle-fade absolute text-champagne drop-shadow-[0_0_6px_rgba(231,216,195,0.85)]"
          >
            <path
              d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
              fill="currentColor"
            />
          </svg>
        ))}

      {/* Pétalos de rosa cayendo suavemente */}
      {!prefersReduced &&
        FALLING_PETALS.map((petal) => (
          <svg
            key={petal.id}
            viewBox="0 0 24 24"
            style={{
              left: petal.left,
              width: `${petal.size}px`,
              height: `${petal.size}px`,
              opacity: petal.opacity,
              animationDuration: petal.duration,
              animationDelay: petal.delay,
              color: petal.color,
            }}
            className="petal-fall absolute -top-8 drop-shadow-[0_3px_6px_rgba(22,5,9,0.35)]"
          >
            <path
              d="M12 2C16.2 4.4 20 8.8 19.2 14.2C18.5 18.8 15.1 21.8 11.8 22C8.4 21.6 4.8 18.4 4.8 13.6C4.8 8.8 8.4 4.6 12 2Z"
              fill="currentColor"
            />
          </svg>
        ))}
    </div>
  );
}
