"use client";

import * as React from "react";
import {
  ArrowBendUpLeft,
  ChatCircle,
  DotsThree,
  Heart,
  ThumbsUp,
  Fire,
  Eye,
  Lightbulb,
  CaretDown,
  CaretRight,
  PaperPlaneRight,
  Quotes,
  CheckCircle,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Reaction = {
  icon: typeof ThumbsUp;
  count: number;
  active: boolean;
  label: string;
};

interface ThreadUser {
  id: string;
  name: string;
  avatar: string;
}

interface ThreadReply {
  id: string;
  user: ThreadUser;
  text: string;
  timestamp: string;
  reactions: Reaction[];
}

interface Thread {
  id: string;
  user: ThreadUser;
  text: string;
  timestamp: string;
  dateGroup: string;
  reactions: Reaction[];
  replies: ThreadReply[];
  resolved?: boolean;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.92)}100%{opacity:1;transform:scale(1)}}
@keyframes expandThread{0%{opacity:0;max-height:0}100%{opacity:1;max-height:800px}}
@keyframes collapseThread{0%{opacity:1;max-height:800px}100%{opacity:0;max-height:0}}
@keyframes reactionPop{0%{transform:scale(0.8)}50%{transform:scale(1.15)}100%{transform:scale(1)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const USERS: Record<string, ThreadUser> = {
  u1: { id: "u1", name: "Amara Chen", avatar: "AC" },
  u2: { id: "u2", name: "David Okafor", avatar: "DO" },
  u3: { id: "u3", name: "Priya Sharma", avatar: "PS" },
  u4: { id: "u4", name: "Kai Nakamura", avatar: "KN" },
  u5: { id: "u5", name: "Sofia Reyes", avatar: "SR" },
};

const THREADS: Thread[] = [
  {
    id: "t1",
    user: USERS.u1,
    text: "Proposal: Migrate our component library from CSS Modules to Tailwind CSS 4 with @theme inline tokens. This would unify our styling approach and make dark mode trivial. I've prototyped the Button and Card components and the DX improvement is significant.",
    timestamp: "10:24 AM",
    dateGroup: "Today",
    reactions: [
      { icon: ThumbsUp, count: 5, active: true, label: "thumbs up" },
      { icon: Fire, count: 3, active: false, label: "fire" },
      { icon: Lightbulb, count: 2, active: false, label: "idea" },
    ],
    replies: [
      {
        id: "r1",
        user: USERS.u2,
        text: "Strong support for this. CSS Modules have been a pain for theming. One concern: how do we handle third-party components that ship their own styles?",
        timestamp: "10:31 AM",
        reactions: [{ icon: ThumbsUp, count: 2, active: false, label: "thumbs up" }],
      },
      {
        id: "r2",
        user: USERS.u3,
        text: "We could use Tailwind's @layer directive to scope third-party overrides. I've done this in a previous project and it works cleanly.",
        timestamp: "10:38 AM",
        reactions: [{ icon: Lightbulb, count: 1, active: false, label: "idea" }],
      },
      {
        id: "r3",
        user: USERS.u1,
        text: "Good point, David. Priya's suggestion with @layer is exactly what I had in mind. I'll add that to the RFC. Also considering a codemod for the migration — should save us 2-3 days of manual work.",
        timestamp: "10:45 AM",
        reactions: [
          { icon: ThumbsUp, count: 3, active: true, label: "thumbs up" },
          { icon: Heart, count: 1, active: false, label: "heart" },
        ],
      },
    ],
  },
  {
    id: "t2",
    user: USERS.u4,
    text: "Bug report: The notification dropdown doesn't close when clicking outside on mobile Safari. Seems like the click-outside listener isn't detecting touches. Has anyone else seen this?",
    timestamp: "9:15 AM",
    dateGroup: "Today",
    reactions: [
      { icon: Eye, count: 4, active: false, label: "eyes" },
      { icon: ThumbsUp, count: 1, active: false, label: "thumbs up" },
    ],
    resolved: true,
    replies: [
      {
        id: "r4",
        user: USERS.u5,
        text: "Confirmed on iPhone 15. The issue is that we're listening for 'click' events but Safari on iOS fires 'touchend' instead for taps outside form elements.",
        timestamp: "9:22 AM",
        reactions: [{ icon: ThumbsUp, count: 2, active: false, label: "thumbs up" }],
      },
      {
        id: "r5",
        user: USERS.u2,
        text: "Fix is straightforward. Switch to 'pointerdown' event which is supported on all modern browsers and covers both mouse and touch. I can push a patch.",
        timestamp: "9:28 AM",
        reactions: [
          { icon: ThumbsUp, count: 3, active: true, label: "thumbs up" },
          { icon: Fire, count: 1, active: false, label: "fire" },
        ],
      },
    ],
  },
  {
    id: "t3",
    user: USERS.u5,
    text: "Sharing the Q2 component audit results. We have 47 components in the library, 12 are unused (no imports found), and 8 have accessibility violations. Full report linked in the project tracker.",
    timestamp: "Yesterday, 4:45 PM",
    dateGroup: "Yesterday",
    reactions: [
      { icon: ThumbsUp, count: 6, active: true, label: "thumbs up" },
      { icon: Eye, count: 3, active: false, label: "eyes" },
    ],
    replies: [
      {
        id: "r6",
        user: USERS.u3,
        text: "Great analysis, Sofia. For the 12 unused components, should we deprecate them this sprint or wait for the next major version?",
        timestamp: "Yesterday, 5:02 PM",
        reactions: [],
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Reaction bar                                                       */
/* ------------------------------------------------------------------ */

function ReactionBar({ reactions, onToggle }: { reactions: Reaction[]; onToggle: (idx: number) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      {reactions.map((r, idx) => {
        const Icon = r.icon;
        return (
          <button
            key={`${r.label}-${idx}`}
            onClick={() => onToggle(idx)}
            className={cn(
              "flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium transition-all duration-200 active:scale-[0.95]",
              r.active
                ? "border-tertiary-300 dark:border-tertiary-700 bg-tertiary-50 dark:bg-tertiary-950/50 text-tertiary-600 dark:text-tertiary-400"
                : "border-secondary-200 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-900/50 text-secondary-500 dark:text-secondary-400 hover:border-secondary-300 dark:hover:border-secondary-600 hover:bg-secondary-100 dark:hover:bg-secondary-800/50"
            )}
            style={{ transitionTimingFunction: SPRING }}
            aria-label={`${r.label} reaction, ${r.count} ${r.count === 1 ? "person" : "people"}`}
            aria-pressed={r.active}
          >
            <Icon size={13} weight={r.active ? "fill" : "regular"} />
            <span>{r.count}</span>
          </button>
        );
      })}
      <button
        className="flex items-center gap-1 rounded-full border border-dashed border-secondary-200 dark:border-secondary-700 px-2 py-0.5 text-xs text-secondary-400 dark:text-secondary-500 hover:border-secondary-300 dark:hover:border-secondary-600 hover:text-secondary-500 dark:hover:text-secondary-400 transition-colors"
        aria-label="Add reaction"
      >
        <Heart size={12} />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Participant avatars                                                */
/* ------------------------------------------------------------------ */

function ParticipantAvatars({ replies }: { replies: ThreadReply[] }) {
  const uniqueUsers = Array.from(new Map(replies.map((r) => [r.user.id, r.user])).values()).slice(0, 3);
  return (
    <div className="flex -space-x-1.5">
      {uniqueUsers.map((u) => (
        <span
          key={u.id}
          className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-white dark:border-primary-900 bg-secondary-200 dark:bg-secondary-700 text-[8px] font-semibold text-secondary-700 dark:text-secondary-200"
          title={u.name}
        >
          {u.avatar}
        </span>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Thread message                                                     */
/* ------------------------------------------------------------------ */

function ThreadMessage({
  user,
  text,
  timestamp,
  reactions,
  onToggleReaction,
  indent,
  animDelay,
}: {
  user: ThreadUser;
  text: string;
  timestamp: string;
  reactions: Reaction[];
  onToggleReaction: (idx: number) => void;
  indent: boolean;
  animDelay: number;
}) {
  return (
    <div
      className={cn("group flex gap-3", indent && "ml-8 sm:ml-12 border-l-2 border-secondary-200 dark:border-secondary-800 pl-4")}
      style={{ animation: `fadeInUp 0.35s ${SPRING} ${animDelay}s both` }}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary-200 dark:bg-secondary-700 text-xs font-semibold text-secondary-700 dark:text-secondary-200 mt-0.5">
        {user.avatar}
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-sm font-semibold text-primary-900 dark:text-primary-100">{user.name}</span>
          <span className="text-[11px] text-secondary-400 dark:text-secondary-500">{timestamp}</span>
        </div>
        <p className="mt-1 text-sm text-secondary-700 dark:text-secondary-300 leading-relaxed">{text}</p>
        <ReactionBar reactions={reactions} onToggle={onToggleReaction} />

        {/* Action buttons on hover */}
        <div className="mt-1.5 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            className="flex items-center gap-1 text-[11px] text-secondary-400 dark:text-secondary-500 hover:text-tertiary-500 dark:hover:text-tertiary-400 transition-colors"
            aria-label="Reply"
          >
            <ArrowBendUpLeft size={12} />
            <span>Reply</span>
          </button>
          <button
            className="flex items-center gap-1 text-[11px] text-secondary-400 dark:text-secondary-500 hover:text-tertiary-500 dark:hover:text-tertiary-400 transition-colors"
            aria-label="Quote reply"
          >
            <Quotes size={12} />
            <span>Quote</span>
          </button>
          <button
            className="text-secondary-400 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors"
            aria-label="More options"
          >
            <DotsThree size={16} weight="bold" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ChatThreads() {
  const [expandedThreads, setExpandedThreads] = React.useState<Set<string>>(new Set(["t1"]));
  const [threads, setThreads] = React.useState(THREADS);

  const toggleThread = (id: string) => {
    setExpandedThreads((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleReaction = (threadId: string, replyId: string | null, reactionIdx: number) => {
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        if (replyId === null) {
          const updated = [...t.reactions];
          updated[reactionIdx] = {
            ...updated[reactionIdx],
            active: !updated[reactionIdx].active,
            count: updated[reactionIdx].active
              ? updated[reactionIdx].count - 1
              : updated[reactionIdx].count + 1,
          };
          return { ...t, reactions: updated };
        }
        return {
          ...t,
          replies: t.replies.map((r) => {
            if (r.id !== replyId) return r;
            const updated = [...r.reactions];
            updated[reactionIdx] = {
              ...updated[reactionIdx],
              active: !updated[reactionIdx].active,
              count: updated[reactionIdx].active
                ? updated[reactionIdx].count - 1
                : updated[reactionIdx].count + 1,
            };
            return { ...r, reactions: updated };
          }),
        };
      })
    );
  };

  // Group threads by date
  const dateGroups = threads.reduce<Record<string, Thread[]>>((acc, thread) => {
    if (!acc[thread.dateGroup]) acc[thread.dateGroup] = [];
    acc[thread.dateGroup].push(thread);
    return acc;
  }, {});

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="w-full max-w-3xl mx-auto" role="main" aria-label="Threaded conversations">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-primary-900 dark:text-primary-100">Discussions</h1>
            <p className="text-sm text-secondary-500 dark:text-secondary-400">{threads.length} threads &middot; {threads.reduce((a, t) => a + t.replies.length, 0)} replies</p>
          </div>
          <button
            className="flex items-center gap-2 rounded-xl bg-tertiary-500 hover:bg-tertiary-600 dark:bg-tertiary-600 dark:hover:bg-tertiary-500 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-tertiary-500/20 transition-all duration-200 active:scale-[0.98]"
            style={{ transitionTimingFunction: SPRING }}
            aria-label="New discussion"
          >
            <ChatCircle size={16} weight="bold" />
            <span>New Thread</span>
          </button>
        </div>

        {/* Threads by date group */}
        {Object.entries(dateGroups).map(([date, groupThreads]) => (
          <div key={date} className="mb-6">
            {/* Date separator */}
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px flex-1 bg-secondary-200 dark:bg-secondary-800" />
              <span className="text-xs font-medium text-secondary-400 dark:text-secondary-500 shrink-0">{date}</span>
              <span className="h-px flex-1 bg-secondary-200 dark:bg-secondary-800" />
            </div>

            <div className="space-y-4">
              {groupThreads.map((thread, tIdx) => {
                const isExpanded = expandedThreads.has(thread.id);
                const hasReplies = thread.replies.length > 0;

                return (
                  <article
                    key={thread.id}
                    className="rounded-2xl border border-secondary-200/60 dark:border-secondary-800/60 bg-white/70 dark:bg-primary-900/40 backdrop-blur-sm overflow-hidden transition-all duration-300 hover:shadow-md hover:shadow-secondary-200/20 dark:hover:shadow-primary-950/20"
                    style={{
                      animation: `scaleIn 0.4s ${SPRING} ${tIdx * 0.08}s both`,
                      transitionTimingFunction: SPRING,
                    }}
                  >
                    {/* Resolved badge */}
                    {thread.resolved && (
                      <div className="flex items-center gap-1.5 bg-green-50 dark:bg-green-950/30 border-b border-green-200/60 dark:border-green-800/40 px-4 py-1.5 text-xs font-medium text-green-700 dark:text-green-400">
                        <CheckCircle size={14} weight="fill" />
                        <span>Resolved</span>
                      </div>
                    )}

                    <div className="p-4">
                      {/* Main thread message */}
                      <ThreadMessage
                        user={thread.user}
                        text={thread.text}
                        timestamp={thread.timestamp}
                        reactions={thread.reactions}
                        onToggleReaction={(idx) => toggleReaction(thread.id, null, idx)}
                        indent={false}
                        animDelay={tIdx * 0.08 + 0.1}
                      />

                      {/* Thread toggle / collapsed summary */}
                      {hasReplies && (
                        <div className="mt-3 ml-11">
                          <button
                            onClick={() => toggleThread(thread.id)}
                            className="flex items-center gap-2 text-xs font-medium text-tertiary-600 dark:text-tertiary-400 hover:text-tertiary-700 dark:hover:text-tertiary-300 transition-colors group/toggle"
                            aria-expanded={isExpanded}
                            aria-label={`${isExpanded ? "Collapse" : "Expand"} ${thread.replies.length} replies`}
                          >
                            {isExpanded ? (
                              <CaretDown size={14} weight="bold" className="transition-transform duration-200" />
                            ) : (
                              <CaretRight size={14} weight="bold" className="transition-transform duration-200 group-hover/toggle:translate-x-0.5" />
                            )}
                            <span>{thread.replies.length} {thread.replies.length === 1 ? "reply" : "replies"}</span>
                            {!isExpanded && (
                              <>
                                <ParticipantAvatars replies={thread.replies} />
                                <span className="text-secondary-400 dark:text-secondary-500 font-normal">
                                  &middot; Last reply {thread.replies[thread.replies.length - 1].timestamp}
                                </span>
                              </>
                            )}
                          </button>
                        </div>
                      )}

                      {/* Expanded replies */}
                      {isExpanded && hasReplies && (
                        <div
                          className="mt-3 space-y-3 overflow-hidden"
                          style={{ animation: `expandThread 0.4s ${SPRING} both` }}
                        >
                          {thread.replies.map((reply, rIdx) => (
                            <ThreadMessage
                              key={reply.id}
                              user={reply.user}
                              text={reply.text}
                              timestamp={reply.timestamp}
                              reactions={reply.reactions}
                              onToggleReaction={(idx) => toggleReaction(thread.id, reply.id, idx)}
                              indent
                              animDelay={rIdx * 0.06}
                            />
                          ))}

                          {/* Reply input */}
                          <div className="ml-8 sm:ml-12 border-l-2 border-secondary-200 dark:border-secondary-800 pl-4">
                            <div className="flex items-center gap-2 rounded-xl border border-secondary-200/80 dark:border-secondary-700/60 bg-primary-50/50 dark:bg-primary-950/50 px-3 py-2 focus-within:border-tertiary-400 dark:focus-within:border-tertiary-600 focus-within:ring-1 focus-within:ring-tertiary-400/30 transition-all duration-200">
                              <input
                                type="text"
                                placeholder="Write a reply..."
                                className="flex-1 bg-transparent text-sm text-primary-900 dark:text-primary-100 placeholder:text-secondary-400 dark:placeholder:text-secondary-500 outline-none"
                                aria-label={`Reply to ${thread.user.name}'s thread`}
                              />
                              <button
                                className="shrink-0 rounded-lg p-1 text-secondary-300 dark:text-secondary-600 cursor-not-allowed"
                                aria-label="Send reply"
                                disabled
                              >
                                <PaperPlaneRight size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
