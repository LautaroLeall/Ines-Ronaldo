import { motion, useReducedMotion } from 'framer-motion';

/**
 * Tarjeta editorial flotante sin efecto tilt 3D:
 * entrada suave y limpia en scroll con marco doble arena y sombra burdeo sutil.
 */
export function TiltCard3D({ children, className = '', delay = 0 }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.22 }}
      transition={{
        duration: 0.6,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="relative z-10 w-full"
    >
      <div
        className={`relative w-full rounded-[26px] bg-marfil paper-grain border border-arena/85 shadow-tarjeta px-6 py-8 text-center overflow-hidden transition-colors duration-300 hover:border-arena ${className}`}
      >
        {/* Marco interior editorial fino */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-arena/40"
        />
        <div className="relative z-10">{children}</div>
      </div>
    </motion.div>
  );
}
