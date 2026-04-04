"use client";

import * as React from "react";
import {
  Plug,
  ArrowsClockwise,
  Power,
  Trash,
  CaretDown,
  CaretRight,
  Circle,
  CheckCircle,
  WarningCircle,
  XCircle,
  Link,
  ShieldCheck,
  Clock,
  ArrowsDownUp,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type HealthStatus = "healthy" | "warning" | "error";

interface ConnectedIntegration {
  id: string;
  name: string;
  initial: string;
  color: string;
  status: HealthStatus;
  statusMessage: string;
  enabled: boolean;
  lastSync: string;
  syncFrequency: string;
  dataIn: number;
  dataOut: number;
  permissions: string[];
  webhookUrl: string;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(10px)}100%{opacity:1;transform:translateY(0)}}
@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}
@keyframes slideDown{0%{opacity:0;max-height:0;transform:translateY(-4px)}100%{opacity:1;max-height:500px;transform:translateY(0)}}
@keyframes fadeIn{0%{opacity:0}100%{opacity:1}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const CONNECTED: ConnectedIntegration[] = [
  {
    id: "slack",
    name: "Slack",
    initial: "S",
    color: "bg-[#4A154B]",
    status: "healthy",
    statusMessage: "All systems operational",
    enabled: true,
    lastSync: "2 min ago",
    syncFrequency: "Every 5 minutes",
    dataIn: 1243,
    dataOut: 892,
    permissions: ["Read channels", "Send messages", "Manage webhooks"],
    webhookUrl: "https://hooks.app.io/v1/slack/wh_a8f3k2",
  },
  {
    id: "github",
    name: "GitHub",
    initial: "G",
    color: "bg-[#24292F]",
    status: "healthy",
    statusMessage: "Syncing normally",
    enabled: true,
    lastSync: "8 min ago",
    syncFrequency: "Every 15 minutes",
    dataIn: 567,
    dataOut: 234,
    permissions: ["Read repos", "Write issues", "Read pull requests", "Webhooks"],
    webhookUrl: "https://hooks.app.io/v1/github/wh_j9d2m7",
  },
  {
    id: "gdrive",
    name: "Google Drive",
    initial: "D",
    color: "bg-[#0F9D58]",
    status: "warning",
    statusMessage: "Rate limit approaching (80% used)",
    enabled: true,
    lastSync: "23 min ago",
    syncFrequency: "Every 30 minutes",
    dataIn: 89,
    dataOut: 412,
    permissions: ["Read files", "Write files", "Manage sharing"],
    webhookUrl: "https://hooks.app.io/v1/gdrive/wh_p4n8w1",
  },
  {
    id: "vercel",
    name: "Vercel",
    initial: "V",
    color: "bg-secondary-900 dark:bg-secondary-200",
    status: "error",
    statusMessage: "Authentication token expired",
    enabled: false,
    lastSync: "3 hours ago",
    syncFrequency: "On deploy events",
    dataIn: 0,
    dataOut: 45,
    permissions: ["Read deployments", "Environment variables"],
    webhookUrl: "https://hooks.app.io/v1/vercel/wh_x2k5r9",
  },
];

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function StatusDot({ status }: { status: HealthStatus }) {
  const config: Record<HealthStatus, { icon: React.ElementType; className: string }> = {
    healthy: { icon: CheckCircle, className: "text-green-500 dark:text-green-400" },
    warning: { icon: WarningCircle, className: "text-amber-500 dark:text-amber-400" },
    error: { icon: XCircle, className: "text-red-500 dark:text-red-400" },
  };
  const { icon: Icon, className } = config[status];
  return <Icon size={18} weight="fill" className={className} aria-label={`Status: ${status}`} />;
}

function ToggleSwitch({
  enabled,
  onToggle,
  label,
}: {
  enabled: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      onClick={onToggle}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-300",
        enabled
          ? "bg-primary-500 dark:bg-primary-600"
          : "bg-secondary-300 dark:bg-secondary-700"
      )}
      style={{ transitionTimingFunction: SPRING }}
    >
      <span
        className={cn(
          "inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-300",
          enabled ? "translate-x-[18px]" : "translate-x-[3px]"
        )}
        style={{ transitionTimingFunction: SPRING }}
      />
    </button>
  );
}

