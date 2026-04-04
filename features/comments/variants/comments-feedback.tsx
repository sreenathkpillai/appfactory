"use client";

import * as React from "react";
import {
  Star,
  ThumbsUp,
  ThumbsDown,
  Tag,
  PaperPlaneRight,
  Smiley,
  SmileyMeh,
  SmileySad,
  SmileyWink,
  TrendUp,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Category = "Bug" | "Feature Request" | "UX" | "Performance" | "Other";

interface ReviewUser {
  id: string;
  name: string;
  avatar: string;
}

interface Review {
  id: string;
  user: ReviewUser;
  rating: number;
  text: string;
  date: string;
  category: Category;
  helpful: number;
  notHelpful: number;
  userVote: "helpful" | "not-helpful" | null;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.92)}100%{opacity:1;transform:scale(1)}}
@keyframes starPop{0%{transform:scale(0.8)}50%{transform:scale(1.2)}100%{transform:scale(1)}}
@keyframes barGrow{0%{width:0}100%{width:var(--bar-width)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const CATEGORIES: Category[] = ["Bug", "Feature Request", "UX", "Performance", "Other"];

const CATEGORY_COLORS: Record<Category, { bg: string; text: string }> = {
  Bug: { bg: "bg-tertiary-100 dark:bg-tertiary-900/30", text: "text-tertiary-700 dark:text-tertiary-300" },
  "Feature Request": { bg: "bg-primary-100 dark:bg-primary-900/30", text: "text-primary-700 dark:text-primary-300" },
  UX: { bg: "bg-secondary-100 dark:bg-secondary-800", text: "text-secondary-700 dark:text-secondary-300" },
  Performance: { bg: "bg-primary-100 dark:bg-primary-900/30", text: "text-primary-700 dark:text-primary-300" },
  Other: { bg: "bg-secondary-100 dark:bg-secondary-800", text: "text-secondary-600 dark:text-secondary-400" },
};

const SEED_REVIEWS: Review[] = [
  {
    id: "r1",
    user: { id: "u1", name: "Cameron Brooks", avatar: "CB" },
    rating: 5,
    text: "Incredible improvement to the dashboard. The data visualization is crisp and the load times are noticeably faster. The new filter system alone saves me at least 20 minutes per day.",
    date: "2 days ago",
    category: "Feature Request",
    helpful: 14,
    notHelpful: 1,
    userVote: null,
  },
  {
    id: "r2",
    user: { id: "u2", name: "Diana Flores", avatar: "DF" },
    rating: 4,
    text: "Solid update overall. The notification center redesign is clean and functional. One minor issue: the badge count sometimes lags behind by a few seconds when marking notifications as read.",
    date: "3 days ago",
    category: "UX",
    helpful: 9,
    notHelpful: 2,
    userVote: null,
  },
  {
    id: "r3",
    user: { id: "u3", name: "Nikolai Petrov", avatar: "NP" },
    rating: 2,
    text: "The export feature crashes when handling datasets over 10k rows. This is a critical workflow for our team. We had to revert to the previous version until this is patched.",
    date: "4 days ago",
    category: "Bug",
    helpful: 22,
    notHelpful: 0,
    userVote: null,
  },
  {
    id: "r4",
    user: { id: "u4", name: "Ava Richardson", avatar: "AR" },
    rating: 5,
    text: "The keyboard shortcuts are a game changer. Finally I can navigate the entire app without touching the mouse. The shortcut hints overlay is a thoughtful touch.",
    date: "1 week ago",
    category: "UX",
    helpful: 18,
    notHelpful: 3,
    userVote: null,
  },
  {
    id: "r5",
    user: { id: "u5", name: "Hassan Mahmoud", avatar: "HM" },
    rating: 3,
    text: "Mixed feelings. The new search is fast and accurate, but the result cards are too compact on mobile. Hard to tap the right item without accidentally opening the wrong one.",
    date: "1 week ago",
    category: "Performance",
    helpful: 7,
    notHelpful: 4,
    userVote: null,
  },
];

/* ------------------------------------------------------------------ */
/*  Star Rating                                                        */
/* ------------------------------------------------------------------ */

function StarRating({
  value,
  hoverValue,
  onHover,
  onClick,
  onLeave,
  size = 24,
  interactive = true,
}: {
  value: number;
  hoverValue?: number;
  onHover?: (v: number) => void;
  onClick?: (v: number) => void;
  onLeave?: () => void;
  size?: number;
  interactive?: boolean;
}) {
  const display = hoverValue ?? value;

  return (
    <div
      className="inline-flex items-center gap-0.5"
      onMouseLeave={onLeave}
      role={interactive ? "radiogroup" : undefined}
      aria-label={interactive ? "Rating" : `${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role={interactive ? "radio" : undefined}
          aria-checked={interactive ? star === value : undefined}
          aria-label={interactive ? `${star} star${star > 1 ? "s" : ""}` : undefined}
          disabled={!interactive}
          onMouseEnter={() => onHover?.(star)}
          onClick={() => onClick?.(star)}
          className={cn(
            "transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 rounded-sm",
            interactive && "cursor-pointer hover:scale-110 active:scale-[0.98]",
            !interactive && "cursor-default"
          )}
          style={
            star <= display && interactive
              ? { animation: `starPop 0.3s ${SPRING} both` }
              : undefined
          }
        >
          <Star
            size={size}
            weight={star <= display ? "fill" : "regular"}
            className={cn(
              "transition-colors duration-200",
              star <= display
                ? "text-primary-400 dark:text-primary-400"
                : "text-secondary-300 dark:text-secondary-600"
            )}
          />
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Distribution Bar                                                   */
/* ------------------------------------------------------------------ */

function DistributionBar({
  star,
  count,
  maxCount,
  index,
}: {
  star: number;
  count: number;
  maxCount: number;
  index: number;
}) {
  const pct = maxCount > 0 ? (count / maxCount) * 100 : 0;

  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-3 text-right text-secondary-500 dark:text-secondary-400 tabular-nums font-medium">
        {star}
      </span>
      <Star size={10} weight="fill" className="text-primary-400 dark:text-primary-400 shrink-0" />
      <div className="flex-1 h-2 rounded-full bg-secondary-100 dark:bg-secondary-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-primary-400 dark:bg-primary-500"
          style={
            {
              "--bar-width": `${pct}%`,
              width: `${pct}%`,
              animation: `barGrow 0.6s ${SPRING} ${300 + index * 80}ms both`,
            } as React.CSSProperties
          }
        />
      </div>
      <span className="w-6 text-right text-secondary-400 dark:text-secondary-500 tabular-nums">
        {count}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Review Card                                                        */
/* ------------------------------------------------------------------ */

function ReviewCard({
  review,
  onHelpful,
  index,
}: {
  review: Review;
  onHelpful: (id: string, vote: "helpful" | "not-helpful") => void;
  index: number;
}) {
  const colors = CATEGORY_COLORS[review.category];

  return (
    <div
      className="rounded-xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/70 dark:bg-secondary-900/40 backdrop-blur-md p-4 transition-all duration-300 hover:border-secondary-300 dark:hover:border-secondary-600"
      style={{
        animation: `fadeInUp 0.5s ${SPRING} ${400 + index * 80}ms both`,
        boxShadow: "0 1px 3px rgba(0,0,0,0.03), 0 4px 12px rgba(0,0,0,0.015)",
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 text-xs font-bold shrink-0">
            {review.user.avatar}
          </span>
          <div className="min-w-0">
            <span className="block text-sm font-semibold text-secondary-800 dark:text-secondary-200 truncate">
              {review.user.name}
            </span>
            <span className="block text-[11px] text-secondary-400 dark:text-secondary-500">
              {review.date}
            </span>
          </div>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold",
            colors.bg,
            colors.text
          )}
        >
          {review.category}
        </span>
      </div>

      {/* Stars */}
      <div className="mb-2">
        <StarRating value={review.rating} size={14} interactive={false} />
      </div>

      {/* Body */}
      <p className="text-sm text-secondary-700 dark:text-secondary-300 leading-relaxed mb-3 line-clamp-3">
        {review.text}
      </p>

      {/* Helpfulness */}
      <div className="flex items-center gap-3 pt-2 border-t border-secondary-100 dark:border-secondary-800">
        <span className="text-[11px] text-secondary-400 dark:text-secondary-500">
          Was this helpful?
        </span>
        <button
          aria-label="Mark as helpful"
          onClick={() => onHelpful(review.id, "helpful")}
          className={cn(
            "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 active:scale-[0.98]",
            review.userVote === "helpful"
              ? "bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-medium"
              : "text-secondary-400 dark:text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-800 hover:text-secondary-600 dark:hover:text-secondary-300"
          )}
        >
          <ThumbsUp size={11} weight={review.userVote === "helpful" ? "fill" : "regular"} />
          {review.helpful}
        </button>
        <button
          aria-label="Mark as not helpful"
          onClick={() => onHelpful(review.id, "not-helpful")}
          className={cn(
            "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 active:scale-[0.98]",
            review.userVote === "not-helpful"
              ? "bg-tertiary-100 dark:bg-tertiary-900/30 text-tertiary-600 dark:text-tertiary-400 font-medium"
              : "text-secondary-400 dark:text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-800 hover:text-secondary-600 dark:hover:text-secondary-300"
          )}
        >
          <ThumbsDown size={11} weight={review.userVote === "not-helpful" ? "fill" : "regular"} />
          {review.notHelpful}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sentiment helpers                                                  */
/* ------------------------------------------------------------------ */

function getSentiment(rating: number) {
  if (rating >= 4) return { icon: SmileyWink, label: "Positive", color: "text-primary-500 dark:text-primary-400", bg: "bg-primary-50 dark:bg-primary-950/30" };
  if (rating === 3) return { icon: SmileyMeh, label: "Neutral", color: "text-secondary-500 dark:text-secondary-400", bg: "bg-secondary-50 dark:bg-secondary-900/30" };
  if (rating >= 1) return { icon: SmileySad, label: "Needs work", color: "text-tertiary-500 dark:text-tertiary-400", bg: "bg-tertiary-50 dark:bg-tertiary-950/30" };
  return { icon: Smiley, label: "Select a rating", color: "text-secondary-300 dark:text-secondary-600", bg: "bg-secondary-50 dark:bg-secondary-900/30" };
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */

const MAX_CHARS = 500;

export default function CommentsFeedback() {
  const [reviews, setReviews] = React.useState<Review[]>(SEED_REVIEWS);
  const [rating, setRating] = React.useState(0);
  const [hoverRating, setHoverRating] = React.useState(0);
  const [reviewText, setReviewText] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState<Category | null>(null);

  /* Computed */
  const avgRating = React.useMemo(() => {
    if (reviews.length === 0) return 0;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }, [reviews]);

  const distribution = React.useMemo(() => {
    const dist = [0, 0, 0, 0, 0];
    for (const r of reviews) dist[r.rating - 1]++;
    return dist;
  }, [reviews]);

  const maxDistCount = Math.max(...distribution, 1);

  const sentiment = getSentiment(hoverRating || rating);
  const SentimentIcon = sentiment.icon;

  /* Submit */
  const handleSubmit = React.useCallback(() => {
    if (!rating || !reviewText.trim() || !selectedCategory) return;
    const newReview: Review = {
      id: `review-${Date.now()}`,
      user: { id: "me", name: "You", avatar: "YO" },
      rating,
      text: reviewText.trim(),
      date: "Just now",
      category: selectedCategory,
      helpful: 0,
      notHelpful: 0,
      userVote: null,
    };
    setReviews((prev) => [newReview, ...prev]);
    setRating(0);
    setHoverRating(0);
    setReviewText("");
    setSelectedCategory(null);
  }, [rating, reviewText, selectedCategory]);

  /* Helpfulness vote */
  const handleHelpful = React.useCallback((id: string, vote: "helpful" | "not-helpful") => {
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const prev_vote = r.userVote;
        if (prev_vote === vote) {
          return {
            ...r,
            userVote: null,
            helpful: vote === "helpful" ? r.helpful - 1 : r.helpful,
            notHelpful: vote === "not-helpful" ? r.notHelpful - 1 : r.notHelpful,
          };
        }
        return {
          ...r,
          userVote: vote,
          helpful:
            vote === "helpful"
              ? r.helpful + 1
              : prev_vote === "helpful"
                ? r.helpful - 1
                : r.helpful,
          notHelpful:
            vote === "not-helpful"
              ? r.notHelpful + 1
              : prev_vote === "not-helpful"
                ? r.notHelpful - 1
                : r.notHelpful,
        };
      })
    );
  }, []);

  return (
    <div
      data-testid="comments-page"
      className="min-h-screen bg-secondary-50 dark:bg-secondary-950 p-4 sm:p-8"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div
          className="mb-6"
          style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}
        >
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100 tracking-tight">
            Feedback
          </h1>
          <p className="mt-1 text-sm text-secondary-500 dark:text-secondary-400">
            {reviews.length} reviews
          </p>
        </div>

        {/* Rating overview + distribution */}
        <div
          className="mb-6 grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-6 rounded-xl border border-secondary-200 dark:border-secondary-700/60 bg-white/70 dark:bg-secondary-900/50 backdrop-blur-md p-5"
          style={{
            animation: `fadeInUp 0.5s ${SPRING} 80ms both`,
            boxShadow: "0 1px 4px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.02)",
          }}
        >
          {/* Average */}
          <div className="flex flex-col items-center justify-center text-center px-4">
            <span className="text-4xl font-bold text-secondary-900 dark:text-secondary-100 tabular-nums">
              {avgRating.toFixed(1)}
            </span>
            <StarRating value={Math.round(avgRating)} size={16} interactive={false} />
            <span className="mt-1 text-xs text-secondary-400 dark:text-secondary-500">
              {reviews.length} reviews
            </span>
          </div>

          {/* Distribution */}
          <div className="space-y-1.5">
            {[5, 4, 3, 2, 1].map((star, i) => (
              <DistributionBar
                key={star}
                star={star}
                count={distribution[star - 1]}
                maxCount={maxDistCount}
                index={i}
              />
            ))}
          </div>
        </div>

        {/* Write review form */}
        <div
          className="mb-8 rounded-xl border border-secondary-200 dark:border-secondary-700/60 bg-white/70 dark:bg-secondary-900/50 backdrop-blur-md p-5"
          style={{
            animation: `fadeInUp 0.5s ${SPRING} 160ms both`,
            boxShadow: "0 1px 4px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.02)",
          }}
        >
          <h2 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-4">
            Write a Review
          </h2>

          {/* Star input + sentiment */}
          <div className="flex items-center gap-4 mb-4">
            <StarRating
              value={rating}
              hoverValue={hoverRating || undefined}
              onHover={setHoverRating}
              onClick={setRating}
              onLeave={() => setHoverRating(0)}
              size={28}
            />
            <div
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all duration-300",
                sentiment.bg,
                sentiment.color
              )}
              style={{ animation: rating > 0 ? `scaleIn 0.3s ${SPRING} both` : undefined }}
            >
              <SentimentIcon size={14} weight="duotone" />
              {sentiment.label}
            </div>
          </div>

          {/* Category tags */}
          <div className="flex flex-wrap gap-2 mb-4">
            {CATEGORIES.map((cat) => {
              const colors = CATEGORY_COLORS[cat];
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  aria-label={`Category: ${cat}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedCategory(isSelected ? null : cat)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 active:scale-[0.98]",
                    isSelected
                      ? cn(colors.bg, colors.text, "border-current/20")
                      : "border-secondary-200 dark:border-secondary-700 text-secondary-500 dark:text-secondary-400 hover:border-secondary-300 dark:hover:border-secondary-600"
                  )}
                >
                  <Tag size={11} weight={isSelected ? "fill" : "regular"} />
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Textarea */}
          <div className="relative mb-3">
            <textarea
              aria-label="Write your review"
              value={reviewText}
              onChange={(e) => {
                if (e.target.value.length <= MAX_CHARS) setReviewText(e.target.value);
              }}
              placeholder="Tell us about your experience..."
              rows={4}
              className="w-full resize-none rounded-lg border border-secondary-200 dark:border-secondary-700 bg-secondary-50/50 dark:bg-secondary-800/40 px-3 py-2.5 text-sm text-secondary-800 dark:text-secondary-200 placeholder:text-secondary-400 dark:placeholder:text-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-400/50 focus:border-primary-400 transition-all duration-200"
            />
            <span
              className={cn(
                "absolute bottom-2 right-3 text-[10px] tabular-nums transition-colors duration-200",
                reviewText.length > MAX_CHARS * 0.9
                  ? "text-tertiary-500 dark:text-tertiary-400"
                  : "text-secondary-300 dark:text-secondary-600"
              )}
            >
              {reviewText.length}/{MAX_CHARS}
            </span>
          </div>

          {/* Submit */}
          <div className="flex justify-end">
            <button
              aria-label="Submit review"
              onClick={handleSubmit}
              disabled={!rating || !reviewText.trim() || !selectedCategory}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary-500 hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 active:scale-[0.98]"
              style={{ boxShadow: "0 2px 10px color-mix(in srgb, var(--color-primary-500) 30%, transparent)" }}
            >
              <PaperPlaneRight size={14} weight="fill" />
              Submit Review
            </button>
          </div>
        </div>

        {/* Reviews list */}
        <div className="space-y-3">
          <h2
            className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 flex items-center gap-2"
            style={{ animation: `fadeInUp 0.5s ${SPRING} 240ms both` }}
          >
            <TrendUp size={14} className="text-primary-500" />
            Recent Reviews
          </h2>
          {reviews.map((review, i) => (
            <ReviewCard
              key={review.id}
              review={review}
              onHelpful={handleHelpful}
              index={i}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
