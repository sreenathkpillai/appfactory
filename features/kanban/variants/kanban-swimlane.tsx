"use client";

import * as React from "react";
import {
  Columns,
  CaretDown,
  CaretRight,
  UsersThree,
  Circle,
  CheckCircle,
  DotsThreeVertical,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Priority = "urgent" | "high" | "medium" | "low";
type StatusKey = "backlog" | "in-progress" | "review" | "done";

interface TaskCard {
  id: string;
  title: string;
  assignee: string;
  assigneeInitials: string;
  priority: Priority;
}

interface Swimlane {
  id: string;
  team: string;
  memberCount: number;
  color: string;
  colorDark: string;
  borderColor: string;
  tasks: Record<StatusKey, TaskCard[]>;
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInScale{0%{opacity:0;transform:scale(0.96)}100%{opacity:1;transform:scale(1)}}
@keyframes collapseUp{0%{opacity:1;max-height:600px}100%{opacity:0;max-height:0}}
@keyframes expandDown{0%{opacity:0;max-height:0}100%{opacity:1;max-height:600px}}`;

/* ------------------------------------------------------------------ */
/*  Config                                                             */
/* ------------------------------------------------------------------ */

const STATUS_COLUMNS: { key: StatusKey; label: string }[] = [
  { key: "backlog", label: "Backlog" },
  { key: "in-progress", label: "In Progress" },
  { key: "review", label: "Review" },
  { key: "done", label: "Done" },
];

const PRIORITY_DOTS: Record<Priority, string> = {
  urgent: "bg-red-500",
  high: "bg-orange-500",
  medium: "bg-tertiary-500",
  low: "bg-secondary-400",
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const SWIMLANES: Swimlane[] = [
  {
    id: "eng",
    team: "Engineering",
    memberCount: 8,
    color: "bg-tertiary-100 dark:bg-tertiary-900/30",
    colorDark: "text-tertiary-600 dark:text-tertiary-400",
    borderColor: "border-l-tertiary-500",
    tasks: {
      "backlog": [
        { id: "e1", title: "Refactor auth middleware", assignee: "Amara C.", assigneeInitials: "AC", priority: "medium" },
        { id: "e2", title: "Add WebSocket reconnection", assignee: "David O.", assigneeInitials: "DO", priority: "high" },
      ],
      "in-progress": [
        { id: "e3", title: "Real-time notifications", assignee: "David O.", assigneeInitials: "DO", priority: "urgent" },
        { id: "e4", title: "Connection pooling migration", assignee: "Priya S.", assigneeInitials: "PS", priority: "high" },
      ],
      "review": [
        { id: "e5", title: "Search index optimization", assignee: "Marcus J.", assigneeInitials: "MJ", priority: "high" },
      ],
      "done": [
        { id: "e6", title: "CI/CD pipeline setup", assignee: "Kai N.", assigneeInitials: "KN", priority: "medium" },
        { id: "e7", title: "Fix timezone scheduling bug", assignee: "Amara C.", assigneeInitials: "AC", priority: "urgent" },
      ],
    },
  },
  {
    id: "design",
    team: "Design",
    memberCount: 4,
    color: "bg-secondary-100 dark:bg-secondary-900/30",
    colorDark: "text-secondary-600 dark:text-secondary-400",
    borderColor: "border-l-secondary-500",
    tasks: {
      "backlog": [
        { id: "d1", title: "Onboarding flow redesign", assignee: "Sofia R.", assigneeInitials: "SR", priority: "high" },
      ],
      "in-progress": [
        { id: "d2", title: "Settings page layout review", assignee: "Sofia R.", assigneeInitials: "SR", priority: "medium" },
        { id: "d3", title: "Icon library audit", assignee: "Lina M.", assigneeInitials: "LM", priority: "low" },
      ],
      "review": [],
      "done": [
        { id: "d4", title: "Brand color palette update", assignee: "Lina M.", assigneeInitials: "LM", priority: "medium" },
      ],
    },
  },
  {
    id: "product",
    team: "Product",
    memberCount: 3,
    color: "bg-primary-100 dark:bg-primary-900/30",
    colorDark: "text-primary-600 dark:text-primary-400",
    borderColor: "border-l-primary-500",
    tasks: {
      "backlog": [
        { id: "p1", title: "Q3 roadmap planning", assignee: "James T.", assigneeInitials: "JT", priority: "high" },
        { id: "p2", title: "Customer interview synthesis", assignee: "Nina K.", assigneeInitials: "NK", priority: "medium" },
      ],
      "in-progress": [
        { id: "p3", title: "Feature spec: advanced search", assignee: "James T.", assigneeInitials: "JT", priority: "high" },
      ],
      "review": [
        { id: "p4", title: "Pricing model analysis", assignee: "Nina K.", assigneeInitials: "NK", priority: "medium" },
      ],
      "done": [],
    },
  },
];

/* ------------------------------------------------------------------ */
/*  Compact card                                                       */
/* ------------------------------------------------------------------ */

function CompactCard({ card, delay }: { card: TaskCard; delay: number }) {
  return (
    <div
      role="listitem"
      aria-label={`Task: ${card.title}`}
      className={cn(
        "group flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-grab",
        "bg-white/70 dark:bg-primary-900/40 backdrop-blur-sm",
        "border border-primary-200/40 dark:border-primary-800/30",
        "hover:-translate-y-0.5 hover:shadow-sm hover:shadow-primary-200/20 dark:hover:shadow-primary-950/20",
        "hover:border-primary-300/50 dark:hover:border-primary-700/50",
        "active:scale-[0.98]",
        "transition-all duration-200"
      )}
      style={{
        animation: `fadeInScale 0.35s ${SPRING} ${delay}ms both`,
        transitionTimingFunction: SPRING,
      }}
    >
      <div className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", PRIORITY_DOTS[card.priority])} />
      <span className="text-xs font-medium text-primary-800 dark:text-primary-100 truncate flex-1">
        {card.title}
      </span>
      <div className="w-5 h-5 rounded-full bg-secondary-100 dark:bg-secondary-900/50 border border-secondary-200/40 dark:border-secondary-700/30 flex items-center justify-center flex-shrink-0">
        <span className="text-[7px] font-bold text-secondary-600 dark:text-secondary-400">
          {card.assigneeInitials}
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Swimlane row                                                       */
/* ------------------------------------------------------------------ */

function SwimlaneRow({ lane, laneIndex }: { lane: Swimlane; laneIndex: number }) {
  const [collapsed, setCollapsed] = React.useState(false);
  const totalTasks = STATUS_COLUMNS.reduce((sum, col) => sum + lane.tasks[col.key].length, 0);
  const doneTasks = lane.tasks.done.length;
  const progress = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  return (
    <div
      className={cn(
        "rounded-xl border border-primary-200/40 dark:border-primary-800/30 overflow-hidden border-l-[3px]",
        lane.borderColor
      )}
      style={{ animation: `fadeInUp 0.5s ${SPRING} ${laneIndex * 100 + 100}ms both` }}
    >
      {/* Swimlane header */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        aria-expanded={!collapsed}
        aria-label={`${lane.team} swimlane, ${collapsed ? "expand" : "collapse"}`}
        className={cn(
          "w-full flex items-center gap-3 px-4 py-3",
          "bg-white/60 dark:bg-primary-900/20 backdrop-blur-sm",
          "hover:bg-primary-50/80 dark:hover:bg-primary-900/40",
          "transition-colors duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-500/50 focus-visible:ring-offset-1"
        )}
      >
        {collapsed ? (
          <CaretRight weight="bold" className="w-3.5 h-3.5 text-primary-400 dark:text-primary-500 flex-shrink-0" />
        ) : (
          <CaretDown weight="bold" className="w-3.5 h-3.5 text-primary-400 dark:text-primary-500 flex-shrink-0" />
        )}

        <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center", lane.color)}>
          <UsersThree weight="duotone" className={cn("w-4 h-4", lane.colorDark)} />
        </div>

        <span className="text-sm font-semibold text-primary-800 dark:text-primary-100">
          {lane.team}
        </span>

        <span className="text-[10px] text-primary-400 dark:text-primary-500 font-medium">
          {lane.memberCount} members
        </span>

        {/* Progress bar */}
        <div className="flex items-center gap-2 ml-auto">
          <div className="w-24 h-1.5 rounded-full bg-primary-200/50 dark:bg-primary-800/40 overflow-hidden">
            <div
              className="h-full rounded-full bg-tertiary-500 transition-all duration-500"
              style={{ width: `${progress}%`, transitionTimingFunction: SPRING }}
            />
          </div>
          <span className="text-[10px] font-bold tabular-nums text-primary-500 dark:text-primary-400 w-8 text-right">
            {progress}%
          </span>
          <DotsThreeVertical weight="bold" className="w-4 h-4 text-primary-300 dark:text-primary-600 ml-1" />
        </div>
      </button>

      {/* Swimlane body — columns */}
      {!collapsed && (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-primary-200/30 dark:bg-primary-800/20"
          style={{ animation: `expandDown 0.3s ${SPRING} both` }}
        >
          {STATUS_COLUMNS.map((col, colIdx) => {
            const tasks = lane.tasks[col.key];
            return (
              <div
                key={col.key}
                role="list"
                aria-label={`${lane.team} ${col.label}`}
                className="bg-primary-50/50 dark:bg-primary-950/20 p-2.5 space-y-1.5 min-h-[80px]"
              >
                {tasks.map((task, tIdx) => (
                  <CompactCard
                    key={task.id}
                    card={task}
                    delay={laneIndex * 60 + colIdx * 40 + tIdx * 30 + 200}
                  />
                ))}
                {tasks.length === 0 && (
                  <div className="flex items-center justify-center h-full min-h-[60px] rounded-lg border border-dashed border-primary-200/40 dark:border-primary-800/30">
                    <Circle weight="duotone" className="w-4 h-4 text-primary-300 dark:text-primary-700" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function KanbanSwimlane() {
  const totals = STATUS_COLUMNS.map((col) =>
    SWIMLANES.reduce((sum, lane) => sum + lane.tasks[col.key].length, 0)
  );
  const grandTotal = totals.reduce((a, b) => a + b, 0);

  return (
    <div
      data-testid="kanban-swimlane"
      className="min-h-screen bg-primary-50 dark:bg-primary-950 px-4 py-8 sm:px-6 lg:px-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div
        className="max-w-7xl mx-auto mb-8"
        style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-tertiary-100 dark:bg-tertiary-900/40 flex items-center justify-center">
            <Columns weight="duotone" className="w-5 h-5 text-tertiary-600 dark:text-tertiary-400" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-primary-900 dark:text-primary-50">
              Team Board
            </h1>
            <p className="text-xs text-primary-500 dark:text-primary-400">
              {grandTotal} tasks across {SWIMLANES.length} teams
            </p>
          </div>
        </div>
      </div>

      {/* Column headers */}
      <div className="max-w-7xl mx-auto mb-4">
        <div className="hidden lg:grid lg:grid-cols-[260px_1fr] gap-3">
          <div />
          <div className="grid grid-cols-4 gap-px">
            {STATUS_COLUMNS.map((col, i) => (
              <div
                key={col.key}
                className="flex items-center justify-center gap-2 py-2 rounded-lg backdrop-blur-sm bg-white/50 dark:bg-primary-900/20 border border-primary-200/30 dark:border-primary-800/20"
                style={{ animation: `fadeInUp 0.4s ${SPRING} ${i * 60}ms both` }}
              >
                {col.key === "done" ? (
                  <CheckCircle weight="duotone" className="w-3.5 h-3.5 text-green-500" />
                ) : (
                  <Circle weight="duotone" className="w-3.5 h-3.5 text-primary-400 dark:text-primary-500" />
                )}
                <span className="text-xs font-semibold text-primary-700 dark:text-primary-300">
                  {col.label}
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold tabular-nums bg-primary-200/50 dark:bg-primary-800/40 text-primary-500 dark:text-primary-400">
                  {totals[i]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Swimlanes */}
      <div className="max-w-7xl mx-auto space-y-3">
        {SWIMLANES.map((lane, index) => (
          <SwimlaneRow key={lane.id} lane={lane} laneIndex={index} />
        ))}
      </div>

      {/* Summary row */}
      <div
        className="max-w-7xl mx-auto mt-6"
        style={{ animation: `fadeInUp 0.5s ${SPRING} 500ms both` }}
      >
        <div className="hidden lg:grid lg:grid-cols-[260px_1fr] gap-3">
          <div className="flex items-center justify-end pr-4">
            <span className="text-xs font-semibold text-primary-500 dark:text-primary-400 uppercase tracking-wider">
              Totals
            </span>
          </div>
          <div className="grid grid-cols-4 gap-px">
            {STATUS_COLUMNS.map((col, i) => (
              <div
                key={col.key}
                className="flex items-center justify-center py-2.5 rounded-lg bg-primary-100/60 dark:bg-primary-900/30 border border-primary-200/30 dark:border-primary-800/20"
              >
                <span className="text-sm font-bold tabular-nums text-primary-700 dark:text-primary-300">
                  {totals[i]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
