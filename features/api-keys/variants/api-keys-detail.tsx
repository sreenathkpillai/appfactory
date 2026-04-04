"use client";

import * as React from "react";
import {
  Key,
  Copy,
  Check,
  Eye,
  EyeSlash,
  Trash,
  Plus,
  ShieldCheck,
  Globe,
  Lightning,
  ArrowsClockwise,
  MagnifyingGlass,
  Timer,
  Plugs,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Permission {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
}

interface Request {
  method: string;
  path: string;
  status: number;
  duration: string;
  timestamp: string;
}

interface ApiKey {
  id: string;
  name: string;
  key: string;
  prefix: string;
  status: "active" | "revoked";
  environment: "production" | "development";
  created: string;
  lastUsed: string;
  permissions: Permission[];
  usage: number[];
  recentRequests: Request[];
  ipAllowlist: string[];
  webhookUrl: string;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16, 1, 0.3, 1)";

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const DEMO_KEYS: ApiKey[] = [
  {
    id: "1",
    name: "Production Backend",
    key: "key_live_a1b2c3d4e5f6g7h8i9j0klmnopqrstuv",
    prefix: "key_live_",
    status: "active",
    environment: "production",
    created: "Jan 15, 2026",
    lastUsed: "2 hours ago",
    permissions: [
      { id: "read", label: "Read", description: "Read access to all resources", enabled: true },
      { id: "write", label: "Write", description: "Create and update resources", enabled: true },
      { id: "delete", label: "Delete", description: "Delete resources permanently", enabled: false },
      { id: "admin", label: "Admin", description: "Full administrative access", enabled: true },
      { id: "billing", label: "Billing", description: "Access billing and invoices", enabled: false },
    ],
    usage: [120, 340, 280, 510, 430, 670, 380, 590, 450, 620, 550, 480, 710, 630, 520, 680, 540, 490, 750, 610, 470, 560, 640, 530],
    recentRequests: [
      { method: "GET", path: "/api/v1/users", status: 200, duration: "45ms", timestamp: "14:32:01" },
      { method: "POST", path: "/api/v1/orders", status: 201, duration: "120ms", timestamp: "14:31:45" },
      { method: "GET", path: "/api/v1/products?limit=50", status: 200, duration: "38ms", timestamp: "14:31:20" },
      { method: "PUT", path: "/api/v1/users/42", status: 200, duration: "67ms", timestamp: "14:30:55" },
      { method: "DELETE", path: "/api/v1/sessions/old", status: 204, duration: "12ms", timestamp: "14:30:30" },
    ],
    ipAllowlist: ["192.168.1.0/24", "10.0.0.0/8"],
    webhookUrl: "https://api.example.com/webhooks/keys",
  },
  {
    id: "2",
    name: "Mobile App Client",
    key: "key_live_x9y8w7v6u5t4s3r2q1ponmlkjihgfedcb",
    prefix: "key_live_",
    status: "active",
    environment: "production",
    created: "Feb 8, 2026",
    lastUsed: "1 day ago",
    permissions: [
      { id: "read", label: "Read", description: "Read access to all resources", enabled: true },
      { id: "write", label: "Write", description: "Create and update resources", enabled: false },
      { id: "delete", label: "Delete", description: "Delete resources permanently", enabled: false },
      { id: "admin", label: "Admin", description: "Full administrative access", enabled: false },
      { id: "billing", label: "Billing", description: "Access billing and invoices", enabled: false },
    ],
    usage: [50, 120, 80, 150, 220, 180, 250, 300, 280, 350, 400, 380, 310, 420, 370, 290, 440, 360, 320, 450, 390, 340, 460, 410],
    recentRequests: [
      { method: "GET", path: "/api/v1/feed", status: 200, duration: "55ms", timestamp: "12:05:33" },
      { method: "GET", path: "/api/v1/profile", status: 200, duration: "32ms", timestamp: "12:04:18" },
      { method: "GET", path: "/api/v1/notifications", status: 200, duration: "28ms", timestamp: "12:03:44" },
      { method: "GET", path: "/api/v1/settings", status: 200, duration: "19ms", timestamp: "12:02:10" },
      { method: "GET", path: "/api/v1/feed?page=2", status: 200, duration: "48ms", timestamp: "12:01:05" },
    ],
    ipAllowlist: [],
    webhookUrl: "",
  },
  {
    id: "3",
    name: "CI/CD Pipeline",
    key: "key_test_m1n2o3p4q5r6s7t8u9v0wxyzabcdefghij",
    prefix: "key_test_",
    status: "active",
    environment: "development",
    created: "Mar 1, 2026",
    lastUsed: "4 hours ago",
    permissions: [
      { id: "read", label: "Read", description: "Read access to all resources", enabled: true },
      { id: "write", label: "Write", description: "Create and update resources", enabled: true },
      { id: "delete", label: "Delete", description: "Delete resources permanently", enabled: true },
      { id: "admin", label: "Admin", description: "Full administrative access", enabled: false },
      { id: "billing", label: "Billing", description: "Access billing and invoices", enabled: false },
    ],
    usage: [20, 80, 40, 120, 60, 150, 90, 180, 110, 200, 140, 220, 160, 240, 170, 250, 190, 260, 210, 270, 230, 280, 250, 290],
    recentRequests: [
      { method: "POST", path: "/api/v1/deploy", status: 200, duration: "340ms", timestamp: "10:12:44" },
      { method: "GET", path: "/api/v1/status", status: 200, duration: "15ms", timestamp: "10:12:00" },
      { method: "POST", path: "/api/v1/builds", status: 201, duration: "89ms", timestamp: "10:11:30" },
      { method: "GET", path: "/api/v1/artifacts", status: 200, duration: "42ms", timestamp: "10:10:55" },
      { method: "DELETE", path: "/api/v1/cache", status: 204, duration: "8ms", timestamp: "10:10:20" },
    ],
    ipAllowlist: ["172.16.0.0/12"],
    webhookUrl: "https://ci.example.com/hooks/deploy",
  },
  {
    id: "4",
    name: "Legacy Integration",
    key: "key_live_z0a1b2c3d4e5f6g7h8i9jklmnopqrstuvw",
    prefix: "key_live_",
    status: "revoked",
    environment: "production",
    created: "Nov 20, 2025",
    lastUsed: "Jan 5, 2026",
    permissions: [
      { id: "read", label: "Read", description: "Read access to all resources", enabled: true },
      { id: "write", label: "Write", description: "Create and update resources", enabled: false },
      { id: "delete", label: "Delete", description: "Delete resources permanently", enabled: false },
      { id: "admin", label: "Admin", description: "Full administrative access", enabled: false },
      { id: "billing", label: "Billing", description: "Access billing and invoices", enabled: false },
    ],
    usage: [300, 250, 200, 150, 100, 50, 20, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    recentRequests: [],
    ipAllowlist: [],
    webhookUrl: "",
  },
];

/* ------------------------------------------------------------------ */
/*  Usage line chart                                                   */
/* ------------------------------------------------------------------ */

function UsageLineChart({ data }: { data: number[] }) {
  const max = Math.max(...data, 1);
  const w = 400;
  const h = 120;
  const padding = 4;

  const points = data.map((v, i) => {
    const x = padding + (i / (data.length - 1)) * (w - padding * 2);
    const y = padding + (1 - v / max) * (h - padding * 2);
    return { x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${h} L ${points[0].x} ${h} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-32" role="img" aria-label="Usage over time">
      <defs>
        <linearGradient id="usageGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" className="[stop-color:var(--color-primary-400)]" stopOpacity="0.3" />
          <stop offset="100%" className="[stop-color:var(--color-primary-400)]" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Grid lines */}
      {[0.25, 0.5, 0.75].map((pct) => (
        <line
          key={pct}
          x1={padding}
          y1={padding + pct * (h - padding * 2)}
          x2={w - padding}
          y2={padding + pct * (h - padding * 2)}
          className="stroke-secondary-200 dark:stroke-secondary-700"
          strokeWidth="0.5"
          strokeDasharray="4 4"
        />
      ))}
      {/* Area fill */}
      <path d={areaPath} fill="url(#usageGradient)" />
      {/* Line */}
      <path
        d={linePath}
        fill="none"
        className="stroke-primary-500 dark:stroke-primary-400"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Endpoint dot */}
      <circle
        cx={points[points.length - 1].x}
        cy={points[points.length - 1].y}
        r="3"
        className="fill-primary-500 dark:fill-primary-400"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Toggle switch                                                      */
/* ------------------------------------------------------------------ */

function Toggle({
  enabled,
  onChange,
  label,
}: {
  enabled: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      onClick={() => onChange(!enabled)}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2",
        "dark:focus-visible:ring-offset-secondary-900",
        enabled
          ? "bg-primary-600 dark:bg-primary-500"
          : "bg-secondary-300 dark:bg-secondary-600"
      )}
      style={{ transitionTimingFunction: SPRING }}
    >
      <span
        className={cn(
          "pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm",
          "transition-transform duration-200",
          enabled ? "translate-x-4" : "translate-x-0.5"
        )}
        style={{
          transitionTimingFunction: SPRING,
          marginTop: "2px",
        }}
      />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

function ApiKeysDetail() {
  const [keys, setKeys] = React.useState<ApiKey[]>(DEMO_KEYS);
  const [selectedId, setSelectedId] = React.useState<string>(DEMO_KEYS[0].id);
  const [search, setSearch] = React.useState("");
  const [copied, setCopied] = React.useState(false);
  const [revealed, setRevealed] = React.useState(false);
  const [regenerating, setRegenerating] = React.useState(false);
  const [regenCountdown, setRegenCountdown] = React.useState(0);
  const [webhookEdit, setWebhookEdit] = React.useState<string | null>(null);
  const [newIp, setNewIp] = React.useState("");

  const selected = keys.find((k) => k.id === selectedId) ?? keys[0];
  const filtered = keys.filter((k) =>
    k.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(selected.key);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTogglePermission = (permId: string) => {
    setKeys((prev) =>
      prev.map((k) =>
        k.id === selectedId
          ? {
              ...k,
              permissions: k.permissions.map((p) =>
                p.id === permId ? { ...p, enabled: !p.enabled } : p
              ),
            }
          : k
      )
    );
  };

  const handleRegenerate = () => {
    setRegenerating(true);
    setRegenCountdown(3);
    const interval = setInterval(() => {
      setRegenCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          const randomSuffix = Array.from({ length: 32 }, () =>
            "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)]
          ).join("");
          setKeys((prevKeys) =>
            prevKeys.map((k) =>
              k.id === selectedId
                ? { ...k, key: `${k.prefix}${randomSuffix}` }
                : k
            )
          );
          setRegenerating(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleAddIp = () => {
    if (!newIp.trim()) return;
    setKeys((prev) =>
      prev.map((k) =>
        k.id === selectedId
          ? { ...k, ipAllowlist: [...k.ipAllowlist, newIp.trim()] }
          : k
      )
    );
    setNewIp("");
  };

  const handleRemoveIp = (ip: string) => {
    setKeys((prev) =>
      prev.map((k) =>
        k.id === selectedId
          ? { ...k, ipAllowlist: k.ipAllowlist.filter((x) => x !== ip) }
          : k
      )
    );
  };

  const handleSaveWebhook = () => {
    if (webhookEdit === null) return;
    setKeys((prev) =>
      prev.map((k) =>
        k.id === selectedId ? { ...k, webhookUrl: webhookEdit } : k
      )
    );
    setWebhookEdit(null);
  };

  const masked = `${selected.prefix}${"•".repeat(16)}${selected.key.slice(-4)}`;

  return (
    <div
      className="min-h-screen bg-secondary-50 dark:bg-secondary-950 flex"
      data-testid="api-keys-page"
    >
      {/* Left sidebar */}
      <aside
        className={cn(
          "w-72 shrink-0 border-r border-secondary-200 dark:border-secondary-800",
          "bg-white dark:bg-secondary-900 flex flex-col"
        )}
      >
        <div className="p-4 border-b border-secondary-200 dark:border-secondary-800">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/50">
              <Key size={18} weight="duotone" className="text-primary-600 dark:text-primary-400" />
            </div>
            <h1 className="text-lg font-semibold text-secondary-900 dark:text-secondary-50">
              API Keys
            </h1>
          </div>

          {/* Search */}
          <div className="relative">
            <MagnifyingGlass
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400 dark:text-secondary-500"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search keys..."
              className={cn(
                "w-full pl-8 pr-3 py-2 rounded-lg text-sm",
                "bg-secondary-50 dark:bg-secondary-800",
                "border border-secondary-200 dark:border-secondary-700",
                "text-secondary-900 dark:text-secondary-50",
                "placeholder:text-secondary-400 dark:placeholder:text-secondary-500",
                "focus:outline-none focus:ring-2 focus:ring-primary-500",
                "transition-all duration-150"
              )}
              aria-label="Search API keys"
            />
          </div>
        </div>

        {/* Key list */}
        <nav className="flex-1 overflow-y-auto p-2" aria-label="API key list">
          {filtered.map((k) => (
            <button
              key={k.id}
              type="button"
              onClick={() => {
                setSelectedId(k.id);
                setRevealed(false);
                setCopied(false);
                setWebhookEdit(null);
              }}
              className={cn(
                "w-full text-left px-3 py-2.5 rounded-lg mb-1 transition-all duration-150",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                k.id === selectedId
                  ? "bg-primary-50 dark:bg-primary-900/30 border border-primary-200 dark:border-primary-800"
                  : "hover:bg-secondary-50 dark:hover:bg-secondary-800/50 border border-transparent"
              )}
              style={{ transitionTimingFunction: SPRING }}
              aria-current={k.id === selectedId ? "true" : undefined}
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "text-sm font-medium",
                    k.id === selectedId
                      ? "text-primary-700 dark:text-primary-300"
                      : "text-secondary-900 dark:text-secondary-50"
                  )}
                >
                  {k.name}
                </span>
                <span
                  className={cn(
                    "w-2 h-2 rounded-full",
                    k.status === "active"
                      ? "bg-green-500 dark:bg-green-400"
                      : "bg-red-500 dark:bg-red-400"
                  )}
                  aria-label={k.status}
                />
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                <span
                  className={cn(
                    "text-xs",
                    k.environment === "production"
                      ? "text-tertiary-600 dark:text-tertiary-400"
                      : "text-secondary-500 dark:text-secondary-400"
                  )}
                >
                  {k.environment}
                </span>
                <span className="text-secondary-300 dark:text-secondary-600">|</span>
                <code className="text-xs font-mono text-secondary-400 dark:text-secondary-500">
                  {k.prefix}...{k.key.slice(-4)}
                </code>
              </div>
            </button>
          ))}
        </nav>
      </aside>

      {/* Right detail panel */}
      <main className="flex-1 overflow-y-auto p-6 md:p-8">
        <div
          className="max-w-3xl"
          style={{ animation: `panelIn 0.35s ${SPRING} both` }}
          key={selected.id}
        >
          {/* Key header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="flex items-center gap-2.5 mb-1">
                <h2 className="text-xl font-semibold text-secondary-900 dark:text-secondary-50">
                  {selected.name}
                </h2>
                <span
                  className={cn(
                    "px-2 py-0.5 rounded-full text-xs font-medium",
                    selected.status === "active"
                      ? "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300"
                      : "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300"
                  )}
                >
                  {selected.status}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-secondary-500 dark:text-secondary-400">
                <span className="inline-flex items-center gap-1">
                  {selected.environment === "production" ? (
                    <Globe size={12} />
                  ) : (
                    <Lightning size={12} />
                  )}
                  {selected.environment}
                </span>
                <span>Created {selected.created}</span>
                <span>Last used {selected.lastUsed}</span>
              </div>
            </div>
          </div>

          {/* Key value */}
          <div
            className={cn(
              "flex items-center gap-2 px-4 py-3 rounded-xl mb-6",
              "bg-white dark:bg-secondary-900",
              "border border-secondary-200 dark:border-secondary-800",
              "shadow-sm shadow-secondary-200/50 dark:shadow-secondary-950/50"
            )}
          >
            <code className="flex-1 font-mono text-sm text-secondary-700 dark:text-secondary-300 select-all">
              {revealed ? selected.key : masked}
            </code>
            <button
              type="button"
              onClick={() => setRevealed(!revealed)}
              className={cn(
                "p-1.5 rounded-md transition-all duration-150",
                "hover:bg-secondary-100 dark:hover:bg-secondary-800",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              )}
              aria-label={revealed ? "Hide key" : "Reveal key"}
            >
              {revealed ? (
                <EyeSlash size={16} className="text-secondary-500 dark:text-secondary-400" />
              ) : (
                <Eye size={16} className="text-secondary-500 dark:text-secondary-400" />
              )}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className={cn(
                "p-1.5 rounded-md transition-all duration-200",
                "hover:bg-secondary-100 dark:hover:bg-secondary-800",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              )}
              style={{ transitionTimingFunction: SPRING }}
              aria-label={copied ? "Copied" : "Copy key to clipboard"}
            >
              {copied ? (
                <Check size={16} weight="bold" className="text-green-600 dark:text-green-400 scale-110" />
              ) : (
                <Copy size={16} className="text-secondary-500 dark:text-secondary-400" />
              )}
            </button>
          </div>

          {/* Permissions */}
          <section className="mb-6" aria-label="Key permissions">
            <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-50 mb-3 flex items-center gap-2">
              <ShieldCheck size={16} className="text-primary-600 dark:text-primary-400" />
              Permissions
            </h3>
            <div
              className={cn(
                "rounded-xl p-4 space-y-3",
                "bg-white dark:bg-secondary-900",
                "border border-secondary-200 dark:border-secondary-800"
              )}
            >
              {selected.permissions.map((perm) => (
                <div key={perm.id} className="flex items-center justify-between">
                  <div>
                    <span className="text-sm font-medium text-secondary-900 dark:text-secondary-50">
                      {perm.label}
                    </span>
                    <p className="text-xs text-secondary-500 dark:text-secondary-400">
                      {perm.description}
                    </p>
                  </div>
                  <Toggle
                    enabled={perm.enabled}
                    onChange={() => handleTogglePermission(perm.id)}
                    label={`Toggle ${perm.label} permission`}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Usage chart */}
          <section className="mb-6" aria-label="Usage over time">
            <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-50 mb-3 flex items-center gap-2">
              <Lightning size={16} className="text-primary-600 dark:text-primary-400" />
              Usage (last 24 hours)
            </h3>
            <div
              className={cn(
                "rounded-xl p-4",
                "bg-white dark:bg-secondary-900",
                "border border-secondary-200 dark:border-secondary-800"
              )}
            >
              <UsageLineChart data={selected.usage} />
            </div>
          </section>

          {/* Recent requests */}
          {selected.recentRequests.length > 0 && (
            <section className="mb-6" aria-label="Recent requests">
              <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-50 mb-3 flex items-center gap-2">
                <Globe size={16} className="text-primary-600 dark:text-primary-400" />
                Recent requests
              </h3>
              <div
                className={cn(
                  "rounded-xl overflow-hidden",
                  "bg-white dark:bg-secondary-900",
                  "border border-secondary-200 dark:border-secondary-800"
                )}
              >
                <table className="w-full" role="table" aria-label="Recent API requests">
                  <thead>
                    <tr className="border-b border-secondary-200 dark:border-secondary-800">
                      {["Method", "Path", "Status", "Duration", "Time"].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider text-secondary-500 dark:text-secondary-400"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {selected.recentRequests.map((req, i) => (
                      <tr
                        key={i}
                        className="border-b border-secondary-100 dark:border-secondary-800/50 last:border-0"
                      >
                        <td className="px-4 py-2">
                          <span
                            className={cn(
                              "px-1.5 py-0.5 rounded text-xs font-mono font-medium",
                              req.method === "GET"
                                ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                                : req.method === "POST"
                                  ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                                  : req.method === "PUT"
                                    ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300"
                                    : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                            )}
                          >
                            {req.method}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-xs font-mono text-secondary-700 dark:text-secondary-300 truncate max-w-[200px]">
                          {req.path}
                        </td>
                        <td className="px-4 py-2">
                          <span
                            className={cn(
                              "text-xs font-mono",
                              req.status < 300
                                ? "text-green-600 dark:text-green-400"
                                : req.status < 400
                                  ? "text-yellow-600 dark:text-yellow-400"
                                  : "text-red-600 dark:text-red-400"
                            )}
                          >
                            {req.status}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-xs text-secondary-500 dark:text-secondary-400 font-mono">
                          {req.duration}
                        </td>
                        <td className="px-4 py-2 text-xs text-secondary-500 dark:text-secondary-400">
                          {req.timestamp}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* IP Allowlist */}
          <section className="mb-6" aria-label="IP allowlist">
            <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-50 mb-3 flex items-center gap-2">
              <ShieldCheck size={16} className="text-primary-600 dark:text-primary-400" />
              IP Allowlist
            </h3>
            <div
              className={cn(
                "rounded-xl p-4",
                "bg-white dark:bg-secondary-900",
                "border border-secondary-200 dark:border-secondary-800"
              )}
            >
              <div className="flex flex-wrap gap-2 mb-3">
                {selected.ipAllowlist.length === 0 && (
                  <span className="text-xs text-secondary-400 dark:text-secondary-500">
                    No IP restrictions - all IPs allowed
                  </span>
                )}
                {selected.ipAllowlist.map((ip) => (
                  <span
                    key={ip}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg",
                      "bg-secondary-100 dark:bg-secondary-800",
                      "text-xs font-mono text-secondary-700 dark:text-secondary-300"
                    )}
                  >
                    {ip}
                    <button
                      type="button"
                      onClick={() => handleRemoveIp(ip)}
                      className={cn(
                        "p-0.5 rounded hover:bg-secondary-200 dark:hover:bg-secondary-700",
                        "text-secondary-400 dark:text-secondary-500 hover:text-red-500 dark:hover:text-red-400",
                        "transition-colors duration-150",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                      )}
                      aria-label={`Remove IP ${ip}`}
                    >
                      <Trash size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newIp}
                  onChange={(e) => setNewIp(e.target.value)}
                  placeholder="Add CIDR (e.g. 10.0.0.0/8)"
                  className={cn(
                    "flex-1 px-3 py-1.5 rounded-lg text-xs font-mono",
                    "bg-secondary-50 dark:bg-secondary-800",
                    "border border-secondary-200 dark:border-secondary-700",
                    "text-secondary-900 dark:text-secondary-50",
                    "placeholder:text-secondary-400 dark:placeholder:text-secondary-500",
                    "focus:outline-none focus:ring-2 focus:ring-primary-500"
                  )}
                  aria-label="Add IP to allowlist"
                  onKeyDown={(e) => e.key === "Enter" && handleAddIp()}
                />
                <button
                  type="button"
                  onClick={handleAddIp}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium",
                    "bg-primary-600 text-white hover:bg-primary-700",
                    "dark:bg-primary-500 dark:hover:bg-primary-600",
                    "transition-all duration-150 active:scale-[0.98]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </section>

          {/* Webhook URL */}
          <section className="mb-6" aria-label="Webhook configuration">
            <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-50 mb-3 flex items-center gap-2">
              <Plugs size={16} className="text-primary-600 dark:text-primary-400" />
              Webhook URL
            </h3>
            <div
              className={cn(
                "rounded-xl p-4",
                "bg-white dark:bg-secondary-900",
                "border border-secondary-200 dark:border-secondary-800"
              )}
            >
              <div className="flex gap-2">
                <input
                  type="url"
                  value={webhookEdit !== null ? webhookEdit : selected.webhookUrl}
                  onChange={(e) => setWebhookEdit(e.target.value)}
                  onFocus={() => {
                    if (webhookEdit === null) setWebhookEdit(selected.webhookUrl);
                  }}
                  placeholder="https://your-domain.com/webhooks/keys"
                  className={cn(
                    "flex-1 px-3 py-2 rounded-lg text-sm font-mono",
                    "bg-secondary-50 dark:bg-secondary-800",
                    "border border-secondary-200 dark:border-secondary-700",
                    "text-secondary-900 dark:text-secondary-50",
                    "placeholder:text-secondary-400 dark:placeholder:text-secondary-500",
                    "focus:outline-none focus:ring-2 focus:ring-primary-500"
                  )}
                  aria-label="Webhook URL"
                />
                {webhookEdit !== null && (
                  <button
                    type="button"
                    onClick={handleSaveWebhook}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm font-medium",
                      "bg-primary-600 text-white hover:bg-primary-700",
                      "dark:bg-primary-500 dark:hover:bg-primary-600",
                      "transition-all duration-150 active:scale-[0.98]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                    )}
                    style={{ transitionTimingFunction: SPRING }}
                  >
                    Save
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Regenerate key */}
          {selected.status === "active" && (
            <section aria-label="Regenerate key">
              <div
                className={cn(
                  "rounded-xl p-4 flex items-center justify-between",
                  "bg-white dark:bg-secondary-900",
                  "border border-secondary-200 dark:border-secondary-800"
                )}
              >
                <div>
                  <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-50 flex items-center gap-2">
                    <ArrowsClockwise size={16} className="text-primary-600 dark:text-primary-400" />
                    Regenerate Key
                  </h3>
                  <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">
                    Generate a new key value. The old key will stop working immediately.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRegenerate}
                  disabled={regenerating}
                  className={cn(
                    "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium",
                    "border border-secondary-200 dark:border-secondary-700",
                    "text-secondary-700 dark:text-secondary-300",
                    "hover:bg-secondary-50 dark:hover:bg-secondary-800",
                    "transition-all duration-200 active:scale-[0.98]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                    "disabled:opacity-50 disabled:cursor-not-allowed"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                  aria-label="Regenerate API key"
                >
                  {regenerating ? (
                    <>
                      <Timer size={16} className="animate-pulse" />
                      Regenerating in {regenCountdown}s
                    </>
                  ) : (
                    <>
                      <ArrowsClockwise size={16} />
                      Regenerate
                    </>
                  )}
                </button>
              </div>
            </section>
          )}
        </div>
      </main>

      <style>{`
        @keyframes panelIn {
          from {
            opacity: 0;
            transform: translateX(8px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
}

export default ApiKeysDetail;
