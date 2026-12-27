import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useDragControls, useReducedMotion } from 'framer-motion';
import { ChevronDown, X } from 'lucide-react';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';

/**
 * Panel deslizable montado vía Portal en document.body (z-[70]):
 * - Móvil (< 768px): BottomSheet con arrastre EXCLUSIVO desde la barra superior
 *   para que el contenido interior tenga scroll táctil 100% libre y fluido.
 * - Desktop (>= 768px): SideDrawer lateral derecho con scroll suave independiente (data-lenis-prevent).
 * - Indicador animado sutil cuando hay más contenido debajo (ej. al desplegar los 2 acompañantes).
 */
export function InteractiveSheet({ isOpen, onClose, title, subtitle, children }) {
  const prefersReduced = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const dragControls = useDragControls();
  const scrollRef = useRef(null);
  const [hasMoreBelow, setHasMoreBelow] = useState(false);
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;

    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Detecta dinámicamente si el contenido interior tiene más scroll debajo
  useEffect(() => {
    if (!isOpen) {
      setHasMoreBelow(false);
      return undefined;
    }

    const node = scrollRef.current;
    if (!node) return undefined;

    const checkScroll = () => {
      const remaining = node.scrollHeight - node.scrollTop - node.clientHeight;
      setHasMoreBelow(remaining > 44);
    };

    checkScroll();
    node.addEventListener('scroll', checkScroll, { passive: true });

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(checkScroll);
      ro.observe(node);
      if (node.firstElementChild) {
        ro.observe(node.firstElementChild);
      }
    }

    const mutationObserver = new MutationObserver(() => {
      window.requestAnimationFrame(checkScroll);
    });
    mutationObserver.observe(node, { childList: true, subtree: true });

    return () => {
      node.removeEventListener('scroll', checkScroll);
      ro?.disconnect();
      mutationObserver.disconnect();
    };
  }, [isOpen]);

  const handleScrollHintClick = () => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollBy({
      top: Math.min(260, node.clientHeight * 0.65),
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  const sheetVariants = isDesktop
    ? {
      initial: { x: '100%' },
      animate: { x: 0 },
      exit: { x: '100%' },
    }
    : {
      initial: { y: '100%' },
      animate: { y: 0 },
      exit: { y: '100%' },
    };

  const transition = prefersReduced
    ? { duration: 0.2 }
    : { type: 'spring', damping: 28, stiffness: 280 };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          data-lenis-prevent
          className="fixed inset-0 z-[70] flex items-end md:items-stretch md:justify-end"
        >
          {/* Backdrop oscuro burdeo */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-burdeo-950/72 backdrop-blur-[2px]"
          />

          {/* Panel deslizable */}
          <motion.div
            initial={sheetVariants.initial}
            animate={sheetVariants.animate}
            exit={sheetVariants.exit}
            transition={transition}
            drag={!isDesktop && !prefersReduced ? 'y' : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.35 }}
            onDragEnd={(_, info) => {
              if (!isDesktop && (info.offset.y > 95 || info.velocity.y > 480)) {
                onClose();
              }
            }}
            className="relative z-10 w-full md:w-[440px] max-w-full max-h-[88dvh] md:max-h-dvh md:h-dvh rounded-t-[28px] md:rounded-t-none md:rounded-l-[24px] bg-marfil paper-grain border-t md:border-t-0 md:border-l border-arena shadow-editorial flex flex-col overflow-hidden"
          >
            {/* Zona arrastrable superior en móvil (barra + cabecera) */}
            <div
              onPointerDown={(e) => {
                if (!isDesktop && !prefersReduced) {
                  dragControls.start(e);
                }
              }}
              className="shrink-0 touch-none md:touch-auto select-none"
            >
              {!isDesktop && (
                <div className="flex justify-center pt-3 pb-1" aria-hidden="true">
                  <span className="w-11 h-1.5 rounded-full bg-arena/90" />
                </div>
              )}

              <header className="flex items-start justify-between gap-4 px-6 pt-3.5 md:pt-6 pb-4 border-b border-arena/70">
                <div className="flex flex-col gap-0.5 text-left">
                  <h3
                    id={titleId}
                    className="font-serif text-[30px] leading-tight font-semibold text-burdeo-900"
                  >
                    {title}
                  </h3>
                  {subtitle && (
                    <p className="font-sans text-xs text-tinta-suave leading-relaxed">
                      {subtitle}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={onClose}
                  aria-label="Cerrar panel"
                  className="w-11 h-11 -mr-2 -mt-1 rounded-full flex items-center justify-center text-burdeo-900 hover:bg-champagne/60 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burdeo-700"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </header>
            </div>

            {/* Contenedor scrolleable con min-h-0, touch-pan-y y data-lenis-prevent */}
            <div className="relative flex-1 min-h-0 flex flex-col">
              <div
                ref={scrollRef}
                data-lenis-prevent
                style={{ WebkitOverflowScrolling: 'touch' }}
                className="sheet-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-6 py-5 pb-[max(2.25rem,calc(1.5rem+env(safe-area-inset-bottom)))]"
              >
                {children}
              </div>

              {/* Indicador animado inferior cuando hay más campos / botón abajo */}
              <AnimatePresence>
                {hasMoreBelow && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.25 }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-marfil via-marfil/90 to-transparent flex items-end justify-center pb-2.5"
                  >
                    <button
                      type="button"
                      onClick={handleScrollHintClick}
                      aria-label="Deslizar hacia abajo para ver más opciones"
                      className="pointer-events-auto inline-flex items-center gap-1 px-3 py-1 rounded-full bg-burdeo-900/90 text-marfil border border-arena/70 shadow-sm font-sans text-[10.5px] font-medium tracking-wide cursor-pointer hover:bg-burdeo-700 transition-colors"
                    >
                      <span>Deslizá para ver más</span>
                      <ChevronDown className="w-3.5 h-3.5 animate-bounce" aria-hidden="true" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
