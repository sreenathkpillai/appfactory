"use client";

import * as React from "react";
import {
  ListChecks,
  TextT,
  TextAlignLeft,
  RadioButton,
  CheckSquare,
  Star,
  ChartBar,
  Plus,
  Trash,
  DotsSixVertical,
  Eye,
  PencilSimple,
  Lightning,
  CaretDown,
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

interface SurveyBuilderProps {
  appName?: string;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes slideIn{0%{opacity:0;transform:translateX(-12px)}100%{opacity:1;transform:translateX(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.6}}`;

const QUESTION_TYPES: { type: QuestionType; label: string; icon: React.ElementType }[] = [
  { type: "short-text", label: "Short Text", icon: TextT },
  { type: "long-text", label: "Long Text", icon: TextAlignLeft },
  { type: "multiple-choice", label: "Multiple Choice", icon: RadioButton },
  { type: "checkbox", label: "Checkbox", icon: CheckSquare },
  { type: "rating", label: "Rating (1-5)", icon: Star },
  { type: "nps", label: "NPS (0-10)", icon: ChartBar },
];

const INITIAL_QUESTIONS: Question[] = [
  { id: "q1", type: "short-text", text: "What is your name?", required: true },
  { id: "q2", type: "multiple-choice", text: "How did you hear about us?", required: false, options: ["Search Engine", "Social Media", "Friend or Colleague", "Advertisement"] },
  { id: "q3", type: "rating", text: "How would you rate your overall experience?", required: true },
  { id: "q4", type: "nps", text: "How likely are you to recommend us to a friend?", required: true },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

let counter = 100;
function nextId() {
  counter += 1;
  return `q${counter}`;
}

function defaultOptions(type: QuestionType): string[] | undefined {
  if (type === "multiple-choice" || type === "checkbox") return ["Option 1", "Option 2"];
  return undefined;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function SurveyBuilder({ appName = "Survey" }: SurveyBuilderProps) {
  const [title, setTitle] = React.useState("Customer Satisfaction Survey");
  const [description, setDescription] = React.useState("Help us improve by sharing your experience. Takes about 3 minutes.");
  const [questions, setQuestions] = React.useState<Question[]>(INITIAL_QUESTIONS);
  const [isPreview, setIsPreview] = React.useState(false);
  const [isPublished, setIsPublished] = React.useState(false);
  const [showTypePicker, setShowTypePicker] = React.useState(false);
  const [dragIdx, setDragIdx] = React.useState<number | null>(null);

  /* -- Mutations --------------------------------------------------- */

  function addQuestion(type: QuestionType) {
    setQuestions((prev) => [...prev, { id: nextId(), type, text: "", required: false, options: defaultOptions(type) }]);
    setShowTypePicker(false);
  }

  function updateText(id: string, text: string) {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, text } : q)));
  }

  function toggleRequired(id: string) {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, required: !q.required } : q)));
  }

  function removeQuestion(id: string) {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  }

  function updateOption(qId: string, idx: number, value: string) {
    setQuestions((prev) => prev.map((q) => q.id === qId ? { ...q, options: q.options?.map((o, i) => (i === idx ? value : o)) } : q));
  }

  function addOption(qId: string) {
    setQuestions((prev) => prev.map((q) => q.id === qId ? { ...q, options: [...(q.options ?? []), `Option ${(q.options?.length ?? 0) + 1}`] } : q));
  }

  function removeOption(qId: string, idx: number) {
    setQuestions((prev) => prev.map((q) => q.id === qId ? { ...q, options: q.options?.filter((_, i) => i !== idx) } : q));
  }

  /* -- Drag reorder ------------------------------------------------ */

  function handleDragStart(idx: number) { setDragIdx(idx); }
  function handleDragOver(e: React.DragEvent, idx: number) {
    e.preventDefault();
    if (dragIdx === null || dragIdx === idx) return;
    setQuestions((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIdx, 1);
      next.splice(idx, 0, moved);
      return next;
    });
    setDragIdx(idx);
  }
  function handleDragEnd() { setDragIdx(null); }

  /* -- Icon for type ----------------------------------------------- */

  function TypeIcon({ type }: { type: QuestionType }) {
    const match = QUESTION_TYPES.find((qt) => qt.type === type);
    const Icon = match?.icon ?? TextT;
    return <Icon weight="duotone" className="w-4.5 h-4.5 text-primary-500 dark:text-primary-400" />;
  }

  /* -- Preview question render ------------------------------------- */

  function PreviewQuestion({ q, idx }: { q: Question; idx: number }) {
    return (
      <div className="space-y-2.5" style={{ animation: `fadeInUp 0.5s ${SPRING} ${idx * 60}ms both` }}>
        <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200">
          {idx + 1}. {q.text || "Untitled question"} {q.required && <span className="text-red-500 dark:text-red-400">*</span>}
        </p>
        {(q.type === "short-text") && <div className="h-9 rounded-lg border border-secondary-200 dark:border-secondary-700 bg-white/50 dark:bg-secondary-800/50" />}
        {(q.type === "long-text") && <div className="h-20 rounded-lg border border-secondary-200 dark:border-secondary-700 bg-white/50 dark:bg-secondary-800/50" />}
        {(q.type === "multiple-choice") && q.options?.map((o, i) => (
          <label key={i} className="flex items-center gap-2 text-sm text-secondary-700 dark:text-secondary-300">
            <span className="w-4 h-4 rounded-full border-2 border-secondary-300 dark:border-secondary-600" /> {o}
          </label>
        ))}
        {(q.type === "checkbox") && q.options?.map((o, i) => (
          <label key={i} className="flex items-center gap-2 text-sm text-secondary-700 dark:text-secondary-300">
            <span className="w-4 h-4 rounded-sm border-2 border-secondary-300 dark:border-secondary-600" /> {o}
          </label>
        ))}
        {(q.type === "rating") && (
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5].map((n) => <Star key={n} weight="duotone" className="w-6 h-6 text-secondary-300 dark:text-secondary-600" />)}
          </div>
        )}
        {(q.type === "nps") && (
          <div className="flex gap-1">
            {Array.from({ length: 11 }, (_, i) => (
              <span key={i} className="w-8 h-8 rounded-md border border-secondary-200 dark:border-secondary-700 flex items-center justify-center text-xs font-medium text-secondary-500 dark:text-secondary-400">{i}</span>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 via-white to-primary-50/30 dark:from-secondary-950 dark:via-secondary-900 dark:to-primary-950/20 p-4 sm:p-8">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Header */}
      <div className="max-w-3xl mx-auto mb-6" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
              <ListChecks weight="duotone" className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <span className="text-sm font-medium text-secondary-500 dark:text-secondary-400">{appName}</span>
          </div>
          <div className="flex items-center gap-2">
            {/* Preview toggle */}
            <button onClick={() => setIsPreview(!isPreview)} className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-300", isPreview ? "bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300" : "bg-secondary-100 text-secondary-600 dark:bg-secondary-800 dark:text-secondary-400 hover:bg-secondary-200 dark:hover:bg-secondary-700")} style={{ transitionTimingFunction: SPRING }}>
              {isPreview ? <Eye weight="duotone" className="w-4 h-4" /> : <PencilSimple weight="duotone" className="w-4 h-4" />}
              {isPreview ? "Preview" : "Edit"}
            </button>
            {/* Publish toggle */}
            <button onClick={() => setIsPublished(!isPublished)} className={cn("flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all duration-300 active:scale-[0.98]", isPublished ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20 dark:shadow-emerald-500/10 hover:bg-emerald-600" : "bg-primary-500 text-white shadow-md shadow-primary-500/20 dark:shadow-primary-500/10 hover:bg-primary-600")} style={{ transitionTimingFunction: SPRING }}>
              <Lightning weight="fill" className="w-3.5 h-3.5" />
              {isPublished ? "Live" : "Publish"}
            </button>
          </div>
        </div>
      </div>

      {/* Survey card */}
      <div className="max-w-3xl mx-auto">
        <div className="rounded-2xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/70 dark:bg-secondary-900/60 backdrop-blur-sm shadow-lg shadow-secondary-200/30 dark:shadow-secondary-950/40 overflow-hidden" style={{ animation: `scaleIn 0.6s ${SPRING} 100ms both` }}>

          {/* Title / Description */}
          <div className="p-6 border-b border-secondary-100 dark:border-secondary-800">
            {isPreview ? (
              <>
                <h1 className="text-xl font-bold text-secondary-900 dark:text-secondary-50 mb-1">{title || "Untitled Survey"}</h1>
                <p className="text-sm text-secondary-500 dark:text-secondary-400">{description}</p>
              </>
            ) : (
              <>
                <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Survey title..." className="w-full text-xl font-bold bg-transparent text-secondary-900 dark:text-secondary-50 placeholder:text-secondary-300 dark:placeholder:text-secondary-600 outline-none mb-2" />
                <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description (optional)..." className="w-full text-sm bg-transparent text-secondary-500 dark:text-secondary-400 placeholder:text-secondary-300 dark:placeholder:text-secondary-600 outline-none" />
              </>
            )}
          </div>

          {/* Questions */}
          <div className="p-6 space-y-3">
            {isPreview ? (
              <div className="space-y-5">
                {questions.map((q, i) => <PreviewQuestion key={q.id} q={q} idx={i} />)}
              </div>
            ) : (
              questions.map((q, idx) => (
                <div key={q.id} draggable onDragStart={() => handleDragStart(idx)} onDragOver={(e) => handleDragOver(e, idx)} onDragEnd={handleDragEnd} className={cn("group rounded-xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/50 dark:bg-secondary-800/30 p-4 transition-all duration-300", dragIdx === idx && "opacity-60 scale-[0.98] border-primary-300 dark:border-primary-600")} style={{ animation: `fadeInUp 0.5s ${SPRING} ${idx * 60}ms both`, transitionTimingFunction: SPRING }}>
                  <div className="flex items-start gap-3">
                    {/* Drag handle */}
                    <button className="mt-1 cursor-grab active:cursor-grabbing text-secondary-300 dark:text-secondary-600 hover:text-secondary-500 dark:hover:text-secondary-400 transition-colors">
                      <DotsSixVertical weight="bold" className="w-4.5 h-4.5" />
                    </button>

                    <div className="flex-1 min-w-0 space-y-3">
                      {/* Type badge + text input */}
                      <div className="flex items-center gap-2.5">
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary-50 dark:bg-primary-900/30 text-xs font-medium text-primary-600 dark:text-primary-400 shrink-0">
                          <TypeIcon type={q.type} />
                          {QUESTION_TYPES.find((qt) => qt.type === q.type)?.label}
                        </span>
                        <input value={q.text} onChange={(e) => updateText(q.id, e.target.value)} placeholder="Enter your question..." className="flex-1 text-sm font-medium bg-transparent text-secondary-800 dark:text-secondary-200 placeholder:text-secondary-300 dark:placeholder:text-secondary-600 outline-none" />
                      </div>

                      {/* Options for choice types */}
                      {(q.type === "multiple-choice" || q.type === "checkbox") && q.options && (
                        <div className="pl-1 space-y-1.5">
                          {q.options.map((opt, oi) => (
                            <div key={oi} className="flex items-center gap-2">
                              <span className={cn("w-3.5 h-3.5 border-2 border-secondary-300 dark:border-secondary-600 shrink-0", q.type === "multiple-choice" ? "rounded-full" : "rounded-sm")} />
                              <input value={opt} onChange={(e) => updateOption(q.id, oi, e.target.value)} className="flex-1 text-sm bg-transparent text-secondary-600 dark:text-secondary-400 outline-none border-b border-transparent focus:border-primary-300 dark:focus:border-primary-600 transition-colors" />
                              {(q.options?.length ?? 0) > 1 && (
                                <button onClick={() => removeOption(q.id, oi)} className="text-secondary-300 hover:text-red-400 dark:text-secondary-600 dark:hover:text-red-400 transition-colors">
                                  <Trash weight="bold" className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          ))}
                          <button onClick={() => addOption(q.id)} className="text-xs text-primary-500 dark:text-primary-400 hover:text-primary-600 dark:hover:text-primary-300 font-medium transition-colors">
                            + Add option
                          </button>
                        </div>
                      )}

                      {/* Rating preview */}
                      {q.type === "rating" && (
                        <div className="flex gap-1 pl-1">
                          {[1, 2, 3, 4, 5].map((n) => <Star key={n} weight="duotone" className="w-5 h-5 text-secondary-300 dark:text-secondary-600" />)}
                        </div>
                      )}

                      {/* NPS preview */}
                      {q.type === "nps" && (
                        <div className="flex gap-0.5 pl-1">
                          {Array.from({ length: 11 }, (_, i) => (
                            <span key={i} className="w-6 h-6 rounded text-[10px] flex items-center justify-center border border-secondary-200 dark:border-secondary-700 text-secondary-400 dark:text-secondary-500">{i}</span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button onClick={() => toggleRequired(q.id)} className={cn("px-2 py-0.5 rounded-md text-xs font-medium transition-all duration-200", q.required ? "bg-red-50 text-red-500 dark:bg-red-900/30 dark:text-red-400" : "bg-secondary-100 text-secondary-400 dark:bg-secondary-800 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-400")} style={{ transitionTimingFunction: SPRING }}>
                        {q.required ? "Required" : "Optional"}
                      </button>
                      <button onClick={() => removeQuestion(q.id)} className="p-1 rounded-md text-secondary-300 hover:text-red-500 hover:bg-red-50 dark:text-secondary-600 dark:hover:text-red-400 dark:hover:bg-red-900/20 transition-all duration-200">
                        <Trash weight="bold" className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Add question */}
          {!isPreview && (
            <div className="px-6 pb-6">
              <div className="relative">
                <button onClick={() => setShowTypePicker(!showTypePicker)} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-secondary-200 dark:border-secondary-700 text-sm font-medium text-secondary-400 dark:text-secondary-500 hover:border-primary-300 dark:hover:border-primary-600 hover:text-primary-500 dark:hover:text-primary-400 transition-all duration-300 active:scale-[0.98]" style={{ transitionTimingFunction: SPRING }}>
                  <Plus weight="bold" className="w-4 h-4" />
                  Add Question
                  <CaretDown weight="bold" className={cn("w-3 h-3 transition-transform duration-200", showTypePicker && "rotate-180")} />
                </button>

                {showTypePicker && (
                  <div className="absolute top-full left-0 right-0 mt-2 p-2 rounded-xl border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-900 shadow-xl shadow-secondary-200/40 dark:shadow-secondary-950/60 z-10 grid grid-cols-2 gap-1" style={{ animation: `scaleIn 0.3s ${SPRING} both` }}>
                    {QUESTION_TYPES.map((qt) => {
                      const Icon = qt.icon;
                      return (
                        <button key={qt.type} onClick={() => addQuestion(qt.type)} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-secondary-700 dark:text-secondary-300 hover:bg-primary-50 dark:hover:bg-primary-900/30 hover:text-primary-600 dark:hover:text-primary-400 transition-all duration-200 active:scale-[0.98]" style={{ transitionTimingFunction: SPRING }}>
                          <Icon weight="duotone" className="w-4 h-4" />
                          {qt.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="px-6 py-4 border-t border-secondary-100 dark:border-secondary-800 flex items-center justify-between">
            <span className="text-xs text-secondary-400 dark:text-secondary-500">{questions.length} question{questions.length !== 1 ? "s" : ""}</span>
            <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium", isPublished ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-secondary-100 text-secondary-500 dark:bg-secondary-800 dark:text-secondary-400")}>
              <span className={cn("w-1.5 h-1.5 rounded-full", isPublished ? "bg-emerald-500" : "bg-secondary-400 dark:bg-secondary-500")} />
              {isPublished ? "Active" : "Draft"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
