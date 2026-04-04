"use client";

import * as React from "react";
import {
  Columns,
  CaretDown,
  CaretRight,
  CalendarBlank,
  Clock,
  CheckCircle,
  Circle,
  ArrowsInLineHorizontal,
  ArrowsOutLineHorizontal,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type StatusKey = "backlog" | "in-progress" | "review" | "done";
type ViewMode = "week" | "month";

interface TimelineTask {
  id: string;
  title: string;
  assignee: string;
  assigneeInitials: string;
  status: StatusKey;
  startDay: number;
  endDay: number;
  progress: number;
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInLeft{0%{opacity:0;transform:translateX(-12px)}100%{opacity:1;transform:translateX(0)}}
@keyframes growRight{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}
@keyframes fadeInScale{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Config                                                             */
/* ------------------------------------------------------------------ */

const STATUS_CONFIG: Record<StatusKey, { label: string; icon: typeof Circle; iconColor: string; barColor: string; barBg: string }> = {
  backlog:       { label: "Backlog",     icon: Circle,      iconColor: "text-primary-400 dark:text-primary-500",   barColor: "bg-primary-400 dark:bg-primary-500",     barBg: "bg-primary-200/40 dark:bg-primary-800/30" },
  "in-progress": { label: "In Progress", icon: Clock,       iconColor: "text-tertiary-500 dark:text-tertiary-400", barColor: "bg-tertiary-500 dark:bg-tertiary-400",    barBg: "bg-tertiary-100/60 dark:bg-tertiary-900/30" },
  review:        { label: "Review",      icon: ArrowsInLineHorizontal, iconColor: "text-secondary-500 dark:text-secondary-400", barColor: "bg-secondary-500 dark:bg-secondary-400", barBg: "bg-secondary-100/60 dark:bg-secondary-900/30" },
  done:          { label: "Done",        icon: CheckCircle, iconColor: "text-green-500 dark:text-green-400",       barColor: "bg-green-500 dark:bg-green-400",          barBg: "bg-green-100/60 dark:bg-green-900/30" },
};

const TOTAL_DAYS = 28;
const TODAY_OFFSET = 8;

const WEEK_LABELS = ["Mar 31", "Apr 7", "Apr 14", "Apr 21"];
const MONTH_LABELS = ["Week 1", "Week 2", "Week 3", "Week 4"];

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const TASKS: TimelineTask[] = [
  { id: "t1",  title: "Refactor auth middleware",     assignee: "Amara C.",  assigneeInitials: "AC", status: "backlog",      startDay: 10, endDay: 16, progress: 0 },
  { id: "t2",  title: "Add CSV export to reports",    assignee: "Kai N.",    assigneeInitials: "KN", status: "backlog",      startDay: 14, endDay: 22, progress: 0 },
  { id: "t3",  title: "Onboarding flow redesign",     assignee: "Sofia R.",  assigneeInitials: "SR", status: "backlog",      startDay: 12, endDay: 20, progress: 0 },
  { id: "t4",  title: "Real-time notifications",      assignee: "David O.",  assigneeInitials: "DO", status: "in-progress",  startDay: 4,  endDay: 14, progress: 62 },
  { id: "t5",  title: "Connection pooling migration",  assignee: "Priya S.", assigneeInitials: "PS", status: "in-progress",  startDay: 6,  endDay: 12, progress: 45 },
  { id: "t6",  title: "Feature spec: advanced search", assignee: "James T.", assigneeInitials: "JT", status: "in-progress",  startDay: 3,  endDay: 10, progress: 78 },
  { id: "t7",  title: "Search index optimization",    assignee: "Marcus J.", assigneeInitials: "MJ", status: "review",       startDay: 2,  endDay: 9,  progress: 90 },
  { id: "t8",  title: "Pricing model analysis",       assignee: "Nina K.",   assigneeInitials: "NK", status: "review",       startDay: 5,  endDay: 11, progress: 85 },
  { id: "t9",  title: "CI/CD pipeline setup",         assignee: "Kai N.",    assigneeInitials: "KN", status: "done",         startDay: 0,  endDay: 5,  progress: 100 },
  { id: "t10", title: "Fix timezone scheduling bug",  assignee: "Amara C.",  assigneeInitials: "AC", status: "done",         startDay: 1,  endDay: 4,  progress: 100 },
  { id: "t11", title: "Brand color palette update",   assignee: "Lina M.",   assigneeInitials: "LM", status: "done",         startDay: 0,  endDay: 6,  progress: 100 },
];

/* ------------------------------------------------------------------ */
/*  Timeline bar                                                       */
/* ------------------------------------------------------------------ */

function TimelineBar({ task, config, delay, totalDays }: { task: TimelineTask; config: typeof STATUS_CONFIG[StatusKey]; delay: number; totalDays: number }) {
  const leftPct = (task.startDay / totalDays) * 100;
  const widthPct = ((task.endDay - task.startDay) / totalDays) * 100;

  return (
    <div
      className="relative h-7 group"
      role="listitem"
      aria-label={`${task.title}: ${task.progress}% complete`}
    >
      {/* Bar background */}
      <div
        className={cn(
          "absolute top-1 h-5 rounded-md overflow-hidden",
          config.barBg,
          "border border-primary-200/30 dark:border-primary-800/20",
          "hover:border-primary-300/50 dark:hover:border-primary-700/40",
          "transition-all duration-200"
        )}
        style={{
          left: `${leftPct}%`,
          width: `${widthPct}%`,
          animation: `growRight 0.5s ${SPRING} ${delay}ms both`,
          transformOrigin: "left",
          transitionTimingFunction: SPRING,
        }}
      >
        {/* Progress fill */}
        <div
          className={cn("h-full rounded-md", config.barColor, "opacity-80")}
          style={{ width: `${task.progress}%`, transition: `width 0.6s ${SPRING}` }}
        />

        {/* Label overlay */}
        <div className="absolute inset-0 flex items-center px-2 overflow-hidden">
          <span className="text-[9px] font-semibold text-primary-900 dark:text-primary-50 truncate drop-shadow-sm">
            {task.title}
          </span>
        </div>

        {/* Progress badge on hover */}
        <div className={cn(
          "absolute -top-6 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded text-[8px] font-bold tabular-nums",
          "bg-primary-800 dark:bg-primary-200 text-white dark:text-primary-900",
          "opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none"
        )}>
          {task.progress}%
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Status group                                                       */
/* ------------------------------------------------------------------ */

function StatusGroup({
  statusKey,
  tasks,
  groupIndex,
  viewMode,
}: {
  statusKey: StatusKey;
  tasks: TimelineTask[];
  groupIndex: number;
  viewMode: ViewMode;
}) {
  const [collapsed, setCollapsed] = React.useState(false);
  const config = STATUS_CONFIG[statusKey];
  const Icon = config.icon;
  const totalDays = TOTAL_DAYS;
  const labels = viewMode === "week" ? WEEK_LABELS : MONTH_LABELS;

  return (
    <div
      className="rounded-xl border border-primary-200/40 dark:border-primary-800/30 overflow-hidden"
      style={{ animation: `fadeInUp 0.5s ${SPRING} ${groupIndex * 80 + 100}ms both` }}
    >
      {/* Group header */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        aria-expanded={!collapsed}
        aria-label={`${config.label} group, ${tasks.length} tasks`}
        className={cn(
          "w-full flex items-center gap-2.5 px-4 py-2.5",
          "bg-white/60 dark:bg-primary-900/20 backdrop-blur-sm",
          "hover:bg-primary-50/80 dark:hover:bg-primary-900/40",
          "transition-colors duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-500/50"
        )}
      >
        {collapsed ? (
          <CaretRight weight="bold" className="w-3 h-3 text-primary-400 dark:text-primary-500" />
        ) : (
          <CaretDown weight="bold" className="w-3 h-3 text-primary-400 dark:text-primary-500" />
        )}
        <Icon weight="duotone" className={cn("w-4 h-4", config.iconColor)} />
        <span className="text-xs font-semibold text-primary-800 dark:text-primary-100">
          {config.label}
        </span>
        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold tabular-nums bg-primary-200/50 dark:bg-primary-800/40 text-primary-500 dark:text-primary-400">
          {tasks.length}
        </span>
      </button>

      {/* Two-panel body */}
      {!collapsed && (
        <div className="flex flex-col lg:flex-row border-t border-primary-200/30 dark:border-primary-800/20">
          {/* Left: task list */}
          <div className="w-full lg:w-[280px] flex-shrink-0 border-b lg:border-b-0 lg:border-r border-primary-200/30 dark:border-primary-800/20">
            {tasks.map((task, tIdx) => (
              <div
                key={task.id}
                className={cn(
                  "flex items-center gap-2.5 px-4 py-2 group/card",
                  "hover:bg-primary-50/60 dark:hover:bg-primary-900/30",
                  "border-b border-primary-100/50 dark:border-primary-800/20 last:border-b-0",
                  "transition-colors duration-150"
                )}
                style={{ animation: `fadeInLeft 0.35s ${SPRING} ${groupIndex * 60 + tIdx * 40 + 200}ms both` }}
              >
                <div className="w-5 h-5 rounded-full bg-secondary-100 dark:bg-secondary-900/50 border border-secondary-200/40 dark:border-secondary-700/30 flex items-center justify-center flex-shrink-0">
                  <span className="text-[7px] font-bold text-secondary-600 dark:text-secondary-400">
                    {task.assigneeInitials}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-medium text-primary-800 dark:text-primary-100 truncate">
                    {task.title}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <CalendarBlank weight="bold" className="w-2.5 h-2.5 text-primary-400 dark:text-primary-500" />
                    <span className="text-[9px] text-primary-400 dark:text-primary-500">
                      Day {task.startDay} - {task.endDay}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-8 h-1 rounded-full bg-primary-200/50 dark:bg-primary-800/40 overflow-hidden">
                    <div
                      className={cn("h-full rounded-full", config.barColor)}
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                  <span className="text-[8px] font-bold tabular-nums text-primary-500 dark:text-primary-400 w-6 text-right">
                    {task.progress}%
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Right: timeline */}
          <div className="flex-1 min-w-0 overflow-x-auto">
            {/* Time ruler */}
            <div className="flex border-b border-primary-200/30 dark:border-primary-800/20 sticky top-0 bg-primary-50/80 dark:bg-primary-950/80 backdrop-blur-sm">
              {labels.map((label, i) => (
                <div
                  key={i}
                  className="flex-1 min-w-[120px] px-2 py-1.5 text-center text-[9px] font-semibold text-primary-500 dark:text-primary-400 border-r border-primary-200/20 dark:border-primary-800/15 last:border-r-0"
                >
                  {label}
                </div>
              ))}
            </div>

            {/* Bars area */}
            <div className="relative" style={{ minWidth: `${labels.length * 120}px` }}>
              {/* Today marker */}
              <div
                className="absolute top-0 bottom-0 w-px bg-red-400/60 dark:bg-red-500/40 z-10"
                style={{ left: `${(TODAY_OFFSET / totalDays) * 100}%` }}
              >
                <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-b text-[7px] font-bold text-red-600 dark:text-red-400 bg-red-100/80 dark:bg-red-900/30 whitespace-nowrap">
                  Today
                </div>
              </div>

              {/* Grid lines */}
              {labels.map((_, i) => (
                <div
                  key={i}
                  className="absolute top-0 bottom-0 border-r border-primary-200/15 dark:border-primary-800/10"
                  style={{ left: `${((i + 1) / labels.length) * 100}%` }}
                />
              ))}

              {/* Task bars */}
              <div className="py-1">
                {tasks.map((task, tIdx) => (
                  <TimelineBar
                    key={task.id}
                    task={task}
                    config={config}
                    delay={groupIndex * 60 + tIdx * 50 + 300}
                    totalDays={totalDays}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function KanbanTimeline() {
  const [viewMode, setViewMode] = React.useState<ViewMode>("week");

  const groupedTasks = (["backlog", "in-progress", "review", "done"] as StatusKey[]).map((key) => ({
    key,
    tasks: TASKS.filter((t) => t.status === key),
  }));

  const totalTasks = TASKS.length;
  const avgProgress = Math.round(TASKS.reduce((sum, t) => sum + t.progress, 0) / totalTasks);

  return (
    <div
      data-testid="kanban-timeline"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div
        className="max-w-7xl mx-auto mb-8"
        style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center">
              <Columns weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
                Timeline Board
              </h1>
              <p className="text-xs text-primary-500 dark:text-primary-400">
                {totalTasks} tasks, {avgProgress}% average progress
              </p>
            </div>
          </div>

          {/* View toggle + zoom */}
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg border border-primary-200/50 dark:border-primary-800/30 overflow-hidden">
              <button
                onClick={() => setViewMode("week")}
                aria-pressed={viewMode === "week"}
                className={cn(
                  "px-3 py-1.5 text-[11px] font-semibold transition-all duration-200",
                  viewMode === "week"
                    ? "bg-tertiary-500 text-white"
                    : "bg-white/60 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 hover:bg-primary-100/60 dark:hover:bg-primary-800/40"
                )}
                style={{ transitionTimingFunction: SPRING }}
              >
                <MagnifyingGlassPlus weight="bold" className="w-3 h-3 inline mr-1 -mt-0.5" />
                Week
              </button>
              <button
                onClick={() => setViewMode("month")}
                aria-pressed={viewMode === "month"}
                className={cn(
                  "px-3 py-1.5 text-[11px] font-semibold transition-all duration-200",
                  viewMode === "month"
                    ? "bg-tertiary-500 text-white"
                    : "bg-white/60 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 hover:bg-primary-100/60 dark:hover:bg-primary-800/40"
                )}
                style={{ transitionTimingFunction: SPRING }}
              >
                <MagnifyingGlassMinus weight="bold" className="w-3 h-3 inline mr-1 -mt-0.5" />
                Month
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-100/60 dark:bg-primary-900/40 border border-primary-200/40 dark:border-primary-800/30">
              <ArrowsOutLineHorizontal weight="duotone" className="w-3.5 h-3.5 text-primary-400 dark:text-primary-500" />
              <span className="text-[10px] font-medium text-primary-500 dark:text-primary-400">
                28 days
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Status groups */}
      <div className="max-w-7xl mx-auto space-y-3">
        {groupedTasks.map((group, index) => (
          <StatusGroup
            key={group.key}
            statusKey={group.key}
            tasks={group.tasks}
            groupIndex={index}
            viewMode={viewMode}
          />
        ))}
      </div>
    </div>
  );
}
