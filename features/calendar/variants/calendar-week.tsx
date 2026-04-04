"use client";

import * as React from "react";
import {
  CalendarBlank,
  CaretLeft,
  CaretRight,
  Clock,
  MapPin,
  Sun,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type EventCategory = "meeting" | "deadline" | "personal";

interface WeekEvent {
  id: string;
  title: string;
  category: EventCategory;
  dayOffset: number;
  startHour: number;
  durationHours: number;
  location?: string;
  isAllDay?: boolean;
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInScale{0%{opacity:0;transform:scale(0.92)}100%{opacity:1;transform:scale(1)}}
@keyframes slideRight{0%{opacity:0;transform:translateX(-8px)}100%{opacity:1;transform:translateX(0)}}
@keyframes todayGlow{0%,100%{box-shadow:0 0 0 0 var(--glow-color,rgba(99,102,241,0.2))}50%{box-shadow:0 0 0 4px var(--glow-color,rgba(99,102,241,0))}}
@keyframes nowLine{0%,100%{opacity:0.7}50%{opacity:1}}`;

/* ------------------------------------------------------------------ */
/*  Category styling                                                   */
/* ------------------------------------------------------------------ */

const CATEGORY_STYLES: Record<EventCategory, { bar: string; bg: string; bgHover: string; text: string; label: string }> = {
  meeting:  { bar: "bg-tertiary-500",  bg: "bg-tertiary-50 dark:bg-tertiary-900/30",  bgHover: "hover:bg-tertiary-100 dark:hover:bg-tertiary-900/50",  text: "text-tertiary-700 dark:text-tertiary-300",  label: "Meeting" },
  deadline: { bar: "bg-error-500",     bg: "bg-error-50 dark:bg-error-900/30",        bgHover: "hover:bg-error-100 dark:hover:bg-error-900/50",        text: "text-error-700 dark:text-error-300",        label: "Deadline" },
  personal: { bar: "bg-secondary-500", bg: "bg-secondary-50 dark:bg-secondary-900/30", bgHover: "hover:bg-secondary-100 dark:hover:bg-secondary-900/50", text: "text-secondary-700 dark:text-secondary-300", label: "Personal" },
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const DEMO_EVENTS: WeekEvent[] = [
  { id: "1",  title: "Sprint Planning",    category: "meeting",  dayOffset: 0, startHour: 9,    durationHours: 1.5, location: "Room 4A" },
  { id: "2",  title: "Design Review",      category: "meeting",  dayOffset: 0, startHour: 14,   durationHours: 1 },
  { id: "3",  title: "Q2 Report Due",      category: "deadline", dayOffset: 0, startHour: 17,   durationHours: 0.5 },
  { id: "4",  title: "1:1 with Manager",   category: "meeting",  dayOffset: 1, startHour: 10,   durationHours: 0.5 },
  { id: "5",  title: "Yoga Class",         category: "personal", dayOffset: 1, startHour: 18,   durationHours: 1 },
  { id: "6",  title: "Client Demo",        category: "meeting",  dayOffset: 2, startHour: 11,   durationHours: 1.5, location: "Zoom" },
  { id: "7",  title: "API Spec Freeze",    category: "deadline", dayOffset: 2, startHour: 16,   durationHours: 0.5 },
  { id: "8",  title: "Team Standup",       category: "meeting",  dayOffset: 3, startHour: 9,    durationHours: 0.5 },
  { id: "9",  title: "Architecture Review", category: "meeting",  dayOffset: 3, startHour: 13,   durationHours: 2, location: "Conf Room B" },
  { id: "10", title: "Dentist",            category: "personal", dayOffset: 4, startHour: 15,   durationHours: 1 },
  { id: "11", title: "Release Prep",       category: "deadline", dayOffset: 4, startHour: 10,   durationHours: 1 },
  { id: "12", title: "Hackathon",          category: "meeting",  dayOffset: 5, startHour: 10,   durationHours: 4, location: "Main Hall" },
  { id: "13", title: "Board Sync",         category: "meeting",  dayOffset: 2, startHour: 11.5, durationHours: 1 },
  // All-day events
  { id: "a1", title: "Company Offsite",    category: "meeting",  dayOffset: 3, startHour: 0, durationHours: 0, isAllDay: true },
  { id: "a2", title: "Vacation Day",       category: "personal", dayOffset: 6, startHour: 0, durationHours: 0, isAllDay: true },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const HOUR_START = 6;
const HOUR_END = 22;
const HOUR_HEIGHT = 60; // px per hour
const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function getWeekDates(base: Date): Date[] {
  const dayOfWeek = base.getDay();
  const sunday = new Date(base.getFullYear(), base.getMonth(), base.getDate() - dayOfWeek);
  return Array.from({ length: 7 }, (_, i) => new Date(sunday.getFullYear(), sunday.getMonth(), sunday.getDate() + i));
}

function formatHour(h: number): string {
  const hr = Math.floor(h);
  const ampm = hr >= 12 ? "PM" : "AM";
  const display = hr === 0 ? 12 : hr > 12 ? hr - 12 : hr;
  return `${display} ${ampm}`;
}

/* ------------------------------------------------------------------ */
/*  Event Block                                                        */
/* ------------------------------------------------------------------ */

function EventBlock({
  event,
  style,
  delay,
}: {
  event: WeekEvent;
  style: React.CSSProperties;
  delay: number;
}) {
  const s = CATEGORY_STYLES[event.category];
  return (
    <div
      className={cn(
        "absolute left-0.5 right-0.5 rounded-lg border-l-[3px] px-2 py-1 overflow-hidden cursor-pointer",
        "transition-all duration-200 active:scale-[0.98]",
        s.bar.replace("bg-", "border-l-"),
        s.bg,
        s.bgHover,
        "shadow-sm hover:shadow-md",
      )}
      style={{ ...style, animation: `fadeInScale 0.4s ${SPRING} ${delay}ms both` }}
      title={`${event.title}${event.location ? ` - ${event.location}` : ""}`}
    >
      <p className={cn("text-[11px] font-semibold truncate leading-tight", s.text)}>{event.title}</p>
      {event.durationHours >= 1 && (
        <div className="flex items-center gap-1 mt-0.5">
          <Clock weight="regular" className="w-2.5 h-2.5 text-primary-400 dark:text-primary-500 flex-shrink-0" />
          <span className="text-[10px] text-primary-500 dark:text-primary-400">
            {formatHour(event.startHour)} - {formatHour(event.startHour + event.durationHours)}
          </span>
        </div>
      )}
      {event.location && event.durationHours >= 1.5 && (
        <div className="flex items-center gap-1 mt-0.5">
          <MapPin weight="regular" className="w-2.5 h-2.5 text-primary-400 dark:text-primary-500 flex-shrink-0" />
          <span className="text-[10px] text-primary-500 dark:text-primary-400 truncate">{event.location}</span>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function CalendarWeek() {
  const now = new Date();
  const [weekBase, setWeekBase] = React.useState(now);
  const weekDates = getWeekDates(weekBase);
  const gridRef = React.useRef<HTMLDivElement>(null);

  const todayStr = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;

  // Scroll to current time on mount
  React.useEffect(() => {
    if (gridRef.current) {
      const currentHour = now.getHours();
      const scrollTo = Math.max(0, (currentHour - HOUR_START - 1) * HOUR_HEIGHT);
      gridRef.current.scrollTop = scrollTo;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const prevWeek = () => setWeekBase((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 7));
  const nextWeek = () => setWeekBase((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7));
  const goToday = () => setWeekBase(new Date());

  // Compute current time position
  const currentHourFrac = now.getHours() + now.getMinutes() / 60;
  const nowTop = (currentHourFrac - HOUR_START) * HOUR_HEIGHT;
  const isCurrentWeek = weekDates.some(
    (d) => d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate(),
  );

  // Map events to day columns
  const todayDayOfWeek = now.getDay();
  const weekStartDateObj = weekDates[0];

  // Resolve overlap groups per day
  function getEventsForDay(dayIdx: number): WeekEvent[] {
    return DEMO_EVENTS.filter((e) => {
      if (e.isAllDay) return false;
      const evDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + e.dayOffset);
      const col = weekDates.findIndex(
        (wd) => wd.getFullYear() === evDate.getFullYear() && wd.getMonth() === evDate.getMonth() && wd.getDate() === evDate.getDate(),
      );
      return col === dayIdx;
    });
  }

  function getAllDayForDay(dayIdx: number): WeekEvent[] {
    return DEMO_EVENTS.filter((e) => {
      if (!e.isAllDay) return false;
      const evDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + e.dayOffset);
      const col = weekDates.findIndex(
        (wd) => wd.getFullYear() === evDate.getFullYear() && wd.getMonth() === evDate.getMonth() && wd.getDate() === evDate.getDate(),
      );
      return col === dayIdx;
    });
  }

  const weekLabel = `${MONTHS_SHORT[weekDates[0].getMonth()]} ${weekDates[0].getDate()} - ${MONTHS_SHORT[weekDates[6].getMonth()]} ${weekDates[6].getDate()}, ${weekDates[6].getFullYear()}`;

  return (
    <div className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-7xl" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center">
              <CalendarBlank weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
                {weekLabel}
              </h1>
              <p className="text-xs text-primary-500 dark:text-primary-400">Week view</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={goToday}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-tertiary-500/10 text-tertiary-700 dark:text-tertiary-300 hover:bg-tertiary-500/20 active:scale-[0.98] transition-all duration-200"
            >
              Today
            </button>
            <button
              onClick={prevWeek}
              aria-label="Previous week"
              className="p-2 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800/50 text-primary-600 dark:text-primary-300 active:scale-[0.95] transition-all duration-200"
            >
              <CaretLeft weight="bold" className="w-4 h-4" />
            </button>
            <button
              onClick={nextWeek}
              aria-label="Next week"
              className="p-2 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800/50 text-primary-600 dark:text-primary-300 active:scale-[0.95] transition-all duration-200"
            >
              <CaretRight weight="bold" className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Week Grid Container */}
        <div className="rounded-2xl bg-white/60 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/50 dark:border-primary-800/40 overflow-hidden shadow-lg shadow-primary-900/5 dark:shadow-primary-950/20">
          {/* Day Headers */}
          <div className="grid grid-cols-[64px_repeat(7,1fr)] border-b border-primary-200/50 dark:border-primary-800/40">
            <div className="border-r border-primary-100/60 dark:border-primary-800/30" />
            {weekDates.map((date, i) => {
              const dayStr = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
              const isToday = dayStr === todayStr;
              const isWeekend = i === 0 || i === 6;
              return (
                <div
                  key={i}
                  className={cn(
                    "py-3 text-center border-r border-primary-100/60 dark:border-primary-800/30 last:border-r-0",
                    isWeekend && "bg-primary-50/50 dark:bg-primary-900/20",
                  )}
                >
                  <p className={cn(
                    "text-xs font-medium uppercase tracking-wider",
                    isWeekend ? "text-primary-400 dark:text-primary-600" : "text-primary-500 dark:text-primary-400",
                  )}>
                    {DAYS_SHORT[i]}
                  </p>
                  <p
                    className={cn(
                      "text-lg font-semibold mt-0.5",
                      isToday
                        ? "text-tertiary-600 dark:text-tertiary-400"
                        : "text-primary-800 dark:text-primary-200",
                    )}
                    style={isToday ? { animation: "todayGlow 3s ease-in-out infinite" } : undefined}
                  >
                    {date.getDate()}
                  </p>
                </div>
              );
            })}
          </div>

          {/* All Day Row */}
          <div className="grid grid-cols-[64px_repeat(7,1fr)] border-b border-primary-200/50 dark:border-primary-800/40 min-h-[36px]">
            <div className="flex items-center justify-center border-r border-primary-100/60 dark:border-primary-800/30">
              <Sun weight="regular" className="w-3.5 h-3.5 text-primary-400 dark:text-primary-500" />
            </div>
            {weekDates.map((_, i) => {
              const allDayEvents = getAllDayForDay(i);
              return (
                <div key={i} className="px-1 py-1 border-r border-primary-100/60 dark:border-primary-800/30 last:border-r-0 space-y-0.5">
                  {allDayEvents.map((ev) => {
                    const s = CATEGORY_STYLES[ev.category];
                    return (
                      <div
                        key={ev.id}
                        className={cn(
                          "rounded px-2 py-0.5 text-[10px] font-medium truncate",
                          s.bg, s.text,
                        )}
                      >
                        {ev.title}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {/* Time Grid */}
          <div
            ref={gridRef}
            className="overflow-y-auto overflow-x-auto"
            style={{ maxHeight: "calc(100vh - 280px)" }}
          >
            <div className="grid grid-cols-[64px_repeat(7,1fr)] relative" style={{ height: (HOUR_END - HOUR_START) * HOUR_HEIGHT }}>
              {/* Time labels + hour lines */}
              <div className="relative border-r border-primary-100/60 dark:border-primary-800/30">
                {Array.from({ length: HOUR_END - HOUR_START }).map((_, i) => (
                  <div
                    key={i}
                    className="absolute right-2 text-[10px] text-primary-400 dark:text-primary-500 font-medium tabular-nums"
                    style={{ top: i * HOUR_HEIGHT - 6 }}
                  >
                    {formatHour(HOUR_START + i)}
                  </div>
                ))}
              </div>

              {/* Day columns */}
              {weekDates.map((date, dayIdx) => {
                const dayStr = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
                const isToday = dayStr === todayStr;
                const isWeekend = dayIdx === 0 || dayIdx === 6;
                const dayEvents = getEventsForDay(dayIdx);

                // Simple overlap: sort and track columns
                const sorted = [...dayEvents].sort((a, b) => a.startHour - b.startHour);
                const columns: WeekEvent[][] = [];
                for (const ev of sorted) {
                  let placed = false;
                  for (const col of columns) {
                    const last = col[col.length - 1];
                    if (last.startHour + last.durationHours <= ev.startHour) {
                      col.push(ev);
                      placed = true;
                      break;
                    }
                  }
                  if (!placed) columns.push([ev]);
                }

                const eventColMap = new Map<string, { colIdx: number; totalCols: number }>();
                for (let c = 0; c < columns.length; c++) {
                  for (const ev of columns[c]) {
                    eventColMap.set(ev.id, { colIdx: c, totalCols: columns.length });
                  }
                }

                return (
                  <div
                    key={dayIdx}
                    className={cn(
                      "relative border-r border-primary-100/60 dark:border-primary-800/30 last:border-r-0",
                      isWeekend && "bg-primary-50/30 dark:bg-primary-900/10",
                      isToday && "bg-tertiary-50/30 dark:bg-tertiary-950/10",
                    )}
                  >
                    {/* Hour gridlines */}
                    {Array.from({ length: HOUR_END - HOUR_START }).map((_, i) => (
                      <React.Fragment key={i}>
                        <div
                          className="absolute inset-x-0 border-t border-primary-100/60 dark:border-primary-800/30"
                          style={{ top: i * HOUR_HEIGHT }}
                        />
                        <div
                          className="absolute inset-x-0 border-t border-dashed border-primary-100/30 dark:border-primary-800/20"
                          style={{ top: i * HOUR_HEIGHT + HOUR_HEIGHT / 2 }}
                        />
                      </React.Fragment>
                    ))}

                    {/* Current time indicator */}
                    {isToday && isCurrentWeek && nowTop >= 0 && nowTop <= (HOUR_END - HOUR_START) * HOUR_HEIGHT && (
                      <div
                        className="absolute inset-x-0 z-20 pointer-events-none"
                        style={{ top: nowTop, animation: `nowLine 3s ease-in-out infinite` }}
                      >
                        <div className="relative">
                          <div className="absolute -left-1.5 -top-1.5 w-3 h-3 rounded-full bg-error-500" />
                          <div className="h-[2px] bg-error-500" />
                        </div>
                      </div>
                    )}

                    {/* Events */}
                    {dayEvents.map((ev, evIdx) => {
                      const top = (ev.startHour - HOUR_START) * HOUR_HEIGHT;
                      const height = Math.max(ev.durationHours * HOUR_HEIGHT, 24);
                      const colInfo = eventColMap.get(ev.id);
                      const colIdx = colInfo?.colIdx ?? 0;
                      const totalCols = colInfo?.totalCols ?? 1;
                      const widthPct = 100 / totalCols;
                      const leftPct = colIdx * widthPct;

                      return (
                        <EventBlock
                          key={ev.id}
                          event={ev}
                          delay={100 + evIdx * 50}
                          style={{
                            top,
                            height,
                            left: `${leftPct}%`,
                            width: `${widthPct}%`,
                          }}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
