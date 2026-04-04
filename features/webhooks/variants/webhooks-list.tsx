"use client";

import * as React from "react";
import {
  Globe,
  Plus,
  Trash,
  Eye,
  EyeSlash,
  Lightning,
  CheckCircle,
  XCircle,
  Prohibit,
  CaretDown,
  CaretUp,
  Copy,
  Check,
  ArrowClockwise,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface WebhookEndpoint {
  id: string;
  url: string;
  secret: string;
  events: string[];
  status: "active" | "failing" | "disabled";
  errorCount: number;
  created: string;
  successRate: number;
  failureLog: { timestamp: string; statusCode: number; message: string }[];
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16, 1, 0.3, 1)";
const STAGGER_MS = 60;

/* ------------------------------------------------------------------ */
/*  Available events                                                   */
/* ------------------------------------------------------------------ */

const AVAILABLE_EVENTS = [
  "user.created",
  "user.updated",
  "user.deleted",
  "payment.completed",
  "payment.failed",
  "payment.refunded",
  "content.published",
  "content.updated",
  "system.maintenance",
  "system.alert",
];

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const DEMO_WEBHOOKS: WebhookEndpoint[] = [
  {
    id: "wh_1",
    url: "https://api.acme.com/webhooks/inbound",
    secret: "whsec_a1b2c3d4e5f6g7h8i9j0klmnopqrstuv",
    events: ["user.created", "user.updated", "payment.completed"],
    status: "active",
    errorCount: 0,
    created: "2026-02-10",
    successRate: 99.8,
    failureLog: [],
  },
  {
    id: "wh_2",
    url: "https://hooks.slack.com/services/T00000/B00000/XXXX",
    secret: "whsec_x9y8z7w6v5u4t3s2r1q0ponmlkjihgfe",
    events: ["payment.completed", "payment.failed"],
    status: "failing",
    errorCount: 12,
    created: "2026-01-05",
    successRate: 72.4,
    failureLog: [
      { timestamp: "2026-04-03 14:32", statusCode: 502, message: "Bad Gateway" },
      { timestamp: "2026-04-03 13:18", statusCode: 502, message: "Bad Gateway" },
      { timestamp: "2026-04-03 11:05", statusCode: 504, message: "Gateway Timeout" },
    ],
  },
  {
    id: "wh_3",
    url: "https://example.org/api/v2/webhook-receiver",
    secret: "whsec_d3e4f5g6h7i8j9k0l1m2n3o4p5q6r7s8",
    events: ["system.maintenance"],
    status: "disabled",
    errorCount: 0,
    created: "2025-11-20",
    successRate: 100,
    failureLog: [],
  },
];

/* ------------------------------------------------------------------ */
/*  Status Badge                                                       */
/* ------------------------------------------------------------------ */

function StatusBadge({ status, errorCount }: { status: WebhookEndpoint["status"]; errorCount: number }) {
  const config = {
    active: {
      bg: "bg-success-100 dark:bg-success-900/40",
      text: "text-success-700 dark:text-success-300",
      icon: <CheckCircle size={14} weight="fill" />,
      label: "Active",
    },
    failing: {
      bg: "bg-error-100 dark:bg-error-900/40",
      text: "text-error-700 dark:text-error-300",
      icon: <XCircle size={14} weight="fill" />,
      label: `Failing (${errorCount})`,
    },
    disabled: {
      bg: "bg-secondary-100 dark:bg-secondary-800",
      text: "text-secondary-500 dark:text-secondary-400",
      icon: <Prohibit size={14} weight="fill" />,
      label: "Disabled",
    },
  };
  const c = config[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium", c.bg, c.text)}>
      {c.icon}
      {c.label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Masked Secret                                                      */
/* ------------------------------------------------------------------ */

function MaskedSecret({ secret }: { secret: string }) {
  const [revealed, setRevealed] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    void navigator.clipboard.writeText(secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="inline-flex items-center gap-2">
      <code className="font-mono text-xs text-secondary-600 dark:text-secondary-300 bg-secondary-100 dark:bg-secondary-800 px-2 py-1 rounded">
        {revealed ? secret : `${secret.slice(0, 10)}${"•".repeat(20)}`}
      </code>
      <button
        type="button"
        onClick={() => setRevealed(!revealed)}
        className="text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors duration-150"
        aria-label={revealed ? "Hide secret" : "Reveal secret"}
      >
        {revealed ? <EyeSlash size={14} /> : <Eye size={14} />}
      </button>
      <button
        type="button"
        onClick={handleCopy}
        className="text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors duration-150"
        aria-label="Copy secret"
      >
        {copied ? <Check size={14} className="text-success-500" /> : <Copy size={14} />}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

function WebhooksList() {
  const [webhooks, setWebhooks] = React.useState<WebhookEndpoint[]>(DEMO_WEBHOOKS);
  const [expanded, setExpanded] = React.useState<string | null>(null);
  const [creating, setCreating] = React.useState(false);
  const [newUrl, setNewUrl] = React.useState("");
  const [newEvents, setNewEvents] = React.useState<string[]>([]);
  const [pinging, setPinging] = React.useState<string | null>(null);
  const [pingResult, setPingResult] = React.useState<{ id: string; status: number } | null>(null);

  const toggleExpand = (id: string) => {
    setExpanded((prev) => (prev === id ? null : id));
  };

  const handleCreate = () => {
    if (!newUrl.trim()) return;
    const wh: WebhookEndpoint = {
      id: `wh_${Date.now()}`,
      url: newUrl.trim(),
      secret: `whsec_${Math.random().toString(36).slice(2, 34)}`,
      events: newEvents,
      status: "active",
      errorCount: 0,
      created: new Date().toISOString().slice(0, 10),
      successRate: 100,
      failureLog: [],
    };
    setWebhooks((prev) => [wh, ...prev]);
    setNewUrl("");
    setNewEvents([]);
    setCreating(false);
  };

  const handleDelete = (id: string) => {
    setWebhooks((prev) => prev.filter((w) => w.id !== id));
  };

  const handlePing = (id: string) => {
    setPinging(id);
    setPingResult(null);
    setTimeout(() => {
      const status = Math.random() > 0.3 ? 200 : 502;
      setPinging(null);
      setPingResult({ id, status });
      setTimeout(() => setPingResult(null), 3000);
    }, 1200);
  };

  const toggleEvent = (event: string) => {
    setNewEvents((prev) =>
      prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event]
    );
  };

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-6 md:p-10" data-testid="webhooks-page">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary-100 dark:bg-primary-900/50">
              <Globe size={24} weight="duotone" className="text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-secondary-900 dark:text-secondary-50">Webhooks</h1>
              <p className="text-sm text-secondary-500 dark:text-secondary-400">Manage endpoint subscriptions and delivery</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCreating(true)}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium",
              "bg-primary-600 text-white hover:bg-primary-700",
              "dark:bg-primary-500 dark:hover:bg-primary-600",
              "transition-all duration-200 active:scale-[0.98]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2",
              "dark:focus-visible:ring-offset-secondary-950",
              "shadow-sm shadow-primary-600/20 dark:shadow-primary-500/20"
            )}
            style={{ transitionTimingFunction: SPRING }}
          >
            <Plus size={16} weight="bold" />
            Add Webhook
          </button>
        </div>

        {/* Create form */}
        {creating && (
          <div
            className={cn(
              "mb-6 rounded-xl border border-primary-200 dark:border-primary-800",
              "bg-white dark:bg-secondary-900 p-5",
              "shadow-sm shadow-primary-200/30 dark:shadow-primary-950/30"
            )}
            style={{ animation: `slideDown 0.3s ${SPRING} both` }}
          >
            <h3 className="text-sm font-medium text-secondary-900 dark:text-secondary-50 mb-4">New Webhook Endpoint</h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="webhook-url" className="block text-xs font-medium text-secondary-600 dark:text-secondary-400 mb-1.5">
                  Endpoint URL
                </label>
                <input
                  id="webhook-url"
                  type="url"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://api.example.com/webhooks"
                  className={cn(
                    "w-full px-3 py-2 rounded-lg text-sm font-mono",
                    "bg-secondary-50 dark:bg-secondary-800",
                    "border border-secondary-200 dark:border-secondary-700",
                    "text-secondary-900 dark:text-secondary-50",
                    "placeholder:text-secondary-400 dark:placeholder:text-secondary-500",
                    "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  )}
                  autoFocus
                  onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                />
              </div>
              <div>
                <span className="block text-xs font-medium text-secondary-600 dark:text-secondary-400 mb-2">Subscribe to events</span>
                <div className="flex flex-wrap gap-2">
                  {AVAILABLE_EVENTS.map((event) => (
                    <button
                      key={event}
                      type="button"
                      onClick={() => toggleEvent(event)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all duration-150",
                        newEvents.includes(event)
                          ? "bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300 ring-1 ring-primary-300 dark:ring-primary-700"
                          : "bg-secondary-100 dark:bg-secondary-800 text-secondary-500 dark:text-secondary-400 hover:bg-secondary-200 dark:hover:bg-secondary-700"
                      )}
                      style={{ transitionTimingFunction: SPRING }}
                      aria-pressed={newEvents.includes(event)}
                    >
                      {event}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCreate}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium",
                    "bg-primary-600 text-white hover:bg-primary-700",
                    "dark:bg-primary-500 dark:hover:bg-primary-600",
                    "transition-all duration-150 active:scale-[0.98]",
                    "shadow-sm shadow-primary-600/20"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                >
                  Create Endpoint
                </button>
                <button
                  type="button"
                  onClick={() => { setCreating(false); setNewUrl(""); setNewEvents([]); }}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium",
                    "text-secondary-600 dark:text-secondary-400",
                    "hover:bg-secondary-100 dark:hover:bg-secondary-800",
                    "transition-all duration-150"
                  )}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Webhooks list */}
        <div className="space-y-3">
          {webhooks.map((wh, i) => (
            <div
              key={wh.id}
              className={cn(
                "rounded-xl border border-secondary-200 dark:border-secondary-800",
                "bg-white dark:bg-secondary-900",
                "shadow-sm shadow-secondary-200/50 dark:shadow-secondary-950/50",
                "overflow-hidden transition-all duration-200"
              )}
              style={{
                animation: `tableRowIn 0.4s ${SPRING} ${i * STAGGER_MS}ms both`,
                transitionTimingFunction: SPRING,
              }}
            >
              {/* Summary row */}
              <button
                type="button"
                onClick={() => toggleExpand(wh.id)}
                className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-secondary-50 dark:hover:bg-secondary-800/30 transition-colors duration-150"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <code className="font-mono text-sm text-secondary-800 dark:text-secondary-200 truncate max-w-md">
                      {wh.url.length > 50 ? `${wh.url.slice(0, 50)}...` : wh.url}
                    </code>
                    <StatusBadge status={wh.status} errorCount={wh.errorCount} />
                  </div>
                  <div className="flex items-center gap-4 text-xs text-secondary-500 dark:text-secondary-400">
                    <span>{wh.events.length} event{wh.events.length !== 1 ? "s" : ""}</span>
                    <span>Created {wh.created}</span>
                    <span className={cn(
                      "inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-medium",
                      wh.successRate >= 95
                        ? "bg-success-100 dark:bg-success-900/30 text-success-700 dark:text-success-300"
                        : wh.successRate >= 80
                          ? "bg-warning-100 dark:bg-warning-900/30 text-warning-700 dark:text-warning-300"
                          : "bg-error-100 dark:bg-error-900/30 text-error-700 dark:text-error-300"
                    )}>
                      {wh.successRate}% delivered
                    </span>
                  </div>
                </div>
                <span className="text-secondary-400 dark:text-secondary-500">
                  {expanded === wh.id ? <CaretUp size={18} /> : <CaretDown size={18} />}
                </span>
              </button>

              {/* Expanded detail */}
              {expanded === wh.id && (
                <div
                  className="border-t border-secondary-200 dark:border-secondary-800 px-5 py-4 space-y-4"
                  style={{ animation: `slideDown 0.25s ${SPRING} both` }}
                >
                  {/* Full URL */}
                  <div>
                    <span className="block text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-1">Endpoint URL</span>
                    <code className="font-mono text-sm text-secondary-800 dark:text-secondary-200 break-all">{wh.url}</code>
                  </div>

                  {/* Secret */}
                  <div>
                    <span className="block text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-1">Signing Secret</span>
                    <MaskedSecret secret={wh.secret} />
                  </div>

                  {/* Events */}
                  <div>
                    <span className="block text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-2">Subscribed Events</span>
                    <div className="flex flex-wrap gap-1.5">
                      {wh.events.map((event) => (
                        <span
                          key={event}
                          className="px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300"
                        >
                          {event}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Failure log */}
                  {wh.failureLog.length > 0 && (
                    <div>
                      <span className="block text-xs font-medium text-error-600 dark:text-error-400 mb-2">Recent Failures</span>
                      <div className="space-y-1">
                        {wh.failureLog.map((log, li) => (
                          <div
                            key={li}
                            className="flex items-center gap-3 px-3 py-2 rounded-lg bg-error-50 dark:bg-error-950/20 text-xs"
                          >
                            <span className="font-mono text-error-600 dark:text-error-400">{log.statusCode}</span>
                            <span className="text-secondary-600 dark:text-secondary-400">{log.message}</span>
                            <span className="ml-auto text-secondary-400 dark:text-secondary-500">{log.timestamp}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => handlePing(wh.id)}
                      disabled={pinging === wh.id}
                      className={cn(
                        "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium",
                        "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-700 dark:text-tertiary-300",
                        "hover:bg-tertiary-200 dark:hover:bg-tertiary-900/60",
                        "transition-all duration-150 active:scale-[0.98]",
                        "disabled:opacity-50"
                      )}
                      style={{ transitionTimingFunction: SPRING }}
                    >
                      <Lightning
                        size={14}
                        weight="fill"
                        className={cn(pinging === wh.id && "animate-ping")}
                      />
                      {pinging === wh.id ? "Pinging..." : "Test Webhook"}
                    </button>
                    {pingResult?.id === wh.id && (
                      <span
                        className={cn(
                          "text-xs font-mono font-medium px-2 py-1 rounded",
                          pingResult.status < 300
                            ? "text-success-700 dark:text-success-300 bg-success-100 dark:bg-success-900/30"
                            : "text-error-700 dark:text-error-300 bg-error-100 dark:bg-error-900/30"
                        )}
                        style={{ animation: `fadeIn 0.2s ${SPRING} both` }}
                      >
                        {pingResult.status}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(wh.id)}
                      className={cn(
                        "ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium",
                        "text-error-600 dark:text-error-400",
                        "hover:bg-error-50 dark:hover:bg-error-950/30",
                        "transition-all duration-150 active:scale-[0.98]"
                      )}
                      style={{ transitionTimingFunction: SPRING }}
                    >
                      <Trash size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}

          {webhooks.length === 0 && (
            <div className="text-center py-16 text-sm text-secondary-400 dark:text-secondary-500">
              No webhooks configured. Add one to get started.
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes tableRowIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

export default WebhooksList;
