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
  Lightning,
  Globe,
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
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16, 1, 0.3, 1)";
const STAGGER_MS = 60;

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
    created: "2026-01-15",
    lastUsed: "2026-04-03",
    status: "active",
    environment: "production",
    usage: [12, 45, 32, 67, 54, 89, 43, 76, 55, 62, 70, 48],
  },
  {
    id: "2",
    name: "Mobile App Client",
    key: "key_live_x9y8w7v6u5t4s3r2q1ponmlkjihgfedcb",
    prefix: "key_live_",
    permissions: ["read"],
    created: "2026-02-08",
    lastUsed: "2026-04-02",
    status: "active",
    environment: "production",
    usage: [5, 12, 8, 15, 22, 18, 25, 30, 28, 35, 40, 38],
  },
  {
    id: "3",
    name: "CI/CD Pipeline",
    key: "key_test_m1n2o3p4q5r6s7t8u9v0wxyzabcdefghij",
    prefix: "key_test_",
    permissions: ["read", "write"],
    created: "2026-03-01",
    lastUsed: "2026-04-01",
    status: "active",
    environment: "development",
    usage: [2, 8, 4, 12, 6, 15, 9, 18, 11, 20, 14, 22],
  },
  {
    id: "4",
    name: "Legacy Integration",
    key: "key_live_z0a1b2c3d4e5f6g7h8i9jklmnopqrstuvw",
    prefix: "key_live_",
    permissions: ["read"],
    created: "2025-11-20",
    lastUsed: "2026-01-05",
    status: "revoked",
    environment: "production",
    usage: [30, 25, 20, 15, 10, 5, 2, 0, 0, 0, 0, 0],
  },
  {
    id: "5",
    name: "Staging Webhook",
    key: "key_test_q9w8e7r6t5y4u3i2o1plasdfghjklzxcvbn",
    prefix: "key_test_",
    permissions: ["read", "write"],
    created: "2026-03-20",
    lastUsed: "2026-04-03",
    status: "active",
    environment: "development",
    usage: [1, 3, 5, 7, 10, 14, 18, 22, 26, 30, 34, 38],
  },
];

const ALL_PERMISSIONS = ["read", "write", "admin", "delete"];

/* ------------------------------------------------------------------ */
/*  Sparkline component                                                */
/* ------------------------------------------------------------------ */

