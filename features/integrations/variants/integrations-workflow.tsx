"use client";

import * as React from "react";
import {
  Lightning,
  Plus,
  CaretDown,
  CaretRight,
  Play,
  Pause,
  ArrowDown,
  GearSix,
  CheckCircle,
  WarningCircle,
  Clock,
  Repeat,
  Trash,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type StepType = "trigger" | "action";
type StepStatus = "configured" | "needs-setup";

interface WorkflowStep {
  id: string;
  type: StepType;
  integrationName: string;
  integrationInitial: string;
  integrationColor: string;
  actionName: string;
  status: StepStatus;
  configSummary: string;
  fields: { label: string; value: string }[];
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(10px)}100%{opacity:1;transform:translateY(0)}}
@keyframes slideDown{0%{opacity:0;max-height:0;transform:translateY(-4px)}100%{opacity:1;max-height:500px;transform:translateY(0)}}
@keyframes connectorPulse{0%{opacity:.3}50%{opacity:.8}100%{opacity:.3}}
@keyframes fadeIn{0%{opacity:0}100%{opacity:1}}
@keyframes testRun{0%{transform:translateY(0);opacity:0}30%{opacity:1}70%{opacity:1}100%{transform:translateY(var(--chain-height,200px));opacity:0}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    id: "step-1",
    type: "trigger",
    integrationName: "GitHub",
    integrationInitial: "G",
    integrationColor: "bg-[#24292F]",
    actionName: "New Pull Request Opened",
    status: "configured",
    configSummary: "Repository: acme/dashboard, Branch: main",
    fields: [
      { label: "Repository", value: "acme/dashboard" },
      { label: "Branch Filter", value: "main" },
      { label: "Event Type", value: "pull_request.opened" },
    ],
  },
  {
    id: "step-2",
    type: "action",
    integrationName: "Slack",
    integrationInitial: "S",
    integrationColor: "bg-[#4A154B]",
    actionName: "Send Channel Message",
    status: "configured",
    configSummary: "Channel: #code-reviews, includes PR details",
    fields: [
      { label: "Channel", value: "#code-reviews" },
      { label: "Message Template", value: "New PR: {{pr.title}} by {{pr.author}}" },
      { label: "Include Link", value: "Yes" },
    ],
  },
  {
    id: "step-3",
    type: "action",
    integrationName: "Linear",
    integrationInitial: "L",
    integrationColor: "bg-[#5E6AD2]",
    actionName: "Update Issue Status",
    status: "configured",
    configSummary: "Move linked issue to In Review",
    fields: [
      { label: "Status", value: "In Review" },
      { label: "Match By", value: "Branch name prefix" },
      { label: "Add Label", value: "has-pr" },
    ],
  },
  {
    id: "step-4",
    type: "action",
    integrationName: "Vercel",
    integrationInitial: "V",
    integrationColor: "bg-secondary-900 dark:bg-secondary-200",
    actionName: "Trigger Preview Deploy",
    status: "needs-setup",
    configSummary: "Needs project selection",
    fields: [
      { label: "Project", value: "Not configured" },
      { label: "Environment", value: "Preview" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function StepBadge({ type }: { type: StepType }) {
  return (
    <span
      className={cn(
        "rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
        type === "trigger"
          ? "bg-tertiary-100 dark:bg-tertiary-900/50 text-tertiary-700 dark:text-tertiary-300"
          : "bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300"
      )}
    >
      {type}
    </span>
  );
}

function StatusIndicator({ status }: { status: StepStatus }) {
  if (status === "configured") {
    return (
      <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
        <CheckCircle size={14} weight="fill" />
        Configured
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
      <WarningCircle size={14} weight="fill" />
      Needs setup
    </span>
  );
}

function ConnectorLine({ showAddButton, onAdd }: { showAddButton: boolean; onAdd: () => void }) {
  return (
    <div className="relative flex flex-col items-center py-1" aria-hidden="true">
      <div className="relative flex flex-col items-center">
        {/* Top segment */}
        <div
          className="w-px h-5 bg-secondary-300 dark:bg-secondary-700"
          style={{ animation: `connectorPulse 3s ease-in-out infinite` }}
        />
        {/* Add button */}
        {showAddButton && (
          <button
            onClick={onAdd}
            className={cn(
              "relative z-10 flex h-6 w-6 items-center justify-center rounded-full transition-all duration-200",
              "bg-secondary-100 dark:bg-secondary-800 border border-secondary-300 dark:border-secondary-600",
              "text-secondary-400 dark:text-secondary-500 hover:text-primary-500 dark:hover:text-primary-400",
              "hover:border-primary-400 dark:hover:border-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30",
              "active:scale-[0.92]"
            )}
            aria-label="Add step"
          >
            <Plus size={12} weight="bold" />
          </button>
        )}
        {/* Bottom segment */}
        <div
          className="w-px h-5 bg-secondary-300 dark:bg-secondary-700"
          style={{ animation: `connectorPulse 3s ease-in-out infinite 1.5s` }}
        />
        {/* Arrow */}
        <ArrowDown size={12} className="text-secondary-400 dark:text-secondary-600 -mt-1" />
      </div>
    </div>
  );
}

function StepCard({
  step,
  index,
}: {
  step: WorkflowStep;
  index: number;
}) {
  const [expanded, setExpanded] = React.useState(false);
  const Caret = expanded ? CaretDown : CaretRight;

  return (
    <div
      className={cn(
        "rounded-2xl border transition-all duration-300",
        "bg-white/70 dark:bg-secondary-900/60 backdrop-blur-sm",
        expanded
          ? "border-primary-200 dark:border-primary-800/50 shadow-lg shadow-primary-500/5 dark:shadow-primary-400/5"
          : "border-secondary-200 dark:border-secondary-800 hover:border-secondary-300 dark:hover:border-secondary-700 hover:shadow-md hover:shadow-secondary-500/5 hover:-translate-y-0.5"
      )}
      style={{
        animation: `fadeInUp 0.4s ${SPRING} ${index * 0.1}s both`,
        transitionTimingFunction: SPRING,
      }}
    >
      <div className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
        {/* Expand toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="shrink-0 rounded-md p-0.5 text-secondary-400 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors"
          aria-label={expanded ? "Collapse step details" : "Expand step details"}
        >
          <Caret size={16} weight="bold" />
        </button>

        {/* Integration logo */}
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white dark:text-white select-none",
            step.integrationColor,
            step.integrationColor.includes("secondary-900") && "dark:text-secondary-900"
          )}
        >
          {step.integrationInitial}
        </span>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-100 truncate">
              {step.actionName}
            </h3>
            <StepBadge type={step.type} />
          </div>
          <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5 truncate">
            {step.integrationName} &middot; {step.configSummary}
          </p>
        </div>

        {/* Status */}
        <div className="shrink-0">
          <StatusIndicator status={step.status} />
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div
          className="border-t border-secondary-100 dark:border-secondary-800/60 px-5 py-4"
          style={{ animation: `slideDown 0.35s ${SPRING} both` }}
        >
          <div className="space-y-2.5">
            {step.fields.map((field) => (
              <div key={field.label} className="flex items-baseline gap-3">
                <span className="text-xs font-medium text-secondary-400 dark:text-secondary-500 w-28 shrink-0 text-right">
                  {field.label}
                </span>
                <span className="text-sm text-secondary-800 dark:text-secondary-200 font-mono text-xs">
                  {field.value}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-end gap-2">
            <button
              className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors active:scale-[0.98]"
              aria-label={`Remove ${step.actionName} step`}
            >
              <Trash size={12} />
              Remove
            </button>
            <button
              className={cn(
                "flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors active:scale-[0.98]",
                "bg-secondary-100 dark:bg-secondary-800 text-secondary-700 dark:text-secondary-300",
                "hover:bg-secondary-200 dark:hover:bg-secondary-700"
              )}
              aria-label={`Configure ${step.actionName}`}
            >
              <GearSix size={12} />
              Edit Configuration
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

function IntegrationsWorkflow() {
  const [workflowEnabled, setWorkflowEnabled] = React.useState(true);
  const [testing, setTesting] = React.useState(false);

  const handleTest = () => {
    setTesting(true);
    setTimeout(() => setTesting(false), 3000);
  };

  const configuredSteps = WORKFLOW_STEPS.filter((s) => s.status === "configured").length;
  const totalSteps = WORKFLOW_STEPS.length;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: KF }} />
      <div
        className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6"
        data-testid="integrations-page"
      >
        {/* Header */}
        <div className="mb-8" style={{ animation: `fadeInUp 0.4s ${SPRING} both` }}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-tertiary-100 dark:bg-tertiary-900/40">
                  <Lightning size={20} weight="duotone" className="text-tertiary-600 dark:text-tertiary-400" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-secondary-900 dark:text-secondary-50">
                  PR Review Workflow
                </h1>
              </div>
              <div className="flex items-center gap-3 ml-12 mt-1 text-xs text-secondary-500 dark:text-secondary-400">
                <span className="flex items-center gap-1">
                  <Repeat size={12} />
                  1,247 runs
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={12} />
                  Last run 12 min ago
                </span>
                <span>
                  {configuredSteps}/{totalSteps} steps configured
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {/* Test button */}
              <button
                onClick={handleTest}
                disabled={testing}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
                  testing
                    ? "bg-tertiary-100 dark:bg-tertiary-900/40 text-tertiary-600 dark:text-tertiary-400"
                    : "bg-tertiary-50 dark:bg-tertiary-900/30 text-tertiary-700 dark:text-tertiary-300 border border-tertiary-200 dark:border-tertiary-800 hover:bg-tertiary-100 dark:hover:bg-tertiary-900/50",
                  "active:scale-[0.98] disabled:cursor-not-allowed"
                )}
                aria-label="Test workflow"
              >
                {testing ? (
                  <>
                    <span
                      className="inline-block h-3 w-3 rounded-full border-2 border-tertiary-400 border-t-transparent"
                      style={{ animation: "spin 0.7s linear infinite" }}
                    />
                    Testing...
                  </>
                ) : (
                  <>
                    <Play size={14} weight="fill" />
                    Test
                  </>
                )}
              </button>

              {/* Enable/disable toggle */}
              <button
                role="switch"
                aria-checked={workflowEnabled}
                aria-label={workflowEnabled ? "Disable workflow" : "Enable workflow"}
                onClick={() => setWorkflowEnabled(!workflowEnabled)}
                className={cn(
                  "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300",
                  workflowEnabled
                    ? "bg-primary-500 dark:bg-primary-600"
                    : "bg-secondary-300 dark:bg-secondary-700"
                )}
                style={{ transitionTimingFunction: SPRING }}
              >
                <span
                  className={cn(
                    "inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300",
                    workflowEnabled ? "translate-x-[22px]" : "translate-x-[3px]"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Workflow chain */}
        <div
          className={cn(
            "transition-opacity duration-300",
            !workflowEnabled && "opacity-50 pointer-events-none"
          )}
        >
          {WORKFLOW_STEPS.map((step, idx) => (
            <React.Fragment key={step.id}>
              <StepCard step={step} index={idx} />
              {idx < WORKFLOW_STEPS.length - 1 && (
                <ConnectorLine
                  showAddButton
                  onAdd={() => {
                    /* placeholder for add step */
                  }}
                />
              )}
            </React.Fragment>
          ))}

          {/* Final add step */}
          <div className="flex flex-col items-center pt-2 pb-1" aria-hidden="true">
            <div
              className="w-px h-6 bg-secondary-300 dark:bg-secondary-700"
              style={{ animation: `connectorPulse 3s ease-in-out infinite` }}
            />
          </div>
          <button
            className={cn(
              "flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed py-4 transition-all duration-200",
              "border-secondary-300 dark:border-secondary-700",
              "text-secondary-400 dark:text-secondary-500",
              "hover:border-primary-400 dark:hover:border-primary-600 hover:text-primary-500 dark:hover:text-primary-400",
              "hover:bg-primary-50/50 dark:hover:bg-primary-900/20",
              "active:scale-[0.98]"
            )}
            style={{ animation: `fadeInUp 0.4s ${SPRING} ${WORKFLOW_STEPS.length * 0.1 + 0.1}s both` }}
            aria-label="Add new workflow step"
          >
            <Plus size={18} weight="bold" />
            <span className="text-sm font-medium">Add Step</span>
          </button>
        </div>
      </div>

      {/* Spin keyframe for test button spinner */}
      <style dangerouslySetInnerHTML={{ __html: `@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}` }} />
    </>
  );
}

export default IntegrationsWorkflow;
