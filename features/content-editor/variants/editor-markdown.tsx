"use client";

import * as React from "react";
import {
  TextHOne,
  TextHTwo,
  TextHThree,
  TextBolder,
  TextItalic,
  LinkSimple,
  Image,
  Code,
  Quotes,
  ListBullets,
  ListNumbers,
  ArrowsOutSimple,
  ArrowsInSimple,
  CopySimple,
  Eye,
  PencilSimple,
  Columns,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const SPRING = "cubic-bezier(0.16,1,0.3,1)";

const KF = `
@keyframes fadeIn{0%{opacity:0;transform:translateY(6px)}100%{opacity:1;transform:translateY(0)}}
@keyframes slideDown{0%{opacity:0;transform:translateY(-8px)}100%{opacity:1;transform:translateY(0)}}`;

/* ------------------------------------------------------------------ */
/*  Demo content                                                       */
/* ------------------------------------------------------------------ */

const DEMO_MARKDOWN = `# Getting Started with Design Tokens

Design tokens are the **atomic building blocks** of a design system. They capture decisions about *color*, *spacing*, *typography*, and *motion* in a platform-agnostic format.

## Why Tokens?

Tokens solve the problem of design-to-code drift. Instead of hardcoding \`#3b82f6\` across fifty files, you reference \`color.primary.500\` and change it once.

### Key Benefits

- **Single source of truth** for visual decisions
- **Theme switching** becomes trivial (light/dark, brand variants)
- **Cross-platform** consistency (web, iOS, Android)
- Reduces cognitive load during code review

## Token Hierarchy

1. **Primitive tokens** \u2014 raw values (\`blue-500: #3b82f6\`)
2. **Semantic tokens** \u2014 intent-based (\`color-primary: blue-500\`)
3. **Component tokens** \u2014 scoped to UI (\`button-bg: color-primary\`)

## Example Configuration

\`\`\`json
{
  "color": {
    "primary": {
      "500": { "value": "#3b82f6" },
      "600": { "value": "#2563eb" }
    },
    "surface": {
      "base": { "value": "{color.neutral.50}" }
    }
  }
}
\`\`\`

> Tokens are not CSS variables. They are the layer above \u2014 they compile down to CSS vars, Swift constants, or Kotlin enums depending on your build target.

---

Investing in tokens early pays compound interest. The upfront cost is real, but **every new component and theme benefits automatically**.

[Learn more about token architecture](https://example.com/tokens)`;

/* ------------------------------------------------------------------ */
/*  Markdown parser (minimal)                                          */
/* ------------------------------------------------------------------ */

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function parseMarkdown(md: string): string {
  const lines = md.split("\n");
  let html = "";
  let inCodeBlock = false;
  let inList: "ul" | "ol" | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    /* Code blocks */
    if (line.startsWith("```")) {
      if (inCodeBlock) {
        html += "</code></pre>";
        inCodeBlock = false;
      } else {
        if (inList) { html += inList === "ul" ? "</ul>" : "</ol>"; inList = null; }
        html += '<pre class="rounded-lg bg-secondary-900 dark:bg-secondary-950 p-4 overflow-x-auto my-3"><code class="text-sm font-mono text-secondary-100">';
        inCodeBlock = true;
      }
      continue;
    }
    if (inCodeBlock) {
      html += escapeHtml(line) + "\n";
      continue;
    }

    /* Close open list if line is not a list item */
    if (inList && !line.match(/^(\d+\.\s|- |\* )/)) {
      html += inList === "ul" ? "</ul>" : "</ol>";
      inList = null;
    }

    /* Headings */
    if (line.startsWith("### ")) {
      html += `<h3 class="text-lg font-semibold text-secondary-800 dark:text-secondary-100 mt-6 mb-2">${inlineFormat(line.slice(4))}</h3>`;
    } else if (line.startsWith("## ")) {
      html += `<h2 class="text-xl font-semibold text-secondary-800 dark:text-secondary-100 mt-8 mb-3">${inlineFormat(line.slice(3))}</h2>`;
    } else if (line.startsWith("# ")) {
      html += `<h1 class="text-2xl font-bold text-secondary-900 dark:text-secondary-50 mt-4 mb-4">${inlineFormat(line.slice(2))}</h1>`;
    }
    /* Blockquote */
    else if (line.startsWith("> ")) {
      html += `<blockquote class="border-l-3 border-primary-400 dark:border-primary-600 pl-4 italic text-secondary-600 dark:text-secondary-400 my-3">${inlineFormat(line.slice(2))}</blockquote>`;
    }
    /* Horizontal rule */
    else if (line.match(/^---+$/)) {
      html += '<hr class="border-secondary-200 dark:border-secondary-700 my-6" />';
    }
    /* Unordered list */
    else if (line.match(/^- |^\* /)) {
      if (inList !== "ul") {
        if (inList) html += "</ol>";
        html += '<ul class="list-disc list-inside space-y-1 text-[15px] text-secondary-700 dark:text-secondary-300 my-2">';
        inList = "ul";
      }
      html += `<li>${inlineFormat(line.replace(/^[-*] /, ""))}</li>`;
    }
    /* Ordered list */
    else if (line.match(/^\d+\.\s/)) {
      if (inList !== "ol") {
        if (inList) html += "</ul>";
        html += '<ol class="list-decimal list-inside space-y-1 text-[15px] text-secondary-700 dark:text-secondary-300 my-2">';
        inList = "ol";
      }
      html += `<li>${inlineFormat(line.replace(/^\d+\.\s/, ""))}</li>`;
    }
    /* Empty line */
    else if (line.trim() === "") {
      html += "<br/>";
    }
    /* Paragraph */
    else {
      html += `<p class="text-[15px] leading-relaxed text-secondary-700 dark:text-secondary-300 my-2">${inlineFormat(line)}</p>`;
    }
  }

  if (inList) html += inList === "ul" ? "</ul>" : "</ol>";
  if (inCodeBlock) html += "</code></pre>";

  return html;
}

