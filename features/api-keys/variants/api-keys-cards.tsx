"use client";

import * as React from "react";
import {
  Key,
  Copy,
  Check,
  Trash,
  Plus,
  ShieldCheck,
  Globe,
  Lightning,
  ArrowsClockwise,
  CaretDown,
  CaretUp,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ApiKey {
  id: string;
  name: string;
  key: string;
  prefix: string;
  permissions: string[];
  created: string;
  lastUsed: string;
  status: "active" | "revoked";
  environment: "production" | "development";
  usage: number[];
  requestCount: number;
  rateLimit: number;
  rateLimitUsed: number;
  recentLog: { method: string; path: string; time: string; status: number }[];
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16, 1, 0.3, 1)";
const STAGGER_MS = 80;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const DEMO_KEYS: ApiKey[] = [
  {
    id: "1",
    name: "Production Backend",
    key: "key_live_a1b2c3d4e5f6g7h8i9j0klmnopqrstuv",
    prefix: "key_live_",
    permissions: ["read", "write", "admin"],
    created: "Jan 15, 2026",
    lastUsed: "2 hours ago",
    status: "active",
    environment: "production",
    usage: [12, 45, 32, 67, 54, 89, 43, 76, 55, 62, 70, 48],
    requestCount: 24853,
    rateLimit: 10000,
    rateLimitUsed: 7200,
    recentLog: [
      { method: "GET", path: "/api/v1/users", time: "14:32:01", status: 200 },
      { method: "POST", path: "/api/v1/orders", time: "14:31:45", status: 201 },
      { method: "GET", path: "/api/v1/products", time: "14:31:20", status: 200 },
    ],
  },
  {
    id: "2",
    name: "Mobile App Client",
    key: "key_live_x9y8w7v6u5t4s3r2q1ponmlkjihgfedcb",
    prefix: "key_live_",
    permissions: ["read"],
    created: "Feb 8, 2026",
    lastUsed: "1 day ago",
    status: "active",
    environment: "production",
    usage: [5, 12, 8, 15, 22, 18, 25, 30, 28, 35, 40, 38],
    requestCount: 8421,
    rateLimit: 5000,
    rateLimitUsed: 1200,
    recentLog: [
      { method: "GET", path: "/api/v1/feed", time: "12:05:33", status: 200 },
      { method: "GET", path: "/api/v1/profile", time: "12:04:18", status: 200 },
    ],
  },
  {
    id: "3",
    name: "CI/CD Pipeline",
    key: "key_test_m1n2o3p4q5r6s7t8u9v0wxyzabcdefghij",
    prefix: "key_test_",
    permissions: ["read", "write"],
    created: "Mar 1, 2026",
    lastUsed: "4 hours ago",
    status: "active",
    environment: "development",
    usage: [2, 8, 4, 12, 6, 15, 9, 18, 11, 20, 14, 22],
    requestCount: 3190,
    rateLimit: 5000,
    rateLimitUsed: 450,
    recentLog: [
      { method: "POST", path: "/api/v1/deploy", time: "10:12:44", status: 200 },
    ],
  },
  {
    id: "4",
    name: "Legacy Integration",
    key: "key_live_z0a1b2c3d4e5f6g7h8i9jklmnopqrstuvw",
    prefix: "key_live_",
    permissions: ["read"],
    created: "Nov 20, 2025",
    lastUsed: "Jan 5, 2026",
    status: "revoked",
    environment: "production",
    usage: [30, 25, 20, 15, 10, 5, 2, 0, 0, 0, 0, 0],
    requestCount: 0,
    rateLimit: 5000,
    rateLimitUsed: 0,
    recentLog: [],
  },
];

/* ------------------------------------------------------------------ */
/*  Usage chart (small bar chart)                                      */
/* ------------------------------------------------------------------ */

function UsageChart({ data }: { data: number[] }) {
  const max = Math.max(...data, 1);
  const w = 160;
  const h = 48;
  const barW = w / data.length - 2;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-40 h-12" role="img" aria-label="Usage chart">
      {data.map((v, i) => {
        const barH = (v / max) * h;
        return (
          <rect
            key={i}
            x={i * (barW + 2)}
            y={h - barH}
            width={barW}
            height={barH}
            rx={2}
            className="fill-primary-400 dark:fill-primary-500"
            opacity={0.4 + (i / data.length) * 0.6}
          />
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Rate limit bar                                                     */
/* ------------------------------------------------------------------ */

function RateLimitBar({ used, limit }: { used: number; limit: number }) {
  const pct = Math.min((used / limit) * 100, 100);
  const color =
    pct > 80
      ? "bg-red-500 dark:bg-red-400"
      : pct > 50
        ? "bg-yellow-500 dark:bg-yellow-400"
        : "bg-green-500 dark:bg-green-400";

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-secondary-500 dark:text-secondary-400">
        <span>Rate limit</span>
        <span>
          {used.toLocaleString()} / {limit.toLocaleString()} req/hr
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-secondary-200 dark:bg-secondary-700 overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all duration-500", color)}
          style={{ width: `${pct}%`, transitionTimingFunction: SPRING }}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Key card                                                           */
/* ------------------------------------------------------------------ */

function KeyCard({
  apiKey,
  index,
  onRevoke,
  onRegenerate,
}: {
  apiKey: ApiKey;
  index: number;
  onRevoke: (id: string) => void;
  onRegenerate: (id: string) => void;
}) {
  const [expanded, setExpanded] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [revokeConfirm, setRevokeConfirm] = React.useState(false);
  const [hoverKey, setHoverKey] = React.useState(false);

  const masked = `${apiKey.prefix}${"•".repeat(16)}${apiKey.key.slice(-4)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(apiKey.key);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRevoke = () => {
    if (revokeConfirm) {
      onRevoke(apiKey.id);
      setRevokeConfirm(false);
    } else {
      setRevokeConfirm(true);
    }
  };

  return (
    <div
      className={cn(
        "rounded-xl border transition-all duration-300",
        "bg-white dark:bg-secondary-900",
        apiKey.status === "revoked"
          ? "border-secondary-200 dark:border-secondary-800 opacity-60"
          : "border-secondary-200 dark:border-secondary-800 hover:border-primary-300 dark:hover:border-primary-700",
        "shadow-sm shadow-secondary-200/50 dark:shadow-secondary-950/50",
        "hover:shadow-md hover:shadow-secondary-200/50 dark:hover:shadow-secondary-950/50",
        expanded && "ring-1 ring-primary-200 dark:ring-primary-800"
      )}
      style={{
        animation: `cardIn 0.5s ${SPRING} ${index * STAGGER_MS}ms both`,
        transitionTimingFunction: SPRING,
      }}
    >
      {/* Card header */}
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div
              className={cn(
                "p-2 rounded-lg",
                apiKey.status === "active"
                  ? "bg-primary-100 dark:bg-primary-900/50"
                  : "bg-secondary-100 dark:bg-secondary-800"
              )}
            >
              <Key
                size={18}
                weight="duotone"
                className={cn(
                  apiKey.status === "active"
                    ? "text-primary-600 dark:text-primary-400"
                    : "text-secondary-400 dark:text-secondary-500"
                )}
              />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-50">
                {apiKey.name}
              </h3>
              <p className="text-xs text-secondary-500 dark:text-secondary-400">
                Created {apiKey.created}
              </p>
            </div>
          </div>
          <span
            className={cn(
              "px-2 py-0.5 rounded-full text-xs font-medium",
              apiKey.environment === "production"
                ? "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-700 dark:text-tertiary-300"
                : "bg-secondary-100 dark:bg-secondary-800 text-secondary-600 dark:text-secondary-400"
            )}
          >
            {apiKey.environment === "production" ? "prod" : "dev"}
          </span>
        </div>

        {/* Masked key */}
        <div
          className={cn(
            "flex items-center gap-2 px-3 py-2 rounded-lg mb-3",
            "bg-secondary-50 dark:bg-secondary-800/50",
            "border border-secondary-200 dark:border-secondary-700"
          )}
          onMouseEnter={() => setHoverKey(true)}
          onMouseLeave={() => setHoverKey(false)}
        >
          <code
            className={cn(
              "flex-1 font-mono text-xs transition-all duration-300",
              hoverKey && expanded
                ? "text-secondary-900 dark:text-secondary-50 blur-none"
                : !expanded
                  ? "text-secondary-600 dark:text-secondary-300"
                  : "text-secondary-600 dark:text-secondary-300 blur-sm"
            )}
            style={{ transitionTimingFunction: SPRING }}
          >
            {hoverKey && expanded ? apiKey.key : masked}
          </code>
          <button
            type="button"
            onClick={handleCopy}
            className={cn(
              "p-1 rounded-md transition-all duration-200",
              "hover:bg-secondary-200 dark:hover:bg-secondary-700",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            )}
            style={{ transitionTimingFunction: SPRING }}
            aria-label={copied ? "Copied" : "Copy key"}
          >
            {copied ? (
              <Check size={14} weight="bold" className="text-green-600 dark:text-green-400 scale-110" />
            ) : (
              <Copy size={14} className="text-secondary-500 dark:text-secondary-400" />
            )}
          </button>
        </div>

        {/* Permissions tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {apiKey.permissions.map((p) => (
            <span
              key={p}
              className={cn(
                "inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium",
                p === "admin"
                  ? "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-700 dark:text-tertiary-300"
                  : "bg-secondary-100 dark:bg-secondary-800 text-secondary-600 dark:text-secondary-400"
              )}
            >
              {p === "admin" && <ShieldCheck size={12} />}
              {p}
            </span>
          ))}
        </div>

        {/* Stats row */}
        <div className="flex items-center justify-between text-xs text-secondary-500 dark:text-secondary-400">
          <span>{apiKey.requestCount.toLocaleString()} requests</span>
          <span>Last used {apiKey.lastUsed}</span>
        </div>

        {/* Rate limit bar */}
        {apiKey.status === "active" && (
          <div className="mt-3">
            <RateLimitBar used={apiKey.rateLimitUsed} limit={apiKey.rateLimit} />
          </div>
        )}
      </div>

      {/* Expand toggle */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className={cn(
          "w-full flex items-center justify-center gap-1.5 py-2",
          "border-t border-secondary-100 dark:border-secondary-800",
          "text-xs font-medium text-secondary-500 dark:text-secondary-400",
          "hover:bg-secondary-50 dark:hover:bg-secondary-800/30",
          "transition-colors duration-150",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500"
        )}
        aria-expanded={expanded}
        aria-label={expanded ? "Collapse details" : "Expand details"}
      >
        {expanded ? <CaretUp size={14} /> : <CaretDown size={14} />}
        {expanded ? "Less" : "More"}
      </button>

      {/* Expanded section */}
      {expanded && (
        <div
          className="border-t border-secondary-100 dark:border-secondary-800 p-5 space-y-4"
          style={{ animation: `fadeSlideIn 0.3s ${SPRING} both` }}
        >
          {/* Usage chart */}
          <div>
            <h4 className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-2">
              Usage (last 12 hours)
            </h4>
            <UsageChart data={apiKey.usage} />
          </div>

          {/* Request log preview */}
          {apiKey.recentLog.length > 0 && (
            <div>
              <h4 className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-2">
                Recent requests
              </h4>
              <div className="space-y-1">
                {apiKey.recentLog.map((log, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 text-xs font-mono text-secondary-600 dark:text-secondary-300"
                  >
                    <span
                      className={cn(
                        "px-1.5 py-0.5 rounded font-medium",
                        log.method === "GET"
                          ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                          : "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                      )}
                    >
                      {log.method}
                    </span>
                    <span className="flex-1 truncate">{log.path}</span>
                    <span className="text-secondary-400 dark:text-secondary-500">{log.time}</span>
                    <span
                      className={cn(
                        log.status < 300
                          ? "text-green-600 dark:text-green-400"
                          : "text-red-600 dark:text-red-400"
                      )}
                    >
                      {log.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          {apiKey.status === "active" && (
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => onRegenerate(apiKey.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium",
                  "border border-secondary-200 dark:border-secondary-700",
                  "text-secondary-700 dark:text-secondary-300",
                  "hover:bg-secondary-50 dark:hover:bg-secondary-800",
                  "transition-all duration-200 active:scale-[0.98]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                )}
                style={{ transitionTimingFunction: SPRING }}
                aria-label={`Regenerate key ${apiKey.name}`}
              >
                <ArrowsClockwise size={14} />
                Regenerate
              </button>
              <button
                type="button"
                onClick={handleRevoke}
                onBlur={() => setRevokeConfirm(false)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium",
                  "transition-all duration-200 active:scale-[0.98]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500",
                  revokeConfirm
                    ? "bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600"
                    : "border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                )}
                style={{ transitionTimingFunction: SPRING }}
                aria-label={revokeConfirm ? "Confirm revoke" : `Revoke key ${apiKey.name}`}
              >
                <Trash size={14} />
                {revokeConfirm ? "Are you sure?" : "Revoke"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

function ApiKeysCards() {
  const [keys, setKeys] = React.useState<ApiKey[]>(DEMO_KEYS);
  const [creating, setCreating] = React.useState(false);
  const [newName, setNewName] = React.useState("");

  const handleRevoke = (id: string) => {
    setKeys((prev) =>
      prev.map((k) => (k.id === id ? { ...k, status: "revoked" as const } : k))
    );
  };

  const handleRegenerate = (id: string) => {
    const randomSuffix = Array.from({ length: 32 }, () =>
      "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)]
    ).join("");
    setKeys((prev) =>
      prev.map((k) =>
        k.id === id ? { ...k, key: `${k.prefix}${randomSuffix}` } : k
      )
    );
  };

  const handleCreate = () => {
    if (!newName.trim()) return;
    const newKey: ApiKey = {
      id: String(Date.now()),
      name: newName.trim(),
      key: `key_live_${Array.from({ length: 32 }, () => "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)]).join("")}`,
      prefix: "key_live_",
      permissions: ["read"],
      created: "Apr 4, 2026",
      lastUsed: "Never",
      status: "active",
      environment: "production",
      usage: Array.from({ length: 12 }, () => 0),
      requestCount: 0,
      rateLimit: 5000,
      rateLimitUsed: 0,
      recentLog: [],
    };
    setKeys((prev) => [newKey, ...prev]);
    setNewName("");
    setCreating(false);
  };

  return (
    <div
      className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-6 md:p-10"
      data-testid="api-keys-page"
    >
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary-100 dark:bg-primary-900/50">
              <Key size={24} weight="duotone" className="text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-secondary-900 dark:text-secondary-50">
                API Keys
              </h1>
              <p className="text-sm text-secondary-500 dark:text-secondary-400">
                {keys.filter((k) => k.status === "active").length} active keys
              </p>
            </div>
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Create new key card */}
          {creating ? (
            <div
              className={cn(
                "rounded-xl border-2 border-dashed border-primary-300 dark:border-primary-700",
                "bg-primary-50/50 dark:bg-primary-950/20 p-5"
              )}
              style={{ animation: `cardIn 0.3s ${SPRING} both` }}
            >
              <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-50 mb-3">
                Create new key
              </h3>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Key name..."
                className={cn(
                  "w-full px-3 py-2 rounded-lg text-sm mb-3",
                  "bg-white dark:bg-secondary-800",
                  "border border-secondary-300 dark:border-secondary-700",
                  "text-secondary-900 dark:text-secondary-50",
                  "placeholder:text-secondary-400 dark:placeholder:text-secondary-500",
                  "focus:outline-none focus:ring-2 focus:ring-primary-500"
                )}
                autoFocus
                aria-label="New key name"
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCreate}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium",
                    "bg-primary-600 text-white hover:bg-primary-700",
                    "dark:bg-primary-500 dark:hover:bg-primary-600",
                    "transition-all duration-200 active:scale-[0.98]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setCreating(false)}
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
          ) : (
            <button
              type="button"
              onClick={() => setCreating(true)}
              className={cn(
                "rounded-xl border-2 border-dashed",
                "border-secondary-300 dark:border-secondary-700",
                "hover:border-primary-400 dark:hover:border-primary-600",
                "bg-transparent hover:bg-primary-50/50 dark:hover:bg-primary-950/20",
                "flex flex-col items-center justify-center gap-2 p-8",
                "transition-all duration-200",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                "active:scale-[0.98]",
                "min-h-[200px]"
              )}
              style={{
                animation: `cardIn 0.5s ${SPRING} both`,
                transitionTimingFunction: SPRING,
              }}
              aria-label="Create new API key"
            >
              <div className="p-3 rounded-full bg-secondary-100 dark:bg-secondary-800">
                <Plus
                  size={24}
                  className="text-secondary-400 dark:text-secondary-500"
                />
              </div>
              <span className="text-sm font-medium text-secondary-500 dark:text-secondary-400">
                Create new key
              </span>
            </button>
          )}

          {/* Key cards */}
          {keys.map((apiKey, i) => (
            <KeyCard
              key={apiKey.id}
              apiKey={apiKey}
              index={i + 1}
              onRevoke={handleRevoke}
              onRegenerate={handleRegenerate}
            />
          ))}
        </div>
      </div>

      <style>{`
        @keyframes cardIn {
          from {
            opacity: 0;
            transform: translateY(12px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes fadeSlideIn {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

export default ApiKeysCards;
