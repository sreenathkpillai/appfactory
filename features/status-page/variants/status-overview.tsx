"use client";

import * as React from "react";
import {
  Heartbeat,
  CheckCircle,
  Warning,
  XCircle,
  Wrench,
  Bell,
  ArrowClockwise,
  CaretDown,
  CaretUp,
  Clock,
  Globe,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type ServiceStatus = "operational" | "degraded" | "outage" | "maintenance";

interface UptimeDay {
  date: string;
  status: ServiceStatus;
}

interface Service {
  id: string;
  name: string;
  description: string;
  status: ServiceStatus;
  uptimePercent: number;
  uptimeHistory: UptimeDay[];
}

interface IncidentUpdate {
  id: string;
  timestamp: string;
  status: string;
  message: string;
}

interface Incident {
  id: string;
  title: string;
  status: "investigating" | "identified" | "monitoring" | "resolved";
  severity: "critical" | "major" | "minor";
  affectedServices: string[];
  updates: IncidentUpdate[];
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}
@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`;

/* ------------------------------------------------------------------ */
/*  Status styling                                                     */
/* ------------------------------------------------------------------ */

const STATUS_CONFIG: Record<
  ServiceStatus,
  { icon: typeof CheckCircle; label: string; dot: string; bg: string; text: string; bar: string }
> = {
  operational: {
    icon: CheckCircle,
    label: "Operational",
    dot: "bg-success-500",
    bg: "bg-success-50 dark:bg-success-950/40",
    text: "text-success-700 dark:text-success-300",
    bar: "bg-success-400 dark:bg-success-500",
  },
  degraded: {
    icon: Warning,
    label: "Degraded Performance",
    dot: "bg-warning-500",
    bg: "bg-warning-50 dark:bg-warning-950/40",
    text: "text-warning-700 dark:text-warning-300",
    bar: "bg-warning-400 dark:bg-warning-500",
  },
  outage: {
    icon: XCircle,
    label: "Major Outage",
    dot: "bg-error-500",
    bg: "bg-error-50 dark:bg-error-950/40",
    text: "text-error-700 dark:text-error-300",
    bar: "bg-error-400 dark:bg-error-500",
  },
  maintenance: {
    icon: Wrench,
    label: "Under Maintenance",
    dot: "bg-primary-500",
    bg: "bg-primary-50 dark:bg-primary-950/40",
    text: "text-primary-700 dark:text-primary-300",
    bar: "bg-primary-400 dark:bg-primary-500",
  },
};

const INCIDENT_STATUS_STYLES: Record<string, { bg: string; text: string }> = {
  investigating: { bg: "bg-error-100 dark:bg-error-900/40", text: "text-error-700 dark:text-error-300" },
  identified: { bg: "bg-warning-100 dark:bg-warning-900/40", text: "text-warning-700 dark:text-warning-300" },
  monitoring: { bg: "bg-primary-100 dark:bg-primary-900/40", text: "text-primary-700 dark:text-primary-300" },
  resolved: { bg: "bg-success-100 dark:bg-success-900/40", text: "text-success-700 dark:text-success-300" },
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

function generateUptimeHistory(bias: ServiceStatus = "operational"): UptimeDay[] {
  const days: UptimeDay[] = [];
  const statuses: ServiceStatus[] = ["operational", "degraded", "outage", "maintenance"];
  for (let i = 89; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    let status: ServiceStatus = "operational";
    if (bias === "degraded" && i >= 3 && i <= 5) status = "degraded";
    else if (bias === "outage" && i === 12) status = "outage";
    else if (bias === "maintenance" && i === 20) status = "maintenance";
    else if (Math.random() < 0.03) status = statuses[Math.floor(Math.random() * 4)];
    days.push({ date: d.toISOString().split("T")[0], status });
  }
  return days;
}

const SERVICES: Service[] = [
  { id: "api", name: "API", description: "Core REST & GraphQL endpoints", status: "operational", uptimePercent: 99.98, uptimeHistory: generateUptimeHistory() },
  { id: "dashboard", name: "Dashboard", description: "Web application interface", status: "operational", uptimePercent: 99.95, uptimeHistory: generateUptimeHistory() },
  { id: "auth", name: "Authentication", description: "Login, SSO, and session management", status: "degraded", uptimePercent: 99.87, uptimeHistory: generateUptimeHistory("degraded") },
  { id: "database", name: "Database", description: "Primary data store and replicas", status: "operational", uptimePercent: 99.99, uptimeHistory: generateUptimeHistory() },
  { id: "cdn", name: "CDN", description: "Static asset delivery network", status: "operational", uptimePercent: 99.97, uptimeHistory: generateUptimeHistory() },
  { id: "email", name: "Email", description: "Transactional email delivery", status: "operational", uptimePercent: 99.91, uptimeHistory: generateUptimeHistory("maintenance") },
];

const INCIDENTS: Incident[] = [
  {
    id: "inc-1",
    title: "Elevated authentication latency",
    status: "monitoring",
    severity: "minor",
    affectedServices: ["auth"],
    updates: [
      { id: "u3", timestamp: "2026-04-04T14:30:00Z", status: "Monitoring", message: "A fix has been deployed. We are monitoring for recovery." },
      { id: "u2", timestamp: "2026-04-04T13:45:00Z", status: "Identified", message: "Root cause identified as a misconfigured rate limiter on the auth proxy." },
      { id: "u1", timestamp: "2026-04-04T13:15:00Z", status: "Investigating", message: "We are investigating reports of slow login times." },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function getOverallStatus(services: Service[]): { status: ServiceStatus; label: string } {
  if (services.some((s) => s.status === "outage")) return { status: "outage", label: "Major System Outage" };
  if (services.some((s) => s.status === "degraded")) return { status: "degraded", label: "Partial System Degradation" };
  if (services.some((s) => s.status === "maintenance")) return { status: "maintenance", label: "Scheduled Maintenance in Progress" };
  return { status: "operational", label: "All Systems Operational" };
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function StatusOverview() {
  const [subscribed, setSubscribed] = React.useState(false);
  const [expandedIncident, setExpandedIncident] = React.useState<string | null>(INCIDENTS[0]?.id ?? null);
  const [lastChecked, setLastChecked] = React.useState(new Date());
  const [refreshing, setRefreshing] = React.useState(false);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setRefreshing(true);
      setTimeout(() => {
        setLastChecked(new Date());
        setRefreshing(false);
      }, 600);
    }, 30_000);
    return () => clearInterval(interval);
  }, []);

  const overall = getOverallStatus(SERVICES);
  const overallCfg = STATUS_CONFIG[overall.status];
  const OverallIcon = overallCfg.icon;

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950" data-testid="status-page">
      <style>{KF}</style>

      {/* Header */}
      <header className="border-b border-secondary-200 dark:border-secondary-800 bg-white/80 dark:bg-secondary-900/80 backdrop-blur-md">
        <div className="mx-auto max-w-3xl px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Heartbeat weight="duotone" className="h-7 w-7 text-primary-600 dark:text-primary-400" />
            <h1 className="text-xl font-semibold text-secondary-900 dark:text-secondary-100">System Status</h1>
          </div>
          <button
            onClick={() => setSubscribed(!subscribed)}
            className={cn(
              "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-300",
              "active:scale-[0.98]",
              subscribed
                ? "bg-success-100 dark:bg-success-900/40 text-success-700 dark:text-success-300"
                : "bg-primary-600 dark:bg-primary-500 text-white hover:bg-primary-700 dark:hover:bg-primary-400 shadow-md shadow-primary-500/20 dark:shadow-primary-400/10"
            )}
            style={{ transitionTimingFunction: SPRING }}
          >
            <Bell weight={subscribed ? "fill" : "regular"} className="h-4 w-4" />
            {subscribed ? "Subscribed" : "Subscribe to Updates"}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 space-y-8">
        {/* Overall Status Banner */}
        <div
          className={cn(
            "rounded-xl p-6 flex items-center gap-4 border",
            overallCfg.bg,
            overallCfg.text,
            overall.status === "operational"
              ? "border-success-200 dark:border-success-800"
              : overall.status === "degraded"
                ? "border-warning-200 dark:border-warning-800"
                : overall.status === "outage"
                  ? "border-error-200 dark:border-error-800"
                  : "border-primary-200 dark:border-primary-800"
          )}
          style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
        >
          <OverallIcon weight="duotone" className="h-10 w-10 flex-shrink-0" />
          <div>
            <p className="text-lg font-semibold">{overall.label}</p>
            <p className="text-sm opacity-80 mt-0.5">
              {overall.status === "operational"
                ? "All services are running smoothly."
                : "Some services are experiencing issues. See details below."}
            </p>
          </div>
        </div>

        {/* Service List */}
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wider">Services</h2>
          <div className="space-y-2">
            {SERVICES.map((svc, idx) => {
              const cfg = STATUS_CONFIG[svc.status];
              const Icon = cfg.icon;
              return (
                <div
                  key={svc.id}
                  className={cn(
                    "rounded-xl border border-secondary-200 dark:border-secondary-800",
                    "bg-white dark:bg-secondary-900/60 p-4",
                    "shadow-sm shadow-secondary-200/50 dark:shadow-secondary-900/50",
                    "transition-all duration-300 hover:shadow-md hover:shadow-secondary-200/60 dark:hover:shadow-secondary-900/60"
                  )}
                  style={{
                    animation: `fadeInUp 0.4s ${SPRING} ${idx * 60}ms both`,
                    transitionTimingFunction: SPRING,
                  }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={cn("h-2.5 w-2.5 rounded-full flex-shrink-0", cfg.dot)}
                        style={svc.status !== "operational" ? { animation: "pulse 2s ease-in-out infinite" } : undefined}
                      />
                      <div>
                        <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">{svc.name}</p>
                        <p className="text-xs text-secondary-500 dark:text-secondary-400">{svc.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", cfg.bg, cfg.text)}>
                        {cfg.label}
                      </span>
                      <span className="text-xs font-mono text-secondary-600 dark:text-secondary-300">{svc.uptimePercent}%</span>
                    </div>
                  </div>
                  {/* 90-day uptime bar */}
                  <div className="flex gap-px" title="90-day uptime history">
                    {svc.uptimeHistory.map((day) => (
                      <div
                        key={day.date}
                        className={cn("h-6 flex-1 rounded-[1px] transition-colors duration-200", STATUS_CONFIG[day.status].bar)}
                        title={`${day.date}: ${STATUS_CONFIG[day.status].label}`}
                      />
                    ))}
                  </div>
                  <div className="flex justify-between mt-1.5">
                    <span className="text-[10px] text-secondary-400 dark:text-secondary-500">90 days ago</span>
                    <span className="text-[10px] text-secondary-400 dark:text-secondary-500">Today</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Active Incidents */}
        {INCIDENTS.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-sm font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wider">Active Incidents</h2>
            <div className="space-y-3">
              {INCIDENTS.map((inc) => {
                const isExpanded = expandedIncident === inc.id;
                const statusStyle = INCIDENT_STATUS_STYLES[inc.status] ?? INCIDENT_STATUS_STYLES.investigating;
                return (
                  <div
                    key={inc.id}
                    className="rounded-xl border border-secondary-200 dark:border-secondary-800 bg-white dark:bg-secondary-900/60 shadow-sm shadow-secondary-200/50 dark:shadow-secondary-900/50 overflow-hidden"
                    style={{ animation: `fadeInUp 0.5s ${SPRING} 0.4s both` }}
                  >
                    <button
                      onClick={() => setExpandedIncident(isExpanded ? null : inc.id)}
                      className="w-full flex items-center justify-between p-4 text-left active:scale-[0.98] transition-transform duration-200"
                      style={{ transitionTimingFunction: SPRING }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={cn("h-2.5 w-2.5 rounded-full flex-shrink-0", STATUS_CONFIG.outage.dot)} style={{ animation: "pulse 2s ease-in-out infinite" }} />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100 truncate">{inc.title}</p>
                          <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">
                            Affecting: {inc.affectedServices.join(", ")}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                        <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full capitalize", statusStyle.bg, statusStyle.text)}>
                          {inc.status}
                        </span>
                        {isExpanded ? (
                          <CaretUp className="h-4 w-4 text-secondary-400" />
                        ) : (
                          <CaretDown className="h-4 w-4 text-secondary-400" />
                        )}
                      </div>
                    </button>
                    {isExpanded && (
                      <div className="border-t border-secondary-100 dark:border-secondary-800 px-4 pb-4 pt-3 space-y-3">
                        {inc.updates.map((upd, uIdx) => (
                          <div key={upd.id} className="flex gap-3">
                            <div className="flex flex-col items-center">
                              <div className={cn("h-2 w-2 rounded-full mt-1.5", uIdx === 0 ? "bg-primary-500" : "bg-secondary-300 dark:bg-secondary-600")} />
                              {uIdx < inc.updates.length - 1 && <div className="w-px flex-1 bg-secondary-200 dark:bg-secondary-700 mt-1" />}
                            </div>
                            <div className="pb-3">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="text-xs font-semibold text-secondary-700 dark:text-secondary-200">{upd.status}</span>
                                <span className="text-[10px] text-secondary-400 dark:text-secondary-500">{formatTime(upd.timestamp)}</span>
                              </div>
                              <p className="text-sm text-secondary-600 dark:text-secondary-300">{upd.message}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Footer: Last checked */}
        <div className="flex items-center justify-center gap-2 pt-4 text-xs text-secondary-400 dark:text-secondary-500">
          <Clock className="h-3.5 w-3.5" />
          <span>Last checked: {lastChecked.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
          <button
            onClick={() => {
              setRefreshing(true);
              setTimeout(() => { setLastChecked(new Date()); setRefreshing(false); }, 600);
            }}
            className="ml-1 p-1 rounded-md hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors active:scale-[0.98]"
          >
            <ArrowClockwise className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} />
          </button>
          <span className="ml-2 flex items-center gap-1">
            <Globe className="h-3 w-3" />
            Auto-refreshes every 30s
          </span>
        </div>
      </main>
    </div>
  );
}
