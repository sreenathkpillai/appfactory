"use client";

import * as React from "react";
import {
  CheckCircle,
  ChatTeardropDots,
  HighlighterCircle,
  PaperPlaneRight,
  DotsThree,
  ArrowBendUpLeft,
  X,
  Circle,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface AnnotationUser {
  id: string;
  name: string;
  avatar: string;
}

interface AnnotationReply {
  id: string;
  user: AnnotationUser;
  text: string;
  timestamp: string;
}

interface Annotation {
  id: string;
  user: AnnotationUser;
  text: string;
  timestamp: string;
  resolved: boolean;
  highlightText: string;
  paragraphIndex: number;
  replies: AnnotationReply[];
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes slideInRight{0%{opacity:0;transform:translateX(12px)}100%{opacity:1;transform:translateX(0)}}
@keyframes pulseHighlight{0%,100%{opacity:1}50%{opacity:0.6}}
@keyframes resolveStrike{0%{width:0}100%{width:100%}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const USERS: Record<string, AnnotationUser> = {
  u1: { id: "u1", name: "Elena Vasquez", avatar: "EV" },
  u2: { id: "u2", name: "Ryan Mitchell", avatar: "RM" },
  u3: { id: "u3", name: "Aiko Tanaka", avatar: "AT" },
  u4: { id: "u4", name: "Samuel Adeyemi", avatar: "SA" },
};

const CONTENT_PARAGRAPHS = [
  "Our platform leverages a modular architecture built on composable microservices. Each service is independently deployable, enabling rapid iteration cycles without impacting the broader system stability.",
  "The design system follows atomic design principles, with tokens, primitives, and patterns that scale across product surfaces. Every component ships with full accessibility compliance and dark mode support out of the box.",
  "Performance budgets are enforced at the CI level. We target sub-200ms Time to First Byte and maintain a cumulative layout shift score below 0.1 across all critical user journeys.",
  "Data flows through an event-driven pipeline with at-least-once delivery guarantees. Consumer services handle idempotency, ensuring consistent state even under network partitions or replay scenarios.",
];

const SEED_ANNOTATIONS: Annotation[] = [
  {
    id: "a1",
    user: USERS.u1,
    text: "Can we quantify 'rapid iteration cycles'? Stakeholders will want specific deployment frequency numbers.",
    timestamp: "10:15 AM",
    resolved: false,
    highlightText: "rapid iteration cycles",
    paragraphIndex: 0,
    replies: [
      {
        id: "a1r1",
        user: USERS.u2,
        text: "Good call. Current cadence is 12 deploys/day across services. I will add that metric.",
        timestamp: "10:22 AM",
      },
    ],
  },
  {
    id: "a2",
    user: USERS.u3,
    text: "The accessibility claim needs backing. Do we have an audit report we can reference?",
    timestamp: "10:30 AM",
    resolved: false,
    highlightText: "full accessibility compliance",
    paragraphIndex: 1,
    replies: [
      {
        id: "a2r1",
        user: USERS.u4,
        text: "Last audit was Q3. We scored 98/100 on axe-core. Should we link the report?",
        timestamp: "10:45 AM",
      },
      {
        id: "a2r2",
        user: USERS.u3,
        text: "Yes, link it in the appendix and reference the score inline.",
        timestamp: "10:48 AM",
      },
    ],
  },
  {
    id: "a3",
    user: USERS.u2,
    text: "This performance section is solid. Maybe worth mentioning our p99 latencies too.",
    timestamp: "11:00 AM",
    resolved: true,
    highlightText: "sub-200ms Time to First Byte",
    paragraphIndex: 2,
    replies: [],
  },
  {
    id: "a4",
    user: USERS.u4,
    text: "The idempotency pattern description is technical. Can we add a plain-language summary for the business audience?",
    timestamp: "11:20 AM",
    resolved: false,
    highlightText: "handle idempotency",
    paragraphIndex: 3,
    replies: [],
  },
];

/* ------------------------------------------------------------------ */
/*  Annotation Card                                                    */
/* ------------------------------------------------------------------ */

function AnnotationCard({
  annotation,
  isActive,
  onSelect,
  onResolve,
  onSubmitReply,
  index,
}: {
  annotation: Annotation;
  isActive: boolean;
  onSelect: (id: string) => void;
  onResolve: (id: string) => void;
  onSubmitReply: (annotationId: string, text: string) => void;
  index: number;
}) {
  const [replyText, setReplyText] = React.useState("");
  const [showReply, setShowReply] = React.useState(false);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Annotation by ${annotation.user.name}`}
      onClick={() => onSelect(annotation.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onSelect(annotation.id);
      }}
      className={cn(
        "relative rounded-xl border p-3 cursor-pointer transition-all duration-300",
        isActive
          ? "border-primary-400 dark:border-primary-500 bg-primary-50/60 dark:bg-primary-950/30 shadow-[0_0_0_1px_rgba(var(--color-primary-400),0.3)]"
          : "border-secondary-200 dark:border-secondary-700/50 bg-white/60 dark:bg-secondary-900/40 hover:border-secondary-300 dark:hover:border-secondary-600",
        annotation.resolved && "opacity-60"
      )}
      style={{
        animation: `slideInRight 0.4s ${SPRING} ${index * 70}ms both`,
        backdropFilter: "blur(8px)",
        boxShadow: isActive
          ? "0 2px 12px color-mix(in srgb, var(--color-primary-400) 15%, transparent)"
          : "0 1px 3px rgba(0,0,0,0.03)",
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 text-[10px] font-bold shrink-0">
            {annotation.user.avatar}
          </span>
          <div className="min-w-0">
            <span className="block text-xs font-semibold text-secondary-800 dark:text-secondary-200 truncate">
              {annotation.user.name}
            </span>
            <span className="block text-[10px] text-secondary-400 dark:text-secondary-500">
              {annotation.timestamp}
            </span>
          </div>
        </div>
        <button
          aria-label={annotation.resolved ? "Unresolve annotation" : "Resolve annotation"}
          onClick={(e) => {
            e.stopPropagation();
            onResolve(annotation.id);
          }}
          className={cn(
            "shrink-0 rounded-md p-1 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400",
            annotation.resolved
              ? "text-green-500 dark:text-green-400 hover:text-green-600"
              : "text-secondary-300 dark:text-secondary-600 hover:text-green-500 dark:hover:text-green-400"
          )}
        >
          <CheckCircle size={16} weight={annotation.resolved ? "fill" : "regular"} />
        </button>
      </div>

      {/* Highlighted excerpt */}
      <div className="mb-2 rounded-md bg-secondary-100/60 dark:bg-secondary-800/40 px-2 py-1">
        <span className="text-[10px] font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">
          Highlight
        </span>
        <p
          className={cn(
            "text-xs text-secondary-600 dark:text-secondary-300 italic mt-0.5",
            annotation.resolved && "line-through"
          )}
        >
          &ldquo;{annotation.highlightText}&rdquo;
        </p>
      </div>

      {/* Comment body */}
      <p
        className={cn(
          "text-sm text-secondary-700 dark:text-secondary-300 leading-relaxed",
          annotation.resolved && "line-through text-secondary-400 dark:text-secondary-500"
        )}
      >
        {annotation.text}
      </p>

      {/* Replies */}
      {annotation.replies.length > 0 && (
        <div className="mt-3 space-y-2 pl-3 border-l-2 border-secondary-200 dark:border-secondary-700/50">
          {annotation.replies.map((reply) => (
            <div key={reply.id}>
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-secondary-200 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300 text-[8px] font-bold">
                  {reply.user.avatar}
                </span>
                <span className="text-[11px] font-medium text-secondary-700 dark:text-secondary-300">
                  {reply.user.name}
                </span>
                <span className="text-[10px] text-secondary-400 dark:text-secondary-500">
                  {reply.timestamp}
                </span>
              </div>
              <p className="text-xs text-secondary-600 dark:text-secondary-400 leading-relaxed">
                {reply.text}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Reply input */}
      {showReply && (
        <div
          className="mt-3 flex gap-2"
          style={{ animation: `scaleIn 0.25s ${SPRING} both` }}
          onClick={(e) => e.stopPropagation()}
        >
          <input
            aria-label="Reply to annotation"
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Reply..."
            className="flex-1 rounded-md border border-secondary-200 dark:border-secondary-700 bg-white/60 dark:bg-secondary-800/60 px-2.5 py-1.5 text-xs text-secondary-800 dark:text-secondary-200 placeholder:text-secondary-400 dark:placeholder:text-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-400/50 transition-all duration-200"
            onKeyDown={(e) => {
              if (e.key === "Enter" && replyText.trim()) {
                onSubmitReply(annotation.id, replyText.trim());
                setReplyText("");
                setShowReply(false);
              }
            }}
          />
          <button
            aria-label="Send reply"
            onClick={() => {
              if (replyText.trim()) {
                onSubmitReply(annotation.id, replyText.trim());
                setReplyText("");
                setShowReply(false);
              }
            }}
            className="rounded-md bg-primary-500 hover:bg-primary-600 text-white p-1.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 active:scale-[0.98]"
          >
            <PaperPlaneRight size={12} weight="fill" />
          </button>
        </div>
      )}

      {/* Reply toggle */}
      {!showReply && (
        <button
          aria-label="Add reply"
          onClick={(e) => {
            e.stopPropagation();
            setShowReply(true);
          }}
          className="mt-2 inline-flex items-center gap-1 text-[11px] text-secondary-400 dark:text-secondary-500 hover:text-primary-500 dark:hover:text-primary-400 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 rounded-sm"
        >
          <ArrowBendUpLeft size={10} />
          Reply
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */

export default function CommentsAnnotations() {
  const [annotations, setAnnotations] = React.useState<Annotation[]>(SEED_ANNOTATIONS);
  const [activeId, setActiveId] = React.useState<string | null>("a1");
  const [annotationMode, setAnnotationMode] = React.useState(false);

  const unresolvedCount = annotations.filter((a) => !a.resolved).length;

  /* Resolve toggle */
  const handleResolve = React.useCallback((id: string) => {
    setAnnotations((prev) =>
      prev.map((a) => (a.id === id ? { ...a, resolved: !a.resolved } : a))
    );
  }, []);

  /* Select */
  const handleSelect = React.useCallback((id: string) => {
    setActiveId((prev) => (prev === id ? null : id));
  }, []);

  /* Submit reply */
  const handleSubmitReply = React.useCallback((annotationId: string, text: string) => {
    const reply: AnnotationReply = {
      id: `reply-${Date.now()}`,
      user: { id: "me", name: "You", avatar: "YO" },
      text,
      timestamp: "Just now",
    };
    setAnnotations((prev) =>
      prev.map((a) =>
        a.id === annotationId ? { ...a, replies: [...a.replies, reply] } : a
      )
    );
  }, []);

  /* Get annotations for a paragraph */
  const getAnnotationsForParagraph = React.useCallback(
    (pIndex: number) => annotations.filter((a) => a.paragraphIndex === pIndex),
    [annotations]
  );

  /* Render paragraph with highlights */
  const renderParagraph = React.useCallback(
    (text: string, pIndex: number) => {
      const pAnnotations = getAnnotationsForParagraph(pIndex);
      if (pAnnotations.length === 0) return text;

      let result: React.ReactNode[] = [];
      let remaining = text;
      let keyIdx = 0;

      for (const ann of pAnnotations) {
        const idx = remaining.indexOf(ann.highlightText);
        if (idx === -1) continue;

        if (idx > 0) {
          result.push(<span key={`t-${keyIdx++}`}>{remaining.slice(0, idx)}</span>);
        }

        const isActive = activeId === ann.id;
        result.push(
          <span
            key={`h-${ann.id}`}
            role="button"
            tabIndex={0}
            aria-label={`Annotation: ${ann.highlightText}`}
            onClick={() => handleSelect(ann.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") handleSelect(ann.id);
            }}
            className={cn(
              "relative cursor-pointer rounded-sm px-0.5 -mx-0.5 transition-all duration-300",
              ann.resolved
                ? "bg-secondary-200/50 dark:bg-secondary-700/30 line-through text-secondary-400 dark:text-secondary-500"
                : isActive
                  ? "bg-primary-200/70 dark:bg-primary-800/40 ring-1 ring-primary-400/50"
                  : "bg-primary-100/60 dark:bg-primary-900/30 hover:bg-primary-200/60 dark:hover:bg-primary-800/30"
            )}
            style={
              isActive && !ann.resolved
                ? { animation: `pulseHighlight 2s ease-in-out infinite` }
                : undefined
            }
          >
            {ann.highlightText}
          </span>
        );

        remaining = remaining.slice(idx + ann.highlightText.length);
      }

      if (remaining) {
        result.push(<span key={`t-${keyIdx++}`}>{remaining}</span>);
      }

      return result;
    },
    [activeId, getAnnotationsForParagraph, handleSelect]
  );

  return (
    <div
      data-testid="comments-page"
      className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-4 sm:p-6"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div
        className="mx-auto max-w-6xl mb-6 flex items-center justify-between"
        style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
      >
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100 tracking-tight flex items-center gap-2">
            <ChatTeardropDots size={24} className="text-primary-500" weight="duotone" />
            Document Review
          </h1>
          <p className="mt-1 text-sm text-secondary-500 dark:text-secondary-400">
            {annotations.length} annotations
            {unresolvedCount > 0 && (
              <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-2 py-0.5 text-[10px] font-semibold">
                {unresolvedCount} unresolved
              </span>
            )}
          </p>
        </div>
        <button
          aria-label={annotationMode ? "Exit annotation mode" : "Enter annotation mode"}
          onClick={() => setAnnotationMode(!annotationMode)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 active:scale-[0.98]",
            annotationMode
              ? "bg-primary-500 text-white shadow-[0_2px_10px_color-mix(in_srgb,var(--color-primary-500)_30%,transparent)]"
              : "bg-white dark:bg-secondary-800 text-secondary-700 dark:text-secondary-300 border border-secondary-200 dark:border-secondary-700 hover:border-primary-300 dark:hover:border-primary-600"
          )}
        >
          <HighlighterCircle size={16} weight={annotationMode ? "fill" : "regular"} />
          {annotationMode ? "Annotating" : "Annotate"}
        </button>
      </div>

      {/* Main layout */}
      <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        {/* Content area */}
        <div
          className="rounded-xl border border-secondary-200 dark:border-secondary-700/60 bg-white/80 dark:bg-secondary-900/50 backdrop-blur-md p-6 sm:p-8"
          style={{
            animation: `fadeInUp 0.5s ${SPRING} 100ms both`,
            boxShadow: "0 1px 4px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.02)",
          }}
        >
          <h2 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100 mb-4">
            Platform Architecture Overview
          </h2>
          <div className="space-y-4">
            {CONTENT_PARAGRAPHS.map((para, i) => {
              const paraAnnotations = getAnnotationsForParagraph(i);
              return (
                <div key={i} className="relative group">
                  <p className="text-sm text-secondary-700 dark:text-secondary-300 leading-relaxed">
                    {renderParagraph(para, i)}
                  </p>
                  {paraAnnotations.length > 0 && (
                    <span className="absolute -right-2 top-0 flex items-center justify-center w-4 h-4 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 text-[9px] font-bold opacity-60 group-hover:opacity-100 transition-opacity duration-200">
                      {paraAnnotations.filter((a) => !a.resolved).length || (
                        <CheckCircle size={10} weight="fill" className="text-green-500" />
                      )}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {annotationMode && (
            <div
              className="mt-6 rounded-lg border border-dashed border-primary-300 dark:border-primary-700 bg-primary-50/40 dark:bg-primary-950/20 p-4 text-center"
              style={{ animation: `scaleIn 0.3s ${SPRING} both` }}
            >
              <HighlighterCircle size={20} className="mx-auto text-primary-400 mb-1" weight="duotone" />
              <p className="text-xs text-primary-600 dark:text-primary-400">
                Select text in the document to add an annotation
              </p>
            </div>
          )}
        </div>

        {/* Side panel */}
        <div className="space-y-3">
          <div
            className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-2"
            style={{ animation: `fadeInUp 0.5s ${SPRING} 200ms both` }}
          >
            Annotations
          </div>
          {annotations.map((ann, i) => (
            <AnnotationCard
              key={ann.id}
              annotation={ann}
              isActive={activeId === ann.id}
              onSelect={handleSelect}
              onResolve={handleResolve}
              onSubmitReply={handleSubmitReply}
              index={i}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
