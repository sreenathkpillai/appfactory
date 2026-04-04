"use client";

import * as React from "react";
import {
  TextHOne,
  TextHTwo,
  TextHThree,
  Paragraph,
  ListBullets,
  ListNumbers,
  Quotes,
  Code,
  Image,
  Minus,
  DotsSixVertical,
  Plus,
  TextBolder,
  TextItalic,
  TextUnderline,
  LinkSimple,
  Trash,
  CaretDown,
  FloppyDisk,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type BlockType =
  | "heading-1"
  | "heading-2"
  | "heading-3"
  | "paragraph"
  | "bulleted-list"
  | "numbered-list"
  | "quote"
  | "divider"
  | "image"
  | "code";

interface ContentBlock {
  id: string;
  type: BlockType;
  content: string;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeIn{0%{opacity:0;transform:translateY(6px)}100%{opacity:1;transform:translateY(0)}}
@keyframes slideMenu{0%{opacity:0;transform:translateY(-4px) scale(0.96)}100%{opacity:1;transform:translateY(0) scale(1)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}`;

const BLOCK_TYPES: { type: BlockType; label: string; icon: React.ElementType }[] = [
  { type: "heading-1", label: "Heading 1", icon: TextHOne },
  { type: "heading-2", label: "Heading 2", icon: TextHTwo },
  { type: "heading-3", label: "Heading 3", icon: TextHThree },
  { type: "paragraph", label: "Paragraph", icon: Paragraph },
  { type: "bulleted-list", label: "Bulleted List", icon: ListBullets },
  { type: "numbered-list", label: "Numbered List", icon: ListNumbers },
  { type: "quote", label: "Quote", icon: Quotes },
  { type: "divider", label: "Divider", icon: Minus },
  { type: "image", label: "Image", icon: Image },
  { type: "code", label: "Code Block", icon: Code },
];

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const INITIAL_BLOCKS: ContentBlock[] = [
  { id: "b1", type: "heading-1", content: "Building Resilient Design Systems" },
  { id: "b2", type: "paragraph", content: "A design system is more than a component library. It is the shared language between design and engineering, encoding decisions about spacing, color, typography, and interaction patterns into reusable building blocks." },
  { id: "b3", type: "heading-2", content: "Why Consistency Matters" },
  { id: "b4", type: "paragraph", content: "When every team interprets brand guidelines differently, the product fragments. Users notice the inconsistency even when they cannot articulate it. A well-maintained design system eliminates this drift by providing a single source of truth." },
  { id: "b5", type: "bulleted-list", content: "Reduces design-to-code handoff friction\nAccelerates prototyping by 40-60%\nEnforces accessibility standards automatically\nSimplifies onboarding for new team members" },
  { id: "b6", type: "quote", content: "Design systems are not about constraint. They are about freeing designers to focus on novel problems instead of reinventing solved ones." },
  { id: "b7", type: "heading-2", content: "Token Architecture" },
  { id: "b8", type: "paragraph", content: "Tokens sit at the foundation layer. Primitive tokens define raw values, semantic tokens map intentions, and component tokens bind to specific UI elements. This three-tier approach allows theming without touching component code." },
  { id: "b9", type: "code", content: "const tokens = {\n  color: {\n    primary: { 500: '#3b82f6' },\n    surface: { base: '#ffffff' },\n  },\n  spacing: { sm: '0.5rem', md: '1rem' },\n};" },
  { id: "b10", type: "divider", content: "" },
  { id: "b11", type: "paragraph", content: "Investing in a design system pays compound interest. The upfront cost is real, but the long-term velocity gains are substantial across every product surface." },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function wordCount(blocks: ContentBlock[]): number {
  return blocks.reduce((sum, b) => sum + b.content.split(/\s+/).filter(Boolean).length, 0);
}

function readingTime(words: number): string {
  const mins = Math.max(1, Math.ceil(words / 238));
  return `${mins} min read`;
}

function makeId() {
  return `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/* ------------------------------------------------------------------ */
/*  Block renderer                                                     */
/* ------------------------------------------------------------------ */

function BlockContent({ block }: { block: ContentBlock }) {
  const base = "outline-none w-full";

  switch (block.type) {
    case "heading-1":
      return <div className={cn(base, "text-2xl font-bold text-secondary-900 dark:text-secondary-50")}>{block.content}</div>;
    case "heading-2":
      return <div className={cn(base, "text-xl font-semibold text-secondary-800 dark:text-secondary-100")}>{block.content}</div>;
    case "heading-3":
      return <div className={cn(base, "text-lg font-semibold text-secondary-700 dark:text-secondary-200")}>{block.content}</div>;
    case "paragraph":
      return <div className={cn(base, "text-[15px] leading-relaxed text-secondary-700 dark:text-secondary-300")}>{block.content}</div>;
    case "bulleted-list":
      return (
        <ul className="list-disc list-inside space-y-1 text-[15px] text-secondary-700 dark:text-secondary-300">
          {block.content.split("\n").map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );
    case "numbered-list":
      return (
        <ol className="list-decimal list-inside space-y-1 text-[15px] text-secondary-700 dark:text-secondary-300">
          {block.content.split("\n").map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ol>
      );
    case "quote":
      return (
        <blockquote className="border-l-3 border-primary-400 dark:border-primary-600 pl-4 italic text-[15px] text-secondary-600 dark:text-secondary-400">
          {block.content}
        </blockquote>
      );
    case "divider":
      return <hr className="border-secondary-200 dark:border-secondary-700 my-1" />;
    case "image":
      return (
        <div className="rounded-xl border-2 border-dashed border-secondary-300 dark:border-secondary-600 bg-secondary-50 dark:bg-secondary-800/40 flex flex-col items-center justify-center py-10 gap-2">
          <Image size={32} className="text-secondary-400 dark:text-secondary-500" />
          <span className="text-sm text-secondary-500 dark:text-secondary-400">Click to upload or drag an image</span>
        </div>
      );
    case "code":
      return (
        <pre className="rounded-lg bg-secondary-900 dark:bg-secondary-950 p-4 overflow-x-auto">
          <code className="text-sm font-mono text-secondary-100 dark:text-secondary-200 whitespace-pre">{block.content}</code>
        </pre>
      );
    default:
      return <div className={cn(base, "text-[15px] text-secondary-700 dark:text-secondary-300")}>{block.content}</div>;
  }
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function EditorBlock() {
  const [blocks, setBlocks] = React.useState<ContentBlock[]>(INITIAL_BLOCKS);
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const [slashMenuId, setSlashMenuId] = React.useState<string | null>(null);
  const [typeMenuId, setTypeMenuId] = React.useState<string | null>(null);
  const [showFormatBar, setShowFormatBar] = React.useState(false);
  const [savedAt, setSavedAt] = React.useState<string>("Just now");
  const [saving, setSaving] = React.useState(false);

  /* Auto-save simulation */
  React.useEffect(() => {
    const timer = setInterval(() => {
      setSaving(true);
      setTimeout(() => {
        setSaving(false);
        const now = new Date();
        setSavedAt(now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
      }, 800);
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const addBlock = (afterId: string, type: BlockType = "paragraph") => {
    const idx = blocks.findIndex((b) => b.id === afterId);
    const newBlock: ContentBlock = { id: makeId(), type, content: type === "divider" ? "" : "" };
    const updated = [...blocks];
    updated.splice(idx + 1, 0, newBlock);
    setBlocks(updated);
    setSlashMenuId(null);
  };

  const deleteBlock = (id: string) => {
    if (blocks.length <= 1) return;
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  const changeType = (id: string, type: BlockType) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, type } : b)));
    setTypeMenuId(null);
  };

  const words = wordCount(blocks);

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-950" data-testid="editor-page">
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* ---- Header ---- */}
      <header className="sticky top-0 z-30 border-b border-secondary-200/60 dark:border-secondary-800/60 bg-white/70 dark:bg-secondary-900/70 backdrop-blur-xl">
        <div className="mx-auto max-w-3xl flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-secondary-900 dark:text-secondary-50">Block Editor</h1>
            <span className="text-xs px-2 py-0.5 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 font-medium">
              {blocks.length} blocks
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm text-secondary-500 dark:text-secondary-400">
            {saving ? (
              <span className="flex items-center gap-1.5" style={{ animation: "pulse 1s ease infinite" }}>
                <FloppyDisk size={14} weight="bold" />
                Saving...
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <FloppyDisk size={14} />
                Saved {savedAt}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* ---- Inline format bar (demo) ---- */}
      {showFormatBar && (
        <div
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 rounded-xl border border-secondary-200/60 dark:border-secondary-700/60 bg-white/80 dark:bg-secondary-800/80 backdrop-blur-xl px-2 py-1.5 shadow-lg shadow-secondary-900/5 dark:shadow-secondary-950/20"
          style={{ animation: `slideMenu 0.2s ${SPRING} both` }}
        >
          {[
            { icon: TextBolder, label: "Bold" },
            { icon: TextItalic, label: "Italic" },
            { icon: TextUnderline, label: "Underline" },
            { icon: LinkSimple, label: "Link" },
            { icon: Code, label: "Code" },
          ].map(({ icon: Icon, label }) => (
            <button
              key={label}
              aria-label={label}
              className="p-1.5 rounded-lg text-secondary-600 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700/50 active:scale-[0.98] transition-all duration-150"
              style={{ transitionTimingFunction: SPRING }}
              onClick={() => setShowFormatBar(false)}
            >
              <Icon size={16} weight="bold" />
            </button>
          ))}
        </div>
      )}

      {/* ---- Content ---- */}
      <main className="mx-auto max-w-3xl px-6 py-10">
        <div className="space-y-0.5">
          {blocks.map((block, idx) => (
            <React.Fragment key={block.id}>
              {/* Add-between button */}
              {idx > 0 && (
                <div className="group/add flex items-center justify-center h-5 -my-1 relative z-10">
                  <button
                    aria-label="Add block"
                    onClick={() => addBlock(blocks[idx - 1].id)}
                    className="opacity-0 group-hover/add:opacity-100 flex items-center justify-center w-6 h-6 rounded-full border border-secondary-300 dark:border-secondary-600 bg-white dark:bg-secondary-800 text-secondary-400 dark:text-secondary-500 hover:text-primary-600 dark:hover:text-primary-400 hover:border-primary-400 dark:hover:border-primary-500 active:scale-[0.98] transition-all duration-200"
                    style={{ transitionTimingFunction: SPRING }}
                  >
                    <Plus size={12} weight="bold" />
                  </button>
                  <div className="absolute inset-x-0 top-1/2 h-px bg-secondary-200/40 dark:bg-secondary-700/40 opacity-0 group-hover/add:opacity-100 -z-10 transition-opacity" />
                </div>
              )}

              {/* Block row */}
              <div
                className="group relative flex items-start gap-1 rounded-lg px-2 py-1.5 transition-colors duration-150 hover:bg-secondary-100/50 dark:hover:bg-secondary-800/30"
                style={{ animation: `fadeIn 0.3s ${SPRING} both`, animationDelay: `${idx * 30}ms` }}
                onMouseEnter={() => setHoveredId(block.id)}
                onMouseLeave={() => {
                  setHoveredId(null);
                  setTypeMenuId(null);
                }}
                onClick={() => setShowFormatBar((v) => !v)}
              >
                {/* Drag handle + toolbar */}
                <div
                  className={cn(
                    "flex items-center gap-0.5 pt-0.5 transition-opacity duration-150",
                    hoveredId === block.id ? "opacity-100" : "opacity-0"
                  )}
                >
                  <button aria-label="Drag to reorder" className="p-0.5 rounded text-secondary-400 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300 cursor-grab">
                    <DotsSixVertical size={16} />
                  </button>
                  <div className="relative">
                    <button
                      aria-label="Change block type"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTypeMenuId(typeMenuId === block.id ? null : block.id);
                      }}
                      className="p-0.5 rounded text-secondary-400 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300"
                    >
                      <CaretDown size={14} />
                    </button>

                    {/* Type selector dropdown */}
                    {typeMenuId === block.id && (
                      <div
                        className="absolute left-0 top-full mt-1 w-48 rounded-xl border border-secondary-200/60 dark:border-secondary-700/60 bg-white/90 dark:bg-secondary-800/90 backdrop-blur-xl shadow-lg shadow-secondary-900/8 dark:shadow-secondary-950/30 p-1.5 z-40"
                        style={{ animation: `slideMenu 0.2s ${SPRING} both` }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {BLOCK_TYPES.map(({ type, label, icon: Icon }) => (
                          <button
                            key={type}
                            onClick={() => changeType(block.id, type)}
                            className={cn(
                              "w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-sm transition-colors duration-100",
                              block.type === type
                                ? "bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300"
                                : "text-secondary-600 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700/40"
                            )}
                          >
                            <Icon size={16} />
                            {label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    aria-label="Delete block"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteBlock(block.id);
                    }}
                    className="p-0.5 rounded text-secondary-400 dark:text-secondary-500 hover:text-red-500 dark:hover:text-red-400"
                  >
                    <Trash size={14} />
                  </button>
                </div>

                {/* Block content */}
                <div className="flex-1 min-w-0">
                  {block.type === "paragraph" && block.content === "" ? (
                    <div className="relative">
                      <div className="text-[15px] text-secondary-400 dark:text-secondary-500 italic">
                        Type &apos;/&apos; for commands, or start writing...
                      </div>
                      {slashMenuId === block.id && (
                        <div
                          className="absolute left-0 top-full mt-2 w-56 rounded-xl border border-secondary-200/60 dark:border-secondary-700/60 bg-white/90 dark:bg-secondary-800/90 backdrop-blur-xl shadow-lg shadow-secondary-900/8 dark:shadow-secondary-950/30 p-1.5 z-40"
                          style={{ animation: `slideMenu 0.2s ${SPRING} both` }}
                        >
                          {BLOCK_TYPES.map(({ type, label, icon: Icon }) => (
                            <button
                              key={type}
                              onClick={(e) => {
                                e.stopPropagation();
                                changeType(block.id, type);
                                setSlashMenuId(null);
                              }}
                              className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-sm text-secondary-600 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700/40 transition-colors duration-100"
                            >
                              <Icon size={16} />
                              {label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <BlockContent block={block} />
                  )}
                </div>
              </div>
            </React.Fragment>
          ))}

          {/* Add block at end */}
          <div className="flex justify-center pt-4">
            <button
              onClick={() => addBlock(blocks[blocks.length - 1].id)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-dashed border-secondary-300 dark:border-secondary-600 text-sm text-secondary-500 dark:text-secondary-400 hover:border-primary-400 dark:hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 active:scale-[0.98] transition-all duration-200"
              style={{ transitionTimingFunction: SPRING }}
            >
              <Plus size={16} />
              Add block
            </button>
          </div>
        </div>
      </main>

      {/* ---- Footer ---- */}
      <footer className="fixed bottom-0 inset-x-0 border-t border-secondary-200/60 dark:border-secondary-800/60 bg-white/70 dark:bg-secondary-900/70 backdrop-blur-xl z-20">
        <div className="mx-auto max-w-3xl flex items-center justify-between px-6 py-2 text-xs text-secondary-500 dark:text-secondary-400">
          <div className="flex items-center gap-4">
            <span>{words} words</span>
            <span className="w-px h-3 bg-secondary-300 dark:bg-secondary-600" />
            <span>{readingTime(words)}</span>
          </div>
          <div className="flex items-center gap-4">
            <span>{blocks.length} blocks</span>
            <span className="w-px h-3 bg-secondary-300 dark:bg-secondary-600" />
            <button
              onClick={() => setSlashMenuId(blocks.find((b) => b.content === "")?.id ?? null)}
              className="text-primary-600 dark:text-primary-400 hover:underline"
            >
              / Commands
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
