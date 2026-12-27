import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { VolumeX } from 'lucide-react';
import { weddingConfig } from '../../data/weddingConfig.js';
import { fireBurdeoConfetti } from '../../utils/confetti.js';
import { ResilientImage } from '../ui/ResilientImage.jsx';

// Curvas físicas de papel grueso de algodón (aceleración orgánica + frenado suave)
const PAPER_FLAP_EASE = [0.36, 0.05, 0.22, 1];
const CARD_SLIDE_EASE = [0.22, 1, 0.36, 1];

const SPARKS = [
  { id: 1, x: -54, y: -32, size: 5, color: '#C6B7A2', delay: 0.03 },
  { id: 2, x: 52, y: -38, size: 5, color: '#531B24', delay: 0.06 },
  { id: 3, x: -62, y: 10, size: 4, color: '#E7D8C3', delay: 0.05 },
  { id: 4, x: 60, y: 14, size: 5, color: '#C6B7A2', delay: 0.08 },
  { id: 5, x: -28, y: -56, size: 4, color: '#6A2931', delay: 0.02 },
  { id: 6, x: 30, y: -54, size: 4, color: '#E7D8C3', delay: 0.04 },
  { id: 7, x: -30, y: 42, size: 4, color: '#C6B7A2', delay: 0.07 },
  { id: 8, x: 34, y: 44, size: 4, color: '#6A2931', delay: 0.06 },
];

