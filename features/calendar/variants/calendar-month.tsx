"use client";

import * as React from "react";
import {
  CalendarBlank,
  CaretLeft,
  CaretRight,
  Circle,
  X,
  Clock,
  MapPin,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type EventCategory = "meeting" | "deadline" | "personal";

interface CalendarEvent {
  id: string;
  title: string;
  time: string;
  category: EventCategory;
  location?: string;
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scalePop{0%{opacity:0;transform:scale(0.85)}100%{opacity:1;transform:scale(1)}}
@keyframes slideDown{0%{opacity:0;transform:translateY(-8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes todayPulse{0%,100%{box-shadow:0 0 0 0 var(--pulse-color,rgba(99,102,241,0.3))}50%{box-shadow:0 0 0 6px var(--pulse-color,rgba(99,102,241,0))}}`;

/* ------------------------------------------------------------------ */
/*  Category styling                                                   */
/* ------------------------------------------------------------------ */

const CATEGORY_STYLES: Record<EventCategory, { dot: string; bg: string; border: string; label: string }> = {
  meeting:  { dot: "bg-tertiary-500",  bg: "bg-tertiary-100 dark:bg-tertiary-900/40",  border: "border-l-tertiary-500",  label: "Meeting" },
  deadline: { dot: "bg-error-500",     bg: "bg-error-100 dark:bg-error-900/40",        border: "border-l-error-500",     label: "Deadline" },
  personal: { dot: "bg-secondary-500", bg: "bg-secondary-100 dark:bg-secondary-900/40", border: "border-l-secondary-500", label: "Personal" },
};

/* ------------------------------------------------------------------ */
/*  Demo data — relative to current date                               */
/* ------------------------------------------------------------------ */

function buildEvents(): Map<string, CalendarEvent[]> {
  const now = new Date();
  const map = new Map<string, CalendarEvent[]>();

  const add = (dayOffset: number, events: Omit<CalendarEvent, "id">[]) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    map.set(key, events.map((e, i) => ({ ...e, id: `${key}-${i}` })));
  };

  add(0, [
    { title: "Sprint Planning", time: "9:00 AM", category: "meeting", location: "Room 4A" },
    { title: "Design Review", time: "2:00 PM", category: "meeting" },
    { title: "Q2 Report Due", time: "5:00 PM", category: "deadline" },
  ]);
  add(1, [
    { title: "1:1 with Manager", time: "10:00 AM", category: "meeting" },
    { title: "Yoga Class", time: "6:30 PM", category: "personal" },
  ]);
  add(3, [
    { title: "Client Demo", time: "11:00 AM", category: "meeting", location: "Zoom" },
    { title: "API Spec Freeze", time: "EOD", category: "deadline" },
    { title: "Team Lunch", time: "12:30 PM", category: "personal" },
    { title: "Security Audit", time: "3:00 PM", category: "meeting" },
  ]);
  add(-2, [
    { title: "Retrospective", time: "4:00 PM", category: "meeting" },
  ]);
  add(-5, [
    { title: "Board Sync", time: "9:30 AM", category: "meeting" },
    { title: "Contract Renewal", time: "EOD", category: "deadline" },
  ]);
  add(7, [
    { title: "Hackathon Kickoff", time: "10:00 AM", category: "meeting", location: "Main Hall" },
    { title: "Dentist", time: "3:00 PM", category: "personal" },
  ]);
  add(10, [
    { title: "Release v3.0", time: "12:00 PM", category: "deadline" },
  ]);
  add(-8, [
    { title: "Workshop", time: "1:00 PM", category: "personal" },
  ]);

  return map;
}

const EVENTS = buildEvents();

function dateKey(y: number, m: number, d: number) {
  return `${y}-${m}-${d}`;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function getMonthGrid(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();

  const cells: { day: number; month: number; year: number; isCurrentMonth: boolean }[] = [];

  for (let i = firstDay - 1; i >= 0; i--) {
    const pm = month === 0 ? 11 : month - 1;
    const py = month === 0 ? year - 1 : year;
    cells.push({ day: daysInPrev - i, month: pm, year: py, isCurrentMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, month, year, isCurrentMonth: true });
  }
  const remaining = 7 - (cells.length % 7);
  if (remaining < 7) {
    const nm = month === 11 ? 0 : month + 1;
    const ny = month === 11 ? year + 1 : year;
    for (let d = 1; d <= remaining; d++) {
      cells.push({ day: d, month: nm, year: ny, isCurrentMonth: false });
    }
  }

  return cells;
}

/* ------------------------------------------------------------------ */
/*  Day Detail Panel                                                   */
/* ------------------------------------------------------------------ */

function DayDetail({
  date,
  events,
  onClose,
}: {
  date: Date;
  events: CalendarEvent[];
  onClose: () => void;
}) {
  return (
    <div
      className="mt-2 rounded-xl bg-white/80 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/50 dark:border-primary-800/40 p-4 shadow-lg shadow-primary-900/5 dark:shadow-primary-950/20"
      style={{ animation: `slideDown 0.35s ${SPRING} both` }}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-primary-900 dark:text-primary-50">
          {date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </h3>
        <button
          onClick={onClose}
          aria-label="Close day detail"
          className="p-1 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800/50 text-primary-500 dark:text-primary-400 transition-colors duration-200"
        >
          <X weight="bold" className="w-4 h-4" />
        </button>
      </div>
      {events.length === 0 ? (
        <p className="text-xs text-primary-400 dark:text-primary-500 italic">No events scheduled</p>
      ) : (
        <div className="space-y-2">
          {events.map((ev, i) => {
            const s = CATEGORY_STYLES[ev.category];
            return (
              <div
                key={ev.id}
                className={cn(
                  "flex items-start gap-3 p-2.5 rounded-lg border-l-2",
                  s.border,
                  s.bg,
                )}
                style={{ animation: `fadeInUp 0.3s ${SPRING} ${i * 60}ms both` }}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-primary-900 dark:text-primary-50 truncate">{ev.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Clock weight="regular" className="w-3 h-3 text-primary-400 dark:text-primary-500 flex-shrink-0" />
                    <span className="text-[11px] text-primary-500 dark:text-primary-400">{ev.time}</span>
                    {ev.location && (
                      <>
                        <MapPin weight="regular" className="w-3 h-3 text-primary-400 dark:text-primary-500 flex-shrink-0" />
                        <span className="text-[11px] text-primary-500 dark:text-primary-400">{ev.location}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function CalendarMonth() {
  const today = new Date();
  const [viewYear, setViewYear] = React.useState(today.getFullYear());
  const [viewMonth, setViewMonth] = React.useState(today.getMonth());
  const [selectedDay, setSelectedDay] = React.useState<string | null>(null);

  const cells = getMonthGrid(viewYear, viewMonth);
  const todayKey = dateKey(today.getFullYear(), today.getMonth(), today.getDate());

  const prevMonth = () => {
    setSelectedDay(null);
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  };

  const nextMonth = () => {
    setSelectedDay(null);
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  };

  const goToday = () => {
    setSelectedDay(null);
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
  };

  const MAX_DOTS = 3;

  return (
    <div className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-4xl" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center">
              <CalendarBlank weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
                {MONTHS[viewMonth]} {viewYear}
              </h1>
              <p className="text-xs text-primary-500 dark:text-primary-400">Month view</p>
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
              onClick={prevMonth}
              aria-label="Previous month"
              className="p-2 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800/50 text-primary-600 dark:text-primary-300 active:scale-[0.95] transition-all duration-200"
            >
              <CaretLeft weight="bold" className="w-4 h-4" />
            </button>
            <button
              onClick={nextMonth}
              aria-label="Next month"
              className="p-2 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800/50 text-primary-600 dark:text-primary-300 active:scale-[0.95] transition-all duration-200"
            >
              <CaretRight weight="bold" className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div
          role="grid"
          aria-label={`${MONTHS[viewMonth]} ${viewYear} calendar`}
          className="rounded-2xl bg-white/60 dark:bg-primary-900/30 backdrop-blur-sm border border-primary-200/50 dark:border-primary-800/40 overflow-hidden shadow-lg shadow-primary-900/5 dark:shadow-primary-950/20"
        >
          {/* Day headers */}
          <div role="row" className="grid grid-cols-7 border-b border-primary-200/50 dark:border-primary-800/40">
            {DAYS.map((day, i) => {
              const isWeekend = i === 0 || i === 6;
              return (
                <div
                  key={day}
                  role="columnheader"
                  className={cn(
                    "py-3 text-center text-xs font-semibold uppercase tracking-wider",
                    isWeekend
                      ? "text-primary-400 dark:text-primary-600"
                      : "text-primary-600 dark:text-primary-300",
                  )}
                >
                  {day}
                </div>
              );
            })}
          </div>

          {/* Week rows */}
          {Array.from({ length: Math.ceil(cells.length / 7) }).map((_, rowIdx) => (
            <div key={rowIdx} role="row" className="grid grid-cols-7 border-b border-primary-100/60 dark:border-primary-800/30 last:border-b-0">
              {cells.slice(rowIdx * 7, rowIdx * 7 + 7).map((cell, colIdx) => {
                const key = dateKey(cell.year, cell.month, cell.day);
                const isToday = key === todayKey;
                const isSelected = key === selectedDay;
                const isWeekend = colIdx === 0 || colIdx === 6;
                const dayEvents = EVENTS.get(key) || [];
                const overflowCount = dayEvents.length > MAX_DOTS ? dayEvents.length - MAX_DOTS : 0;

                return (
                  <button
                    key={`${cell.year}-${cell.month}-${cell.day}`}
                    role="gridcell"
                    aria-label={`${cell.day} ${MONTHS[cell.month]} ${cell.year}${dayEvents.length > 0 ? `, ${dayEvents.length} events` : ""}`}
                    onClick={() => setSelectedDay(isSelected ? null : key)}
                    className={cn(
                      "relative min-h-[80px] sm:min-h-[100px] p-2 text-left transition-all duration-200 group",
                      "hover:bg-primary-50/80 dark:hover:bg-primary-800/30",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-500 focus-visible:ring-inset",
                      !cell.isCurrentMonth && "opacity-40",
                      isWeekend && cell.isCurrentMonth && "bg-primary-50/50 dark:bg-primary-900/20",
                      isSelected && "bg-tertiary-50/60 dark:bg-tertiary-900/20",
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-medium transition-all duration-200",
                        isToday
                          ? "bg-tertiary-500 text-white font-bold shadow-md shadow-tertiary-500/30"
                          : "text-primary-700 dark:text-primary-200 group-hover:bg-primary-100 dark:group-hover:bg-primary-800/50",
                      )}
                      style={isToday ? { animation: "todayPulse 3s ease-in-out infinite" } : undefined}
                    >
                      {cell.day}
                    </span>

                    {/* Event dots / chips */}
                    <div className="mt-1 space-y-0.5">
                      {dayEvents.slice(0, MAX_DOTS).map((ev) => (
                        <div key={ev.id} className="hidden sm:flex items-center gap-1 group/chip">
                          <Circle weight="fill" className={cn("w-1.5 h-1.5 flex-shrink-0", CATEGORY_STYLES[ev.category].dot)} />
                          <span className="text-[10px] text-primary-600 dark:text-primary-400 truncate leading-tight">{ev.title}</span>
                        </div>
                      ))}
                      {/* Mobile: just dots */}
                      <div className="flex gap-0.5 sm:hidden">
                        {dayEvents.slice(0, 4).map((ev) => (
                          <Circle key={ev.id} weight="fill" className={cn("w-1.5 h-1.5", CATEGORY_STYLES[ev.category].dot)} />
                        ))}
                      </div>
                      {overflowCount > 0 && (
                        <span className="hidden sm:block text-[10px] text-primary-400 dark:text-primary-500 font-medium">+{overflowCount} more</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Day Detail Expansion */}
        {selectedDay && (() => {
          const parts = selectedDay.split("-").map(Number);
          const selDate = new Date(parts[0], parts[1], parts[2]);
          const events = EVENTS.get(selectedDay) || [];
          return (
            <DayDetail
              date={selDate}
              events={events}
              onClose={() => setSelectedDay(null)}
            />
          );
        })()}

        {/* Legend */}
        <div className="flex items-center gap-4 mt-4 px-1" style={{ animation: `fadeInUp 0.4s ${SPRING} 200ms both` }}>
          {(Object.entries(CATEGORY_STYLES) as [EventCategory, typeof CATEGORY_STYLES[EventCategory]][]).map(([cat, s]) => (
            <div key={cat} className="flex items-center gap-1.5">
              <Circle weight="fill" className={cn("w-2.5 h-2.5", s.dot)} />
              <span className="text-[11px] text-primary-500 dark:text-primary-400 capitalize">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
