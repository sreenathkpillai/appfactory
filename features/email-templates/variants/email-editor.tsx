"use client";

import * as React from "react";
import {
  ArrowLeft,
  FloppyDisk,
  PaperPlaneRight,
  TextT,
  Image,
  Minus,
  Columns,
  EnvelopeSimple,
  Desktop,
  DeviceMobile,
  DotsSixVertical,
  CursorClick,
  PencilSimple,
  Palette,
  AlignLeft,
  AlignCenterHorizontal,
  AlignRight,
  ArrowsOutSimple,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface EmailEditorProps {
  appName?: string;
}

type BlockType = "header" | "text" | "image" | "button" | "divider" | "columns";
type Viewport = "desktop" | "mobile";

interface EmailBlock {
  id: string;
  type: BlockType;
  content: string;
  align?: "left" | "center" | "right";
}

interface ToolbarItem {
  type: BlockType;
  label: string;
  icon: React.ComponentType<{ weight?: string; className?: string }>;
}

/* ------------------------------------------------------------------ */
/*  Animation constants                                                */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeInUp{0%{opacity:0;transform:translateY(16px)}100%{opacity:1;transform:translateY(0)}}
@keyframes fadeInLeft{0%{opacity:0;transform:translateX(-12px)}100%{opacity:1;transform:translateX(0)}}
@keyframes fadeInRight{0%{opacity:0;transform:translateX(12px)}100%{opacity:1;transform:translateX(0)}}
@keyframes slideDown{0%{opacity:0;transform:translateY(-8px)}100%{opacity:1;transform:translateY(0)}}`;

/* ------------------------------------------------------------------ */
/*  Demo data                                                          */
/* ------------------------------------------------------------------ */

const TOOLBAR_ITEMS: ToolbarItem[] = [
  { type: "header", label: "Header", icon: TextT },
  { type: "text", label: "Text", icon: PencilSimple },
  { type: "image", label: "Image", icon: Image },
  { type: "button", label: "Button", icon: CursorClick },
  { type: "divider", label: "Divider", icon: Minus },
  { type: "columns", label: "Columns", icon: Columns },
];

const INITIAL_BLOCKS: EmailBlock[] = [
  { id: "b1", type: "header", content: "Your Company Logo", align: "center" },
  {
    id: "b2",
    type: "text",
    content:
      "Hi {{first_name}}, welcome to {{company}}! We are thrilled to have you on board.",
    align: "left",
  },
  { id: "b3", type: "image", content: "Hero image placeholder", align: "center" },
  {
    id: "b4",
    type: "text",
    content:
      "Get started by exploring your dashboard. We have curated a personalized onboarding experience just for you.",
    align: "left",
  },
  { id: "b5", type: "button", content: "Get Started", align: "center" },
  { id: "b6", type: "divider", content: "", align: "center" },
  {
    id: "b7",
    type: "text",
    content: "Questions? Reply to this email or visit our help center.",
    align: "center",
  },
];

const VARIABLE_TOKENS = ["{{first_name}}", "{{company}}", "{{unsubscribe_link}}"];

/* ------------------------------------------------------------------ */
/*  Variable chip renderer                                             */
/* ------------------------------------------------------------------ */

function renderContentWithTokens(text: string) {
  const parts = text.split(/({{[^}]+}})/g);
  return parts.map((part, i) => {
    if (part.startsWith("{{") && part.endsWith("}}")) {
      return (
        <span
          key={i}
          className="inline-flex items-center px-1.5 py-0.5 rounded bg-accent-100 dark:bg-accent-900/40 text-accent-700 dark:text-accent-300 text-[11px] font-mono font-medium mx-0.5"
        >
          {part}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

/* ------------------------------------------------------------------ */
/*  Canvas block renderer                                              */
/* ------------------------------------------------------------------ */

function CanvasBlock({
  block,
  isActive,
  onClick,
}: {
  block: EmailBlock;
  isActive: boolean;
  onClick: () => void;
}) {
  const align = block.align || "left";
  const textAlign =
    align === "center"
      ? "text-center"
      : align === "right"
        ? "text-right"
        : "text-left";

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${block.type} block: ${block.content || "empty"}`}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={cn(
        "group relative px-4 py-3 rounded-lg cursor-pointer transition-all duration-200",
        "hover:bg-primary-50/60 dark:hover:bg-primary-800/30",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/40",
        isActive &&
          "ring-2 ring-accent-500/50 bg-accent-50/30 dark:bg-accent-900/10"
      )}
    >
      {/* Drag handle (visual only) */}
      <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-5 opacity-0 group-hover:opacity-60 transition-opacity duration-200">
        <DotsSixVertical
          weight="bold"
          className="w-4 h-4 text-primary-400 dark:text-primary-500"
        />
      </div>

      {block.type === "header" && (
        <div className={cn("text-lg font-semibold text-primary-900 dark:text-primary-50", textAlign)}>
          {renderContentWithTokens(block.content)}
        </div>
      )}

      {block.type === "text" && (
        <div className={cn("text-sm text-primary-700 dark:text-primary-300 leading-relaxed", textAlign)}>
          {renderContentWithTokens(block.content)}
        </div>
      )}

      {block.type === "image" && (
        <div className={cn("flex", align === "center" ? "justify-center" : align === "right" ? "justify-end" : "justify-start")}>
          <div className="w-full max-w-md h-36 rounded-lg bg-primary-100 dark:bg-primary-800/50 border border-dashed border-primary-300 dark:border-primary-700 flex items-center justify-center">
            <Image
              weight="duotone"
              className="w-8 h-8 text-primary-400 dark:text-primary-500"
            />
          </div>
        </div>
      )}

      {block.type === "button" && (
        <div className={cn("flex", align === "center" ? "justify-center" : align === "right" ? "justify-end" : "justify-start")}>
          <div className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-accent-500 text-white text-sm font-medium">
            {block.content}
          </div>
        </div>
      )}

      {block.type === "divider" && (
        <div className="py-2">
          <hr className="border-primary-200 dark:border-primary-700" />
        </div>
      )}

      {block.type === "columns" && (
        <div className="grid grid-cols-2 gap-3">
          <div className="h-20 rounded-lg bg-primary-100/60 dark:bg-primary-800/30 border border-dashed border-primary-300 dark:border-primary-700 flex items-center justify-center">
            <span className="text-[11px] text-primary-400 dark:text-primary-500">
              Column 1
            </span>
          </div>
          <div className="h-20 rounded-lg bg-primary-100/60 dark:bg-primary-800/30 border border-dashed border-primary-300 dark:border-primary-700 flex items-center justify-center">
            <span className="text-[11px] text-primary-400 dark:text-primary-500">
              Column 2
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function EmailEditor({ appName = "Welcome Email" }: EmailEditorProps) {
  const [blocks] = React.useState<EmailBlock[]>(INITIAL_BLOCKS);
  const [activeBlockId, setActiveBlockId] = React.useState<string>("b2");
  const [viewport, setViewport] = React.useState<Viewport>("desktop");
  const [templateName, setTemplateName] = React.useState(appName);
  const [subject, setSubject] = React.useState(
    "Welcome to {{company}}, {{first_name}}!"
  );

  const activeBlock = blocks.find((b) => b.id === activeBlockId) || null;

  return (
    <div
      data-testid="email-editor-page"
      className="min-h-screen bg-gradient-to-br from-primary-50 via-secondary-50/30 to-primary-100 dark:from-primary-950 dark:via-secondary-950/20 dark:to-primary-950 flex flex-col"
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* Top Bar */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b border-primary-200/60 dark:border-primary-800/60 bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm"
        style={{ animation: `slideDown 0.4s ${SPRING} both` }}
      >
        <div className="flex items-center gap-3">
          <button
            aria-label="Go back"
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-primary-100 dark:hover:bg-primary-800 active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/40"
          >
            <ArrowLeft
              weight="bold"
              className="w-4 h-4 text-primary-600 dark:text-primary-300"
            />
          </button>
          <input
            type="text"
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            aria-label="Template name"
            className="text-sm font-medium text-primary-900 dark:text-primary-50 bg-transparent border-none focus:outline-none focus:ring-0 px-0"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Viewport toggle */}
          <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-primary-100/80 dark:bg-primary-800/60 border border-primary-200/40 dark:border-primary-700/40">
            <button
              aria-label="Desktop preview"
              aria-pressed={viewport === "desktop"}
              onClick={() => setViewport("desktop")}
              className={cn(
                "w-7 h-7 rounded-md flex items-center justify-center transition-all duration-200",
                viewport === "desktop"
                  ? "bg-white dark:bg-primary-700 shadow-sm"
                  : "hover:bg-primary-50 dark:hover:bg-primary-700/50"
              )}
            >
              <Desktop
                weight={viewport === "desktop" ? "fill" : "regular"}
                className="w-3.5 h-3.5 text-primary-600 dark:text-primary-300"
              />
            </button>
            <button
              aria-label="Mobile preview"
              aria-pressed={viewport === "mobile"}
              onClick={() => setViewport("mobile")}
              className={cn(
                "w-7 h-7 rounded-md flex items-center justify-center transition-all duration-200",
                viewport === "mobile"
                  ? "bg-white dark:bg-primary-700 shadow-sm"
                  : "hover:bg-primary-50 dark:hover:bg-primary-700/50"
              )}
            >
              <DeviceMobile
                weight={viewport === "mobile" ? "fill" : "regular"}
                className="w-3.5 h-3.5 text-primary-600 dark:text-primary-300"
              />
            </button>
          </div>

          <button
            aria-label="Send test email"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-100 dark:bg-primary-800/60 hover:bg-primary-200 dark:hover:bg-primary-700/60 active:scale-[0.98] text-primary-700 dark:text-primary-300 text-xs font-medium transition-all duration-200"
          >
            <PaperPlaneRight weight="bold" className="w-3 h-3" />
            Send Test
          </button>
          <button
            aria-label="Save template"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-500 hover:bg-accent-600 active:scale-[0.98] text-white text-xs font-medium transition-all duration-200"
          >
            <FloppyDisk weight="bold" className="w-3 h-3" />
            Save
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Toolbar */}
        <div
          className="w-56 flex-shrink-0 border-r border-primary-200/60 dark:border-primary-800/60 bg-white/50 dark:bg-primary-900/30 backdrop-blur-sm p-4 overflow-y-auto"
          style={{ animation: `fadeInLeft 0.4s ${SPRING} 100ms both` }}
        >
          <h2 className="text-xs font-semibold uppercase tracking-wider text-primary-500 dark:text-primary-400 mb-3">
            Blocks
          </h2>
          <div className="space-y-1.5">
            {TOOLBAR_ITEMS.map((item, i) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.type}
                  role="button"
                  tabIndex={0}
                  aria-label={`Add ${item.label} block`}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-grab hover:bg-primary-100/80 dark:hover:bg-primary-800/40 active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/40"
                  style={{
                    animation: `fadeInLeft 0.3s ${SPRING} ${150 + i * 50}ms both`,
                  }}
                >
                  <DotsSixVertical
                    weight="bold"
                    className="w-3.5 h-3.5 text-primary-300 dark:text-primary-600"
                  />
                  <div className="w-7 h-7 rounded-md bg-primary-100 dark:bg-primary-800/60 flex items-center justify-center">
                    <Icon
                      weight="duotone"
                      className="w-3.5 h-3.5 text-primary-600 dark:text-primary-300"
                    />
                  </div>
                  <span className="text-xs font-medium text-primary-700 dark:text-primary-300">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Variable tokens */}
          <h2 className="text-xs font-semibold uppercase tracking-wider text-primary-500 dark:text-primary-400 mt-6 mb-3">
            Variables
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {VARIABLE_TOKENS.map((token) => (
              <span
                key={token}
                className="inline-flex items-center px-2 py-1 rounded-md bg-accent-100 dark:bg-accent-900/40 text-accent-700 dark:text-accent-300 text-[10px] font-mono font-medium cursor-pointer hover:bg-accent-200 dark:hover:bg-accent-800/40 active:scale-[0.98] transition-all duration-200"
              >
                {token}
              </span>
            ))}
          </div>
        </div>

        {/* Center Canvas */}
        <div
          className="flex-1 overflow-y-auto p-6 flex justify-center"
          style={{ animation: `fadeInUp 0.4s ${SPRING} 200ms both` }}
        >
          <div
            className={cn(
              "transition-all duration-300",
              viewport === "desktop" ? "w-full max-w-2xl" : "w-full max-w-sm"
            )}
          >
            {/* Subject line */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-primary-500 dark:text-primary-400 mb-1.5">
                Subject Line
              </label>
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/70 dark:bg-primary-900/50 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60">
                <EnvelopeSimple
                  weight="duotone"
                  className="w-4 h-4 text-primary-400 dark:text-primary-500 flex-shrink-0"
                />
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  aria-label="Email subject line"
                  className="flex-1 text-sm text-primary-900 dark:text-primary-100 bg-transparent border-none focus:outline-none focus:ring-0 px-0"
                />
              </div>
            </div>

            {/* Email canvas */}
            <div className="rounded-xl bg-white/80 dark:bg-primary-900/60 backdrop-blur-sm border border-primary-200/60 dark:border-primary-800/60 shadow-sm overflow-hidden">
              {/* Email header area */}
              <div className="bg-primary-50/80 dark:bg-primary-800/40 border-b border-primary-200/40 dark:border-primary-700/40 px-6 py-4">
                <div className="text-xs text-primary-400 dark:text-primary-500 mb-1">
                  From: noreply@company.com
                </div>
                <div className="text-xs text-primary-400 dark:text-primary-500">
                  To: {"{{first_name}}"} recipient@email.com
                </div>
              </div>

              {/* Email body blocks */}
              <div className="px-4 py-4 space-y-1">
                {blocks.map((block) => (
                  <CanvasBlock
                    key={block.id}
                    block={block}
                    isActive={activeBlockId === block.id}
                    onClick={() => setActiveBlockId(block.id)}
                  />
                ))}
              </div>

              {/* Email footer */}
              <div className="border-t border-primary-200/40 dark:border-primary-700/40 px-6 py-3 bg-primary-50/50 dark:bg-primary-800/20">
                <p className="text-[10px] text-primary-400 dark:text-primary-500 text-center">
                  You received this because you signed up at company.com
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Settings Panel */}
        <div
          className="w-64 flex-shrink-0 border-l border-primary-200/60 dark:border-primary-800/60 bg-white/50 dark:bg-primary-900/30 backdrop-blur-sm p-4 overflow-y-auto"
          style={{ animation: `fadeInRight 0.4s ${SPRING} 100ms both` }}
        >
          <h2 className="text-xs font-semibold uppercase tracking-wider text-primary-500 dark:text-primary-400 mb-4">
            Block Settings
          </h2>

          {activeBlock ? (
            <div
              className="space-y-4"
              style={{ animation: `fadeInUp 0.3s ${SPRING} both` }}
            >
              {/* Block type label */}
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary-50/80 dark:bg-primary-800/40">
                <ArrowsOutSimple
                  weight="duotone"
                  className="w-3.5 h-3.5 text-primary-500 dark:text-primary-400"
                />
                <span className="text-xs font-medium text-primary-700 dark:text-primary-300 capitalize">
                  {activeBlock.type} Block
                </span>
              </div>

              {/* Content field */}
              {activeBlock.type !== "divider" && (
                <div>
                  <label className="block text-[11px] font-medium text-primary-500 dark:text-primary-400 mb-1.5">
                    Content
                  </label>
                  <textarea
                    readOnly
                    value={activeBlock.content}
                    rows={3}
                    aria-label="Block content"
                    className="w-full px-3 py-2 rounded-lg bg-white/70 dark:bg-primary-900/50 border border-primary-200/60 dark:border-primary-800/60 text-xs text-primary-900 dark:text-primary-100 resize-none focus:outline-none focus:ring-2 focus:ring-accent-500/40"
                  />
                </div>
              )}

              {/* Alignment */}
              <div>
                <label className="block text-[11px] font-medium text-primary-500 dark:text-primary-400 mb-1.5">
                  Alignment
                </label>
                <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-primary-100/80 dark:bg-primary-800/60 border border-primary-200/40 dark:border-primary-700/40">
                  {(
                    [
                      { v: "left", Icon: AlignLeft },
                      { v: "center", Icon: AlignCenterHorizontal },
                      { v: "right", Icon: AlignRight },
                    ] as const
                  ).map(({ v, Icon }) => (
                    <button
                      key={v}
                      aria-label={`Align ${v}`}
                      aria-pressed={activeBlock.align === v}
                      className={cn(
                        "w-7 h-7 rounded-md flex items-center justify-center transition-all duration-200",
                        activeBlock.align === v
                          ? "bg-white dark:bg-primary-700 shadow-sm"
                          : "hover:bg-primary-50 dark:hover:bg-primary-700/50"
                      )}
                    >
                      <Icon
                        weight={activeBlock.align === v ? "fill" : "regular"}
                        className="w-3.5 h-3.5 text-primary-600 dark:text-primary-300"
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Color picker (visual only) */}
              <div>
                <label className="block text-[11px] font-medium text-primary-500 dark:text-primary-400 mb-1.5">
                  Color
                </label>
                <div className="flex items-center gap-2">
                  <Palette
                    weight="duotone"
                    className="w-4 h-4 text-primary-400 dark:text-primary-500"
                  />
                  <div className="flex gap-1.5">
                    {[
                      "bg-primary-900 dark:bg-primary-100",
                      "bg-accent-500",
                      "bg-secondary-500",
                      "bg-tertiary-500",
                      "bg-primary-500",
                    ].map((color, i) => (
                      <button
                        key={i}
                        aria-label={`Color option ${i + 1}`}
                        className={cn(
                          "w-6 h-6 rounded-full border-2 border-primary-200/60 dark:border-primary-700/60 hover:scale-110 active:scale-95 transition-transform duration-200",
                          color
                        )}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Padding */}
              <div>
                <label className="block text-[11px] font-medium text-primary-500 dark:text-primary-400 mb-1.5">
                  Padding
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {["Top", "Bottom", "Left", "Right"].map((side) => (
                    <div key={side} className="flex items-center gap-1.5">
                      <span className="text-[10px] text-primary-400 dark:text-primary-500 w-8">
                        {side}
                      </span>
                      <input
                        type="number"
                        defaultValue={12}
                        aria-label={`${side} padding`}
                        className="w-full px-2 py-1 rounded-md bg-white/70 dark:bg-primary-900/50 border border-primary-200/60 dark:border-primary-800/60 text-[11px] text-primary-900 dark:text-primary-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-accent-500/40"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-primary-400 dark:text-primary-500">
              Select a block in the canvas to edit its settings.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