function Sparkline({ data, className }: { data: number[]; className?: string }) {
  const max = Math.max(...data, 1);
  const w = 80;
  const h = 24;
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - (v / max) * h;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={cn("w-20 h-6", className)}
      aria-label="Usage sparkline"
      role="img"
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-primary-500 dark:text-primary-400"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Masked key display                                                 */
/* ------------------------------------------------------------------ */

function MaskedKey({
  keyValue,
  prefix,
}: {
  keyValue: string;
  prefix: string;
}) {
  const [revealed, setRevealed] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const masked = `${prefix}${"•".repeat(16)}${keyValue.slice(-4)}`;
  const display = revealed ? keyValue : masked;

  const handleCopy = () => {
    navigator.clipboard.writeText(keyValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <span className="inline-flex items-center gap-1.5">
      <code className="font-mono text-xs text-secondary-700 dark:text-secondary-300 select-all">
        {display}
      </code>
      <button
        type="button"
        onClick={() => setRevealed(!revealed)}
        className={cn(
          "p-1 rounded-md transition-all duration-200",
          "hover:bg-secondary-100 dark:hover:bg-secondary-800",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
        )}
        style={{ transitionTimingFunction: SPRING }}
        aria-label={revealed ? "Hide key" : "Reveal key"}
      >
        {revealed ? (
          <EyeSlash size={14} className="text-secondary-500 dark:text-secondary-400" />
        ) : (
          <Eye size={14} className="text-secondary-500 dark:text-secondary-400" />
        )}
      </button>
      <button
        type="button"
        onClick={handleCopy}
        className={cn(
          "p-1 rounded-md transition-all duration-200",
          "hover:bg-secondary-100 dark:hover:bg-secondary-800",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
          copied && "scale-110"
        )}
        style={{ transitionTimingFunction: SPRING }}
        aria-label={copied ? "Copied" : "Copy key"}
      >
        {copied ? (
          <Check
            size={14}
            weight="bold"
            className="text-green-600 dark:text-green-400"
          />
        ) : (
          <Copy size={14} className="text-secondary-500 dark:text-secondary-400" />
        )}
      </button>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

function ApiKeysTable() {
  const [keys, setKeys] = React.useState<ApiKey[]>(DEMO_KEYS);
  const [env, setEnv] = React.useState<"production" | "development">("production");
  const [creating, setCreating] = React.useState(false);
  const [newName, setNewName] = React.useState("");
  const [newPerms, setNewPerms] = React.useState<string[]>(["read"]);
  const [revokeConfirm, setRevokeConfirm] = React.useState<string | null>(null);

  const filtered = keys.filter((k) => k.environment === env);

  const handleCreate = () => {
    if (!newName.trim()) return;
    const prefix = env === "production" ? "key_live_" : "key_test_";
    const randomSuffix = Array.from({ length: 32 }, () =>
      "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)]
    ).join("");
    const newKey: ApiKey = {
      id: String(Date.now()),
      name: newName.trim(),
      key: `${prefix}${randomSuffix}`,
      prefix,
      permissions: newPerms,
      created: "2026-04-04",
      lastUsed: "Never",
      status: "active",
      environment: env,
      usage: Array.from({ length: 12 }, () => 0),
    };
    setKeys((prev) => [newKey, ...prev]);
    setNewName("");
    setNewPerms(["read"]);
    setCreating(false);
  };

  const handleRevoke = (id: string) => {
    if (revokeConfirm === id) {
      setKeys((prev) =>
        prev.map((k) => (k.id === id ? { ...k, status: "revoked" as const } : k))
      );
      setRevokeConfirm(null);
    } else {
      setRevokeConfirm(id);
    }
  };

  return (
    <div
      className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-6 md:p-10"
      data-testid="api-keys-page"
    >
      {/* Header */}
      <div className="max-w-6xl mx-auto">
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
                Manage your API credentials and permissions
              </p>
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
            aria-label="Create new API key"
          >
            <Plus size={16} weight="bold" />
            Create Key
          </button>
        </div>

        {/* Environment toggle */}
        <div className="flex gap-1 p-1 rounded-lg bg-secondary-100 dark:bg-secondary-900 w-fit mb-6">
          {(["production", "development"] as const).map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => setEnv(e)}
              className={cn(
                "px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-200",
                env === e
                  ? "bg-white dark:bg-secondary-800 text-secondary-900 dark:text-secondary-50 shadow-sm"
                  : "text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-300"
              )}
              style={{ transitionTimingFunction: SPRING }}
              aria-pressed={env === e}
            >
              {e === "production" ? (
                <span className="inline-flex items-center gap-1.5">
                  <Globe size={14} />
                  Production
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  <Lightning size={14} />
                  Development
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Table */}
        <div
          className={cn(
            "rounded-xl border border-secondary-200 dark:border-secondary-800",
            "bg-white dark:bg-secondary-900",
            "shadow-sm shadow-secondary-200/50 dark:shadow-secondary-950/50",
            "overflow-hidden"
          )}
        >
          <table className="w-full" role="table" aria-label="API keys">
            <thead>
              <tr className="border-b border-secondary-200 dark:border-secondary-800">
                {["Name", "Key", "Permissions", "Created", "Last Used", "Usage", "Status", ""].map(
                  (col) => (
                    <th
                      key={col}
                      className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-secondary-500 dark:text-secondary-400"
                    >
                      {col}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {/* Inline create row */}
              {creating && (
                <tr className="border-b border-secondary-200 dark:border-secondary-800 bg-primary-50/50 dark:bg-primary-950/20">
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Key name..."
                      className={cn(
                        "w-full px-3 py-1.5 rounded-md text-sm",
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
                  </td>
                  <td className="px-4 py-3 text-xs text-secondary-400 dark:text-secondary-500 font-mono">
                    Auto-generated
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {ALL_PERMISSIONS.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() =>
                            setNewPerms((prev) =>
                              prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
                            )
                          }
                          className={cn(
                            "px-2 py-0.5 rounded text-xs font-medium transition-all duration-150",
                            newPerms.includes(p)
                              ? "bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300"
                              : "bg-secondary-100 dark:bg-secondary-800 text-secondary-500 dark:text-secondary-400"
                          )}
                          aria-pressed={newPerms.includes(p)}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </td>
                  <td colSpan={4} className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleCreate}
                        className={cn(
                          "px-3 py-1 rounded-md text-xs font-medium",
                          "bg-primary-600 text-white hover:bg-primary-700",
                          "dark:bg-primary-500 dark:hover:bg-primary-600",
                          "transition-all duration-150 active:scale-[0.98]"
                        )}
                        style={{ transitionTimingFunction: SPRING }}
                      >
                        Create
                      </button>
                      <button
                        type="button"
                        onClick={() => setCreating(false)}
                        className={cn(
                          "px-3 py-1 rounded-md text-xs font-medium",
                          "text-secondary-600 dark:text-secondary-400",
                          "hover:bg-secondary-100 dark:hover:bg-secondary-800",
                          "transition-all duration-150"
                        )}
                      >
                        Cancel
                      </button>
                    </div>
                  </td>
                </tr>
              )}

              {/* Key rows */}
              {filtered.map((apiKey, i) => (
                <tr
                  key={apiKey.id}
                  className={cn(
                    "border-b border-secondary-100 dark:border-secondary-800/50 last:border-0",
                    "transition-colors duration-150",
                    "hover:bg-secondary-50 dark:hover:bg-secondary-800/30",
                    apiKey.status === "revoked" && "opacity-60"
                  )}
                  style={{
                    animation: `tableRowIn 0.4s ${SPRING} ${i * STAGGER_MS}ms both`,
                  }}
                >
                  <td className="px-4 py-3">
                    <span className="text-sm font-medium text-secondary-900 dark:text-secondary-50">
                      {apiKey.name}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <MaskedKey keyValue={apiKey.key} prefix={apiKey.prefix} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {apiKey.permissions.map((p) => (
                        <span
                          key={p}
                          className={cn(
                            "inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium",
                            p === "admin"
                              ? "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-700 dark:text-tertiary-300"
                              : p === "write"
                                ? "bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300"
                                : "bg-secondary-100 dark:bg-secondary-800 text-secondary-600 dark:text-secondary-400"
                          )}
                        >
                          {p === "admin" && <ShieldCheck size={12} />}
                          {p}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-secondary-500 dark:text-secondary-400">
                    {apiKey.created}
                  </td>
                  <td className="px-4 py-3 text-xs text-secondary-500 dark:text-secondary-400">
                    {apiKey.lastUsed}
                  </td>
                  <td className="px-4 py-3">
                    <Sparkline data={apiKey.usage} />
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                        apiKey.status === "active"
                          ? "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300"
                          : "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300"
                      )}
                    >
                      {apiKey.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {apiKey.status === "active" && (
                      <button
                        type="button"
                        onClick={() => handleRevoke(apiKey.id)}
                        onBlur={() => {
                          if (revokeConfirm === apiKey.id) setRevokeConfirm(null);
                        }}
                        className={cn(
                          "inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium",
                          "transition-all duration-200",
                          revokeConfirm === apiKey.id
                            ? "bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600"
                            : "text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500",
                          "active:scale-[0.98]"
                        )}
                        style={{ transitionTimingFunction: SPRING }}
                        aria-label={
                          revokeConfirm === apiKey.id
                            ? "Confirm revoke key"
                            : `Revoke key ${apiKey.name}`
                        }
                      >
                        <Trash size={12} />
                        {revokeConfirm === apiKey.id ? "Confirm?" : "Revoke"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-sm text-secondary-400 dark:text-secondary-500"
                  >
                    No {env} keys found. Create one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        @keyframes tableRowIn {
          from {
            opacity: 0;
            transform: translateY(8px);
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

export default ApiKeysTable;
