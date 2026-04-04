"use client";

import * as React from "react";
import {
  ListChecks,
  CaretLeft,
  CaretRight,
  Star,
  CheckCircle,
  Warning,
  SpinnerGap,
  UserCircle,
  EyeSlash,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type QuestionType = "short-text" | "long-text" | "multiple-choice" | "checkbox" | "rating" | "nps";

interface Question {
  id: string;
  type: QuestionType;
  text: string;
  required: boolean;
  options?: string[];
}

interface SurveyRespondProps {
  appName?: string;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes slideRight{0%{opacity:0;transform:translateX(24px)}100%{opacity:1;transform:translateX(0)}}
@keyframes slideLeft{0%{opacity:0;transform:translateX(-24px)}100%{opacity:1;transform:translateX(0)}}
@keyframes checkPop{0%{transform:scale(0)}60%{transform:scale(1.15)}100%{transform:scale(1)}}
@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}
@keyframes progressFill{0%{width:0%}100%{width:var(--progress)}}`;

const DEMO_QUESTIONS: Question[] = [
  { id: "q1", type: "short-text", text: "What is your name?", required: true },
  { id: "q2", type: "multiple-choice", text: "How did you hear about us?", required: true, options: ["Search Engine", "Social Media", "Friend or Colleague", "Advertisement", "Other"] },
  { id: "q3", type: "long-text", text: "What features would you like to see in the future?", required: false },
  { id: "q4", type: "checkbox", text: "Which of these products do you use?", required: true, options: ["Analytics Dashboard", "API Platform", "Mobile App", "Integrations Hub"] },
  { id: "q5", type: "rating", text: "How would you rate our customer support?", required: true },
  { id: "q6", type: "nps", text: "How likely are you to recommend us to a friend or colleague?", required: true },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function SurveyRespond({ appName = "Survey" }: SurveyRespondProps) {
  const [currentIdx, setCurrentIdx] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, string | string[] | number>>({});
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [isAnonymous, setIsAnonymous] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isComplete, setIsComplete] = React.useState(false);
  const [direction, setDirection] = React.useState<"right" | "left">("right");
  const [animKey, setAnimKey] = React.useState(0);

  const question = DEMO_QUESTIONS[currentIdx];
  const totalQuestions = DEMO_QUESTIONS.length;
  const progress = isComplete ? 100 : Math.round((currentIdx / totalQuestions) * 100);

  /* -- Answer helpers ---------------------------------------------- */

  function setAnswer(qId: string, value: string | string[] | number) {
    setAnswers((prev) => ({ ...prev, [qId]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
  }

  function toggleCheckbox(qId: string, option: string) {
    setAnswers((prev) => {
      const current = (prev[qId] as string[]) ?? [];
      return { ...prev, [qId]: current.includes(option) ? current.filter((o) => o !== option) : [...current, option] };
    });
    setErrors((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
  }

  function validate(q: Question): boolean {
    if (!q.required) return true;
    const answer = answers[q.id];
    if (answer === undefined || answer === "") {
      setErrors((prev) => ({ ...prev, [q.id]: "This question is required" }));
      return false;
    }
    if (Array.isArray(answer) && answer.length === 0) {
      setErrors((prev) => ({ ...prev, [q.id]: "Please select at least one option" }));
      return false;
    }
    return true;
  }

  /* -- Navigation -------------------------------------------------- */

  function goNext() {
    if (!validate(question)) return;
    if (currentIdx < totalQuestions - 1) {
      setDirection("right");
      setAnimKey((k) => k + 1);
      setCurrentIdx((i) => i + 1);
    }
  }

  function goPrev() {
    if (currentIdx > 0) {
      setDirection("left");
      setAnimKey((k) => k + 1);
      setCurrentIdx((i) => i - 1);
    }
  }

  function handleSubmit() {
    if (!validate(question)) return;
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsComplete(true);
    }, 1800);
  }

  const isLast = currentIdx === totalQuestions - 1;
  const slideAnim = direction === "right" ? "slideRight" : "slideLeft";

  /* -- Question renderers ------------------------------------------ */

  function renderQuestion(q: Question) {
    const error = errors[q.id];

    return (
      <div key={`${q.id}-${animKey}`} className="space-y-5" style={{ animation: `${slideAnim} 0.45s ${SPRING} both` }}>
        <div>
          <p className="text-lg font-semibold text-secondary-900 dark:text-secondary-50 mb-1">
            {q.text} {q.required && <span className="text-red-500 dark:text-red-400">*</span>}
          </p>
          <p className="text-xs text-secondary-400 dark:text-secondary-500">Question {currentIdx + 1} of {totalQuestions}</p>
        </div>

        {q.type === "short-text" && (
          <input value={(answers[q.id] as string) ?? ""} onChange={(e) => setAnswer(q.id, e.target.value)} placeholder="Type your answer..." className="w-full px-4 py-2.5 rounded-xl border border-secondary-200 dark:border-secondary-700 bg-white/60 dark:bg-secondary-800/40 text-sm text-secondary-800 dark:text-secondary-200 placeholder:text-secondary-300 dark:placeholder:text-secondary-600 outline-none focus:border-primary-400 dark:focus:border-primary-500 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/30 transition-all duration-200" />
        )}

        {q.type === "long-text" && (
          <textarea value={(answers[q.id] as string) ?? ""} onChange={(e) => setAnswer(q.id, e.target.value)} rows={4} placeholder="Type your answer..." className="w-full px-4 py-2.5 rounded-xl border border-secondary-200 dark:border-secondary-700 bg-white/60 dark:bg-secondary-800/40 text-sm text-secondary-800 dark:text-secondary-200 placeholder:text-secondary-300 dark:placeholder:text-secondary-600 outline-none focus:border-primary-400 dark:focus:border-primary-500 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/30 transition-all duration-200 resize-none" />
        )}

        {q.type === "multiple-choice" && q.options && (
          <div className="space-y-2">
            {q.options.map((opt, i) => {
              const selected = answers[q.id] === opt;
              return (
                <button key={i} onClick={() => setAnswer(q.id, opt)} className={cn("w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-sm text-left transition-all duration-300 active:scale-[0.98]", selected ? "border-primary-400 dark:border-primary-500 bg-primary-50/80 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 shadow-sm shadow-primary-200/40 dark:shadow-primary-900/20" : "border-secondary-200 dark:border-secondary-700 bg-white/40 dark:bg-secondary-800/30 text-secondary-700 dark:text-secondary-300 hover:border-secondary-300 dark:hover:border-secondary-600")} style={{ transitionTimingFunction: SPRING, animationDelay: `${i * 40}ms` }}>
                  <span className={cn("w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors duration-200", selected ? "border-primary-500 dark:border-primary-400" : "border-secondary-300 dark:border-secondary-600")}>
                    {selected && <span className="w-2 h-2 rounded-full bg-primary-500 dark:bg-primary-400" />}
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {q.type === "checkbox" && q.options && (
          <div className="space-y-2">
            {q.options.map((opt, i) => {
              const checked = ((answers[q.id] as string[]) ?? []).includes(opt);
              return (
                <button key={i} onClick={() => toggleCheckbox(q.id, opt)} className={cn("w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-sm text-left transition-all duration-300 active:scale-[0.98]", checked ? "border-primary-400 dark:border-primary-500 bg-primary-50/80 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 shadow-sm shadow-primary-200/40 dark:shadow-primary-900/20" : "border-secondary-200 dark:border-secondary-700 bg-white/40 dark:bg-secondary-800/30 text-secondary-700 dark:text-secondary-300 hover:border-secondary-300 dark:hover:border-secondary-600")} style={{ transitionTimingFunction: SPRING }}>
                  <span className={cn("w-4 h-4 rounded-sm border-2 flex items-center justify-center shrink-0 transition-colors duration-200", checked ? "border-primary-500 bg-primary-500 dark:border-primary-400 dark:bg-primary-400" : "border-secondary-300 dark:border-secondary-600")}>
                    {checked && <CheckCircle weight="bold" className="w-3 h-3 text-white" />}
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {q.type === "rating" && (
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => {
              const selected = (answers[q.id] as number) >= n;
              return (
                <button key={n} onClick={() => setAnswer(q.id, n)} className="transition-all duration-200 active:scale-[0.9] hover:scale-110" style={{ transitionTimingFunction: SPRING }}>
                  <Star weight={selected ? "fill" : "duotone"} className={cn("w-9 h-9 transition-colors duration-200", selected ? "text-amber-400 dark:text-amber-300 drop-shadow-sm" : "text-secondary-300 dark:text-secondary-600 hover:text-amber-200 dark:hover:text-amber-500")} />
                </button>
              );
            })}
          </div>
        )}

        {q.type === "nps" && (
          <div>
            <div className="flex gap-1.5 flex-wrap">
              {Array.from({ length: 11 }, (_, i) => {
                const selected = answers[q.id] === i;
                const color = i <= 6 ? "red" : i <= 8 ? "amber" : "emerald";
                return (
                  <button key={i} onClick={() => setAnswer(q.id, i)} className={cn("w-10 h-10 rounded-xl border text-sm font-semibold transition-all duration-300 active:scale-[0.95]", selected ? (color === "red" ? "border-red-400 bg-red-50 text-red-600 dark:border-red-500 dark:bg-red-900/30 dark:text-red-400 shadow-sm shadow-red-200/40 dark:shadow-red-900/20" : color === "amber" ? "border-amber-400 bg-amber-50 text-amber-600 dark:border-amber-500 dark:bg-amber-900/30 dark:text-amber-400 shadow-sm shadow-amber-200/40 dark:shadow-amber-900/20" : "border-emerald-400 bg-emerald-50 text-emerald-600 dark:border-emerald-500 dark:bg-emerald-900/30 dark:text-emerald-400 shadow-sm shadow-emerald-200/40 dark:shadow-emerald-900/20") : "border-secondary-200 dark:border-secondary-700 bg-white/50 dark:bg-secondary-800/40 text-secondary-600 dark:text-secondary-400 hover:border-secondary-300 dark:hover:border-secondary-600")} style={{ transitionTimingFunction: SPRING }}>
                    {i}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-between mt-2 px-1">
              <span className="text-[10px] text-secondary-400 dark:text-secondary-500">Not at all likely</span>
              <span className="text-[10px] text-secondary-400 dark:text-secondary-500">Extremely likely</span>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-center gap-1.5 text-sm text-red-500 dark:text-red-400" style={{ animation: `fadeInUp 0.3s ${SPRING} both` }}>
            <Warning weight="fill" className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}
      </div>
    );
  }

  /* -- Completion screen ------------------------------------------- */

  if (isComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-secondary-50 via-white to-primary-50/30 dark:from-secondary-950 dark:via-secondary-900 dark:to-primary-950/20 flex items-center justify-center p-4">
        <style dangerouslySetInnerHTML={{ __html: KF }} />
        <div className="text-center space-y-4" style={{ animation: `scaleIn 0.6s ${SPRING} both` }}>
          <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center" style={{ animation: `checkPop 0.6s ${SPRING} 200ms both` }}>
            <CheckCircle weight="fill" className="w-10 h-10 text-emerald-500 dark:text-emerald-400" />
          </div>
          <h2 className="text-2xl font-bold text-secondary-900 dark:text-secondary-50" style={{ animation: `fadeInUp 0.5s ${SPRING} 400ms both` }}>Thank you!</h2>
          <p className="text-sm text-secondary-500 dark:text-secondary-400 max-w-xs mx-auto" style={{ animation: `fadeInUp 0.5s ${SPRING} 500ms both` }}>Your response has been recorded. We appreciate your feedback.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 via-white to-primary-50/30 dark:from-secondary-950 dark:via-secondary-900 dark:to-primary-950/20 p-4 sm:p-8">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="mb-6" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
                <ListChecks weight="duotone" className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <h1 className="text-base font-bold text-secondary-900 dark:text-secondary-50">Customer Satisfaction Survey</h1>
                <p className="text-xs text-secondary-400 dark:text-secondary-500">{appName}</p>
              </div>
            </div>
            {/* Anonymous toggle */}
            <button onClick={() => setIsAnonymous(!isAnonymous)} className={cn("flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-200", isAnonymous ? "bg-tertiary-100 text-tertiary-600 dark:bg-tertiary-900/30 dark:text-tertiary-400" : "bg-secondary-100 text-secondary-500 dark:bg-secondary-800 dark:text-secondary-400")} style={{ transitionTimingFunction: SPRING }}>
              {isAnonymous ? <EyeSlash weight="duotone" className="w-3.5 h-3.5" /> : <UserCircle weight="duotone" className="w-3.5 h-3.5" />}
              {isAnonymous ? "Anonymous" : "Identified"}
            </button>
          </div>

          {/* Progress bar */}
          <div className="relative h-1.5 rounded-full bg-secondary-100 dark:bg-secondary-800 overflow-hidden">
            <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-primary-400 to-primary-500 dark:from-primary-500 dark:to-primary-400 transition-all duration-500" style={{ width: `${progress}%`, transitionTimingFunction: SPRING }} />
          </div>
          <p className="text-[10px] text-secondary-400 dark:text-secondary-500 mt-1 text-right">{progress}% complete</p>
        </div>

        {/* Question card */}
        <div className="rounded-2xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/70 dark:bg-secondary-900/60 backdrop-blur-sm shadow-lg shadow-secondary-200/30 dark:shadow-secondary-950/40 p-6" style={{ animation: `scaleIn 0.5s ${SPRING} 100ms both` }}>
          {renderQuestion(question)}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-5" style={{ animation: `fadeInUp 0.5s ${SPRING} 200ms both` }}>
          <button onClick={goPrev} disabled={currentIdx === 0} className={cn("flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 active:scale-[0.98]", currentIdx === 0 ? "text-secondary-300 dark:text-secondary-600 cursor-not-allowed" : "text-secondary-600 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-800")} style={{ transitionTimingFunction: SPRING }}>
            <CaretLeft weight="bold" className="w-4 h-4" />
            Previous
          </button>

          {isLast ? (
            <button onClick={handleSubmit} disabled={isSubmitting} className="flex items-center gap-2 px-5 py-2 rounded-xl bg-primary-500 text-white text-sm font-semibold shadow-md shadow-primary-500/20 dark:shadow-primary-500/10 hover:bg-primary-600 transition-all duration-300 active:scale-[0.98] disabled:opacity-70" style={{ transitionTimingFunction: SPRING }}>
              {isSubmitting ? (
                <>
                  <SpinnerGap weight="bold" className="w-4 h-4" style={{ animation: "spin 1s linear infinite" }} />
                  Submitting...
                </>
              ) : (
                "Submit"
              )}
            </button>
          ) : (
            <button onClick={goNext} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-500 text-white text-sm font-semibold shadow-md shadow-primary-500/20 dark:shadow-primary-500/10 hover:bg-primary-600 transition-all duration-300 active:scale-[0.98]" style={{ transitionTimingFunction: SPRING }}>
              Next
              <CaretRight weight="bold" className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
