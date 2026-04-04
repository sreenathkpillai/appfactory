"use client";

import * as React from "react";
import {
  TextHOne,
  TextHTwo,
  TextHThree,
  TextBolder,
  TextItalic,
  TextUnderline,
  TextStrikethrough,
  LinkSimple,
  TextAlignLeft,
  TextAlignCenter,
  TextAlignRight,
  ListBullets,
  ListNumbers,
  TextIndent,
  TextOutdent,
  Image,
  Table,
  ArrowCounterClockwise,
  ArrowClockwise,
  Code,
  CaretDown,
  Eye,
  CalendarBlank,
  User,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeIn{0%{opacity:0;transform:translateY(6px)}100%{opacity:1;transform:translateY(0)}}
@keyframes toolbarIn{0%{opacity:0;transform:translateY(4px) scale(0.96)}100%{opacity:1;transform:translateY(0) scale(1)}}
@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`;

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type PublishStatus = "draft" | "review" | "published";

const STATUS_CONFIG: Record<PublishStatus, { label: string; color: string; bg: string }> = {
  draft: { label: "Draft", color: "text-amber-700 dark:text-amber-300", bg: "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800" },
  review: { label: "In Review", color: "text-blue-700 dark:text-blue-300", bg: "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800" },
  published: { label: "Published", color: "text-emerald-700 dark:text-emerald-300", bg: "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800" },
};

/* ------------------------------------------------------------------ */
/*  Demo content                                                       */
/* ------------------------------------------------------------------ */

const DEMO_CONTENT = `<h1>The Future of Component-Driven Architecture</h1>
<p>Modern frontend development has shifted fundamentally toward <strong>component-driven architecture</strong>. Rather than building pages as monolithic units, teams compose interfaces from small, self-contained building blocks that encapsulate their own markup, styling, and behavior.</p>
<h2>Composition Over Inheritance</h2>
<p>The React ecosystem championed <em>composition over inheritance</em> early on, and the pattern has proven remarkably durable. A well-designed component library provides primitives that snap together like building blocks, enabling developers to construct complex interfaces without fighting the framework.</p>
<p>Consider the humble <strong>Button</strong> component. At its simplest, it renders a styled <code>&lt;button&gt;</code> element. But through composition, it can accept icons, loading spinners, tooltips, and contextual styling &mdash; all without modifying the core component.</p>
<h2>Token-Driven Theming</h2>
<p>Design tokens have emerged as the connective tissue between design tools and production code. By abstracting visual decisions into a structured format, tokens enable:</p>
<ul>
<li>Consistent color, spacing, and typography across platforms</li>
<li>Runtime theme switching with near-zero performance cost</li>
<li>Accessible contrast ratios enforced at the token level</li>
<li>Brand customization without touching component internals</li>
</ul>
<blockquote>Components should be <em>opinion-free</em> about color. Let tokens handle the aesthetics while components handle the structure and interaction.</blockquote>
<h2>Performance Considerations</h2>
<p>Server Components in React 19 represent the next evolution &mdash; rendering components on the server by default and shipping zero JavaScript for static content. This pairs beautifully with component-driven design: each component declares its own rendering strategy.</p>
<p>The combination of <strong>streaming SSR</strong>, <strong>selective hydration</strong>, and <strong>RSC</strong> means that a page composed of fifty components can still load in under a second, with interactivity appearing progressively where users need it most.</p>`;

/* ------------------------------------------------------------------ */
/*  Table content                                                      */
/* ------------------------------------------------------------------ */

const TABLE_DATA = [
  ["Feature", "Status", "Owner"],
  ["Auth system", "Complete", "Sarah K."],
  ["Dashboard", "In progress", "Marcus T."],
  ["API layer", "Planning", "Dev team"],
];

/* ------------------------------------------------------------------ */
/*  Toolbar button                                                     */
/* ------------------------------------------------------------------ */

function ToolBtn({
  icon: Icon,
  label,
  onClick,
  active,
  size = 16,
}: {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  active?: boolean;
  size?: number;
}) {
  return (
    <button
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "p-1.5 rounded-lg transition-all duration-150 active:scale-[0.98]",
        active
          ? "bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300"
          : "text-secondary-500 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-700/40 hover:text-secondary-700 dark:hover:text-secondary-200"
      )}
      style={{ transitionTimingFunction: SPRING }}
    >
      <Icon size={size} weight="bold" />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function EditorWysiwyg() {
  const [showFloatingBar, setShowFloatingBar] = React.useState(false);
  const [floatingPos, setFloatingPos] = React.useState({ top: 0, left: 0 });
  const [showSource, setShowSource] = React.useState(false);
  const [status, setStatus] = React.useState<PublishStatus>("draft");
  const [showStatusMenu, setStatusMenu] = React.useState(false);
  const [showHeadingMenu, setHeadingMenu] = React.useState(false);
  const [showTable, setShowTable] = React.useState(false);
  const [showImageBlock, setShowImageBlock] = React.useState(false);
  const [undoStack] = React.useState<string[]>([DEMO_CONTENT]);
  const [htmlContent, setHtmlContent] = React.useState(DEMO_CONTENT);
  const contentRef = React.useRef<HTMLDivElement>(null);

  /* Simulate text selection for floating bar */
  const handleMouseUp = () => {
    const sel = window.getSelection();
    if (sel && sel.toString().trim().length > 0 && contentRef.current?.contains(sel.anchorNode)) {
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setFloatingPos({ top: rect.top - 52, left: rect.left + rect.width / 2 });
      setShowFloatingBar(true);
    } else {
      setShowFloatingBar(false);
    }
  };

  const statusCfg = STATUS_CONFIG[status];

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950" data-testid="editor-page">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* ---- Floating toolbar ---- */}
      {showFloatingBar && (
        <div
          className="fixed z-50 flex items-center gap-0.5 rounded-xl border border-secondary-200/60 dark:border-secondary-700/60 bg-white/85 dark:bg-secondary-800/85 backdrop-blur-xl px-1.5 py-1 shadow-lg shadow-secondary-900/8 dark:shadow-secondary-950/30"
          style={{
            top: floatingPos.top,
            left: floatingPos.left,
            transform: "translateX(-50%)",
            animation: `toolbarIn 0.2s ${SPRING} both`,
          }}
        >
          {[
            { icon: TextBolder, label: "Bold" },
            { icon: TextItalic, label: "Italic" },
            { icon: TextUnderline, label: "Underline" },
            { icon: TextStrikethrough, label: "Strikethrough" },
            { icon: LinkSimple, label: "Link" },
          ].map(({ icon, label }) => (
            <ToolBtn key={label} icon={icon} label={label} onClick={() => setShowFloatingBar(false)} size={15} />
          ))}
        </div>
      )}

      {/* ---- Author metadata bar ---- */}
      <div className="border-b border-secondary-200/60 dark:border-secondary-800/60 bg-white/50 dark:bg-secondary-900/50 backdrop-blur-sm">
        <div className="mx-auto max-w-4xl flex items-center justify-between px-6 py-2.5">
          <div className="flex items-center gap-4 text-sm text-secondary-600 dark:text-secondary-400">
            <div className="flex items-center gap-1.5">
              <User size={14} className="text-secondary-400 dark:text-secondary-500" />
              <span>Jordan Chen</span>
            </div>
            <span className="w-px h-3.5 bg-secondary-300 dark:bg-secondary-600" />
            <div className="flex items-center gap-1.5">
              <CalendarBlank size={14} className="text-secondary-400 dark:text-secondary-500" />
              <span>Apr 4, 2026</span>
            </div>
          </div>

          {/* Status dropdown */}
          <div className="relative">
            <button
              onClick={() => setStatusMenu((v) => !v)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold transition-all duration-150 active:scale-[0.98]",
                statusCfg.bg,
                statusCfg.color
              )}
              style={{ transitionTimingFunction: SPRING }}
            >
              {statusCfg.label}
              <CaretDown size={12} />
            </button>
            {showStatusMenu && (
              <div
                className="absolute right-0 top-full mt-1.5 w-36 rounded-xl border border-secondary-200/60 dark:border-secondary-700/60 bg-white/90 dark:bg-secondary-800/90 backdrop-blur-xl shadow-lg shadow-secondary-900/8 dark:shadow-secondary-950/30 p-1 z-40"
                style={{ animation: `toolbarIn 0.15s ${SPRING} both` }}
              >
                {(["draft", "review", "published"] as PublishStatus[]).map((s) => {
                  const cfg = STATUS_CONFIG[s];
                  return (
                    <button
                      key={s}
                      onClick={() => {
                        setStatus(s);
                        setStatusMenu(false);
                      }}
                      className={cn(
                        "w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-100",
                        status === s
                          ? cn(cfg.bg, cfg.color)
                          : "text-secondary-600 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700/40"
                      )}
                    >
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ---- Fixed toolbar ---- */}
      <header className="sticky top-0 z-30 border-b border-secondary-200/60 dark:border-secondary-800/60 bg-white/70 dark:bg-secondary-900/70 backdrop-blur-xl">
        <div className="mx-auto max-w-4xl flex items-center justify-between px-4 py-1.5">
          <div className="flex items-center gap-0.5 flex-wrap">
            {/* Undo/Redo */}
            <ToolBtn icon={ArrowCounterClockwise} label="Undo" onClick={() => { /* demo */ }} />
            <ToolBtn icon={ArrowClockwise} label="Redo" onClick={() => { /* demo */ }} />
            <div className="w-px h-5 bg-secondary-200 dark:bg-secondary-700 mx-1" />

            {/* Heading dropdown */}
            <div className="relative">
              <button
                onClick={() => setHeadingMenu((v) => !v)}
                className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-secondary-600 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700/40 transition-all duration-150 active:scale-[0.98]"
                style={{ transitionTimingFunction: SPRING }}
              >
                Heading
                <CaretDown size={12} />
              </button>
              {showHeadingMenu && (
                <div
                  className="absolute left-0 top-full mt-1 w-40 rounded-xl border border-secondary-200/60 dark:border-secondary-700/60 bg-white/90 dark:bg-secondary-800/90 backdrop-blur-xl shadow-lg shadow-secondary-900/8 dark:shadow-secondary-950/30 p-1 z-40"
                  style={{ animation: `toolbarIn 0.15s ${SPRING} both` }}
                >
                  {[
                    { icon: TextHOne, label: "Heading 1" },
                    { icon: TextHTwo, label: "Heading 2" },
                    { icon: TextHThree, label: "Heading 3" },
                  ].map(({ icon: Icon, label }) => (
                    <button
                      key={label}
                      onClick={() => setHeadingMenu(false)}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-sm text-secondary-600 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700/40 transition-colors duration-100"
                    >
                      <Icon size={16} />
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="w-px h-5 bg-secondary-200 dark:bg-secondary-700 mx-1" />

            {/* Formatting */}
            <ToolBtn icon={TextBolder} label="Bold" onClick={() => { /* demo */ }} />
            <ToolBtn icon={TextItalic} label="Italic" onClick={() => { /* demo */ }} />
            <ToolBtn icon={TextUnderline} label="Underline" onClick={() => { /* demo */ }} />
            <ToolBtn icon={TextStrikethrough} label="Strikethrough" onClick={() => { /* demo */ }} />

            <div className="w-px h-5 bg-secondary-200 dark:bg-secondary-700 mx-1" />

            {/* Alignment */}
            <ToolBtn icon={TextAlignLeft} label="Align left" onClick={() => { /* demo */ }} />
            <ToolBtn icon={TextAlignCenter} label="Align center" onClick={() => { /* demo */ }} />
            <ToolBtn icon={TextAlignRight} label="Align right" onClick={() => { /* demo */ }} />

            <div className="w-px h-5 bg-secondary-200 dark:bg-secondary-700 mx-1" />

            {/* Lists & indent */}
            <ToolBtn icon={ListBullets} label="Bullet list" onClick={() => { /* demo */ }} />
            <ToolBtn icon={ListNumbers} label="Numbered list" onClick={() => { /* demo */ }} />
            <ToolBtn icon={TextIndent} label="Indent" onClick={() => { /* demo */ }} />
            <ToolBtn icon={TextOutdent} label="Outdent" onClick={() => { /* demo */ }} />

            <div className="w-px h-5 bg-secondary-200 dark:bg-secondary-700 mx-1" />

            {/* Media */}
            <ToolBtn icon={Image} label="Insert image" onClick={() => setShowImageBlock((v) => !v)} />
            <ToolBtn icon={Table} label="Insert table" onClick={() => setShowTable((v) => !v)} />
            <ToolBtn icon={LinkSimple} label="Insert link" onClick={() => { /* demo */ }} />
          </div>

          {/* Source toggle */}
          <ToolBtn
            icon={showSource ? Eye : Code}
            label={showSource ? "Visual editor" : "View source"}
            onClick={() => setShowSource((v) => !v)}
            active={showSource}
          />
        </div>
      </header>

      {/* ---- Content area ---- */}
      <main className="mx-auto max-w-4xl px-6 py-8" style={{ animation: `fadeIn 0.3s ${SPRING} both` }}>
        {showSource ? (
          /* HTML source view */
          <div className="rounded-xl border border-secondary-200 dark:border-secondary-700 bg-secondary-900 dark:bg-secondary-950 p-5 overflow-auto">
            <textarea
              value={htmlContent}
              onChange={(e) => setHtmlContent(e.target.value)}
              className="w-full min-h-[500px] resize-y bg-transparent font-mono text-sm leading-relaxed text-secondary-200 dark:text-secondary-300 outline-none"
              spellCheck={false}
            />
          </div>
        ) : (
          /* WYSIWYG view */
          <div className="space-y-6">
            {/* Editable content */}
            <div
              ref={contentRef}
              onMouseUp={handleMouseUp}
              className={cn(
                "min-h-[400px] rounded-xl border border-secondary-200/60 dark:border-secondary-700/40 bg-white dark:bg-secondary-900/50 p-8",
                "shadow-sm shadow-secondary-900/3 dark:shadow-secondary-950/10",
                "[&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-secondary-900 [&_h1]:dark:text-secondary-50 [&_h1]:mb-4 [&_h1]:mt-2",
                "[&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-secondary-800 [&_h2]:dark:text-secondary-100 [&_h2]:mb-3 [&_h2]:mt-7",
                "[&_p]:text-[15px] [&_p]:leading-relaxed [&_p]:text-secondary-700 [&_p]:dark:text-secondary-300 [&_p]:mb-3",
                "[&_strong]:font-semibold [&_strong]:text-secondary-800 [&_strong]:dark:text-secondary-100",
                "[&_em]:italic",
                "[&_code]:text-sm [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-secondary-100 [&_code]:dark:bg-secondary-800 [&_code]:text-primary-700 [&_code]:dark:text-primary-300 [&_code]:font-mono",
                "[&_ul]:list-disc [&_ul]:list-inside [&_ul]:space-y-1 [&_ul]:text-[15px] [&_ul]:text-secondary-700 [&_ul]:dark:text-secondary-300 [&_ul]:my-3",
                "[&_li]:leading-relaxed",
                "[&_blockquote]:border-l-3 [&_blockquote]:border-primary-400 [&_blockquote]:dark:border-primary-600 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-secondary-600 [&_blockquote]:dark:text-secondary-400 [&_blockquote]:my-4"
              )}
              dangerouslySetInnerHTML={{ __html: htmlContent }}
            />

            {/* Image placeholder block */}
            {showImageBlock && (
              <div
                className="rounded-xl border-2 border-dashed border-secondary-300 dark:border-secondary-600 bg-secondary-50 dark:bg-secondary-800/40 p-6"
                style={{ animation: `fadeIn 0.25s ${SPRING} both` }}
              >
                <div className="flex flex-col items-center gap-3">
                  <div className="w-full max-w-md h-48 rounded-lg bg-secondary-100 dark:bg-secondary-700/40 flex items-center justify-center">
                    <Image size={40} className="text-secondary-400 dark:text-secondary-500" />
                  </div>
                  <input
                    type="text"
                    placeholder="Add a caption..."
                    className="w-full max-w-md text-center text-sm bg-transparent border-b border-secondary-300 dark:border-secondary-600 text-secondary-600 dark:text-secondary-400 outline-none py-1 focus:border-primary-500 dark:focus:border-primary-400 transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Table block */}
            {showTable && (
              <div
                className="rounded-xl border border-secondary-200 dark:border-secondary-700 overflow-hidden"
                style={{ animation: `fadeIn 0.25s ${SPRING} both` }}
              >
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-secondary-50 dark:bg-secondary-800/60">
                      {TABLE_DATA[0].map((cell, i) => (
                        <th
                          key={i}
                          className="px-4 py-2.5 text-left font-semibold text-secondary-700 dark:text-secondary-200 border-b border-secondary-200 dark:border-secondary-700"
                        >
                          {cell}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {TABLE_DATA.slice(1).map((row, ri) => (
                      <tr
                        key={ri}
                        className="border-b border-secondary-100 dark:border-secondary-800 last:border-0 hover:bg-secondary-50/50 dark:hover:bg-secondary-800/20 transition-colors"
                      >
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            className="px-4 py-2.5 text-secondary-600 dark:text-secondary-300"
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ---- Footer ---- */}
      <footer className="fixed bottom-0 inset-x-0 border-t border-secondary-200/60 dark:border-secondary-800/60 bg-white/70 dark:bg-secondary-900/70 backdrop-blur-xl z-20">
        <div className="mx-auto max-w-4xl flex items-center justify-between px-6 py-2 text-xs text-secondary-500 dark:text-secondary-400">
          <div className="flex items-center gap-3">
            <span>{showSource ? "Source" : "Visual"} mode</span>
            <span className="w-px h-3 bg-secondary-300 dark:bg-secondary-600" />
            <span>{undoStack.length} revision{undoStack.length !== 1 ? "s" : ""}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className={cn("px-2 py-0.5 rounded-full border text-[10px] font-semibold", statusCfg.bg, statusCfg.color)}>
              {statusCfg.label}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
