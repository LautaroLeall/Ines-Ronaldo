import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { weddingConfig } from '../../data/weddingConfig.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { ResilientImage } from './ResilientImage.jsx';

const DESKTOP_SECTIONS = [
  { id: 'portada', label: 'Portada' },
  { id: 'cuenta-regresiva', label: 'Cuenta regresiva' },
  { id: 'eventos', label: 'Ceremonia y Fiesta' },
  { id: 'calendario', label: 'Calendario' },
  { id: 'retratos', label: 'Retratos' },
  { id: 'detalles', label: 'Detalles' },
  { id: 'regalos', label: 'Regalos' },
  { id: 'confirmacion', label: 'Confirmar' },
];

const WING_PETALS = [
  { id: 'w1', left: '4%', size: 18, duration: '15s', delay: '-2s', color: '#B86F7A' },
  { id: 'w2', left: '11%', size: 14, duration: '18s', delay: '-7s', color: '#E7D8C3' },
  { id: 'w3', left: '19%', size: 16, duration: '14s', delay: '-11s', color: '#6A2931' },
  { id: 'w4', left: '26%', size: 13, duration: '19s', delay: '-4s', color: '#D7B8BC' },
  { id: 'w5', left: '74%', size: 14, duration: '16s', delay: '-6s', color: '#E7D8C3' },
  { id: 'w6', left: '81%', size: 17, duration: '14.5s', delay: '-1s', color: '#B86F7A' },
  { id: 'w7', left: '89%', size: 15, duration: '17.5s', delay: '-9s', color: '#6A2931' },
  { id: 'w8', left: '95%', size: 13, duration: '20s', delay: '-13s', color: '#D7B8BC' },
];

const WING_BOKEH = [
  { id: 'b1', top: '14%', left: '8%', size: 120, color: 'rgba(231, 216, 195, 0.11)', duration: '11s', delay: '0s' },
  { id: 'b2', top: '62%', left: '15%', size: 170, color: 'rgba(184, 111, 122, 0.14)', duration: '14s', delay: '-4s' },
  { id: 'b3', top: '24%', left: '82%', size: 150, color: 'rgba(231, 216, 195, 0.1)', duration: '12.5s', delay: '-2s' },
  { id: 'b4', top: '74%', left: '78%', size: 190, color: 'rgba(106, 41, 49, 0.24)', duration: '15s', delay: '-6s' },
  { id: 'b5', top: '42%', left: '22%', size: 90, color: 'rgba(198, 183, 162, 0.12)', duration: '9.5s', delay: '-3s' },
  { id: 'b6', top: '48%', left: '75%', size: 100, color: 'rgba(198, 183, 162, 0.1)', duration: '10.5s', delay: '-5s' },
];

/**
 * Escenario panorámico exclusivo para PC (>= 1024px con mouse):
 * - No se monta en celulares para mantener 60fps limpios en mobile.
 * - Spotlight cálido que sigue el puntero con física spring.
 * - Ramos burdeo gigantes con parallax de mouse + scroll a ambos lados de la columna editorial.
 * - Pétalos y bokeh cinematográficos en toda la pantalla.
 * - Ala izquierda editorial (monograma I & R y fecha) + Ala derecha con barra de progreso y navegación rápida.
 */
