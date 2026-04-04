"use client";

import * as React from "react";
import {
  CalendarBlank,
  Clock,
  MapPin,
  Users,
  VideoCamera,
  Funnel,
  ArrowRight,
  CalendarX,
  Circle,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type EventCategory = "meeting" | "deadline" | "personal";
type FilterOption = "all" | EventCategory;

interface Attendee {
  name: string;
  initials: string;
}

interface AgendaEvent {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  startTime: Date;
  endTime: Date;
  location?: string;
  joinLink?: string;
  attendees: Attendee[];
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInLeft{0%{opacity:0;transform:translateX(-12px)}100%{opacity:1;transform:translateX(0)}}
@keyframes scalePop{0%{opacity:0;transform:scale(0.9)}100%{opacity:1;transform:scale(1)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}`;

/* ------------------------------------------------------------------ */
/*  Category styling                                                   */
/* ------------------------------------------------------------------ */

const CATEGORY_STYLES: Record<EventCategory, { border: string; dot: string; bg: string; text: string; badge: string; label: string }> = {
  meeting:  { border: "border-l-tertiary-500",  dot: "bg-tertiary-500",  bg: "bg-tertiary-50 dark:bg-tertiary-900/20",  text: "text-tertiary-700 dark:text-tertiary-300",  badge: "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-700 dark:text-tertiary-300", label: "Meetings" },
  deadline: { border: "border-l-error-500",     dot: "bg-error-500",     bg: "bg-error-50 dark:bg-error-900/20",        text: "text-error-700 dark:text-error-300",        badge: "bg-error-100 dark:bg-error-900/40 text-error-700 dark:text-error-300",             label: "Deadlines" },
  personal: { border: "border-l-secondary-500", dot: "bg-secondary-500", bg: "bg-secondary-50 dark:bg-secondary-900/20", text: "text-secondary-700 dark:text-secondary-300", badge: "bg-secondary-100 dark:bg-secondary-900/40 text-secondary-700 dark:text-secondary-300", label: "Personal" },
};

const FILTER_OPTIONS: { value: FilterOption; label: string }[] = [
  { value: "all", label: "All" },
  { value: "meeting", label: "Meetings" },
  { value: "deadline", label: "Deadlines" },
  { value: "personal", label: "Personal" },
];

/* ------------------------------------------------------------------ */
/*  Demo data — relative to current time                               */
/* ------------------------------------------------------------------ */

function buildDemoEvents(): AgendaEvent[] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  function at(dayOffset: number, hour: number, min: number = 0): Date {
    return new Date(today.getFullYear(), today.getMonth(), today.getDate() + dayOffset, hour, min);
  }

  return [
    {
      id: "1", title: "Sprint Planning", description: "Review backlog items and estimate effort for the upcoming sprint. Discuss capacity and dependencies.",
      category: "meeting", startTime: at(0, now.getHours(), now.getMinutes() + 30), endTime: at(0, now.getHours() + 2, now.getMinutes() + 30),
      location: "Room 4A", joinLink: "https://meet.example.com/sprint",
      attendees: [{ name: "Amara Chen", initials: "AC" }, { name: "David Okafor", initials: "DO" }, { name: "Priya Sharma", initials: "PS" }],
    },
    {
      id: "2", title: "Design Review", description: "Present mockups for the new settings page and collect feedback from the team.",
      category: "meeting", startTime: at(0, 14, 0), endTime: at(0, 15, 0),
      location: "Zoom", joinLink: "https://zoom.example.com/design",
      attendees: [{ name: "Sofia Reyes", initials: "SR" }, { name: "Kai Nakamura", initials: "KN" }],
    },
    {
      id: "3", title: "Q2 Report Due", description: "Final quarterly report submission. All departments must have their sections completed.",
      category: "deadline", startTime: at(0, 17, 0), endTime: at(0, 17, 30),
      attendees: [],
    },
    {
      id: "4", title: "1:1 with Manager", description: "Weekly check-in to discuss progress, blockers, and career development goals.",
      category: "meeting", startTime: at(1, 10, 0), endTime: at(1, 10, 30),
      location: "Office 302",
      attendees: [{ name: "Marcus Johnson", initials: "MJ" }],
    },
    {
      id: "5", title: "Yoga Class", description: "Hatha yoga session at the wellness center. Bring your own mat.",
      category: "personal", startTime: at(1, 18, 30), endTime: at(1, 19, 30),
      location: "Wellness Center",
      attendees: [],
    },
    {
      id: "6", title: "Client Demo", description: "Present the prototype to Acme Corp stakeholders. Focus on the dashboard analytics feature.",
      category: "meeting", startTime: at(3, 11, 0), endTime: at(3, 12, 30),
      location: "Zoom", joinLink: "https://zoom.example.com/acme",
      attendees: [{ name: "Amara Chen", initials: "AC" }, { name: "David Okafor", initials: "DO" }, { name: "Priya Sharma", initials: "PS" }, { name: "Kai Nakamura", initials: "KN" }],
    },
    {
      id: "7", title: "API Spec Freeze", description: "No further changes to the v3 API specification after this deadline.",
      category: "deadline", startTime: at(3, 17, 0), endTime: at(3, 17, 30),
      attendees: [],
    },
    {
      id: "8", title: "Team Lunch", description: "Quarterly team outing at The Garden Bistro. Vegetarian options available.",
      category: "personal", startTime: at(3, 12, 30), endTime: at(3, 14, 0),
      location: "The Garden Bistro",
      attendees: [{ name: "Sofia Reyes", initials: "SR" }, { name: "Marcus Johnson", initials: "MJ" }],
    },
    {
      id: "9", title: "Hackathon Kickoff", description: "Internal hackathon starts. Teams have 48 hours to build and present their projects.",
      category: "meeting", startTime: at(7, 10, 0), endTime: at(7, 12, 0),
      location: "Main Hall", joinLink: "https://meet.example.com/hackathon",
      attendees: [{ name: "Amara Chen", initials: "AC" }, { name: "David Okafor", initials: "DO" }],
    },
    {
      id: "10", title: "Dentist Appointment", description: "Regular checkup and cleaning at Dr. Park's office.",
      category: "personal", startTime: at(7, 15, 0), endTime: at(7, 16, 0),
      location: "123 Health Ave",
      attendees: [],
    },
  ];
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatTime(d: Date): string {
  const hours = d.getHours();
  const minutes = d.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  const h = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
  return `${h}:${minutes.toString().padStart(2, "0")} ${ampm}`;
}

function getRelativeLabel(eventStart: Date, now: Date): string | null {
  const diffMs = eventStart.getTime() - now.getTime();
  if (diffMs < 0) return null;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 60) return `In ${diffMin} min`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `In ${diffHr} hr${diffHr > 1 ? "s" : ""}`;
  return null;
}

function getDateGroupLabel(date: Date, today: Date): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diff = Math.round((d.getTime() - t.getTime()) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

function dateKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

/* ------------------------------------------------------------------ */
/*  Event Card                                                         */
/* ------------------------------------------------------------------ */

function EventCard({ event, delay, now }: { event: AgendaEvent; delay: number; now: Date }) {
  const [hovered, setHovered] = React.useState(false);
  const s = CATEGORY_STYLES[event.category];
  const relLabel = getRelativeLabel(event.startTime, now);

  return (
    <div
      className={cn(
        "relative rounded-xl border-l-[3px] bg-white/70 dark:bg-primary-900/40 backdrop-blur-sm",
        "border border-primary-200/50 dark:border-primary-800/40 p-4",
        "transition-all duration-300 cursor-pointer",
        "hover:shadow-lg hover:shadow-primary-900/5 dark:hover:shadow-primary-950/20",
        "hover:-translate-y-0.5",
        "active:scale-[0.98]",
        s.border,
      )}
      style={{ animation: `fadeInLeft 0.4s ${SPRING} ${delay}ms both` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {/* Title + Badge */}
          <div className="flex items-center gap-2 mb-1.5">
            <h3 className="text-sm font-semibold text-primary-900 dark:text-primary-50 truncate">{event.title}</h3>
            {relLabel && (
              <span className={cn("flex-shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold", s.badge)}>
                {relLabel}
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-xs text-primary-600 dark:text-primary-400 leading-relaxed line-clamp-2 mb-2">
            {event.description}
          </p>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1">
              <Clock weight="regular" className="w-3.5 h-3.5 text-primary-400 dark:text-primary-500" />
              <span className="text-[11px] text-primary-500 dark:text-primary-400 tabular-nums">
                {formatTime(event.startTime)} - {formatTime(event.endTime)}
              </span>
            </div>
            {event.location && (
              <div className="flex items-center gap-1">
                <MapPin weight="regular" className="w-3.5 h-3.5 text-primary-400 dark:text-primary-500" />
                <span className="text-[11px] text-primary-500 dark:text-primary-400">{event.location}</span>
              </div>
            )}
            {event.attendees.length > 0 && (
              <div className="flex items-center gap-1">
                <Users weight="regular" className="w-3.5 h-3.5 text-primary-400 dark:text-primary-500" />
                <div className="flex -space-x-1.5">
                  {event.attendees.slice(0, 3).map((a) => (
                    <div
                      key={a.initials}
                      className="w-5 h-5 rounded-full bg-primary-200 dark:bg-primary-700 border-2 border-white dark:border-primary-900 flex items-center justify-center"
                      title={a.name}
                    >
                      <span className="text-[8px] font-bold text-primary-600 dark:text-primary-300">{a.initials}</span>
                    </div>
                  ))}
                  {event.attendees.length > 3 && (
                    <div className="w-5 h-5 rounded-full bg-primary-100 dark:bg-primary-800 border-2 border-white dark:border-primary-900 flex items-center justify-center">
                      <span className="text-[8px] font-bold text-primary-500 dark:text-primary-400">+{event.attendees.length - 3}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Hover action */}
        <div
          className={cn(
            "flex-shrink-0 transition-all duration-200",
            hovered ? "opacity-100 translate-x-0" : "opacity-0 translate-x-2",
          )}
        >
          {event.joinLink ? (
            <a
              href={event.joinLink}
              onClick={(e) => e.preventDefault()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-tertiary-500/10 text-tertiary-700 dark:text-tertiary-300 text-[11px] font-medium hover:bg-tertiary-500/20 transition-colors duration-200"
              aria-label={`Join ${event.title}`}
            >
              <VideoCamera weight="fill" className="w-3.5 h-3.5" />
              Join
            </a>
          ) : (
            <button
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary-100 dark:bg-primary-800/50 text-primary-600 dark:text-primary-300 text-[11px] font-medium hover:bg-primary-200 dark:hover:bg-primary-800 transition-colors duration-200"
              aria-label={`View details for ${event.title}`}
            >
              Details
              <ArrowRight weight="bold" className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Empty State                                                        */
/* ------------------------------------------------------------------ */

function EmptyState() {
  return (
    <div
      className="flex flex-col items-center justify-center py-16 px-4"
      style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
    >
      <div className="w-16 h-16 rounded-2xl bg-primary-100 dark:bg-primary-800/40 flex items-center justify-center mb-4">
        <CalendarX weight="duotone" className="w-8 h-8 text-primary-400 dark:text-primary-500" />
      </div>
      <h3 className="text-sm font-semibold text-primary-700 dark:text-primary-300 mb-1">No upcoming events</h3>
      <p className="text-xs text-primary-400 dark:text-primary-500 text-center max-w-xs">
        Your schedule is clear. Time to plan something or take a well-deserved break.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function CalendarAgenda() {
  const now = new Date();
  const allEvents = React.useMemo(() => buildDemoEvents(), []);
  const [filter, setFilter] = React.useState<FilterOption>("all");

  const filtered = filter === "all" ? allEvents : allEvents.filter((e) => e.category === filter);

  // Group by date
  const grouped = React.useMemo(() => {
    const groups = new Map<string, { label: string; date: Date; events: AgendaEvent[] }>();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    for (const ev of filtered) {
      const key = dateKey(ev.startTime);
      if (!groups.has(key)) {
        const evDate = new Date(ev.startTime.getFullYear(), ev.startTime.getMonth(), ev.startTime.getDate());
        groups.set(key, { label: getDateGroupLabel(ev.startTime, today), date: evDate, events: [] });
      }
      groups.get(key)!.events.push(ev);
    }

    // Sort groups by date, then events within each group by time
    const sorted = [...groups.values()].sort((a, b) => a.date.getTime() - b.date.getTime());
    for (const g of sorted) {
      g.events.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
    }
    return sorted;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered]);

  let globalDelay = 0;

  return (
    <div className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-2xl" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center">
              <CalendarBlank weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
                Agenda
              </h1>
              <p className="text-xs text-primary-500 dark:text-primary-400">
                {filtered.length} upcoming event{filtered.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <Funnel weight="duotone" className="w-5 h-5 text-primary-400 dark:text-primary-500" />
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-2 mb-6" style={{ animation: `fadeInUp 0.4s ${SPRING} 100ms both` }}>
          {FILTER_OPTIONS.map((opt) => {
            const isActive = filter === opt.value;
            const catStyle = opt.value !== "all" ? CATEGORY_STYLES[opt.value] : null;
            return (
              <button
                key={opt.value}
                onClick={() => setFilter(opt.value)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 active:scale-[0.96]",
                  isActive
                    ? "bg-tertiary-500 text-white shadow-md shadow-tertiary-500/20"
                    : "bg-white/70 dark:bg-primary-900/40 text-primary-600 dark:text-primary-300 border border-primary-200/50 dark:border-primary-800/40 hover:bg-primary-100 dark:hover:bg-primary-800/50",
                )}
                aria-pressed={isActive}
              >
                {catStyle && (
                  <Circle weight="fill" className={cn("w-2 h-2", isActive ? "text-white" : catStyle.dot.replace("bg-", "text-"))} />
                )}
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Event List */}
        {grouped.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-6">
            {grouped.map((group) => (
              <div key={group.label}>
                {/* Date label */}
                <div
                  className="flex items-center gap-3 mb-3"
                  style={{ animation: `fadeInUp 0.3s ${SPRING} ${globalDelay++ * 40 + 150}ms both` }}
                >
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary-500 dark:text-primary-400">
                    {group.label}
                  </span>
                  <div className="flex-1 h-px bg-primary-200/50 dark:bg-primary-800/40" />
                </div>

                {/* Events */}
                <div className="space-y-3">
                  {group.events.map((event) => {
                    const d = globalDelay++ * 40 + 200;
                    return <EventCard key={event.id} event={event} delay={d} now={now} />;
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
