"use client";

import * as React from "react";
import {
  ListChecks,
  ChartBar,
  Users,
  CheckCircle,
  Export,
  CaretDown,
  CaretRight,
  Funnel,
  TrendUp,
  Smiley,
  SmileyMeh,
  SmileySad,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface SurveyResultsProps {
  appName?: string;
}

type DateRange = "7d" | "30d" | "90d" | "all";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes scaleIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes barGrow{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}
@keyframes drawLine{0%{stroke-dashoffset:600}100%{stroke-dashoffset:0}}
@keyframes countUp{0%{opacity:0;transform:translateY(6px)}100%{opacity:1;transform:translateY(0)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const SUMMARY = { totalResponses: 247, completionRate: 83, avgDuration: "3m 12s", lastResponse: "2h ago" };

const CHOICE_RESULTS = [
  { question: "How did you hear about us?", options: [{ label: "Search Engine", count: 82, pct: 33 }, { label: "Social Media", count: 67, pct: 27 }, { label: "Friend or Colleague", count: 54, pct: 22 }, { label: "Advertisement", count: 29, pct: 12 }, { label: "Other", count: 15, pct: 6 }] },
  { question: "Which products do you use?", options: [{ label: "Analytics Dashboard", count: 156, pct: 63 }, { label: "API Platform", count: 112, pct: 45 }, { label: "Mobile App", count: 89, pct: 36 }, { label: "Integrations Hub", count: 67, pct: 27 }] },
];

const RATING_RESULT = { question: "Customer support rating", average: 4.2, distribution: [3, 8, 22, 87, 127] };

const NPS_RESULT = { question: "How likely to recommend?", score: 42, detractors: 38, passives: 67, promoters: 142, total: 247 };

const TIMELINE_DATA = [
  { day: "Mon", count: 31 }, { day: "Tue", count: 45 }, { day: "Wed", count: 38 },
  { day: "Thu", count: 52 }, { day: "Fri", count: 29 }, { day: "Sat", count: 18 },
  { day: "Sun", count: 34 },
];

const INDIVIDUAL_RESPONSES = [
  { id: "r1", respondent: "user_a8f3", date: "Apr 3, 2026", answers: { "Name": "Sarah M.", "Hear about us": "Social Media", "Support rating": "5/5", "NPS": "9" } },
  { id: "r2", respondent: "user_b2c1", date: "Apr 3, 2026", answers: { "Name": "James K.", "Hear about us": "Search Engine", "Support rating": "4/5", "NPS": "8" } },
  { id: "r3", respondent: "anon_x4d9", date: "Apr 2, 2026", answers: { "Name": "Anonymous", "Hear about us": "Friend or Colleague", "Support rating": "3/5", "NPS": "6" } },
  { id: "r4", respondent: "user_e7f2", date: "Apr 2, 2026", answers: { "Name": "Priya R.", "Hear about us": "Advertisement", "Support rating": "5/5", "NPS": "10" } },
  { id: "r5", respondent: "anon_m1k8", date: "Apr 1, 2026", answers: { "Name": "Anonymous", "Hear about us": "Search Engine", "Support rating": "4/5", "NPS": "7" } },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function buildTimelinePath(data: typeof TIMELINE_DATA, width: number, height: number): string {
  const maxCount = Math.max(...data.map((d) => d.count));
  const stepX = width / (data.length - 1);
  return data.map((d, i) => {
    const x = i * stepX;
    const y = height - (d.count / maxCount) * (height - 8);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function SurveyResults({ appName = "Survey" }: SurveyResultsProps) {
  const [dateRange, setDateRange] = React.useState<DateRange>("30d");
  const [expandedResponse, setExpandedResponse] = React.useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = React.useState(false);

  const timelinePath = buildTimelinePath(TIMELINE_DATA, 560, 120);
  const timelineAreaPath = `${timelinePath} L560,120 L0,120 Z`;

  const npsPcts = {
    detractors: Math.round((NPS_RESULT.detractors / NPS_RESULT.total) * 100),
    passives: Math.round((NPS_RESULT.passives / NPS_RESULT.total) * 100),
    promoters: Math.round((NPS_RESULT.promoters / NPS_RESULT.total) * 100),
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 via-white to-primary-50/30 dark:from-secondary-950 dark:via-secondary-900 dark:to-primary-950/20 p-4 sm:p-8">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6" style={{ animation: `fadeInUp 0.5s ${SPRING} both` }}>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
              <ChartBar weight="duotone" className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-secondary-900 dark:text-secondary-50">Survey Results</h1>
              <p className="text-xs text-secondary-400 dark:text-secondary-500">Customer Satisfaction Survey</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Date range */}
            <div className="relative">
              <button onClick={() => setShowDatePicker(!showDatePicker)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-secondary-200 dark:border-secondary-700 bg-white/60 dark:bg-secondary-800/40 text-sm text-secondary-600 dark:text-secondary-400 hover:border-secondary-300 dark:hover:border-secondary-600 transition-all duration-200">
                <Funnel weight="duotone" className="w-3.5 h-3.5" />
                {dateRange === "all" ? "All time" : `Last ${dateRange}`}
                <CaretDown weight="bold" className="w-3 h-3" />
              </button>
              {showDatePicker && (
                <div className="absolute top-full right-0 mt-1 p-1 rounded-xl border border-secondary-200 dark:border-secondary-700 bg-white dark:bg-secondary-900 shadow-xl shadow-secondary-200/40 dark:shadow-secondary-950/60 z-10 min-w-[120px]" style={{ animation: `scaleIn 0.2s ${SPRING} both` }}>
                  {(["7d", "30d", "90d", "all"] as DateRange[]).map((r) => (
                    <button key={r} onClick={() => { setDateRange(r); setShowDatePicker(false); }} className={cn("w-full px-3 py-1.5 rounded-lg text-sm text-left transition-colors duration-150", dateRange === r ? "bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400" : "text-secondary-600 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-800")}>
                      {r === "all" ? "All time" : `Last ${r}`}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {/* Export */}
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-500 text-white text-sm font-medium shadow-md shadow-primary-500/20 dark:shadow-primary-500/10 hover:bg-primary-600 transition-all duration-300 active:scale-[0.98]" style={{ transitionTimingFunction: SPRING }}>
              <Export weight="bold" className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Total Responses", value: SUMMARY.totalResponses.toString(), icon: Users, color: "primary" },
            { label: "Completion Rate", value: `${SUMMARY.completionRate}%`, icon: CheckCircle, color: "emerald" },
            { label: "Avg. Duration", value: SUMMARY.avgDuration, icon: ListChecks, color: "tertiary" },
            { label: "Last Response", value: SUMMARY.lastResponse, icon: TrendUp, color: "amber" },
          ].map((card, i) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="rounded-xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/70 dark:bg-secondary-900/60 backdrop-blur-sm p-4 shadow-sm shadow-secondary-200/20 dark:shadow-secondary-950/20" style={{ animation: `fadeInUp 0.5s ${SPRING} ${i * 60 + 100}ms both` }}>
                <div className="flex items-center gap-2 mb-2">
                  <Icon weight="duotone" className={cn("w-4 h-4", card.color === "primary" ? "text-primary-500 dark:text-primary-400" : card.color === "emerald" ? "text-emerald-500 dark:text-emerald-400" : card.color === "tertiary" ? "text-tertiary-500 dark:text-tertiary-400" : "text-amber-500 dark:text-amber-400")} />
                  <span className="text-xs text-secondary-500 dark:text-secondary-400">{card.label}</span>
                </div>
                <p className="text-xl font-bold text-secondary-900 dark:text-secondary-50" style={{ animation: `countUp 0.5s ${SPRING} ${i * 60 + 300}ms both` }}>{card.value}</p>
              </div>
            );
          })}
        </div>

        {/* NPS Score */}
        <div className="rounded-2xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/70 dark:bg-secondary-900/60 backdrop-blur-sm shadow-lg shadow-secondary-200/30 dark:shadow-secondary-950/40 p-6 mb-4" style={{ animation: `fadeInUp 0.5s ${SPRING} 400ms both` }}>
          <h3 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-4">{NPS_RESULT.question}</h3>
          <div className="flex items-center gap-6 mb-4">
            <div className="text-center">
              <p className="text-4xl font-bold text-primary-600 dark:text-primary-400">{NPS_RESULT.score}</p>
              <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">NPS Score</p>
            </div>
            <div className="flex-1 space-y-2">
              {/* NPS bar */}
              <div className="h-6 rounded-full overflow-hidden flex">
                <div className="bg-red-400 dark:bg-red-500 flex items-center justify-center" style={{ width: `${npsPcts.detractors}%`, animation: `barGrow 0.8s ${SPRING} 600ms both`, transformOrigin: "left" }}>
                  <span className="text-[10px] font-semibold text-white">{npsPcts.detractors}%</span>
                </div>
                <div className="bg-amber-400 dark:bg-amber-500 flex items-center justify-center" style={{ width: `${npsPcts.passives}%` }}>
                  <span className="text-[10px] font-semibold text-white">{npsPcts.passives}%</span>
                </div>
                <div className="bg-emerald-400 dark:bg-emerald-500 flex items-center justify-center" style={{ width: `${npsPcts.promoters}%` }}>
                  <span className="text-[10px] font-semibold text-white">{npsPcts.promoters}%</span>
                </div>
              </div>
              <div className="flex justify-between text-[10px]">
                <span className="flex items-center gap-1 text-red-500 dark:text-red-400"><SmileySad weight="fill" className="w-3 h-3" /> Detractors ({NPS_RESULT.detractors})</span>
                <span className="flex items-center gap-1 text-amber-500 dark:text-amber-400"><SmileyMeh weight="fill" className="w-3 h-3" /> Passives ({NPS_RESULT.passives})</span>
                <span className="flex items-center gap-1 text-emerald-500 dark:text-emerald-400"><Smiley weight="fill" className="w-3 h-3" /> Promoters ({NPS_RESULT.promoters})</span>
              </div>
            </div>
          </div>
        </div>

        {/* Choice question results */}
        {CHOICE_RESULTS.map((result, ri) => (
          <div key={ri} className="rounded-2xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/70 dark:bg-secondary-900/60 backdrop-blur-sm shadow-lg shadow-secondary-200/30 dark:shadow-secondary-950/40 p-6 mb-4" style={{ animation: `fadeInUp 0.5s ${SPRING} ${500 + ri * 80}ms both` }}>
            <h3 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-4">{result.question}</h3>
            <div className="space-y-2.5">
              {result.options.map((opt, oi) => (
                <div key={oi} className="flex items-center gap-3">
                  <span className="text-xs text-secondary-500 dark:text-secondary-400 w-32 shrink-0 truncate">{opt.label}</span>
                  <div className="flex-1 h-6 rounded-md bg-secondary-100 dark:bg-secondary-800 overflow-hidden relative">
                    <div className="absolute inset-y-0 left-0 rounded-md bg-gradient-to-r from-primary-400 to-primary-500 dark:from-primary-500 dark:to-primary-400" style={{ width: `${opt.pct}%`, animation: `barGrow 0.7s ${SPRING} ${600 + ri * 80 + oi * 50}ms both`, transformOrigin: "left" }} />
                    <span className="absolute inset-0 flex items-center px-2 text-[10px] font-semibold text-secondary-700 dark:text-secondary-300">{opt.count} ({opt.pct}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Rating result */}
        <div className="rounded-2xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/70 dark:bg-secondary-900/60 backdrop-blur-sm shadow-lg shadow-secondary-200/30 dark:shadow-secondary-950/40 p-6 mb-4" style={{ animation: `fadeInUp 0.5s ${SPRING} 700ms both` }}>
          <h3 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-4">{RATING_RESULT.question}</h3>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-amber-500 dark:text-amber-400">{RATING_RESULT.average}</p>
              <p className="text-xs text-secondary-400 dark:text-secondary-500">out of 5</p>
            </div>
            <div className="flex-1 space-y-1.5">
              {RATING_RESULT.distribution.map((count, i) => {
                const star = i + 1;
                const pct = Math.round((count / SUMMARY.totalResponses) * 100);
                return (
                  <div key={star} className="flex items-center gap-2">
                    <span className="text-xs text-secondary-500 dark:text-secondary-400 w-4 text-right">{star}</span>
                    <div className="flex-1 h-4 rounded-sm bg-secondary-100 dark:bg-secondary-800 overflow-hidden">
                      <div className="h-full rounded-sm bg-amber-400 dark:bg-amber-500" style={{ width: `${pct}%`, animation: `barGrow 0.6s ${SPRING} ${800 + i * 60}ms both`, transformOrigin: "left" }} />
                    </div>
                    <span className="text-[10px] text-secondary-400 dark:text-secondary-500 w-8">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Response timeline */}
        <div className="rounded-2xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/70 dark:bg-secondary-900/60 backdrop-blur-sm shadow-lg shadow-secondary-200/30 dark:shadow-secondary-950/40 p-6 mb-4" style={{ animation: `fadeInUp 0.5s ${SPRING} 800ms both` }}>
          <h3 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-4">Response Timeline</h3>
          <svg viewBox="0 0 560 140" className="w-full" style={{ overflow: "visible" }}>
            {/* Grid lines */}
            {[0, 35, 70, 105, 140].map((y) => (
              <line key={y} x1="0" y1={y} x2="560" y2={y} className="stroke-secondary-100 dark:stroke-secondary-800" strokeWidth="1" />
            ))}
            {/* Area fill */}
            <path d={timelineAreaPath} className="fill-primary-100/50 dark:fill-primary-900/20" />
            {/* Line */}
            <path d={timelinePath} fill="none" className="stroke-primary-500 dark:stroke-primary-400" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="600" style={{ animation: `drawLine 1.2s ${SPRING} 900ms both` }} />
            {/* Dots */}
            {TIMELINE_DATA.map((d, i) => {
              const maxCount = Math.max(...TIMELINE_DATA.map((t) => t.count));
              const x = (i / (TIMELINE_DATA.length - 1)) * 560;
              const y = 120 - (d.count / maxCount) * 112;
              return (
                <g key={i}>
                  <circle cx={x} cy={y} r="4" className="fill-primary-500 dark:fill-primary-400 stroke-white dark:stroke-secondary-900" strokeWidth="2" style={{ animation: `scaleIn 0.3s ${SPRING} ${1000 + i * 60}ms both` }} />
                  <text x={x} y="136" className="fill-secondary-400 dark:fill-secondary-500 text-[10px]" textAnchor="middle">{d.day}</text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Individual responses */}
        <div className="rounded-2xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white/70 dark:bg-secondary-900/60 backdrop-blur-sm shadow-lg shadow-secondary-200/30 dark:shadow-secondary-950/40 overflow-hidden" style={{ animation: `fadeInUp 0.5s ${SPRING} 900ms both` }}>
          <div className="p-4 border-b border-secondary-100 dark:border-secondary-800">
            <h3 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200">Individual Responses</h3>
          </div>
          <div className="divide-y divide-secondary-100 dark:divide-secondary-800">
            {INDIVIDUAL_RESPONSES.map((resp) => (
              <div key={resp.id}>
                <button onClick={() => setExpandedResponse(expandedResponse === resp.id ? null : resp.id)} className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-secondary-50/50 dark:hover:bg-secondary-800/30 transition-colors duration-150">
                  <div className="flex items-center gap-3">
                    <CaretRight weight="bold" className={cn("w-3 h-3 text-secondary-400 dark:text-secondary-500 transition-transform duration-200", expandedResponse === resp.id && "rotate-90")} />
                    <span className="font-medium text-secondary-700 dark:text-secondary-300">{resp.respondent}</span>
                  </div>
                  <span className="text-xs text-secondary-400 dark:text-secondary-500">{resp.date}</span>
                </button>
                {expandedResponse === resp.id && (
                  <div className="px-10 pb-3 space-y-1.5" style={{ animation: `fadeInUp 0.3s ${SPRING} both` }}>
                    {Object.entries(resp.answers).map(([key, val]) => (
                      <div key={key} className="flex items-center gap-2 text-xs">
                        <span className="text-secondary-400 dark:text-secondary-500 w-28 shrink-0">{key}:</span>
                        <span className="text-secondary-700 dark:text-secondary-300 font-medium">{val}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