export function DesktopAmbientCanvas({ showNavigation = false, hideNavigation = false }) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const prefersReduced = useReducedMotion();
  const [activeSection, setActiveSection] = useState('portada');

  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const spotlightX = useMotionValue(-400);
  const spotlightY = useMotionValue(-400);

  const springX = useSpring(rawMouseX, { stiffness: 55, damping: 24, mass: 0.8 });
  const springY = useSpring(rawMouseY, { stiffness: 55, damping: 24, mass: 0.8 });
  const smoothSpotX = useSpring(spotlightX, { stiffness: 90, damping: 28 });
  const smoothSpotY = useSpring(spotlightY, { stiffness: 90, damping: 28 });

  const { scrollYProgress } = useScroll();
  const scrollScaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const floralScrollUp = useTransform(scrollYProgress, [0, 1], [30, -55]);
  const floralScrollDown = useTransform(scrollYProgress, [0, 1], [-30, 55]);

  // Parallax sutil del mouse en direcciones opuestas para sensación de profundidad real
  const leftWingX = useTransform(springX, [-1, 1], [-18, 18]);
  const leftWingY = useTransform(springY, [-1, 1], [-14, 14]);
  const rightWingX = useTransform(springX, [-1, 1], [18, -18]);
  const rightWingY = useTransform(springY, [-1, 1], [14, -14]);

  useEffect(() => {
    if (!isDesktop || prefersReduced) return undefined;

    const handleMove = (event) => {
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      rawMouseX.set(nx);
      rawMouseY.set(ny);
      spotlightX.set(event.clientX - 240);
      spotlightY.set(event.clientY - 240);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [isDesktop, prefersReduced, rawMouseX, rawMouseY, spotlightX, spotlightY]);

  useEffect(() => {
    if (!isDesktop || !showNavigation) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -48% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    DESKTOP_SECTIONS.forEach((sec) => {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isDesktop, showNavigation]);

  if (!isDesktop) return null;

  const handleJump = (id) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-[2] overflow-hidden hidden lg:block">
        {/* Spotlight champagne reactivo al cursor en PC */}
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            style={{ x: smoothSpotX, y: smoothSpotY }}
            className="fixed top-0 left-0 w-[480px] h-[480px] rounded-full bg-[radial-gradient(circle,rgba(231,216,195,0.11)_0%,rgba(106,41,49,0.08)_42%,transparent_72%)] blur-2xl"
          />
        )}

        {/* Esferas bokeh cinematográficas flotando a ambos lados */}
        {!prefersReduced &&
          WING_BOKEH.map((orb) => (
            <span
              key={orb.id}
              aria-hidden="true"
              style={{
                top: orb.top,
                left: orb.left,
                width: `${orb.size}px`,
                height: `${orb.size}px`,
                backgroundColor: orb.color,
                animationDuration: orb.duration,
                animationDelay: orb.delay,
              }}
              className="ambient-breathe absolute rounded-full blur-3xl"
            />
          ))}

        {/* Pétalos panorámicos cayendo en las alas laterales de PC */}
        {!prefersReduced &&
          WING_PETALS.map((petal) => (
            <svg
              key={petal.id}
              viewBox="0 0 24 24"
              aria-hidden="true"
              style={{
                left: petal.left,
                width: `${petal.size}px`,
                height: `${petal.size}px`,
                color: petal.color,
                animationDuration: petal.duration,
                animationDelay: petal.delay,
              }}
              className="petal-fall absolute -top-10 opacity-65 drop-shadow-[0_4px_10px_rgba(18,4,8,0.45)]"
            >
              <path
                d="M12 2C16.2 4.4 20 8.8 19.2 14.2C18.5 18.8 15.1 21.8 11.8 22C8.4 21.6 4.8 18.4 4.8 13.6C4.8 8.8 8.4 4.6 12 2Z"
                fill="currentColor"
              />
            </svg>
          ))}

        {/* Ramos botánicos panorámicos con mouse-parallax + scroll-parallax */}
        <motion.div
          aria-hidden="true"
          style={
            prefersReduced
              ? undefined
              : { x: leftWingX, y: floralScrollUp }
          }
          className="absolute -left-16 top-[10%] w-64 xl:w-80 opacity-35"
        >
          <ResilientImage
            src={weddingConfig.assets.floralVertical}
            alt=""
            className="w-full h-auto object-contain rotate-12 drop-shadow-[0_20px_36px_rgba(12,3,6,0.65)]"
          />
        </motion.div>

        <motion.div
          aria-hidden="true"
          style={
            prefersReduced
              ? undefined
              : { x: leftWingX, y: leftWingY }
          }
          className="absolute left-[4%] bottom-[6%] w-52 xl:w-64 opacity-28"
        >
          <ResilientImage
            src={weddingConfig.assets.floralCluster}
            alt=""
            className="w-full h-auto object-contain -rotate-12 drop-shadow-[0_18px_32px_rgba(12,3,6,0.6)]"
          />
        </motion.div>

        <motion.div
          aria-hidden="true"
          style={
            prefersReduced
              ? undefined
              : { x: rightWingX, y: floralScrollDown }
          }
          className="absolute -right-16 top-[16%] w-64 xl:w-80 opacity-35"
        >
          <ResilientImage
            src={weddingConfig.assets.floralGarland}
            alt=""
            className="w-full h-auto object-contain -rotate-12 -scale-x-100 drop-shadow-[0_20px_36px_rgba(12,3,6,0.65)]"
          />
        </motion.div>

        <motion.div
          aria-hidden="true"
          style={
            prefersReduced
              ? undefined
              : { x: rightWingX, y: rightWingY }
          }
          className="absolute right-[4%] bottom-[8%] w-52 xl:w-64 opacity-28"
        >
          <ResilientImage
            src={weddingConfig.assets.floralCluster}
            alt=""
            className="w-full h-auto object-contain rotate-12 -scale-x-100 drop-shadow-[0_18px_32px_rgba(12,3,6,0.6)]"
          />
        </motion.div>

        {/* Ala izquierda editorial fija (monograma + fecha + línea vertical arena) */}
        <aside
          aria-hidden="true"
          className="hidden xl:flex fixed left-10 top-1/2 -translate-y-1/2 flex-col items-center gap-5 text-center select-none"
        >
          <span className="w-px h-20 bg-gradient-to-b from-transparent via-arena/55 to-arena/30" />
          <div className="flex flex-col items-center gap-1.5">
            <span className="font-serif text-4xl font-semibold tracking-[0.14em] text-champagne/85">
              {weddingConfig.couple.monogram}
            </span>
            <span className="font-sans text-[10px] tracking-[0.28em] uppercase text-arena/75">
              {weddingConfig.date.monthLabel} · {weddingConfig.date.yearLabel}
            </span>
          </div>
          <span className="w-px h-20 bg-gradient-to-t from-transparent via-arena/55 to-arena/30" />
        </aside>
      </div>

      {/* Ala derecha interactiva en z-30 raíz: desaparece y reaparece con animación cuando se abre/cierra el SideDrawer */}
      <AnimatePresence>
        {showNavigation && !hideNavigation && (
          <motion.nav
            key="desktop-nav-rail"
            aria-label="Navegación rápida de secciones"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 28, scale: 0.96 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 32, scale: 0.95 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            style={{ y: '-50%' }}
            className="hidden lg:flex fixed right-6 xl:right-9 top-1/2 z-30 items-center gap-3.5 rounded-2xl bg-burdeo-950/65 backdrop-blur-md border border-arena/25 px-3.5 py-4 shadow-[0_14px_34px_rgba(12,3,6,0.45)]"
          >
            <ul className="flex flex-col items-end gap-2.5">
              {DESKTOP_SECTIONS.map((sec) => {
                const isActive = activeSection === sec.id;
                return (
                  <li key={sec.id}>
                    <button
                      type="button"
                      onClick={() => handleJump(sec.id)}
                      className="group inline-flex items-center gap-2.5 py-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arena rounded-full px-1.5"
                    >
                      <span
                        className={`font-sans text-[10.5px] tracking-[0.15em] uppercase transition-all duration-300 ${isActive
                            ? 'text-marfil font-semibold opacity-100'
                            : 'text-champagne/80 opacity-80 group-hover:opacity-100 group-hover:text-marfil'
                          }`}
                      >
                        {sec.label}
                      </span>
                      <span
                        className={`rounded-full transition-all duration-300 ${isActive
                            ? 'w-2.5 h-2.5 bg-champagne ring-4 ring-champagne/25'
                            : 'w-1.5 h-1.5 bg-arena/65 group-hover:bg-champagne group-hover:scale-125'
                          }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Riel vertical de progreso de lectura */}
            <div className="relative w-[2px] h-52 rounded-full bg-arena/25 overflow-hidden">
              <motion.div
                style={{ scaleY: prefersReduced ? scrollYProgress : scrollScaleY, transformOrigin: 'top' }}
                className="absolute inset-0 bg-gradient-to-b from-champagne via-arena to-rosa-botanico rounded-full"
              />
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