export function Envelope3D({
  envelopeStyle = weddingConfig.couple.envelopeStyle,
  onOpenWithMusic,
  onOpenSilent,
  onAnimationComplete,
}) {
  const prefersReduced = useReducedMotion();
  // 'idle' -> 'opening' (0..0.45s sello -> 0.42..1.48s solapa +180° -> 1.50..2.55s carta sale) -> 'exiting'
  const [stage, setStage] = useState('idle');
  const timersRef = useRef([]);

  const isBurdeoTheme = envelopeStyle === 'burdeo';
  const isOpening = stage === 'opening' || stage === 'exiting';

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    return () => {
      clearTimers();
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
    };
  }, []);

  const handleOpen = ({ withMusic = true } = {}) => {
    if (stage !== 'idle') return;

    // Desbloqueo inmediato dentro del gesto del usuario (compatible iOS Safari & Android)
    if (withMusic) {
      onOpenWithMusic?.();
    } else {
      onOpenSilent?.();
    }

    if (prefersReduced) {
      onAnimationComplete?.();
      return;
    }

    setStage('opening');
    clearTimers();

    // Confeti sutil justo cuando la carta asoma limpia por encima del bolsillo (t = 1.72s)
    const confettiTimer = window.setTimeout(() => {
      fireBurdeoConfetti({
        particleCount: 46,
        spread: 66,
        startVelocity: 28,
        origin: { x: 0.5, y: 0.48 },
      });
    }, 1720);

    // Tiempo de respiro para leer la carta emergida antes de fundir al Hero
    const exitTimer = window.setTimeout(() => {
      setStage('exiting');
    }, 2850);

    const completeTimer = window.setTimeout(() => {
      onAnimationComplete?.();
    }, 3350);

    timersRef.current.push(confettiTimer, exitTimer, completeTimer);
  };

  const palette = isBurdeoTheme
    ? {
      flapStart: '#66242F',
      flapMid: '#531B24',
      flapEnd: '#3E1118',
      pocketSideA: '#5D202A',
      pocketSideB: '#44141C',
      pocketBottomA: '#682631',
      pocketBottomB: '#46151D',
      linerTop: '#EFE3D2',
      linerBottom: '#D6C3AA',
      cavityTop: '#360F15',
      cavityBottom: '#260A0F',
      stroke: '#C6B7A2',
      sealBg: 'from-[#EFE2CF] via-[#D4C0A5] to-[#B59F82]',
      sealRing: 'border-burdeo-900/35',
      sealText: 'text-burdeo-900',
      cordColor: '#C6B7A2',
    }
    : {
      flapStart: '#F2E7D8',
      flapMid: '#E7D8C3',
      flapEnd: '#D6C2A7',
      pocketSideA: '#EBDDCA',
      pocketSideB: '#D4BFA3',
      pocketBottomA: '#F0E3D2',
      pocketBottomB: '#D2BC9F',
      linerTop: '#6A2931',
      linerBottom: '#43141C',
      cavityTop: '#4A1720',
      cavityBottom: '#2E0D13',
      stroke: '#C6B7A2',
      sealBg: 'from-[#7A3039] via-[#531B24] to-[#360E15]',
      sealRing: 'border-arena/80',
      sealText: 'text-marfil',
      cordColor: '#B8A286',
    };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: stage === 'exiting' ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-burdeo-950 lg:bg-transparent overflow-hidden overscroll-none"
    >
      {/* Columna editorial 100% mobile-first con márgenes laterales y verticales holgados */}
      <section
        aria-label={`Sobre interactivo de la boda de ${weddingConfig.couple.fullNames}`}
        className="relative w-full max-w-[460px] h-dvh bg-marfil paper-grain shadow-editorial flex flex-col items-center justify-between px-6 sm:px-8 py-7 sm:py-9 overflow-hidden"
      >
        {/* Viñeta sutil de iluminación cenital sobre el papel marfil */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_42%_at_50%_0%,rgba(231,216,195,0.6),transparent_70%),radial-gradient(ellipse_90%_32%_at_50%_100%,rgba(198,183,162,0.32),transparent_72%)]"
        />

        {/* Encabezado editorial superior: se desvanece suavemente al abrir para liberar todo el espacio superior */}
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={isOpening ? { opacity: 0, y: -20 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: CARD_SLIDE_EASE }}
          className="relative z-20 flex flex-col items-center text-center gap-1.5 pt-2 shrink-0"
        >
          <span className="font-sans text-[11px] font-medium tracking-[0.28em] uppercase text-tinta-suave">
            Boda de
          </span>
          <h1 className="font-serif text-[42px] sm:text-[48px] leading-[1.04] font-semibold text-burdeo-900 tracking-tight">
            {weddingConfig.couple.partner1}{' '}
            <span className="font-serif not-italic font-medium text-burdeo-700 text-[0.92em]">
              &amp;
            </span>{' '}
            {weddingConfig.couple.partner2}
          </h1>
          <div className="flex items-center gap-3 mt-1" aria-hidden="true">
            <span className="h-px w-10 bg-arena" />
            <span className="w-1.5 h-1.5 rounded-full bg-burdeo-700/75" />
            <span className="h-px w-10 bg-arena" />
          </div>
        </motion.header>

        {/*
          Escenario 3D del Sobre:
          Al abrirse, el cuerpo baja suavemente (+66px) para dejar margen superior holgado
          tanto para la solapa abierta hacia arriba (+180°) como para la carta al salir del bolsillo.
        */}
        <motion.div
          animate={isOpening ? { y: 66, scale: 0.95 } : { y: 0, scale: 1 }}
          transition={{ duration: 1.0, delay: 0.35, ease: CARD_SLIDE_EASE }}
          className="perspective-1400 relative z-20 w-full max-w-[336px] sm:max-w-[356px] my-auto"
        >
          <div className={!isOpening && !prefersReduced ? 'animate-gentle-float' : ''}>
            {/* Sombra de mesa suave debajo del sobre */}
            <motion.div
              aria-hidden="true"
              animate={
                isOpening
                  ? { opacity: 0.36, scaleX: 1.04, y: 10 }
                  : { opacity: 0.24, scaleX: 0.94, y: 6 }
              }
              transition={{ duration: 0.9, ease: 'easeOut' }}
              className="pointer-events-none absolute -bottom-5 inset-x-4 h-7 rounded-full bg-burdeo-950/60 blur-lg"
            />

            {/* Flores burdeo en esquinas inferiores DETRÁS del sobre (z-0, contenidas dentro de los márgenes) */}
            <motion.div
              aria-hidden="true"
              animate={isOpening ? { opacity: 0.35, scale: 0.94 } : { opacity: 0.92, scale: 1 }}
              transition={{ duration: 0.65 }}
              className="pointer-events-none select-none absolute -bottom-6 -left-5 z-0 w-24 sm:w-28 -rotate-12"
            >
              <ResilientImage
                src={weddingConfig.assets.floralCluster}
                alt=""
                loading="eager"
                className="w-full h-auto object-contain drop-shadow-[0_8px_16px_rgba(83,27,36,0.18)]"
              />
            </motion.div>
            <motion.div
              aria-hidden="true"
              animate={isOpening ? { opacity: 0.35, scale: 0.94 } : { opacity: 0.92, scale: 1 }}
              transition={{ duration: 0.65 }}
              className="pointer-events-none select-none absolute -bottom-6 -right-5 z-0 w-24 sm:w-28 rotate-12 -scale-x-100"
            >
              <ResilientImage
                src={weddingConfig.assets.floralCluster}
                alt=""
                loading="eager"
                className="w-full h-auto object-contain drop-shadow-[0_8px_16px_rgba(83,27,36,0.18)]"
              />
            </motion.div>

            {/*
              CUERPO 3D REAL (.preserve-3d SIN overflow-hidden para no aplanar la perspectiva 3D):
              Orden de profundidad Z real:
              1. Cavidad trasera interior:   zIndex 10, translateZ(-8px)
              2. Solapa abierta (>90°):      zIndex 15, translateZ(-4px)  [cerrada: zIndex 40, translateZ(+8px)]
              3. Carta interior emergente:   zIndex 22, translateZ(0px)   [siempre DELANTE de solapa abierta y DETRÁS del bolsillo]
              4. Bolsillo frontal plegado:   zIndex 30, translateZ(+6px)  [tapa limpiamente la mitad inferior de la carta]
              5. Sello de lacre "Abrir":     zIndex 50, translateZ(+12px) [siempre encima al estar cerrado]
            */}
            <div className="preserve-3d relative z-10 w-full aspect-[16/11]">
              {/* 1. Fondo interior del sobre / cavidad con sombra real */}
              <div
                aria-hidden="true"
                style={{ transform: 'translateZ(-8px)' }}
                className="absolute inset-0 z-10 rounded-t-[4px] rounded-b-2xl overflow-hidden border border-arena/90 shadow-[0_22px_46px_-14px_rgba(42,12,18,0.42)]"
              >
                <div
                  className="w-full h-full"
                  style={{
                    background: `linear-gradient(180deg, ${palette.cavityTop} 0%, ${palette.cavityBottom} 100%)`,
                  }}
                />
                {/* Sombra interior de profundidad del bolsillo */}
                <div className="absolute inset-0 shadow-[inset_0_16px_28px_rgba(0,0,0,0.42)]" />
                <div className="absolute inset-3 rounded-xl border border-arena/30" />
              </div>

              {/*
                2. Carta de invitación interior:
                Permanece completamente oculta dentro del bolsillo hasta que la solapa abre 100% (1.48s),
                luego desliza suavemente hacia arriba (-46%) manteniendo su base siempre dentro del bolsillo
                (sin mostrar huecos oscuros debajo) mientras revela todo el contenido limpio por encima del pliegue.
              */}
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={
                  isOpening
                    ? { y: '-46%', scale: 1, opacity: 1, z: 0 }
                    : { y: '3%', scale: 0.96, opacity: 0, z: 0 }
                }
                transition={{
                  y: { duration: 1.08, delay: 1.48, ease: CARD_SLIDE_EASE },
                  scale: { duration: 1.08, delay: 1.48, ease: CARD_SLIDE_EASE },
                  opacity: { duration: 0.24, delay: 1.28, ease: 'easeOut' },
                }}
                style={{ zIndex: 22 }}
                className="pointer-events-none absolute inset-x-4 top-1.5 bottom-1.5 rounded-xl bg-marfil paper-grain border border-arena shadow-[0_14px_34px_rgba(42,12,18,0.34)] px-4 pt-3.5 pb-6 flex flex-col items-center justify-start text-center gap-1"
              >
                {/* Doble marco fino editorial de la tarjeta */}
                <div className="absolute inset-2 rounded-lg border border-arena/70 pointer-events-none" />

                <span className="font-sans text-[9.5px] font-medium tracking-[0.26em] uppercase text-burdeo-700 pt-0.5">
                  {weddingConfig.couple.heroTitle}
                </span>
                <p className="font-serif text-[26px] sm:text-[29px] leading-none font-semibold text-burdeo-900">
                  {weddingConfig.couple.partner1}{' '}
                  <span className="font-serif not-italic font-medium text-burdeo-700 text-[0.92em]">
                    &amp;
                  </span>{' '}
                  {weddingConfig.couple.partner2}
                </p>
                <div className="flex items-center gap-2 my-0.5">
                  <span className="h-px w-8 bg-arena" />
                  <span className="w-1 h-1 rounded-full bg-burdeo-700" />
                  <span className="h-px w-8 bg-arena" />
                </div>
                <p className="font-sans text-[10px] leading-snug text-tinta-suave max-w-[215px]">
                  {weddingConfig.date.dayName} {weddingConfig.date.dayNumber} de{' '}
                  {weddingConfig.date.monthLabel}, {weddingConfig.date.yearLabel}
                </p>
              </motion.div>

              {/*
                3. Bolsillo delantero plegado:
                SIN border-t arriba (solo border-x y border-b) para que jamás aparezca una línea horizontal
                cortando por delante de la carta al deslizarse hacia afuera.
              */}
              <div
                style={{ transform: 'translateZ(6px)' }}
                className="pointer-events-none absolute inset-0 z-30 rounded-t-[4px] rounded-b-2xl overflow-hidden border-x border-b border-arena/90"
              >
                <svg
                  viewBox="0 0 400 275"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full"
                >
                  <defs>
                    <linearGradient id="realPocketLeft" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={palette.pocketSideA} />
                      <stop offset="100%" stopColor={palette.pocketSideB} />
                    </linearGradient>
                    <linearGradient id="realPocketRight" x1="100%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor={palette.pocketSideA} />
                      <stop offset="100%" stopColor={palette.pocketSideB} />
                    </linearGradient>
                    <linearGradient id="realPocketBottom" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor={palette.pocketBottomA} />
                      <stop offset="100%" stopColor={palette.pocketBottomB} />
                    </linearGradient>
                  </defs>

                  {/* Pliegue izquierdo (arranca exacto en y=0 para eliminar cualquier rendija en la bisagra) */}
                  <path
                    d="M0 0 L192 146 L0 275 Z"
                    fill="url(#realPocketLeft)"
                    stroke={palette.stroke}
                    strokeOpacity="0.6"
                    strokeWidth="1.2"
                  />
                  {/* Pliegue derecho (arranca exacto en y=0 para eliminar cualquier rendija en la bisagra) */}
                  <path
                    d="M400 0 L208 146 L400 275 Z"
                    fill="url(#realPocketRight)"
                    stroke={palette.stroke}
                    strokeOpacity="0.6"
                    strokeWidth="1.2"
                  />
                  {/* Sombra fina proyectada sobre la carta justo debajo del borde en V del bolsillo */}
                  <path
                    d="M0 275 L164 134 Q200 112 236 134 L400 275 Z"
                    fill="none"
                    stroke="rgba(42,12,18,0.16)"
                    strokeWidth="4"
                  />
                  {/* Pliegue inferior frontal */}
                  <path
                    d="M0 275 L164 136 Q200 114 236 136 L400 275 Z"
                    fill="url(#realPocketBottom)"
                    stroke={palette.stroke}
                    strokeOpacity="0.85"
                    strokeWidth="1.4"
                  />
                </svg>

                {/* Sombra proyectada por la solapa cuando está cerrada (desaparece al abrirse) */}
                <motion.div
                  aria-hidden="true"
                  initial={false}
                  animate={{ opacity: isOpening ? 0 : 0.24 }}
                  transition={{ duration: 0.55, delay: 0.4 }}
                  className="absolute inset-x-0 top-0 h-[58%] bg-gradient-to-b from-burdeo-950/38 via-burdeo-900/10 to-transparent"
                />

                {/* Filigrana botánica en esquinas inferiores */}
                <svg
                  viewBox="0 0 400 275"
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full opacity-55"
                >
                  <path
                    d="M26 248 Q44 230 60 238 M34 254 Q52 244 66 250 M374 248 Q356 230 340 238 M366 254 Q348 244 334 250"
                    stroke={palette.stroke}
                    strokeWidth="1.35"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </div>

              {/*
                4. Solapa superior triangular 3D:
                Rota +180deg (rotateX positivo -> se levanta HACIA AFUERA hacia el observador y gira limpia hacia arriba sin atravesar jamás el sobre ni la carta).
                En el cruce de 90° (t = 0.94s), baja su zIndex de 40 a 15 y z a -4px para quedar detrás de la carta emergente.
              */}
              <motion.div
                initial={false}
                animate={
                  isOpening
                    ? { rotateX: 180, z: -4, zIndex: 15 }
                    : { rotateX: 0, z: 8, zIndex: 40 }
                }
                transition={{
                  rotateX: { duration: 1.06, delay: 0.42, ease: PAPER_FLAP_EASE },
                  z: { delay: 0.94, duration: 0.01 },
                  zIndex: { delay: 0.94, duration: 0.01 },
                }}
                style={{ transformOrigin: 'top center' }}
                className="envelope-flap-3d absolute inset-x-0 top-0 h-[60%]"
              >
                {/* Cara exterior de la solapa */}
                <div className="backface-hidden absolute inset-0">
                  <svg
                    viewBox="0 0 400 170"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full drop-shadow-[0_7px_14px_rgba(42,12,18,0.2)]"
                  >
                    <defs>
                      <linearGradient id="realFlapFront" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={palette.flapStart} />
                        <stop offset="70%" stopColor={palette.flapMid} />
                        <stop offset="100%" stopColor={palette.flapEnd} />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 0 L400 0 L400 12 L216 158 Q200 169 184 158 L0 12 Z"
                      fill="url(#realFlapFront)"
                      stroke={palette.stroke}
                      strokeWidth="1.6"
                    />
                    {/* Ramas botánicas en relieve a lo largo de la solapa */}
                    <g
                      stroke={palette.stroke}
                      strokeWidth="1.35"
                      strokeLinecap="round"
                      fill="none"
                      opacity="0.88"
                    >
                      <path d="M34 22 C84 56, 128 92, 174 128" />
                      <path d="M62 40 C66 26, 76 22, 82 26" />
                      <path d="M90 62 C94 48, 106 44, 112 50" />
                      <path d="M118 84 C122 70, 134 66, 140 74" />
                      <path d="M80 60 C68 62, 62 70, 66 76" />
                      <path d="M112 86 C98 88, 92 96, 96 102" />

                      <path d="M366 22 C316 56, 272 92, 226 128" />
                      <path d="M338 40 C334 26, 324 22, 318 26" />
                      <path d="M310 62 C306 48, 294 44, 288 50" />
                      <path d="M282 84 C278 70, 266 66, 260 74" />
                      <path d="M320 60 C332 62, 338 70, 334 76" />
                      <path d="M288 86 C302 88, 308 96, 304 102" />
                    </g>
                  </svg>
                </div>

                {/* Cara interior de la solapa (forro burdeo / champagne con punta hacia arriba al abrir 180°) */}
                <div className="envelope-flap-back absolute inset-0" aria-hidden="true">
                  <svg
                    viewBox="0 0 400 170"
                    preserveAspectRatio="none"
                    className="w-full h-full"
                  >
                    <defs>
                      <linearGradient id="realFlapLiner" x1="0%" y1="100%" x2="0%" y2="0%">
                        <stop offset="0%" stopColor={palette.linerBottom} />
                        <stop offset="100%" stopColor={palette.linerTop} />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 170 L400 170 L400 158 L216 12 Q200 1 184 12 L0 158 Z"
                      fill="url(#realFlapLiner)"
                      stroke={palette.stroke}
                      strokeWidth="1.6"
                    />
                    <path
                      d="M14 162 L386 162 L200 22 Z"
                      fill="none"
                      stroke={palette.stroke}
                      strokeOpacity="0.45"
                      strokeWidth="1.1"
                    />
                  </svg>
                </div>
              </motion.div>

              {/* 5. Sello de lacre central "Abrir" + cordones (zIndex 50, translateZ +12px) */}
              <div
                style={{ transform: 'translateZ(12px)' }}
                className="absolute inset-0 z-50 flex items-center justify-center pt-9 pointer-events-none"
              >
                <div className="relative flex items-center justify-center">
                  {/* Cordones colgantes debajo del sello */}
                  <motion.svg
                    viewBox="0 0 44 64"
                    aria-hidden="true"
                    initial={false}
                    animate={
                      isOpening
                        ? { opacity: 0, y: 12, scale: 0.9 }
                        : { opacity: 0.92, y: 0, scale: 1 }
                    }
                    transition={{ duration: 0.36, ease: 'easeOut' }}
                    className="pointer-events-none absolute top-[52px] w-9 h-14"
                  >
                    <path
                      d="M19 0 C18 20, 14 38, 12 52"
                      stroke={palette.cordColor}
                      strokeWidth="1.8"
                      fill="none"
                    />
                    <path
                      d="M25 0 C26 20, 30 38, 32 52"
                      stroke={palette.cordColor}
                      strokeWidth="1.8"
                      fill="none"
                    />
                    <ellipse cx="12" cy="55" rx="3.4" ry="5.5" fill={palette.cordColor} />
                    <ellipse cx="32" cy="55" rx="3.4" ry="5.5" fill={palette.cordColor} />
                  </motion.svg>

                  {/* Destellos radiales al romper el sello */}
                  {isOpening &&
                    !prefersReduced &&
                    SPARKS.map((spark) => (
                      <motion.span
                        key={spark.id}
                        aria-hidden="true"
                        initial={{ x: 0, y: 0, scale: 0.45, opacity: 1 }}
                        animate={{ x: spark.x, y: spark.y, scale: 0, opacity: 0 }}
                        transition={{
                          duration: 0.58,
                          delay: spark.delay,
                          ease: 'easeOut',
                        }}
                        style={{
                          width: spark.size,
                          height: spark.size,
                          backgroundColor: spark.color,
                        }}
                        className="pointer-events-none absolute rounded-full"
                      />
                    ))}

                  {/* Botón Sello de Lacre 3D con relieve realista */}
                  <motion.button
                    type="button"
                    disabled={isOpening}
                    onClick={() => handleOpen({ withMusic: true })}
                    aria-label={`Abrir invitación de ${weddingConfig.couple.fullNames} con música`}
                    initial={false}
                    animate={
                      isOpening
                        ? { scale: [1, 0.91, 1.05], opacity: [1, 1, 0], y: [0, 1, -6] }
                        : { scale: 1, opacity: 1, y: 0 }
                    }
                    transition={{ duration: 0.44, times: [0, 0.28, 1], ease: CARD_SLIDE_EASE }}
                    whileHover={isOpening ? undefined : { scale: 1.05 }}
                    whileTap={isOpening ? undefined : { scale: 0.92 }}
                    className={`pointer-events-auto relative flex items-center justify-center w-[82px] h-[82px] rounded-full bg-gradient-to-br ${palette.sealBg} shadow-[0_12px_24px_-4px_rgba(42,12,18,0.58),inset_0_2px_4px_rgba(255,255,255,0.28),inset_0_-3px_6px_rgba(0,0,0,0.35)] cursor-pointer disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arena focus-visible:ring-offset-2 focus-visible:ring-offset-marfil`}
                  >
                    {/* Halo pulsante */}
                    {!isOpening && (
                      <span
                        aria-hidden="true"
                        className="animate-seal-halo pointer-events-none absolute -inset-2 rounded-full border border-arena/80"
                      />
                    )}

                    {/* Brillo rotativo sutil sobre el borde metálico */}
                    {!isOpening && !prefersReduced && (
                      <span
                        aria-hidden="true"
                        className="animate-seal-sheen pointer-events-none absolute inset-0 rounded-full opacity-50"
                        style={{
                          background:
                            'conic-gradient(from 0deg, transparent 0deg, rgba(243,236,226,0.75) 40deg, transparent 90deg, transparent 360deg)',
                          WebkitMask:
                            'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px))',
                          mask:
                            'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px))',
                        }}
                      />
                    )}

                    {/* Doble aro grabado de cera */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-[6px] rounded-full border ${palette.sealRing} shadow-[inset_0_1px_2px_rgba(0,0,0,0.28)]`}
                    />

                    <span
                      className={`relative z-10 font-serif text-[21px] font-semibold tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)] ${palette.sealText}`}
                    >
                      Abrir
                    </span>
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Pie del sobre */}
        <motion.footer
          initial={{ opacity: 0, y: 10 }}
          animate={isOpening ? { opacity: 0, y: 16 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: 'easeOut' }}
          className="relative z-20 flex flex-col items-center gap-2.5 pb-1 text-center shrink-0"
        >
          <p className="font-sans text-xs text-tinta-suave tracking-wide">
            Tocá el sello para abrir tu invitación con música
          </p>

          <button
            type="button"
            disabled={isOpening}
            onClick={() => handleOpen({ withMusic: false })}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-arena/80 bg-marfil/85 hover:bg-champagne/60 font-sans text-[11px] font-medium tracking-[0.12em] uppercase text-tinta-suave hover:text-burdeo-900 transition-colors cursor-pointer disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burdeo-700"
          >
            <VolumeX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Ingresar sin música</span>
          </button>
        </motion.footer>
      </section>
    </motion.div>
  );
}