function inlineFormat(text: string): string {
  let result = escapeHtml(text);
  /* Bold */
  result = result.replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-secondary-800 dark:text-secondary-100">$1</strong>');
  /* Italic */
  result = result.replace(/\*(.+?)\*/g, '<em>$1</em>');
  /* Inline code */
  result = result.replace(/`(.+?)`/g, '<code class="text-sm px-1.5 py-0.5 rounded bg-secondary-100 dark:bg-secondary-800 text-primary-700 dark:text-primary-300 font-mono">$1</code>');
  /* Links */
  result = result.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" class="text-primary-600 dark:text-primary-400 underline underline-offset-2 hover:text-primary-700 dark:hover:text-primary-300">$1</a>');
  /* Em dash */
  result = result.replace(/ \u2014 /g, " &mdash; ");
  return result;
}

/* ------------------------------------------------------------------ */
/*  Toolbar button                                                     */
/* ------------------------------------------------------------------ */

function ToolBtn({
  icon: Icon,
  label,
  onClick,
  active,
}: {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  active?: boolean;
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
      <Icon size={16} weight="bold" />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Line numbers                                                       */
/* ------------------------------------------------------------------ */

function LineNumbers({ count }: { count: number }) {
  return (
    <div className="select-none pr-3 text-right border-r border-secondary-200 dark:border-secondary-700 mr-3" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="text-xs leading-[1.65rem] text-secondary-400 dark:text-secondary-600 font-mono">
          {i + 1}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  View mode type                                                     */
/* ------------------------------------------------------------------ */

type ViewMode = "split" | "editor" | "preview";

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function EditorMarkdown() {
  const [content, setContent] = React.useState(DEMO_MARKDOWN);
  const [viewMode, setViewMode] = React.useState<ViewMode>("split");
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [copyFeedback, setCopyFeedback] = React.useState<string | null>(null);
  const editorRef = React.useRef<HTMLTextAreaElement>(null);
  const previewRef = React.useRef<HTMLDivElement>(null);

  const lineCount = content.split("\n").length;
  const charCount = content.length;
  const wordCountVal = content.split(/\s+/).filter(Boolean).length;

  /* Sync scroll */
  const handleEditorScroll = () => {
    const editor = editorRef.current;
    const preview = previewRef.current;
    if (!editor || !preview) return;
    const pct = editor.scrollTop / (editor.scrollHeight - editor.clientHeight || 1);
    preview.scrollTop = pct * (preview.scrollHeight - preview.clientHeight || 1);
  };

  /* Insert syntax */
  const insertSyntax = (before: string, after: string = "") => {
    const ta = editorRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = content.slice(start, end);
    const replacement = before + (selected || "text") + after;
    const updated = content.slice(0, start) + replacement + content.slice(end);
    setContent(updated);
    setTimeout(() => {
      ta.focus();
      ta.setSelectionRange(start + before.length, start + before.length + (selected || "text").length);
    }, 0);
  };

  /* Copy helpers */
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopyFeedback(label);
      setTimeout(() => setCopyFeedback(null), 1500);
    });
  };

  const parsedHtml = React.useMemo(() => parseMarkdown(content), [content]);

  const viewIcons: { mode: ViewMode; icon: React.ElementType; label: string }[] = [
    { mode: "editor", icon: PencilSimple, label: "Editor only" },
    { mode: "split", icon: Columns, label: "Split view" },
    { mode: "preview", icon: Eye, label: "Preview only" },
  ];

  return (
    <div
      className={cn(
        "flex flex-col bg-secondary-50 dark:bg-secondary-950",
        isFullscreen ? "fixed inset-0 z-50" : "min-h-screen"
      )}
      data-testid="editor-page"
      style={{ animation: `fadeIn 0.3s ${SPRING} both` }}
    >
      <style dangerouslySetInnerHTML={{ __html: KF }} />

      {/* ---- Toolbar ---- */}
      <header className="sticky top-0 z-30 border-b border-secondary-200/60 dark:border-secondary-800/60 bg-white/70 dark:bg-secondary-900/70 backdrop-blur-xl">
        <div className="flex items-center justify-between px-4 py-2">
          <div className="flex items-center gap-1">
            <ToolBtn icon={TextHOne} label="Heading 1" onClick={() => insertSyntax("# ", "")} />
            <ToolBtn icon={TextHTwo} label="Heading 2" onClick={() => insertSyntax("## ", "")} />
            <ToolBtn icon={TextHThree} label="Heading 3" onClick={() => insertSyntax("### ", "")} />
            <div className="w-px h-5 bg-secondary-200 dark:bg-secondary-700 mx-1" />
            <ToolBtn icon={TextBolder} label="Bold" onClick={() => insertSyntax("**", "**")} />
            <ToolBtn icon={TextItalic} label="Italic" onClick={() => insertSyntax("*", "*")} />
            <ToolBtn icon={LinkSimple} label="Link" onClick={() => insertSyntax("[", "](url)")} />
            <ToolBtn icon={Image} label="Image" onClick={() => insertSyntax("![alt](", ")")} />
            <div className="w-px h-5 bg-secondary-200 dark:bg-secondary-700 mx-1" />
            <ToolBtn icon={Code} label="Code" onClick={() => insertSyntax("`", "`")} />
            <ToolBtn icon={Quotes} label="Quote" onClick={() => insertSyntax("> ", "")} />
            <ToolBtn icon={ListBullets} label="Bullet list" onClick={() => insertSyntax("- ", "")} />
            <ToolBtn icon={ListNumbers} label="Numbered list" onClick={() => insertSyntax("1. ", "")} />
          </div>

          <div className="flex items-center gap-1">
            {/* View mode toggles */}
            <div className="flex items-center gap-0.5 rounded-lg bg-secondary-100 dark:bg-secondary-800 p-0.5">
              {viewIcons.map(({ mode, icon: Icon, label }) => (
                <button
                  key={mode}
                  aria-label={label}
                  title={label}
                  onClick={() => setViewMode(mode)}
                  className={cn(
                    "p-1.5 rounded-md transition-all duration-150 active:scale-[0.98]",
                    viewMode === mode
                      ? "bg-white dark:bg-secondary-700 text-primary-600 dark:text-primary-400 shadow-sm"
                      : "text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200"
                  )}
                  style={{ transitionTimingFunction: SPRING }}
                >
                  <Icon size={15} weight={viewMode === mode ? "bold" : "regular"} />
                </button>
              ))}
            </div>

            <div className="w-px h-5 bg-secondary-200 dark:bg-secondary-700 mx-1" />

            {/* Copy buttons */}
            <button
              onClick={() => copyToClipboard(content, "Markdown")}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-secondary-600 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700/40 active:scale-[0.98] transition-all duration-150"
              style={{ transitionTimingFunction: SPRING }}
            >
              <CopySimple size={14} />
              {copyFeedback === "Markdown" ? "Copied!" : "MD"}
            </button>
            <button
              onClick={() => copyToClipboard(parsedHtml, "HTML")}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-secondary-600 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700/40 active:scale-[0.98] transition-all duration-150"
              style={{ transitionTimingFunction: SPRING }}
            >
              <CopySimple size={14} />
              {copyFeedback === "HTML" ? "Copied!" : "HTML"}
            </button>

            <div className="w-px h-5 bg-secondary-200 dark:bg-secondary-700 mx-1" />

            <ToolBtn
              icon={isFullscreen ? ArrowsInSimple : ArrowsOutSimple}
              label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
              onClick={() => setIsFullscreen((v) => !v)}
            />
          </div>
        </div>
      </header>

      {/* ---- Editor / Preview ---- */}
      <div className="flex-1 flex min-h-0">
        {/* Editor pane */}
        {viewMode !== "preview" && (
          <div className={cn("flex min-h-0", viewMode === "split" ? "w-1/2 border-r border-secondary-200/60 dark:border-secondary-700/40" : "w-full")}>
            <div className="flex-1 flex overflow-auto p-4">
              <LineNumbers count={lineCount} />
              <textarea
                ref={editorRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onScroll={handleEditorScroll}
                spellCheck={false}
                className="flex-1 resize-none bg-transparent font-mono text-sm leading-[1.65rem] text-secondary-800 dark:text-secondary-200 outline-none placeholder:text-secondary-400 dark:placeholder:text-secondary-500"
                placeholder="Start writing Markdown..."
                style={{ tabSize: 2 }}
              />
            </div>
          </div>
        )}

        {/* Preview pane */}
        {viewMode !== "editor" && (
          <div
            ref={previewRef}
            className={cn("overflow-auto p-6", viewMode === "split" ? "w-1/2" : "w-full max-w-3xl mx-auto")}
          >
            <div
              className="prose-custom"
              dangerouslySetInnerHTML={{ __html: parsedHtml }}
            />
          </div>
        )}
      </div>

      {/* ---- Status bar ---- */}
      <footer className="border-t border-secondary-200/60 dark:border-secondary-800/60 bg-white/70 dark:bg-secondary-900/70 backdrop-blur-xl">
        <div className="flex items-center justify-between px-4 py-1.5 text-xs text-secondary-500 dark:text-secondary-400">
          <div className="flex items-center gap-4">
            <span>{charCount} characters</span>
            <span className="w-px h-3 bg-secondary-300 dark:bg-secondary-600" />
            <span>{wordCountVal} words</span>
            <span className="w-px h-3 bg-secondary-300 dark:bg-secondary-600" />
            <span>{lineCount} lines</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-2 py-0.5 rounded-full bg-secondary-100 dark:bg-secondary-800 text-secondary-600 dark:text-secondary-300 font-medium">
              Markdown
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
