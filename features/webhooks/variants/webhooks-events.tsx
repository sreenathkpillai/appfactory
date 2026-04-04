"use client";

import * as React from "react";
import {
  CaretDown,
  CaretRight,
  Copy,
  Check,
  Lightning,
  Link,
  ToggleLeft,
  ToggleRight,
  Clock,
  PaperPlaneTilt,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface WebhookEvent {
  name: string;
  description: string;
  category: string;
  payload: Record<string, unknown>;
}

interface FiredEvent {
  id: string;
  event: string;
  timestamp: string;
  statusCode: number;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16, 1, 0.3, 1)";
const STAGGER_MS = 40;

/* ------------------------------------------------------------------ */
/*  Event catalog data                                                 */
/* ------------------------------------------------------------------ */

const EVENT_CATALOG: WebhookEvent[] = [
  {
    name: "user.created",
    description: "Fired when a new user account is created",
    category: "Users",
    payload: { id: "usr_abc123", email: "jane@example.com", name: "Jane Doe", role: "member", created_at: "2026-04-04T10:30:00Z" },
  },
  {
    name: "user.updated",
    description: "Fired when user profile information changes",
    category: "Users",
    payload: { id: "usr_abc123", changes: { name: "Jane Smith" }, updated_at: "2026-04-04T11:00:00Z" },
  },
  {
    name: "user.deleted",
    description: "Fired when a user account is permanently removed",
    category: "Users",
    payload: { id: "usr_abc123", deleted_at: "2026-04-04T12:00:00Z" },
  },
  {
    name: "payment.completed",
    description: "Fired when a payment is successfully processed",
    category: "Payments",
    payload: { id: "pay_xyz789", amount: 9900, currency: "USD", customer_id: "usr_abc123", status: "completed", completed_at: "2026-04-04T10:45:00Z" },
  },
  {
    name: "payment.failed",
    description: "Fired when a payment attempt fails",
    category: "Payments",
    payload: { id: "pay_xyz790", amount: 4900, currency: "USD", customer_id: "usr_abc123", error: { code: "card_declined", message: "Your card was declined" } },
  },
  {
    name: "payment.refunded",
    description: "Fired when a payment is refunded partially or fully",
    category: "Payments",
    payload: { id: "pay_xyz789", refund_amount: 9900, currency: "USD", reason: "customer_request", refunded_at: "2026-04-04T14:00:00Z" },
  },
  {
    name: "content.published",
    description: "Fired when content transitions to published state",
    category: "Content",
    payload: { id: "cnt_def456", title: "Getting Started Guide", slug: "getting-started", author_id: "usr_abc123", published_at: "2026-04-04T09:00:00Z" },
  },
  {
    name: "content.updated",
    description: "Fired when published content is modified",
    category: "Content",
    payload: { id: "cnt_def456", changes: { title: "Quick Start Guide" }, revision: 3, updated_at: "2026-04-04T15:30:00Z" },
  },
  {
    name: "system.maintenance",
    description: "Fired before scheduled maintenance windows",
    category: "System",
    payload: { type: "scheduled", starts_at: "2026-04-05T02:00:00Z", ends_at: "2026-04-05T04:00:00Z", affected_services: ["api", "webhooks"] },
  },
  {
    name: "system.alert",
    description: "Fired for system-level alerts and incidents",
    category: "System",
    payload: { severity: "warning", message: "Elevated API latency detected", started_at: "2026-04-04T16:00:00Z", service: "api-gateway" },
  },
];

const CATEGORIES = ["Users", "Payments", "Content", "System"];

const DEMO_ENDPOINTS = [
  "https://api.acme.com/webhooks/inbound",
  "https://hooks.slack.com/services/T00/B00/XXX",
  "https://example.org/api/v2/webhook-receiver",
];

const INITIAL_FIRED: FiredEvent[] = [
  { id: "fe_1", event: "user.created", timestamp: "16:42:10", statusCode: 200 },
  { id: "fe_2", event: "payment.completed", timestamp: "16:40:55", statusCode: 200 },
  { id: "fe_3", event: "content.published", timestamp: "16:38:22", statusCode: 201 },
  { id: "fe_4", event: "payment.failed", timestamp: "16:35:01", statusCode: 200 },
  { id: "fe_5", event: "user.updated", timestamp: "16:32:44", statusCode: 502 },
  { id: "fe_6", event: "system.alert", timestamp: "16:30:00", statusCode: 200 },
  { id: "fe_7", event: "user.created", timestamp: "16:28:15", statusCode: 200 },
  { id: "fe_8", event: "content.updated", timestamp: "16:25:30", statusCode: 200 },
  { id: "fe_9", event: "payment.completed", timestamp: "16:20:11", statusCode: 200 },
  { id: "fe_10", event: "payment.refunded", timestamp: "16:18:45", statusCode: 200 },
];

/* ------------------------------------------------------------------ */
/*  Clipboard helper                                                   */
/* ------------------------------------------------------------------ */

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = React.useState(false);
  const handleCopy = () => {
    void navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn(
        "inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium",
        "text-secondary-500 dark:text-secondary-400",
        "hover:bg-secondary-100 dark:hover:bg-secondary-800",
        "transition-all duration-150 active:scale-[0.98]"
      )}
      style={{ transitionTimingFunction: SPRING }}
      aria-label={label}
    >
      {copied ? <Check size={12} className="text-success-500" /> : <Copy size={12} />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

function WebhooksEvents() {
  const [subscribed, setSubscribed] = React.useState<Set<string>>(new Set(["user.created", "payment.completed"]));
  const [expandedCategories, setExpandedCategories] = React.useState<Set<string>>(new Set(CATEGORIES));
  const [selectedEvent, setSelectedEvent] = React.useState<string | null>(null);
  const [selectedEndpoint, setSelectedEndpoint] = React.useState(DEMO_ENDPOINTS[0]);
  const [testingEvent, setTestingEvent] = React.useState<string | null>(null);
  const [testResult, setTestResult] = React.useState<{ event: string; status: number } | null>(null);
  const [recentFired, setRecentFired] = React.useState<FiredEvent[]>(INITIAL_FIRED);

  const toggleCategory = (cat: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat); else next.add(cat);
      return next;
    });
  };

  const toggleSubscription = (eventName: string) => {
    setSubscribed((prev) => {
      const next = new Set(prev);
      if (next.has(eventName)) next.delete(eventName); else next.add(eventName);
      return next;
    });
  };

  const handleSendTest = (eventName: string) => {
    setTestingEvent(eventName);
    setTestResult(null);
    setTimeout(() => {
      const status = Math.random() > 0.2 ? 200 : 502;
      setTestingEvent(null);
      setTestResult({ event: eventName, status });
      setRecentFired((prev) => [
        { id: `fe_${Date.now()}`, event: eventName, timestamp: new Date().toLocaleTimeString("en-US", { hour12: false }), statusCode: status },
        ...prev.slice(0, 9),
      ]);
      setTimeout(() => setTestResult(null), 3000);
    }, 1000);
  };

  const selectedDetail = EVENT_CATALOG.find((e) => e.name === selectedEvent);

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-6 md:p-10" data-testid="webhooks-events-page">
      <div className="max-w-6xl mx-auto">
        {/* Header + endpoint selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary-100 dark:bg-primary-900/50">
              <Lightning size={24} weight="duotone" className="text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-secondary-900 dark:text-secondary-50">Event Catalog</h1>
              <p className="text-sm text-secondary-500 dark:text-secondary-400">Browse events and manage subscriptions</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link size={16} className="text-secondary-400 dark:text-secondary-500" />
            <select
              value={selectedEndpoint}
              onChange={(e) => setSelectedEndpoint(e.target.value)}
              className={cn(
                "px-3 py-2 rounded-lg text-xs font-mono",
                "bg-white dark:bg-secondary-800",
                "border border-secondary-200 dark:border-secondary-700",
                "text-secondary-700 dark:text-secondary-300",
                "focus:outline-none focus:ring-2 focus:ring-primary-500"
              )}
              aria-label="Select endpoint"
            >
              {DEMO_ENDPOINTS.map((ep) => (
                <option key={ep} value={ep}>{ep.length > 45 ? `${ep.slice(0, 45)}...` : ep}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Event catalog */}
          <div className="lg:col-span-2 space-y-3">
            {CATEGORIES.map((category) => {
              const events = EVENT_CATALOG.filter((e) => e.category === category);
              const isOpen = expandedCategories.has(category);
              return (
                <div
                  key={category}
                  className={cn(
                    "rounded-xl border border-secondary-200 dark:border-secondary-800",
                    "bg-white dark:bg-secondary-900",
                    "shadow-sm shadow-secondary-200/50 dark:shadow-secondary-950/50",
                    "overflow-hidden"
                  )}
                >
                  {/* Category header */}
                  <button
                    type="button"
                    onClick={() => toggleCategory(category)}
                    className={cn(
                      "w-full flex items-center justify-between px-5 py-3",
                      "hover:bg-secondary-50 dark:hover:bg-secondary-800/30",
                      "transition-colors duration-150"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-secondary-400 dark:text-secondary-500">
                        {isOpen ? <CaretDown size={14} /> : <CaretRight size={14} />}
                      </span>
                      <h2 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200">{category}</h2>
                      <span className="text-[11px] text-secondary-400 dark:text-secondary-500 bg-secondary-100 dark:bg-secondary-800 px-2 py-0.5 rounded-full">
                        {events.length}
                      </span>
                    </div>
                    <span className="text-[11px] text-secondary-400 dark:text-secondary-500">
                      {events.filter((e) => subscribed.has(e.name)).length} subscribed
                    </span>
                  </button>

                  {/* Events list */}
                  {isOpen && (
                    <div className="border-t border-secondary-100 dark:border-secondary-800/50">
                      {events.map((event, ei) => (
                        <div
                          key={event.name}
                          className={cn(
                            "flex items-center gap-4 px-5 py-3",
                            "border-b border-secondary-100 dark:border-secondary-800/50 last:border-0",
                            "transition-colors duration-150",
                            "hover:bg-secondary-50 dark:hover:bg-secondary-800/20",
                            selectedEvent === event.name && "bg-primary-50/50 dark:bg-primary-950/10"
                          )}
                          style={{ animation: `tableRowIn 0.3s ${SPRING} ${ei * STAGGER_MS}ms both` }}
                        >
                          {/* Subscribe toggle */}
                          <button
                            type="button"
                            onClick={() => toggleSubscription(event.name)}
                            className="flex-shrink-0 transition-colors duration-150"
                            aria-label={`${subscribed.has(event.name) ? "Unsubscribe from" : "Subscribe to"} ${event.name}`}
                          >
                            {subscribed.has(event.name) ? (
                              <ToggleRight size={28} weight="fill" className="text-primary-500 dark:text-primary-400" />
                            ) : (
                              <ToggleLeft size={28} weight="fill" className="text-secondary-300 dark:text-secondary-600" />
                            )}
                          </button>

                          {/* Event info */}
                          <button
                            type="button"
                            onClick={() => setSelectedEvent((prev) => (prev === event.name ? null : event.name))}
                            className="flex-1 text-left min-w-0"
                          >
                            <code className="font-mono text-sm text-secondary-800 dark:text-secondary-200">{event.name}</code>
                            <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5 truncate">{event.description}</p>
                          </button>

                          {/* Actions */}
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <CopyButton text={event.name} label={`Copy ${event.name}`} />
                            <CopyButton text={JSON.stringify(event.payload, null, 2)} label={`Copy ${event.name} payload`} />
                            <button
                              type="button"
                              onClick={() => handleSendTest(event.name)}
                              disabled={testingEvent === event.name}
                              className={cn(
                                "inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium",
                                "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-700 dark:text-tertiary-300",
                                "hover:bg-tertiary-200 dark:hover:bg-tertiary-900/60",
                                "transition-all duration-150 active:scale-[0.98]",
                                "disabled:opacity-50"
                              )}
                              style={{ transitionTimingFunction: SPRING }}
                            >
                              <PaperPlaneTilt
                                size={12}
                                weight="fill"
                                className={cn(testingEvent === event.name && "animate-ping")}
                              />
                              {testingEvent === event.name ? "Sending..." : "Test"}
                            </button>
                          </div>

                          {/* Test result inline */}
                          {testResult?.event === event.name && (
                            <span
                              className={cn(
                                "flex-shrink-0 font-mono text-xs font-medium px-2 py-0.5 rounded",
                                testResult.status < 300
                                  ? "text-success-700 dark:text-success-300 bg-success-100 dark:bg-success-900/30"
                                  : "text-error-700 dark:text-error-300 bg-error-100 dark:bg-error-900/30"
                              )}
                              style={{ animation: `fadeIn 0.2s ${SPRING} both` }}
                            >
                              {testResult.status}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right sidebar */}
          <div className="space-y-4">
            {/* Event detail panel */}
            {selectedDetail ? (
              <div
                className={cn(
                  "rounded-xl border border-secondary-200 dark:border-secondary-800",
                  "bg-white dark:bg-secondary-900 p-5",
                  "shadow-sm shadow-secondary-200/50 dark:shadow-secondary-950/50"
                )}
                style={{ animation: `fadeIn 0.25s ${SPRING} both` }}
              >
                <div className="flex items-center justify-between mb-3">
                  <code className="font-mono text-sm font-semibold text-secondary-800 dark:text-secondary-200">{selectedDetail.name}</code>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-secondary-100 dark:bg-secondary-800 text-secondary-500 dark:text-secondary-400">
                    {selectedDetail.category}
                  </span>
                </div>
                <p className="text-xs text-secondary-600 dark:text-secondary-400 mb-4">{selectedDetail.description}</p>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-secondary-500 dark:text-secondary-400">Example Payload</span>
                  <CopyButton text={JSON.stringify(selectedDetail.payload, null, 2)} label="Copy payload" />
                </div>
                <pre className={cn(
                  "font-mono text-xs p-3 rounded-lg overflow-auto max-h-64",
                  "bg-secondary-50 dark:bg-secondary-800",
                  "text-secondary-700 dark:text-secondary-300",
                  "border border-secondary-200 dark:border-secondary-700"
                )}>
                  {JSON.stringify(selectedDetail.payload, null, 2)}
                </pre>
              </div>
            ) : (
              <div
                className={cn(
                  "rounded-xl border border-dashed border-secondary-300 dark:border-secondary-700 p-8",
                  "text-center text-sm text-secondary-400 dark:text-secondary-500"
                )}
              >
                Select an event to view its schema and payload
              </div>
            )}

            {/* Recently fired timeline */}
            <div
              className={cn(
                "rounded-xl border border-secondary-200 dark:border-secondary-800",
                "bg-white dark:bg-secondary-900 p-5",
                "shadow-sm shadow-secondary-200/50 dark:shadow-secondary-950/50"
              )}
            >
              <div className="flex items-center gap-2 mb-4">
                <Clock size={16} weight="duotone" className="text-secondary-500 dark:text-secondary-400" />
                <h3 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200">Recently Fired</h3>
              </div>
              <div className="space-y-1">
                {recentFired.map((fired, fi) => (
                  <div
                    key={fired.id}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-xs",
                      "transition-colors duration-150",
                      "hover:bg-secondary-50 dark:hover:bg-secondary-800/30"
                    )}
                    style={{ animation: `tableRowIn 0.3s ${SPRING} ${fi * 30}ms both` }}
                  >
                    <span className={cn(
                      "w-1.5 h-1.5 rounded-full flex-shrink-0",
                      fired.statusCode < 300 ? "bg-success-500" : "bg-error-500"
                    )} />
                    <code className="font-mono text-secondary-700 dark:text-secondary-300 flex-1 truncate">{fired.event}</code>
                    <span className="font-mono text-secondary-400 dark:text-secondary-500 flex-shrink-0">{fired.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes tableRowIn {
          from { opacity: 0; transform: translateY(8px); }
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

export default WebhooksEvents;
