"use client";

import * as React from "react";
import {
  ArrowBendUpLeft,
  ArrowFatUp,
  ArrowFatDown,
  CaretDown,
  CaretRight,
  PaperPlaneRight,
  DotsThree,
  PencilSimple,
  SortAscending,
  UserCircle,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface CommentUser {
  id: string;
  name: string;
  avatar: string;
}

interface Comment {
  id: string;
  user: CommentUser;
  text: string;
  timestamp: string;
  votes: number;
  userVote: -1 | 0 | 1;
  edited: boolean;
  replies: Comment[];
}

type SortMode = "best" | "newest" | "oldest";

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.92)}100%{opacity:1;transform:scale(1)}}
@keyframes voteFlash{0%{transform:scale(1)}50%{transform:scale(1.3)}100%{transform:scale(1)}}
@keyframes slideDown{0%{opacity:0;max-height:0;overflow:hidden}100%{opacity:1;max-height:500px;overflow:visible}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const USERS: Record<string, CommentUser> = {
  u1: { id: "u1", name: "Maren Olsen", avatar: "MO" },
  u2: { id: "u2", name: "Tomás Rivera", avatar: "TR" },
  u3: { id: "u3", name: "Lina Patel", avatar: "LP" },
  u4: { id: "u4", name: "James Whitfield", avatar: "JW" },
  u5: { id: "u5", name: "Zara Okonkwo", avatar: "ZO" },
};

const SEED_COMMENTS: Comment[] = [
  {
    id: "c1",
    user: USERS.u1,
    text: "The new layout engine handles responsive grids beautifully. I tested it across breakpoints and the content reflow is seamless, even with complex nested components. This might be the best upgrade we have shipped this quarter.",
    timestamp: "2 hours ago",
    votes: 24,
    userVote: 0,
    edited: false,
    replies: [
      {
        id: "c1r1",
        user: USERS.u2,
        text: "Agreed. The performance numbers are impressive too. We measured a 40% reduction in layout shifts compared to the previous grid system.",
        timestamp: "1 hour ago",
        votes: 12,
        userVote: 1,
        edited: false,
        replies: [
          {
            id: "c1r1r1",
            user: USERS.u3,
            text: "Are those numbers from Lighthouse or your custom telemetry? Would love to see the methodology.",
            timestamp: "45 min ago",
            votes: 5,
            userVote: 0,
            edited: true,
            replies: [],
          },
        ],
      },
      {
        id: "c1r2",
        user: USERS.u4,
        text: "One edge case: stacked cards inside an accordion still cause a minor flicker on Safari. Filed it as an issue.",
        timestamp: "50 min ago",
        votes: 8,
        userVote: 0,
        edited: false,
        replies: [],
      },
    ],
  },
  {
    id: "c2",
    user: USERS.u5,
    text: "Has anyone tested this with RTL languages? We have a localization sprint coming up and I want to make sure the grid mirrors correctly.",
    timestamp: "3 hours ago",
    votes: 9,
    userVote: 0,
    edited: false,
    replies: [
      {
        id: "c2r1",
        user: USERS.u1,
        text: "RTL works out of the box with the logical properties approach. Direction flips automatically when you set dir on the root.",
        timestamp: "2 hours ago",
        votes: 6,
        userVote: 0,
        edited: false,
        replies: [],
      },
    ],
  },
  {
    id: "c3",
    user: USERS.u3,
    text: "Minor nitpick: the spacing tokens between grid items could use a half-step option. Currently jumping from 16px to 24px feels too abrupt for dense data views.",
    timestamp: "5 hours ago",
    votes: 3,
    userVote: 0,
    edited: true,
    replies: [],
  },
];

/* ------------------------------------------------------------------ */
/*  CommentNode                                                        */
/* ------------------------------------------------------------------ */

function CommentNode({
  comment,
  depth,
  collapsed,
  onToggle,
  onVote,
  replyingTo,
  onReplyToggle,
  onSubmitReply,
  replyText,
  onReplyTextChange,
  index,
}: {
  comment: Comment;
  depth: number;
  collapsed: Record<string, boolean>;
  onToggle: (id: string) => void;
  onVote: (id: string, dir: 1 | -1) => void;
  replyingTo: string | null;
  onReplyToggle: (id: string) => void;
  onSubmitReply: (parentId: string) => void;
  replyText: string;
  onReplyTextChange: (v: string) => void;
  index: number;
}) {
  const isCollapsed = collapsed[comment.id];
  const hasReplies = comment.replies.length > 0;

  return (
    <div
      className={cn("relative", depth > 0 && "ml-6 sm:ml-10")}
      style={{
        animation: `fadeInUp 0.4s ${SPRING} ${index * 60}ms both`,
      }}
    >
      {/* Connecting border */}
      {depth > 0 && (
        <div className="absolute -left-4 sm:-left-6 top-0 bottom-0 w-px bg-secondary-200 dark:bg-secondary-700/50" />
      )}

      <div className="group flex gap-3 py-3">
        {/* Vote column */}
        <div className="flex flex-col items-center gap-0.5 pt-0.5">
          <button
            aria-label="Upvote"
            onClick={() => onVote(comment.id, 1)}
            className={cn(
              "rounded-md p-1 transition-all duration-200 hover:bg-primary-100 dark:hover:bg-primary-900/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400",
              comment.userVote === 1 && "text-primary-500 dark:text-primary-400"
            )}
          >
            <ArrowFatUp size={16} weight={comment.userVote === 1 ? "fill" : "regular"} />
          </button>
          <span
            className={cn(
              "text-xs font-semibold tabular-nums min-w-[1.5rem] text-center",
              comment.votes > 0 && "text-primary-600 dark:text-primary-400",
              comment.votes < 0 && "text-tertiary-500 dark:text-tertiary-400",
              comment.votes === 0 && "text-secondary-400 dark:text-secondary-500"
            )}
          >
            {comment.votes}
          </span>
          <button
            aria-label="Downvote"
            onClick={() => onVote(comment.id, -1)}
            className={cn(
              "rounded-md p-1 transition-all duration-200 hover:bg-tertiary-100 dark:hover:bg-tertiary-900/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-400",
              comment.userVote === -1 && "text-tertiary-500 dark:text-tertiary-400"
            )}
          >
            <ArrowFatDown size={16} weight={comment.userVote === -1 ? "fill" : "regular"} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 text-[10px] font-bold shrink-0">
              {comment.user.avatar}
            </span>
            <span className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 truncate">
              {comment.user.name}
            </span>
            <span className="text-xs text-secondary-400 dark:text-secondary-500 shrink-0">
              {comment.timestamp}
            </span>
            {comment.edited && (
              <span className="inline-flex items-center gap-0.5 text-[10px] text-secondary-400 dark:text-secondary-500 italic">
                <PencilSimple size={10} />
                edited
              </span>
            )}
          </div>

          {/* Body */}
          <p className="text-sm text-secondary-700 dark:text-secondary-300 leading-relaxed mb-2">
            {comment.text}
          </p>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              aria-label="Reply"
              onClick={() => onReplyToggle(comment.id)}
              className="inline-flex items-center gap-1 text-xs text-secondary-400 dark:text-secondary-500 hover:text-primary-500 dark:hover:text-primary-400 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 rounded-sm active:scale-[0.98]"
            >
              <ArrowBendUpLeft size={12} />
              Reply
            </button>

            {hasReplies && (
              <button
                aria-label={isCollapsed ? "Expand thread" : "Collapse thread"}
                onClick={() => onToggle(comment.id)}
                className="inline-flex items-center gap-1 text-xs text-secondary-400 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 rounded-sm"
              >
                {isCollapsed ? <CaretRight size={12} /> : <CaretDown size={12} />}
                {comment.replies.length} {comment.replies.length === 1 ? "reply" : "replies"}
              </button>
            )}

            <button
              aria-label="More options"
              className="opacity-0 group-hover:opacity-100 p-0.5 text-secondary-400 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 rounded-sm"
            >
              <DotsThree size={14} weight="bold" />
            </button>
          </div>

          {/* Inline reply */}
          {replyingTo === comment.id && (
            <div
              className="mt-3 flex gap-2"
              style={{ animation: `slideDown 0.3s ${SPRING} both` }}
            >
              <textarea
                aria-label="Write a reply"
                value={replyText}
                onChange={(e) => onReplyTextChange(e.target.value)}
                placeholder={`Reply to ${comment.user.name}...`}
                rows={2}
                className="flex-1 resize-none rounded-lg border border-secondary-200 dark:border-secondary-700 bg-white/60 dark:bg-secondary-800/60 backdrop-blur-sm px-3 py-2 text-sm text-secondary-800 dark:text-secondary-200 placeholder:text-secondary-400 dark:placeholder:text-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-400/50 focus:border-primary-400 transition-all duration-200"
              />
              <button
                aria-label="Submit reply"
                onClick={() => onSubmitReply(comment.id)}
                disabled={!replyText.trim()}
                className="self-end rounded-lg bg-primary-500 hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed text-white p-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 active:scale-[0.98]"
                style={{ boxShadow: "0 2px 8px rgba(var(--color-primary-500), 0.25)" }}
              >
                <PaperPlaneRight size={14} weight="fill" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Nested replies */}
      {hasReplies && !isCollapsed && (
        <div>
          {comment.replies.map((reply, i) => (
            <CommentNode
              key={reply.id}
              comment={reply}
              depth={depth + 1}
              collapsed={collapsed}
              onToggle={onToggle}
              onVote={onVote}
              replyingTo={replyingTo}
              onReplyToggle={onReplyToggle}
              onSubmitReply={onSubmitReply}
              replyText={replyText}
              onReplyTextChange={onReplyTextChange}
              index={i}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */

export default function CommentsThread() {
  const [comments, setComments] = React.useState<Comment[]>(SEED_COMMENTS);
  const [collapsed, setCollapsed] = React.useState<Record<string, boolean>>({});
  const [sortMode, setSortMode] = React.useState<SortMode>("best");
  const [newComment, setNewComment] = React.useState("");
  const [replyingTo, setReplyingTo] = React.useState<string | null>(null);
  const [replyText, setReplyText] = React.useState("");

  /* Sort logic */
  const sortedComments = React.useMemo(() => {
    const sorted = [...comments];
    switch (sortMode) {
      case "best":
        return sorted.sort((a, b) => b.votes - a.votes);
      case "newest":
        return sorted;
      case "oldest":
        return sorted.reverse();
    }
  }, [comments, sortMode]);

  /* Toggle collapse */
  const handleToggle = React.useCallback((id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  /* Vote handler — walks nested tree */
  const applyVote = React.useCallback(
    (list: Comment[], targetId: string, dir: 1 | -1): Comment[] =>
      list.map((c) => {
        if (c.id === targetId) {
          const prev = c.userVote;
          const newVote = prev === dir ? 0 : dir;
          return {
            ...c,
            userVote: newVote as -1 | 0 | 1,
            votes: c.votes - prev + newVote,
          };
        }
        return { ...c, replies: applyVote(c.replies, targetId, dir) };
      }),
    []
  );

  const handleVote = React.useCallback(
    (id: string, dir: 1 | -1) => {
      setComments((prev) => applyVote(prev, id, dir));
    },
    [applyVote]
  );

  /* Reply toggle */
  const handleReplyToggle = React.useCallback(
    (id: string) => {
      setReplyingTo(replyingTo === id ? null : id);
      setReplyText("");
    },
    [replyingTo]
  );

  /* Submit reply — walks nested tree */
  const insertReply = React.useCallback(
    (list: Comment[], parentId: string, reply: Comment): Comment[] =>
      list.map((c) => {
        if (c.id === parentId) {
          return { ...c, replies: [...c.replies, reply] };
        }
        return { ...c, replies: insertReply(c.replies, parentId, reply) };
      }),
    []
  );

  const handleSubmitReply = React.useCallback(
    (parentId: string) => {
      if (!replyText.trim()) return;
      const reply: Comment = {
        id: `reply-${Date.now()}`,
        user: { id: "me", name: "You", avatar: "YO" },
        text: replyText.trim(),
        timestamp: "Just now",
        votes: 1,
        userVote: 1,
        edited: false,
        replies: [],
      };
      setComments((prev) => insertReply(prev, parentId, reply));
      setReplyingTo(null);
      setReplyText("");
    },
    [replyText, insertReply]
  );

  /* Add root comment */
  const handleAddComment = React.useCallback(() => {
    if (!newComment.trim()) return;
    const comment: Comment = {
      id: `root-${Date.now()}`,
      user: { id: "me", name: "You", avatar: "YO" },
      text: newComment.trim(),
      timestamp: "Just now",
      votes: 1,
      userVote: 1,
      edited: false,
      replies: [],
    };
    setComments((prev) => [comment, ...prev]);
    setNewComment("");
  }, [newComment]);

  return (
    <div
      data-testid="comments-page"
      className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-4 sm:p-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div
          className="mb-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
        >
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100 tracking-tight">
            Discussion
          </h1>
          <p className="mt-1 text-sm text-secondary-500 dark:text-secondary-400">
            {comments.length} comments
          </p>
        </div>

        {/* Add comment */}
        <div
          className="mb-6 rounded-xl border border-secondary-200 dark:border-secondary-700/60 bg-white/70 dark:bg-secondary-900/50 backdrop-blur-md p-4"
          style={{
            animation: `fadeInUp 0.5s ${SPRING} 80ms both`,
            boxShadow: "0 1px 4px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.02)",
          }}
        >
          <textarea
            aria-label="Add a comment"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Share your thoughts..."
            rows={3}
            className="w-full resize-none rounded-lg border border-secondary-200 dark:border-secondary-700 bg-secondary-50/50 dark:bg-secondary-800/40 px-3 py-2.5 text-sm text-secondary-800 dark:text-secondary-200 placeholder:text-secondary-400 dark:placeholder:text-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-400/50 focus:border-primary-400 transition-all duration-200"
          />
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-secondary-400 dark:text-secondary-500">
              Markdown supported
            </span>
            <button
              aria-label="Post comment"
              onClick={handleAddComment}
              disabled={!newComment.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary-500 hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 active:scale-[0.98]"
              style={{ boxShadow: "0 2px 10px color-mix(in srgb, var(--color-primary-500) 30%, transparent)" }}
            >
              <PaperPlaneRight size={14} weight="fill" />
              Comment
            </button>
          </div>
        </div>

        {/* Sort bar */}
        <div
          className="mb-4 flex items-center gap-2"
          style={{ animation: `fadeInUp 0.5s ${SPRING} 160ms both` }}
        >
          <SortAscending size={14} className="text-secondary-400 dark:text-secondary-500" />
          {(["best", "newest", "oldest"] as SortMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setSortMode(mode)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400",
                sortMode === mode
                  ? "bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300"
                  : "text-secondary-400 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-800"
              )}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Comment list */}
        <div className="space-y-1">
          {sortedComments.map((comment, i) => (
            <div
              key={comment.id}
              className="rounded-xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/70 dark:bg-secondary-900/40 backdrop-blur-md px-4 pt-1 pb-3"
              style={{
                animation: `fadeInUp 0.5s ${SPRING} ${240 + i * 80}ms both`,
                boxShadow: "0 1px 3px rgba(0,0,0,0.03), 0 4px 12px rgba(0,0,0,0.015)",
              }}
            >
              <CommentNode
                comment={comment}
                depth={0}
                collapsed={collapsed}
                onToggle={handleToggle}
                onVote={handleVote}
                replyingTo={replyingTo}
                onReplyToggle={handleReplyToggle}
                onSubmitReply={handleSubmitReply}
                replyText={replyText}
                onReplyTextChange={setReplyText}
                index={i}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
