import { useReducedMotion } from 'framer-motion';

const PARTICLES = [
  { id: 1, left: '10%', size: 4, duration: '11s', delay: '0s', opacity: 0.55 },
  { id: 2, left: '22%', size: 3, duration: '14s', delay: '-3s', opacity: 0.4 },
  { id: 3, left: '34%', size: 5, duration: '12s', delay: '-6s', opacity: 0.48 },
  { id: 4, left: '46%', size: 3, duration: '15s', delay: '-2s', opacity: 0.38 },
  { id: 5, left: '58%', size: 4, duration: '13s', delay: '-7s', opacity: 0.52 },
  { id: 6, left: '70%', size: 3, duration: '10.5s', delay: '-4s', opacity: 0.42 },
  { id: 7, left: '82%', size: 5, duration: '14.5s', delay: '-1s', opacity: 0.46 },
  { id: 8, left: '91%', size: 3, duration: '12.5s', delay: '-5s', opacity: 0.4 },
  { id: 9, left: '16%', size: 2.5, duration: '16s', delay: '-8s', opacity: 0.35 },
  { id: 10, left: '40%', size: 4, duration: '11.5s', delay: '-9s', opacity: 0.44 },
  { id: 11, left: '64%', size: 2.5, duration: '15.5s', delay: '-3.5s', opacity: 0.36 },
  { id: 12, left: '77%', size: 3.5, duration: '13.5s', delay: '-6.5s', opacity: 0.5 },
  { id: 13, left: '28%', size: 3, duration: '17s', delay: '-11s', opacity: 0.32 },
  { id: 14, left: '86%', size: 4, duration: '12s', delay: '-4.5s', opacity: 0.45 },
];

export function FloatingParticles() {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-10"
    >
      {PARTICLES.map((p) => (
        <span
          key={p.id}
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
          className="particle-rise absolute -bottom-4 rounded-full bg-champagne shadow-[0_0_8px_rgba(231,216,195,0.8)]"
        />
      ))}
    </div>
  );
}
