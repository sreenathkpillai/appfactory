"use client";

import * as React from "react";
import {
  Gear,
  Plus,
  PaperPlaneTilt,
  CalendarBlank,
  Users,
  ChartLineUp,
  CaretDown,
  CheckCircle,
  Warning,
  XCircle,
  Wrench,
  Trash,
  PencilSimple,
  Clock,
  ShieldCheck,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type ServiceStatus = "operational" | "degraded" | "outage" | "maintenance";
type Severity = "critical" | "major" | "minor";

interface ManagedService {
  id: string;
  name: string;
  status: ServiceStatus;
}

interface ActiveIncident {
  id: string;
  title: string;
  severity: Severity;
  status: string;
  affectedServices: string[];
  createdAt: string;
}

interface MaintenanceWindow {
  id: string;
  title: string;
  scheduledStart: string;
  scheduledEnd: string;
  affectedServices: string[];
  description: string;
}

/* ------------------------------------------------------------------ */
/*  Animation                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}`;

/* ------------------------------------------------------------------ */
/*  Status configs                                                     */
/* ------------------------------------------------------------------ */

const STATUS_OPTIONS: { value: ServiceStatus; label: string; icon: typeof CheckCircle; dot: string }[] = [
  { value: "operational", label: "Operational", icon: CheckCircle, dot: "bg-success-500" },
  { value: "degraded", label: "Degraded", icon: Warning, dot: "bg-warning-500" },
  { value: "outage", label: "Outage", icon: XCircle, dot: "bg-error-500" },
  { value: "maintenance", label: "Maintenance", icon: Wrench, dot: "bg-primary-500" },
];

const SEVERITY_OPTIONS: { value: Severity; label: string; bg: string; text: string }[] = [
  { value: "critical", label: "Critical", bg: "bg-error-100 dark:bg-error-900/40", text: "text-error-700 dark:text-error-300" },
  { value: "major", label: "Major", bg: "bg-warning-100 dark:bg-warning-900/40", text: "text-warning-700 dark:text-warning-300" },
  { value: "minor", label: "Minor", bg: "bg-primary-100 dark:bg-primary-900/40", text: "text-primary-700 dark:text-primary-300" },
];

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const INITIAL_SERVICES: ManagedService[] = [
  { id: "api", name: "API", status: "operational" },
  { id: "dashboard", name: "Dashboard", status: "operational" },
  { id: "auth", name: "Authentication", status: "degraded" },
  { id: "database", name: "Database", status: "operational" },
  { id: "cdn", name: "CDN", status: "operational" },
  { id: "email", name: "Email", status: "operational" },
];

const INITIAL_INCIDENTS: ActiveIncident[] = [
  {
    id: "inc-101",
    title: "Elevated auth error rates",
    severity: "major",
    status: "monitoring",
    affectedServices: ["auth", "dashboard"],
    createdAt: "2026-04-04T12:30:00Z",
  },
];

const INITIAL_MAINTENANCE: MaintenanceWindow[] = [
  {
    id: "mnt-1",
    title: "Database migration — schema v4.2",
    scheduledStart: "2026-04-07T02:00:00Z",
    scheduledEnd: "2026-04-07T04:00:00Z",
    affectedServices: ["database", "api"],
    description: "Rolling migration of primary database schema. Expect brief read-only periods.",
  },
  {
    id: "mnt-2",
    title: "CDN edge node upgrade",
    scheduledStart: "2026-04-10T06:00:00Z",
    scheduledEnd: "2026-04-10T07:00:00Z",
    affectedServices: ["cdn"],
    description: "Upgrading edge nodes to latest TLS configuration. Minimal impact expected.",
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function StatusDropdown({ value, onChange }: { value: ServiceStatus; onChange: (v: ServiceStatus) => void }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const current = STATUS_OPTIONS.find((o) => o.value === value) ?? STATUS_OPTIONS[0];

  React.useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium border",
          "border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-800",
          "hover:bg-secondary-50 dark:hover:bg-secondary-750 transition-colors",
          "active:scale-[0.98]"
        )}
        style={{ transitionTimingFunction: SPRING }}
      >
        <span className={cn("h-2 w-2 rounded-full", current.dot)} />
        <span className="text-secondary-700 dark:text-secondary-200">{current.label}</span>
        <CaretDown className="h-3 w-3 text-secondary-400" />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 z-10 w-40 rounded-lg border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-800 shadow-lg shadow-secondary-200/50 dark:shadow-secondary-950/50 py-1">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => { onChange(opt.value); setOpen(false); }}
              className={cn(
                "w-full flex items-center gap-2 px-3 py-1.5 text-xs text-left",
                "hover:bg-secondary-50 dark:hover:bg-secondary-750 transition-colors",
                opt.value === value && "bg-secondary-50 dark:bg-secondary-750"
              )}
            >
              <span className={cn("h-2 w-2 rounded-full", opt.dot)} />
              <span className="text-secondary-700 dark:text-secondary-200">{opt.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SectionCard({ title, icon: Icon, children, delay = 0 }: { title: string; icon: typeof Gear; children: React.ReactNode; delay?: number }) {
  return (
    <div
      className="rounded-xl border border-secondary-200 dark:border-secondary-800 bg-white dark:bg-secondary-900/60 shadow-sm shadow-secondary-200/50 dark:shadow-secondary-900/50 overflow-hidden"
      style={{ animation: `fadeInUp 0.4s ${SPRING} ${delay}ms both` }}
    >
      <div className="flex items-center gap-2 px-5 py-3.5 border-b border-secondary-100 dark:border-secondary-800">
        <Icon weight="duotone" className="h-4.5 w-4.5 text-primary-600 dark:text-primary-400" />
        <h2 className="text-sm font-semibold text-secondary-900 dark:text-secondary-100">{title}</h2>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function StatusAdmin() {
  const [services, setServices] = React.useState<ManagedService[]>(INITIAL_SERVICES);
  const [incidents] = React.useState<ActiveIncident[]>(INITIAL_INCIDENTS);
  const [maintenance] = React.useState<MaintenanceWindow[]>(INITIAL_MAINTENANCE);

  /* Incident form state */
  const [incTitle, setIncTitle] = React.useState("");
  const [incSeverity, setIncSeverity] = React.useState<Severity>("major");
  const [incServices, setIncServices] = React.useState<string[]>([]);
  const [incMessage, setIncMessage] = React.useState("");

  /* Update form state */
  const [updateStatus, setUpdateStatus] = React.useState("monitoring");
  const [updateMessage, setUpdateMessage] = React.useState("");

  /* SLA */
  const currentUptime = 99.94;
  const targetUptime = 99.95;
  const slaGap = currentUptime - targetUptime;

  function handleServiceStatusChange(id: string, status: ServiceStatus) {
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
  }

  function toggleIncidentService(id: string) {
    setIncServices((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
  }

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950" data-testid="status-page">
      <style>{KF}</style>

      {/* Header */}
      <header className="border-b border-secondary-200 dark:border-secondary-800 bg-white/80 dark:bg-secondary-900/80 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Gear weight="duotone" className="h-7 w-7 text-primary-600 dark:text-primary-400" />
            <h1 className="text-xl font-semibold text-secondary-900 dark:text-secondary-100">Status Admin</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-lg bg-tertiary-50 dark:bg-tertiary-950/40 px-3 py-1.5 border border-tertiary-200 dark:border-tertiary-800">
              <Users weight="duotone" className="h-4 w-4 text-tertiary-600 dark:text-tertiary-400" />
              <span className="text-xs font-medium text-tertiary-700 dark:text-tertiary-300">1,247 subscribers</span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 space-y-6">
        {/* Uptime SLA Tracker */}
        <div
          className={cn(
            "rounded-xl p-5 flex items-center justify-between border",
            slaGap >= 0
              ? "bg-success-50 dark:bg-success-950/40 border-success-200 dark:border-success-800"
              : "bg-warning-50 dark:bg-warning-950/40 border-warning-200 dark:border-warning-800"
          )}
          style={{ animation: `fadeInUp 0.4s ${SPRING} both` }}
        >
          <div className="flex items-center gap-3">
            <ShieldCheck weight="duotone" className={cn("h-8 w-8", slaGap >= 0 ? "text-success-600 dark:text-success-400" : "text-warning-600 dark:text-warning-400")} />
            <div>
              <p className="text-sm font-semibold text-secondary-900 dark:text-secondary-100">Uptime SLA — April 2026</p>
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">Target: {targetUptime}% uptime</p>
            </div>
          </div>
          <div className="text-right">
            <p className={cn("text-2xl font-bold tabular-nums", slaGap >= 0 ? "text-success-700 dark:text-success-300" : "text-warning-700 dark:text-warning-300")}>
              {currentUptime}%
            </p>
            <p className={cn("text-xs font-medium", slaGap >= 0 ? "text-success-600 dark:text-success-400" : "text-warning-600 dark:text-warning-400")}>
              {slaGap >= 0 ? `+${slaGap.toFixed(2)}% above target` : `${slaGap.toFixed(2)}% below target`}
            </p>
          </div>
        </div>

        {/* Service Management */}
        <SectionCard title="Service Management" icon={ChartLineUp} delay={60}>
          <div className="space-y-2">
            {services.map((svc, idx) => {
              const cfg = STATUS_OPTIONS.find((o) => o.value === svc.status) ?? STATUS_OPTIONS[0];
              return (
                <div
                  key={svc.id}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-4 py-3",
                    "border border-secondary-100 dark:border-secondary-800",
                    "hover:bg-secondary-50 dark:hover:bg-secondary-800/50 transition-colors duration-200"
                  )}
                  style={{ animation: `fadeInUp 0.3s ${SPRING} ${(idx + 1) * 40}ms both` }}
                >
                  <div className="flex items-center gap-3">
                    <span className={cn("h-2.5 w-2.5 rounded-full", cfg.dot)} />
                    <span className="text-sm font-medium text-secondary-800 dark:text-secondary-200">{svc.name}</span>
                  </div>
                  <StatusDropdown value={svc.status} onChange={(v) => handleServiceStatusChange(svc.id, v)} />
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* Create Incident */}
        <SectionCard title="Create Incident" icon={Plus} delay={120}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-secondary-600 dark:text-secondary-400 mb-1.5">Title</label>
              <input
                value={incTitle}
                onChange={(e) => setIncTitle(e.target.value)}
                placeholder="Brief description of the incident"
                className={cn(
                  "w-full rounded-lg border border-secondary-200 dark:border-secondary-700 px-3 py-2 text-sm",
                  "bg-white dark:bg-secondary-800 text-secondary-900 dark:text-secondary-100",
                  "placeholder:text-secondary-400 dark:placeholder:text-secondary-500",
                  "focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-400 dark:focus:border-primary-500",
                  "transition-all duration-200"
                )}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-secondary-600 dark:text-secondary-400 mb-1.5">Severity</label>
              <div className="flex gap-2">
                {SEVERITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setIncSeverity(opt.value)}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-medium border transition-all duration-200 active:scale-[0.98]",
                      incSeverity === opt.value
                        ? cn(opt.bg, opt.text, "border-transparent ring-2 ring-primary-500/30")
                        : "border-secondary-200 dark:border-secondary-700 text-secondary-500 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-800"
                    )}
                    style={{ transitionTimingFunction: SPRING }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-secondary-600 dark:text-secondary-400 mb-1.5">Affected Services</label>
              <div className="flex flex-wrap gap-2">
                {services.map((svc) => (
                  <button
                    key={svc.id}
                    onClick={() => toggleIncidentService(svc.id)}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-medium border transition-all duration-200 active:scale-[0.98]",
                      incServices.includes(svc.id)
                        ? "bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 border-primary-300 dark:border-primary-700"
                        : "border-secondary-200 dark:border-secondary-700 text-secondary-500 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-800"
                    )}
                    style={{ transitionTimingFunction: SPRING }}
                  >
                    {svc.name}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-secondary-600 dark:text-secondary-400 mb-1.5">Initial Message</label>
              <textarea
                value={incMessage}
                onChange={(e) => setIncMessage(e.target.value)}
                rows={3}
                placeholder="Describe what's happening and current impact..."
                className={cn(
                  "w-full rounded-lg border border-secondary-200 dark:border-secondary-700 px-3 py-2 text-sm resize-none",
                  "bg-white dark:bg-secondary-800 text-secondary-900 dark:text-secondary-100",
                  "placeholder:text-secondary-400 dark:placeholder:text-secondary-500",
                  "focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-400 dark:focus:border-primary-500",
                  "transition-all duration-200"
                )}
              />
            </div>
            <button
              className={cn(
                "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium",
                "bg-error-600 dark:bg-error-500 text-white",
                "hover:bg-error-700 dark:hover:bg-error-400 shadow-md shadow-error-500/20 dark:shadow-error-400/10",
                "transition-all duration-300 active:scale-[0.98]"
              )}
              style={{ transitionTimingFunction: SPRING }}
            >
              <Plus weight="bold" className="h-4 w-4" />
              Create Incident
            </button>
          </div>
        </SectionCard>

        {/* Active Incident Management */}
        {incidents.length > 0 && (
          <SectionCard title="Active Incident Management" icon={PencilSimple} delay={180}>
            {incidents.map((inc) => {
              const sevOpt = SEVERITY_OPTIONS.find((s) => s.value === inc.severity) ?? SEVERITY_OPTIONS[1];
              return (
                <div key={inc.id} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">{inc.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={cn("text-[11px] font-medium px-2 py-0.5 rounded-full", sevOpt.bg, sevOpt.text)}>{sevOpt.label}</span>
                        <span className="text-[11px] text-secondary-400 dark:text-secondary-500">{inc.affectedServices.join(", ")}</span>
                      </div>
                    </div>
                    <span className="text-xs text-secondary-400 dark:text-secondary-500 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDateTime(inc.createdAt)}
                    </span>
                  </div>
                  <div className="border-t border-secondary-100 dark:border-secondary-800 pt-4 space-y-3">
                    <label className="block text-xs font-medium text-secondary-600 dark:text-secondary-400">Post Update</label>
                    <div className="flex gap-2">
                      {(["investigating", "identified", "monitoring", "resolved"] as const).map((st) => (
                        <button
                          key={st}
                          onClick={() => setUpdateStatus(st)}
                          className={cn(
                            "rounded-lg px-3 py-1.5 text-xs font-medium border capitalize transition-all duration-200 active:scale-[0.98]",
                            updateStatus === st
                              ? "bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 border-primary-300 dark:border-primary-700"
                              : "border-secondary-200 dark:border-secondary-700 text-secondary-500 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-800"
                          )}
                          style={{ transitionTimingFunction: SPRING }}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={updateMessage}
                      onChange={(e) => setUpdateMessage(e.target.value)}
                      rows={2}
                      placeholder="Update message for subscribers..."
                      className={cn(
                        "w-full rounded-lg border border-secondary-200 dark:border-secondary-700 px-3 py-2 text-sm resize-none",
                        "bg-white dark:bg-secondary-800 text-secondary-900 dark:text-secondary-100",
                        "placeholder:text-secondary-400 dark:placeholder:text-secondary-500",
                        "focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-400 dark:focus:border-primary-500",
                        "transition-all duration-200"
                      )}
                    />
                    <button
                      className={cn(
                        "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium",
                        "bg-primary-600 dark:bg-primary-500 text-white",
                        "hover:bg-primary-700 dark:hover:bg-primary-400 shadow-md shadow-primary-500/20 dark:shadow-primary-400/10",
                        "transition-all duration-300 active:scale-[0.98]"
                      )}
                      style={{ transitionTimingFunction: SPRING }}
                    >
                      <PaperPlaneTilt weight="bold" className="h-4 w-4" />
                      Post Update
                    </button>
                  </div>
                </div>
              );
            })}
          </SectionCard>
        )}

        {/* Scheduled Maintenance */}
        <SectionCard title="Scheduled Maintenance" icon={CalendarBlank} delay={240}>
          <div className="space-y-3">
            {maintenance.map((mnt, idx) => (
              <div
                key={mnt.id}
                className={cn(
                  "rounded-lg border border-secondary-100 dark:border-secondary-800 p-4",
                  "hover:bg-secondary-50 dark:hover:bg-secondary-800/50 transition-colors duration-200"
                )}
                style={{ animation: `fadeInUp 0.3s ${SPRING} ${idx * 40}ms both` }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">{mnt.title}</p>
                    <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">{mnt.description}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-[11px] text-secondary-400 dark:text-secondary-500 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDateTime(mnt.scheduledStart)} — {formatDateTime(mnt.scheduledEnd)}
                      </span>
                      <span className="text-[11px] text-primary-600 dark:text-primary-400 font-medium">
                        {mnt.affectedServices.map((s) => services.find((sv) => sv.id === s)?.name ?? s).join(", ")}
                      </span>
                    </div>
                  </div>
                  <button className="p-1.5 rounded-lg hover:bg-error-50 dark:hover:bg-error-950/40 text-secondary-400 hover:text-error-500 transition-colors">
                    <Trash className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
            <button
              className={cn(
                "w-full flex items-center justify-center gap-2 rounded-lg border-2 border-dashed",
                "border-secondary-200 dark:border-secondary-700 py-3 text-sm font-medium",
                "text-secondary-500 dark:text-secondary-400",
                "hover:border-primary-300 dark:hover:border-primary-600 hover:text-primary-600 dark:hover:text-primary-400",
                "transition-all duration-300 active:scale-[0.98]"
              )}
              style={{ transitionTimingFunction: SPRING }}
            >
              <Plus weight="bold" className="h-4 w-4" />
              Create Maintenance Window
            </button>
          </div>
        </SectionCard>
      </main>
    </div>
  );
}
