const BURDEO_CONFETTI_COLORS = ['#531B24', '#6A2931', '#C6B7A2', '#E7D8C3', '#D7B8BC'];

export function fireBurdeoConfetti(options = {}) {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  void import('canvas-confetti')
    .then(({ default: confetti }) => {
      confetti({
        particleCount: 48,
        spread: 68,
        startVelocity: 32,
        gravity: 0.9,
        ticks: 180,
        scalar: 0.92,
        origin: { x: 0.5, y: 0.58 },
        colors: BURDEO_CONFETTI_COLORS,
        disableForReducedMotion: true,
        ...options,
      });
    })
    .catch(() => {
      // Ignorar si falla la carga diferida del efecto visual
    });
}
