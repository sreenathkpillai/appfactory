"use client";

import * as React from "react";
import {
  Columns,
  Plus,
  DotsThreeVertical,
  CalendarBlank,
  Tag,
  Fire,
  ArrowsOutCardinal,
  PencilSimple,
  ArchiveBox,
  UserCircle,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Priority = "urgent" | "high" | "medium" | "low";
type ColumnKey = "backlog" | "in-progress" | "review" | "done";

interface Card {
  id: string;
  title: string;
  assignee: string;
  assigneeInitials: string;
  priority: Priority;
  dueDate: string;
  tags: string[];
}

interface Column {
  key: ColumnKey;
  label: string;
  cards: Card[];
}

/* ------------------------------------------------------------------ */
/*  Animation keyframes                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInScale{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes slideDown{0%{opacity:0;transform:translateY(-8px)}100%{opacity:1;transform:translateY(0)}}`;

/* ------------------------------------------------------------------ */
/*  Priority config                                                    */
/* ------------------------------------------------------------------ */

const PRIORITY_CONFIG: Record<Priority, { dot: string; label: string }> = {
  urgent: { dot: "bg-red-500", label: "Urgent" },
  high:   { dot: "bg-orange-500", label: "High" },
  medium: { dot: "bg-tertiary-500", label: "Medium" },
  low:    { dot: "bg-secondary-400", label: "Low" },
};

const COLUMN_ACCENTS: Record<ColumnKey, string> = {
  "backlog":     "border-t-primary-300 dark:border-t-primary-600",
  "in-progress": "border-t-tertiary-500 dark:border-t-tertiary-400",
  "review":      "border-t-secondary-500 dark:border-t-secondary-400",
  "done":        "border-t-green-500 dark:border-t-green-400",
};

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const COLUMNS: Column[] = [
  {
    key: "backlog",
    label: "Backlog",
    cards: [
      { id: "b1", title: "Refactor authentication middleware", assignee: "Amara Chen", assigneeInitials: "AC", priority: "medium", dueDate: "Apr 12", tags: ["backend"] },
      { id: "b2", title: "Design new onboarding flow", assignee: "Sofia Reyes", assigneeInitials: "SR", priority: "high", dueDate: "Apr 15", tags: ["design", "ux"] },
      { id: "b3", title: "Add CSV export to reports", assignee: "Kai Nakamura", assigneeInitials: "KN", priority: "low", dueDate: "Apr 20", tags: ["feature"] },
    ],
  },
  {
    key: "in-progress",
    label: "In Progress",
    cards: [
      { id: "p1", title: "Implement real-time notifications", assignee: "David Okafor", assigneeInitials: "DO", priority: "urgent", dueDate: "Apr 8", tags: ["feature", "ws"] },
      { id: "p2", title: "Migrate database to connection pooling", assignee: "Priya Sharma", assigneeInitials: "PS", priority: "high", dueDate: "Apr 10", tags: ["infra"] },
    ],
  },
  {
    key: "review",
    label: "Review",
    cards: [
      { id: "r1", title: "PR #287: Search indexing optimization", assignee: "Marcus Johnson", assigneeInitials: "MJ", priority: "high", dueDate: "Apr 7", tags: ["perf"] },
    ],
  },
  {
    key: "done",
    label: "Done",
    cards: [
      { id: "d1", title: "Set up CI/CD pipeline for staging", assignee: "Kai Nakamura", assigneeInitials: "KN", priority: "medium", dueDate: "Apr 3", tags: ["devops"] },
      { id: "d2", title: "Fix timezone bug in scheduling", assignee: "Amara Chen", assigneeInitials: "AC", priority: "urgent", dueDate: "Apr 2", tags: ["bugfix"] },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Card component                                                     */
/* ------------------------------------------------------------------ */

function KanbanCard({ card, delay }: { card: Card; delay: number }) {
  const [hovered, setHovered] = React.useState(false);
  const p = PRIORITY_CONFIG[card.priority];

  return (
    <div
      role="listitem"
      aria-label={`Task: ${card.title}`}
      className={cn(
        "group relative rounded-xl p-3.5 cursor-grab",
        "bg-white/80 dark:bg-primary-900/50 backdrop-blur-sm",
        "border border-primary-200/50 dark:border-primary-800/40",
        "shadow-sm shadow-primary-200/20 dark:shadow-primary-950/30",
        "transition-all duration-300",
        hovered && "-translate-y-0.5 shadow-md shadow-primary-300/20 dark:shadow-primary-900/40 border-primary-300/60 dark:border-primary-700/60"
      )}
      style={{
        animation: `fadeInUp 0.4s ${SPRING} ${delay}ms both`,
        transitionTimingFunction: SPRING,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Drag handle */}
      <div className="absolute top-2 right-2 flex items-center gap-1">
        <div
          className={cn(
            "opacity-0 transition-opacity duration-200",
            hovered && "opacity-100"
          )}
        >
          <button
            aria-label="Edit task"
            className="p-1 rounded-md hover:bg-primary-100 dark:hover:bg-primary-800/60 text-primary-400 dark:text-primary-500 transition-colors"
          >
            <PencilSimple weight="bold" className="w-3.5 h-3.5" />
          </button>
          <button
            aria-label="Assign task"
            className="p-1 rounded-md hover:bg-primary-100 dark:hover:bg-primary-800/60 text-primary-400 dark:text-primary-500 transition-colors"
          >
            <UserCircle weight="bold" className="w-3.5 h-3.5" />
          </button>
          <button
            aria-label="Archive task"
            className="p-1 rounded-md hover:bg-primary-100 dark:hover:bg-primary-800/60 text-primary-400 dark:text-primary-500 transition-colors"
          >
            <ArchiveBox weight="bold" className="w-3.5 h-3.5" />
          </button>
        </div>
        <ArrowsOutCardinal
          weight="bold"
          className={cn(
            "w-3.5 h-3.5 text-primary-300 dark:text-primary-600 transition-opacity duration-200",
            hovered ? "opacity-100" : "opacity-0"
          )}
        />
      </div>

      {/* Priority + title */}
      <div className="flex items-start gap-2 mb-2.5 pr-16">
        <div className={cn("w-2 h-2 rounded-full mt-1.5 flex-shrink-0", p.dot)} aria-label={`Priority: ${p.label}`} />
        <h3 className="text-sm font-medium text-primary-900 dark:text-primary-50 leading-snug">
          {card.title}
        </h3>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {card.tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-primary-100/80 dark:bg-primary-800/50 text-primary-600 dark:text-primary-400 border border-primary-200/40 dark:border-primary-700/30"
          >
            <Tag weight="bold" className="w-2.5 h-2.5" />
            {tag}
          </span>
        ))}
      </div>

      {/* Footer: assignee + due date */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-secondary-100 dark:bg-secondary-900/50 border border-secondary-200/60 dark:border-secondary-700/40 flex items-center justify-center">
            <span className="text-[9px] font-bold text-secondary-600 dark:text-secondary-400">
              {card.assigneeInitials}
            </span>
          </div>
          <span className="text-[11px] text-primary-500 dark:text-primary-400">{card.assignee}</span>
        </div>
        <div className="flex items-center gap-1 text-primary-400 dark:text-primary-500">
          <CalendarBlank weight="bold" className="w-3 h-3" />
          <span className="text-[10px] font-medium">{card.dueDate}</span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Column component                                                   */
/* ------------------------------------------------------------------ */

function KanbanColumn({ column, colIndex }: { column: Column; colIndex: number }) {
  const accent = COLUMN_ACCENTS[column.key];
  const isEmpty = column.cards.length === 0;

  return (
    <div
      role="list"
      aria-label={`${column.label} column`}
      className={cn(
        "flex flex-col min-w-[280px] max-w-[320px] w-full rounded-2xl",
        "bg-primary-50/50 dark:bg-primary-950/30",
        "border border-primary-200/40 dark:border-primary-800/30",
        "border-t-2",
        accent
      )}
      style={{
        animation: `fadeInScale 0.5s ${SPRING} ${colIndex * 80}ms both`,
      }}
    >
      {/* Column header */}
      <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-3 rounded-t-2xl backdrop-blur-sm bg-white/70 dark:bg-primary-900/30 border-b border-primary-200/30 dark:border-primary-800/20">
        <div className="flex items-center gap-2.5">
          <h2 className="text-sm font-semibold text-primary-800 dark:text-primary-100">
            {column.label}
          </h2>
          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums bg-primary-200/60 dark:bg-primary-800/50 text-primary-500 dark:text-primary-400">
            {column.cards.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            aria-label={`Add card to ${column.label}`}
            className="p-1.5 rounded-lg hover:bg-tertiary-100 dark:hover:bg-tertiary-900/30 text-primary-400 dark:text-primary-500 hover:text-tertiary-600 dark:hover:text-tertiary-400 transition-colors duration-200"
          >
            <Plus weight="bold" className="w-4 h-4" />
          </button>
          <button
            aria-label={`${column.label} options`}
            className="p-1.5 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800/40 text-primary-400 dark:text-primary-500 transition-colors duration-200"
          >
            <DotsThreeVertical weight="bold" className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Cards */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5" style={{ maxHeight: "calc(100vh - 220px)" }}>
        {column.cards.map((card, cardIndex) => (
          <KanbanCard
            key={card.id}
            card={card}
            delay={colIndex * 80 + cardIndex * 60 + 120}
          />
        ))}

        {/* Empty state */}
        {isEmpty && (
          <div
            className="flex flex-col items-center justify-center py-8 px-4 rounded-xl border-2 border-dashed border-primary-200/50 dark:border-primary-800/40"
            style={{ animation: `fadeInUp 0.4s ${SPRING} 200ms both` }}
          >
            <Plus weight="duotone" className="w-6 h-6 text-primary-300 dark:text-primary-600 mb-2" />
            <p className="text-xs text-primary-400 dark:text-primary-500 font-medium">Add a card</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function KanbanClassic() {
  const totalCards = COLUMNS.reduce((sum, col) => sum + col.cards.length, 0);

  return (
    <div
      data-testid="kanban-classic"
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
                Sprint Board
              </h1>
              <p className="text-xs text-primary-500 dark:text-primary-400">
                {totalCards} tasks across {COLUMNS.length} columns
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-100/60 dark:bg-primary-900/40 border border-primary-200/40 dark:border-primary-800/30">
              <Fire weight="duotone" className="w-3.5 h-3.5 text-orange-500" />
              <span className="text-[11px] font-medium text-primary-600 dark:text-primary-400">
                2 urgent
              </span>
            </div>
            <button
              aria-label="Add new task"
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium",
                "bg-tertiary-500 text-white",
                "hover:bg-tertiary-600 active:scale-[0.98]",
                "shadow-sm shadow-tertiary-500/20",
                "transition-all duration-200"
              )}
              style={{ transitionTimingFunction: SPRING }}
            >
              <Plus weight="bold" className="w-4 h-4" />
              Add Task
            </button>
          </div>
        </div>
      </div>

      {/* Board */}
      <div className="max-w-7xl mx-auto">
        <div className="flex gap-4 overflow-x-auto pb-6 snap-x snap-mandatory md:snap-none">
          {COLUMNS.map((column, index) => (
            <div key={column.key} className="snap-start flex-shrink-0 md:flex-shrink md:flex-1">
              <KanbanColumn column={column} colIndex={index} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
