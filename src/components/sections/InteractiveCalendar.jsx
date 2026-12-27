import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Calendar, Heart } from 'lucide-react';
import { weddingConfig } from '../../data/weddingConfig.js';
import {
  buildGoogleCalendarUrl,
  getWeddingCalendarEvent,
} from '../../services/calendarUtils.js';
import { TiltCard3D } from '../ui/TiltCard3D.jsx';
import { ScrollRevealFlorals } from '../ui/ScrollRevealFlorals.jsx';

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

function buildMonthGrid(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(isoDate || ''));
  const year = match ? Number(match[1]) : 2027;
  const month = match ? Number(match[2]) - 1 : 1;
  const weddingDay = match ? Number(match[3]) : 13;

  const firstOfMonth = new Date(year, month, 1);
  // Lunes = 0, Domingo = 6
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startOffset; i += 1) {
    cells.push({ key: `empty-${i}`, day: null, isWeddingDay: false });
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push({ key: `day-${d}`, day: d, isWeddingDay: d === weddingDay });
  }
  return cells;
}

export function InteractiveCalendar() {
  const prefersReduced = useReducedMotion();
  const cells = useMemo(() => buildMonthGrid(weddingConfig.date.isoStart), []);
  const calendarEvent = useMemo(() => getWeddingCalendarEvent(), []);
  const googleCalUrl = useMemo(() => buildGoogleCalendarUrl(calendarEvent), [calendarEvent]);

  return (
    <section
      id="calendario"
      aria-label="Calendario interactivo de la boda"
      className="relative w-full px-5 pb-20 pt-4"
    >
      <ScrollRevealFlorals variant="right" />

      <TiltCard3D>
        <div className="flex flex-col items-center gap-5">
          <div className="flex flex-col items-center gap-1">
            <span className="font-sans text-[11px] font-medium tracking-[0.22em] uppercase text-burdeo-700">
              Agendá nuestra fecha
            </span>
            <h2 className="font-serif text-[34px] leading-tight font-semibold text-burdeo-900">
              {weddingConfig.date.monthLabel} {weddingConfig.date.yearLabel}
            </h2>
          </div>

          {/* Grilla mensual del mes de la boda */}
          <div className="w-full max-w-[300px] rounded-2xl bg-champagne/35 border border-arena/70 p-4">
            <div className="grid grid-cols-7 gap-1 pb-2 border-b border-arena/60">
              {WEEKDAYS.map((day, idx) => (
                <span
                  key={`${day}-${idx}`}
                  className="font-sans text-[11px] font-semibold text-burdeo-700/85 text-center"
                >
                  {day}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-1.5 gap-x-1 pt-2.5">
              {cells.map((cell) => (
                <div
                  key={cell.key}
                  className="relative h-9 flex items-center justify-center"
                >
                  {cell.day !== null &&
                    (cell.isWeddingDay ? (
                      <motion.div
                        animate={prefersReduced ? undefined : { scale: [1, 1.09, 1] }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        aria-label={`Día de la boda: ${cell.day} de ${weddingConfig.date.monthLabel}`}
                        className="relative w-9 h-9 rounded-full bg-burdeo-900 text-marfil shadow-lacre flex items-center justify-center"
                      >
                        <Heart
                          aria-hidden="true"
                          className="absolute -top-1.5 -right-1 w-3.5 h-3.5 text-burdeo-700 fill-champagne"
                        />
                        <span className="font-serif text-base font-bold leading-none">
                          {cell.day}
                        </span>
                      </motion.div>
                    ) : (
                      <span className="font-sans text-xs text-tinta tabular-nums">
                        {cell.day}
                      </span>
                    ))}
                </div>
              ))}
            </div>
          </div>

          {/* Botón único de Google Calendar */}
          <div className="w-full flex flex-col items-center pt-1">
            <a
              href={googleCalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full max-w-[260px] min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-burdeo-900 hover:bg-burdeo-700 text-marfil font-serif text-[17px] font-semibold tracking-wide shadow-tarjeta transition-colors cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-champagne shrink-0" aria-hidden="true" />
              <span>Agregar a Google Calendar</span>
            </a>
          </div>
        </div>
      </TiltCard3D>
    </section>
  );
}
