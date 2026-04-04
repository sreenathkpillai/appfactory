"use client";

import * as React from "react";
import {
  ArrowFatUp,
  ArrowFatDown,
  Quotes,
  ArrowBendUpLeft,
  Flag,
  BookmarkSimple,
  CheckCircle,
  PencilSimple,
  TextBolder,
  TextItalic,
  Link,
  ListBullets,
  Code,
  Image,
  PaperPlaneRight,
  CaretRight,
  DotsThree,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface PostAuthor {
  name: string;
  avatar: string;
  role: "Admin" | "Moderator" | "Member" | "New Member";
  joinDate: string;
  postCount: number;
}

interface ForumPost {
  id: string;
  author: PostAuthor;
  body: string;
  timestamp: string;
  editedAt: string | null;
  votes: number;
  userVote: -1 | 0 | 1;
  isAccepted: boolean;
  isOriginal?: boolean;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.92)}100%{opacity:1;transform:scale(1)}}
@keyframes voteFlash{0%{transform:scale(1)}50%{transform:scale(1.25)}100%{transform:scale(1)}}
@keyframes slideDown{0%{opacity:0;max-height:0;overflow:hidden}100%{opacity:1;max-height:600px;overflow:visible}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const AUTHORS: Record<string, PostAuthor> = {
  elena: { name: "Elena Vasquez", avatar: "EV", role: "Admin", joinDate: "Jan 2024", postCount: 847 },
  marcus: { name: "Marcus Chen", avatar: "MC", role: "Moderator", joinDate: "Mar 2024", postCount: 432 },
  anya: { name: "Anya Petrov", avatar: "AP", role: "Member", joinDate: "Jun 2024", postCount: 156 },
  jordan: { name: "Jordan Liu", avatar: "JL", role: "Member", joinDate: "Sep 2024", postCount: 89 },
  sam: { name: "Sam Okafor", avatar: "SO", role: "New Member", joinDate: "Feb 2025", postCount: 12 },
};

const POSTS: ForumPost[] = [
  {
    id: "op",
    author: AUTHORS.elena,
    body: "I have been working on implementing webhook retry logic with exponential backoff and wanted to share the approach and get feedback. The current system drops events after a single failure, which is causing data inconsistencies for downstream consumers.\n\nThe proposed solution uses a retry queue with configurable max attempts (default 5), exponential delays (1s, 2s, 4s, 8s, 16s) with jitter, and a dead letter queue for permanently failed events. Each retry includes the attempt count in the header so consumers can handle idempotency.\n\nHas anyone implemented something similar? Curious about edge cases I might be missing.",
    timestamp: "6 hours ago",
    editedAt: null,
    votes: 34,
    userVote: 0,
    isAccepted: false,
    isOriginal: true,
  },
  {
    id: "r1",
    author: AUTHORS.marcus,
    body: "Great approach. One thing to consider: add a circuit breaker pattern on top of the retries. If a specific endpoint fails consistently (say 5 consecutive failures across different events), pause delivery to that endpoint entirely and notify the consumer.\n\nWe implemented this and it prevented a cascading failure when a downstream service had a prolonged outage.",
    timestamp: "5 hours ago",
    editedAt: null,
    votes: 22,
    userVote: 1,
    isAccepted: true,
  },
  {
    id: "r2",
    author: AUTHORS.anya,
    body: "The jitter is crucial. Without it we had a thundering herd problem where all retries fired at the same second and overwhelmed the target service. Full jitter (random between 0 and the calculated delay) worked better than equal jitter in our testing.",
    timestamp: "4 hours ago",
    editedAt: "3 hours ago",
    votes: 15,
    userVote: 0,
    isAccepted: false,
  },
  {
    id: "r3",
    author: AUTHORS.jordan,
    body: "What are you using for the retry queue? We evaluated SQS, Redis with sorted sets, and a Postgres-backed queue. Landed on Redis because the sorted set gives us natural ordering by next-retry-at timestamp, but each option has tradeoffs.",
    timestamp: "3 hours ago",
    editedAt: null,
    votes: 8,
    userVote: 0,
    isAccepted: false,
  },
  {
    id: "r4",
    author: AUTHORS.sam,
    body: "This is really helpful. I am just starting to build our event system and was going to do simple retries with fixed delays. Going to adopt the exponential backoff with jitter pattern instead. Thanks for sharing!",
    timestamp: "1 hour ago",
    editedAt: null,
    votes: 3,
    userVote: 0,
    isAccepted: false,
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const ROLE_STYLES: Record<PostAuthor["role"], string> = {
  Admin: "bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300",
  Moderator: "bg-secondary-100 text-secondary-700 dark:bg-secondary-900/40 dark:text-secondary-300",
  Member: "bg-primary-100/60 text-primary-600 dark:bg-white/[0.06] dark:text-primary-400",
  "New Member": "bg-tertiary-100/60 text-tertiary-600 dark:bg-tertiary-900/30 dark:text-tertiary-400",
};

/* ------------------------------------------------------------------ */
/*  Post component                                                     */
/* ------------------------------------------------------------------ */

function PostCard({
  post,
  index,
  votes,
  onVote,
  replyingTo,
  onReplyToggle,
}: {
  post: ForumPost;
  index: number;
  votes: Record<string, { count: number; userVote: -1 | 0 | 1 }>;
  onVote: (id: string, dir: 1 | -1) => void;
  replyingTo: string | null;
  onReplyToggle: (id: string) => void;
}) {
  const v = votes[post.id] ?? { count: post.votes, userVote: post.userVote };
  const [voteAnim, setVoteAnim] = React.useState(false);

  const handleVote = (dir: 1 | -1) => {
    onVote(post.id, dir);
    setVoteAnim(true);
    setTimeout(() => setVoteAnim(false), 300);
  };

  return (
    <div
      className={cn(
        "relative rounded-xl border p-4 sm:p-5",
        "bg-white/70 dark:bg-white/[0.04] backdrop-blur-sm",
        post.isAccepted
          ? "border-emerald-200 dark:border-emerald-800/40 shadow-[0_0_0_1px_rgba(16,185,129,0.1)]"
          : "border-primary-100/60 dark:border-white/[0.06]",
        "shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.2)]",
        "transition-all duration-300",
      )}
      style={{ animation: `fadeInUp 0.45s ${SPRING} ${index * 80}ms both` }}
    >
      {post.isAccepted && (
        <div className="absolute -top-3 right-4 flex items-center gap-1.5 rounded-full bg-emerald-500 dark:bg-emerald-600 px-3 py-1 text-[0.72rem] font-semibold text-white shadow-sm">
          <CheckCircle weight="fill" className="h-3.5 w-3.5" />
          Accepted Answer
        </div>
      )}

      <div className="flex gap-4">
        {/* Vote column */}
        <div className="flex shrink-0 flex-col items-center gap-1 pt-1">
          <button
            type="button"
            onClick={() => handleVote(1)}
            className={cn(
              "rounded-md p-1.5 transition-all duration-200 active:scale-[0.9]",
              v.userVote === 1
                ? "text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30"
                : "text-primary-300 dark:text-primary-600 hover:text-primary-500 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-white/[0.05]",
            )}
          >
            <ArrowFatUp weight={v.userVote === 1 ? "fill" : "regular"} className="h-5 w-5" />
          </button>
          <span
            className={cn(
              "text-[0.85rem] font-bold tabular-nums",
              v.userVote === 1 && "text-primary-600 dark:text-primary-400",
              v.userVote === -1 && "text-red-500 dark:text-red-400",
              v.userVote === 0 && "text-primary-500 dark:text-primary-400",
            )}
            style={voteAnim ? { animation: `voteFlash 0.3s ${SPRING}` } : undefined}
          >
            {v.count}
          </span>
          <button
            type="button"
            onClick={() => handleVote(-1)}
            className={cn(
              "rounded-md p-1.5 transition-all duration-200 active:scale-[0.9]",
              v.userVote === -1
                ? "text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-900/20"
                : "text-primary-300 dark:text-primary-600 hover:text-red-400 dark:hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10",
            )}
          >
            <ArrowFatDown weight={v.userVote === -1 ? "fill" : "regular"} className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          {/* Author */}
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-800/40 text-[0.75rem] font-bold text-primary-600 dark:text-primary-300">
              {post.author.avatar}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[0.85rem] font-semibold text-primary-900 dark:text-primary-50">
                  {post.author.name}
                </span>
                <span className={cn("rounded-full px-2 py-0.5 text-[0.65rem] font-medium", ROLE_STYLES[post.author.role])}>
                  {post.author.role}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[0.72rem] text-primary-400 dark:text-primary-500">
                <span>Joined {post.author.joinDate}</span>
                <span className="text-primary-200 dark:text-primary-700">|</span>
                <span>{post.author.postCount} posts</span>
              </div>
            </div>
            <span className="ml-auto text-[0.75rem] text-primary-400 dark:text-primary-500">
              {post.timestamp}
            </span>
          </div>

          {/* Body */}
          <div className="mb-3 text-[0.84rem] leading-relaxed text-primary-700 dark:text-primary-200 whitespace-pre-line">
            {post.body}
          </div>

          {/* Edited */}
          {post.editedAt && (
            <div className="mb-3 flex items-center gap-1 text-[0.72rem] text-primary-400 dark:text-primary-500 italic">
              <PencilSimple className="h-3 w-3" />
              edited {post.editedAt}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-1">
            {[
              { icon: Quotes, label: "Quote" },
              { icon: ArrowBendUpLeft, label: "Reply" },
              { icon: BookmarkSimple, label: "Bookmark" },
              { icon: Flag, label: "Report" },
            ].map(({ icon: Icon, label }) => (
              <button
                key={label}
                type="button"
                onClick={label === "Reply" ? () => onReplyToggle(post.id) : undefined}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[0.75rem] font-medium",
                  "text-primary-400 dark:text-primary-500",
                  "hover:bg-primary-50 dark:hover:bg-white/[0.05] hover:text-primary-600 dark:hover:text-primary-300",
                  "transition-all duration-200 active:scale-[0.98]",
                  label === "Reply" && replyingTo === post.id && "bg-primary-50 dark:bg-white/[0.05] text-primary-600 dark:text-primary-300",
                )}
              >
                <Icon weight="regular" className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
            <button
              type="button"
              className="ml-auto rounded-md p-1.5 text-primary-300 dark:text-primary-600 hover:bg-primary-50 dark:hover:bg-white/[0.05] hover:text-primary-500 dark:hover:text-primary-400 transition-colors"
            >
              <DotsThree weight="bold" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */

export default function ForumThread() {
  const [votes, setVotes] = React.useState<Record<string, { count: number; userVote: -1 | 0 | 1 }>>(() => {
    const map: Record<string, { count: number; userVote: -1 | 0 | 1 }> = {};
    POSTS.forEach((p) => { map[p.id] = { count: p.votes, userVote: p.userVote }; });
    return map;
  });
  const [replyingTo, setReplyingTo] = React.useState<string | null>(null);
  const [replyText, setReplyText] = React.useState("");

  const handleVote = (id: string, dir: 1 | -1) => {
    setVotes((prev) => {
      const cur = prev[id];
      if (!cur) return prev;
      const newVote = cur.userVote === dir ? 0 : dir;
      const delta = newVote - cur.userVote;
      return { ...prev, [id]: { count: cur.count + delta, userVote: newVote as -1 | 0 | 1 } };
    });
  };

  const toolbarItems: { icon: React.ElementType; label: string }[] = [
    { icon: TextBolder, label: "Bold" },
    { icon: TextItalic, label: "Italic" },
    { icon: Code, label: "Code" },
    { icon: Link, label: "Link" },
    { icon: ListBullets, label: "List" },
    { icon: Image, label: "Image" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50/40 via-white to-primary-50/20 dark:from-primary-950/60 dark:via-primary-950 dark:to-primary-950/80">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {/* Breadcrumb */}
        <nav
          className="mb-6 flex items-center gap-1.5 text-[0.78rem] text-primary-400 dark:text-primary-500"
          style={{ animation: `fadeInUp 0.4s ${SPRING} both` }}
        >
          <span className="hover:text-primary-600 dark:hover:text-primary-300 cursor-pointer transition-colors">Forums</span>
          <CaretRight weight="bold" className="h-3 w-3" />
          <span className="hover:text-primary-600 dark:hover:text-primary-300 cursor-pointer transition-colors">Development & APIs</span>
          <CaretRight weight="bold" className="h-3 w-3" />
          <span className="text-primary-700 dark:text-primary-200 font-medium truncate">Best practices for webhook retry logic</span>
        </nav>

        {/* Thread title */}
        <div className="mb-6" style={{ animation: `fadeInUp 0.45s ${SPRING} 60ms both` }}>
          <h1 className="text-xl font-bold text-primary-900 dark:text-primary-50 sm:text-2xl leading-tight">
            Best practices for webhook retry logic
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-[0.78rem] text-primary-400 dark:text-primary-500">
            <span className="rounded-full bg-tertiary-100/60 dark:bg-tertiary-900/30 px-2.5 py-0.5 text-[0.72rem] font-medium text-tertiary-600 dark:text-tertiary-400">
              Development & APIs
            </span>
            <span>{POSTS.length} replies</span>
            <span>1.2k views</span>
            <span>Last activity 1h ago</span>
          </div>
        </div>

        {/* Posts */}
        <div className="space-y-4">
          {POSTS.map((post, i) => (
            <PostCard
              key={post.id}
              post={post}
              index={i}
              votes={votes}
              onVote={handleVote}
              replyingTo={replyingTo}
              onReplyToggle={(id) => setReplyingTo(replyingTo === id ? null : id)}
            />
          ))}
        </div>

        {/* Reply editor */}
        <div
          className={cn(
            "mt-6 rounded-xl border p-4 sm:p-5",
            "bg-white/70 dark:bg-white/[0.04] backdrop-blur-sm",
            "border-primary-100/60 dark:border-white/[0.06]",
            "shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.2)]",
          )}
          style={{ animation: `fadeInUp 0.45s ${SPRING} ${POSTS.length * 80 + 100}ms both` }}
        >
          <h3 className="mb-3 text-[0.85rem] font-semibold text-primary-800 dark:text-primary-100">
            {replyingTo ? `Replying to ${POSTS.find((p) => p.id === replyingTo)?.author.name ?? "post"}` : "Post a Reply"}
          </h3>

          {/* Toolbar */}
          <div className="mb-2 flex items-center gap-0.5 rounded-lg border border-primary-100/40 dark:border-white/[0.05] bg-primary-50/50 dark:bg-white/[0.02] p-1">
            {toolbarItems.map(({ icon: Icon, label }) => (
              <button
                key={label}
                type="button"
                title={label}
                className="rounded-md p-2 text-primary-400 dark:text-primary-500 hover:bg-white dark:hover:bg-white/[0.06] hover:text-primary-600 dark:hover:text-primary-300 transition-colors active:scale-[0.95]"
              >
                <Icon weight="bold" className="h-4 w-4" />
              </button>
            ))}
          </div>

          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Share your thoughts..."
            rows={4}
            className={cn(
              "w-full resize-none rounded-lg border border-primary-200/60 dark:border-white/[0.08] p-3 text-[0.84rem]",
              "bg-white/80 dark:bg-white/[0.03]",
              "text-primary-800 dark:text-primary-100 placeholder:text-primary-400 dark:placeholder:text-primary-500",
              "outline-none ring-0 transition-all duration-200",
              "focus:border-primary-300 dark:focus:border-primary-600 focus:shadow-[0_0_0_3px_rgba(var(--color-primary-200),0.3)] dark:focus:shadow-[0_0_0_3px_rgba(var(--color-primary-700),0.2)]",
            )}
          />

          <div className="mt-3 flex items-center justify-between">
            <p className="text-[0.72rem] text-primary-400 dark:text-primary-500">Markdown supported</p>
            <button
              type="button"
              className={cn(
                "flex items-center gap-2 rounded-lg px-5 py-2.5 text-[0.84rem] font-semibold",
                "bg-primary-600 dark:bg-primary-500 text-white",
                "shadow-[0_1px_3px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.1)]",
                "hover:bg-primary-700 dark:hover:bg-primary-400 transition-all duration-200",
                "active:scale-[0.98]",
                !replyText.trim() && "opacity-50 cursor-not-allowed",
              )}
            >
              <PaperPlaneRight weight="fill" className="h-4 w-4" />
              Post Reply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
