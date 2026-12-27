import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown, Leaf, Sparkles, Sprout, Utensils, WheatOff } from 'lucide-react';

const DEFAULT_DIETARY_ITEMS = [
  {
    value: 'Estándar',
    label: 'Estándar',
    hint: 'Menú clásico de la celebración',
    Icon: Utensils,
  },
  {
    value: 'Celíaco',
    label: 'Celíaco',
    hint: 'Sin TACC · Libre de gluten',
    Icon: WheatOff,
  },
  {
    value: 'Vegetariano',
    label: 'Vegetariano',
    hint: 'Sin carnes rojas ni blancas',
    Icon: Leaf,
  },
  {
    value: 'Vegano',
    label: 'Vegano',
    hint: '100% de origen vegetal',
    Icon: Sprout,
  },
  {
    value: 'Otro',
    label: 'Otro',
    hint: 'Alergia o indicación especial',
    Icon: Sparkles,
  },
];

/**
 * Selector desplegable personalizado 100% en la identidad Burdeo, Arena, Champagne y Marfil
 * (reemplaza el popup azul nativo del navegador manteniendo accesibilidad por teclado y táctil).
 */
export function EditorialSelect({
  id,
  labelId,
  value,
  onChange,
  items = DEFAULT_DIETARY_ITEMS,
}) {
  const prefersReduced = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(() =>
    Math.max(
      0,
      items.findIndex((item) => item.value === value)
    )
  );

  const containerRef = useRef(null);
  const listRef = useRef(null);
  const listboxId = useId();

  const selectedItem = items.find((item) => item.value === value) || items[0];
  const SelectedIcon = selectedItem.Icon;

  useEffect(() => {
    const idx = items.findIndex((item) => item.value === value);
    if (idx >= 0) setHighlightedIndex(idx);
  }, [items, value]);

  // Cerrar al hacer clic fuera del selector
  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen]);

  // Asegurar que la lista desplegada quede visible dentro del contenedor con scroll
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const timer = window.setTimeout(() => {
      listRef.current?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'nearest' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [isOpen, prefersReduced]);

  const selectOption = (nextValue) => {
    onChange?.(nextValue);
    setIsOpen(false);
  };

  const handleKeyDown = (event) => {
    if (!isOpen) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (event.key === 'Escape') {
      // Evita cerrar todo el BottomSheet/SideDrawer cuando solo se quiere cerrar el desplegable
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % items.length);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + items.length) % items.length);
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const target = items[highlightedIndex];
      if (target) selectOption(target.value);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Botón disparador estilizado en paleta Burdeo/Marfil */}
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-labelledby={labelId}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={`w-full min-h-[48px] rounded-xl bg-[#FFFDF9] border px-3.5 py-2.5 text-left flex items-center justify-between gap-3 transition-all cursor-pointer focus:outline-none ${isOpen
            ? 'border-burdeo-700 ring-2 ring-burdeo-700/20 shadow-sm'
            : 'border-arena hover:border-burdeo-700/65 hover:bg-champagne/20'
          }`}
      >
        <span className="flex items-center gap-3 min-w-0">
          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-lg bg-champagne/60 border border-arena/80 flex items-center justify-center text-burdeo-900 shrink-0"
          >
            <SelectedIcon className="w-4 h-4 text-burdeo-700" />
          </span>
          <span className="flex flex-col min-w-0 leading-tight">
            <span className="font-sans text-[15.5px] font-medium text-burdeo-900 truncate">
              {selectedItem.label}
            </span>
            <span className="font-sans text-[11px] text-tinta-suave truncate">
              {selectedItem.hint}
            </span>
          </span>
        </span>

        <span
          aria-hidden="true"
          className="w-7 h-7 rounded-full bg-champagne/40 border border-arena/60 flex items-center justify-center shrink-0"
        >
          <ChevronDown
            className={`w-4 h-4 text-burdeo-700 transition-transform duration-200 ${isOpen ? 'rotate-180' : 'rotate-0'
              }`}
          />
        </span>
      </button>

      {/* Menú desplegable editorial animado */}
      <AnimatePresence>
        {isOpen && (
          <motion.ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            aria-labelledby={labelId}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="mt-2 w-full rounded-2xl bg-[#FFFDF9] paper-grain border border-arena shadow-[0_18px_38px_-12px_rgba(83,27,36,0.32)] p-1.5 flex flex-col gap-1 z-30 overflow-hidden"
          >
            {items.map((item, index) => {
              const isSelected = item.value === value;
              const isHighlighted = index === highlightedIndex;
              const ItemIcon = item.Icon;

              return (
                <li
                  key={item.value}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onClick={() => selectOption(item.value)}
                  className={`rounded-xl px-3 py-2.5 flex items-center justify-between gap-3 transition-colors cursor-pointer select-none ${isSelected
                      ? 'bg-burdeo-900 text-marfil shadow-sm'
                      : isHighlighted
                        ? 'bg-champagne/55 text-burdeo-900'
                        : 'text-tinta hover:bg-champagne/40'
                    }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${isSelected
                          ? 'bg-burdeo-700 border-arena/70 text-champagne'
                          : 'bg-marfil border-arena/65 text-burdeo-700'
                        }`}
                    >
                      <ItemIcon className="w-3.5 h-3.5" />
                    </span>
                    <div className="flex flex-col min-w-0 leading-tight">
                      <span
                        className={`font-sans text-[14.5px] truncate ${isSelected ? 'font-semibold text-marfil' : 'font-medium text-burdeo-900'
                          }`}
                      >
                        {item.label}
                      </span>
                      <span
                        className={`font-sans text-[11px] truncate ${isSelected ? 'text-champagne/90' : 'text-tinta-suave'
                          }`}
                      >
                        {item.hint}
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="w-5 h-5 rounded-full bg-champagne/20 border border-champagne/60 flex items-center justify-center shrink-0"
                    >
                      <Check className="w-3 h-3 text-champagne" />
                    </span>
                  )}
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