function IntegrationRow({
  integration: init,
  index,
}: {
  integration: ConnectedIntegration;
  index: number;
}) {
  const [expanded, setExpanded] = React.useState(false);
  const [enabled, setEnabled] = React.useState(init.enabled);
  const [syncing, setSyncing] = React.useState(false);
  const [confirmDisconnect, setConfirmDisconnect] = React.useState(false);

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => setSyncing(false), 2000);
  };

  const Caret = expanded ? CaretDown : CaretRight;

  return (
    <div
      className={cn(
        "rounded-2xl border transition-all duration-300",
        "bg-white/70 dark:bg-secondary-900/60 backdrop-blur-sm",
        expanded
          ? "border-primary-200 dark:border-primary-800/50 shadow-md shadow-primary-500/5 dark:shadow-primary-400/5"
          : "border-secondary-200 dark:border-secondary-800 hover:border-secondary-300 dark:hover:border-secondary-700"
      )}
      style={{
        animation: `fadeInUp 0.4s ${SPRING} ${index * 0.08}s both`,
        transitionTimingFunction: SPRING,
      }}
    >
      {/* Main row */}
      <div className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
        <button
          onClick={() => setExpanded(!expanded)}
          className="shrink-0 rounded-md p-0.5 text-secondary-400 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors"
          aria-label={expanded ? "Collapse details" : "Expand details"}
        >
          <Caret size={16} weight="bold" />
        </button>

        {/* Logo */}
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white dark:text-white select-none",
            init.color,
            init.color.includes("secondary-900") && "dark:text-secondary-900"
          )}
        >
          {init.initial}
        </span>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-100 truncate">
              {init.name}
            </h3>
            <StatusDot status={init.status} />
          </div>
          <p className="text-xs text-secondary-500 dark:text-secondary-400 truncate mt-0.5">
            {init.statusMessage} &middot; Last sync {init.lastSync}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleSync}
            disabled={syncing}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-200",
              "text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/30",
              "active:scale-[0.98] disabled:opacity-50"
            )}
            aria-label={`Sync ${init.name} now`}
          >
            <ArrowsClockwise
              size={14}
              className={syncing ? "animate-spin" : ""}
              style={syncing ? { animation: `spin 0.8s linear infinite` } : undefined}
            />
            {syncing ? "Syncing" : "Sync Now"}
          </button>

          <ToggleSwitch
            enabled={enabled}
            onToggle={() => setEnabled(!enabled)}
            label={`${enabled ? "Disable" : "Enable"} ${init.name}`}
          />
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div
          className="border-t border-secondary-100 dark:border-secondary-800/60 px-5 py-4 space-y-4"
          style={{ animation: `slideDown 0.35s ${SPRING} both` }}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {/* Sync frequency */}
            <div className="flex items-start gap-2.5">
              <Clock size={16} className="mt-0.5 shrink-0 text-secondary-400 dark:text-secondary-500" />
              <div>
                <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400">Sync Frequency</p>
                <p className="text-sm text-secondary-800 dark:text-secondary-200 mt-0.5">{init.syncFrequency}</p>
              </div>
            </div>

            {/* Data flow */}
            <div className="flex items-start gap-2.5">
              <ArrowsDownUp size={16} className="mt-0.5 shrink-0 text-secondary-400 dark:text-secondary-500" />
              <div>
                <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400">Data Flow</p>
                <p className="text-sm text-secondary-800 dark:text-secondary-200 mt-0.5">
                  {init.dataIn.toLocaleString()} in &middot; {init.dataOut.toLocaleString()} out
                </p>
              </div>
            </div>

            {/* Webhook */}
            <div className="flex items-start gap-2.5">
              <Link size={16} className="mt-0.5 shrink-0 text-secondary-400 dark:text-secondary-500" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400">Webhook URL</p>
                <p className="text-xs font-mono text-secondary-600 dark:text-secondary-400 mt-0.5 truncate">
                  {init.webhookUrl}
                </p>
              </div>
            </div>
          </div>

          {/* Permissions */}
          <div className="flex items-start gap-2.5">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-secondary-400 dark:text-secondary-500" />
            <div>
              <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-1.5">Permissions</p>
              <div className="flex flex-wrap gap-1.5">
                {init.permissions.map((perm) => (
                  <span
                    key={perm}
                    className="rounded-md bg-secondary-100 dark:bg-secondary-800 px-2 py-0.5 text-xs text-secondary-600 dark:text-secondary-300"
                  >
                    {perm}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Disconnect */}
          <div className="flex justify-end pt-1">
            {confirmDisconnect ? (
              <div className="flex items-center gap-2" style={{ animation: `fadeIn 0.2s ${SPRING} both` }}>
                <span className="text-xs text-secondary-500 dark:text-secondary-400">Disconnect?</span>
                <button
                  onClick={() => setConfirmDisconnect(false)}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-secondary-600 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  className="flex items-center gap-1 rounded-lg bg-red-50 dark:bg-red-900/30 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors active:scale-[0.98]"
                  aria-label={`Confirm disconnect ${init.name}`}
                >
                  <Trash size={12} />
                  Confirm
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDisconnect(true)}
                className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors active:scale-[0.98]"
                aria-label={`Disconnect ${init.name}`}
              >
                <Power size={13} />
                Disconnect
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

function IntegrationsConnected() {
  const hasIntegrations = CONNECTED.length > 0;
  const healthyCount = CONNECTED.filter((i) => i.status === "healthy").length;
  const warningCount = CONNECTED.filter((i) => i.status === "warning").length;
  const errorCount = CONNECTED.filter((i) => i.status === "error").length;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: KF }} />
      <div
        className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6"
        data-testid="integrations-page"
      >
        {/* Header */}
        <div className="mb-8" style={{ animation: `fadeInUp 0.4s ${SPRING} both` }}>
          <div className="flex items-center gap-3 mb-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-100 dark:bg-primary-900/40">
              <Plug size={20} weight="duotone" className="text-primary-600 dark:text-primary-400" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-secondary-900 dark:text-secondary-50">
              Connected Integrations
            </h1>
          </div>
          <div className="flex items-center gap-3 ml-12 mt-1">
            <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
              <Circle size={8} weight="fill" /> {healthyCount} healthy
            </span>
            {warningCount > 0 && (
              <span className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                <Circle size={8} weight="fill" /> {warningCount} warning
              </span>
            )}
            {errorCount > 0 && (
              <span className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                <Circle size={8} weight="fill" /> {errorCount} error
              </span>
            )}
          </div>
        </div>

        {/* List */}
        {hasIntegrations ? (
          <div className="space-y-3">
            {CONNECTED.map((integration, idx) => (
              <IntegrationRow key={integration.id} integration={integration} index={idx} />
            ))}
          </div>
        ) : (
          <div
            className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-secondary-300 dark:border-secondary-700 py-16 text-center"
            style={{ animation: `fadeInUp 0.4s ${SPRING} both` }}
          >
            <Plug size={40} className="text-secondary-300 dark:text-secondary-600 mb-3" />
            <p className="text-sm font-medium text-secondary-600 dark:text-secondary-300">
              No integrations connected
            </p>
            <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-1 mb-4">
              Browse the marketplace to add your first integration
            </p>
            <a
              href="/integrations/marketplace"
              className="rounded-lg bg-primary-500 dark:bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-600 dark:hover:bg-primary-500 transition-colors active:scale-[0.98]"
            >
              Browse Marketplace
            </a>
          </div>
        )}
      </div>
    </>
  );
}

export default IntegrationsConnected;
