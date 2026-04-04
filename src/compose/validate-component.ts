import type { GenerationContext } from "./generator.js";

export interface ValidationResult { passed: boolean; errors: ValidationError[]; warnings: ValidationWarning[] }
export interface ValidationError { gate: "typescript" | "imports" | "tailwind" | "testids" | "prisma"; message: string; line?: number }
export interface ValidationWarning { gate: string; message: string }

// ---------------------------------------------------------------------------
// Known dependencies & import paths
// ---------------------------------------------------------------------------

const KNOWN_PACKAGES = new Set([
  "react",
  "react-dom",
  "next",
  "next/image",
  "next/link",
  "next/navigation",
  "next/font/google",
  "next/font/local",
  "next/headers",
  "next-auth",
  "next-auth/react",
  "next-auth/providers/credentials",
  "next-auth/providers/google",
  "next-auth/providers/github",
  "next-themes",
  "lucide-react",
  "framer-motion",
  "clsx",
  "tailwind-merge",
  "class-variance-authority",
  "zod",
  "@prisma/client",
  "bcryptjs",
]);

const KNOWN_INTERNAL_PREFIXES = [
  "@/lib/",
  "@/components/",
  "@/app/",
  "@/types/",
  "@/generated/",
  "@/hooks/",
];

const VALID_COLOR_STEPS = new Set(["50","100","200","300","400","500","600","700","800","900","950"]);
const VALID_COLOR_NAMES = new Set(["primary","secondary","tertiary","neutral","success","warning","error","info"]);

export function validateGeneratedComponent(
  source: string,
  context: GenerationContext,
): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  checkTypescriptSyntax(source, errors);
  checkImports(source, errors, warnings);
  checkTailwindClasses(source, errors, warnings);
  checkTestIds(source, context, errors, warnings);
  checkPrisma(source, context, errors);

  return { passed: errors.length === 0, errors, warnings };
}

// ---------------------------------------------------------------------------
// Gate 1: TypeScript syntax (regex-based quick checks)
// ---------------------------------------------------------------------------

function checkTypescriptSyntax(source: string, errors: ValidationError[]): void {
  // Check for balanced braces
  let braceCount = 0;
  let parenCount = 0;
  let bracketCount = 0;
  let inString = false;
  let stringChar = "";
  let inTemplate = false;
  let templateDepth = 0;

  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    const prev = i > 0 ? source[i - 1] : "";

    if (inString) {
      if (ch === stringChar && prev !== "\\") inString = false;
      continue;
    }
    if (inTemplate) {
      if (ch === "`" && prev !== "\\") { inTemplate = false; continue; }
      if (ch === "$" && source[i + 1] === "{") { templateDepth++; continue; }
      if (ch === "}" && templateDepth > 0) { templateDepth--; continue; }
      continue;
    }
    if (ch === '"' || ch === "'") { inString = true; stringChar = ch; continue; }
    if (ch === "`") { inTemplate = true; continue; }

    if (ch === "{") braceCount++;
    else if (ch === "}") braceCount--;
    else if (ch === "(") parenCount++;
    else if (ch === ")") parenCount--;
    else if (ch === "[") bracketCount++;
    else if (ch === "]") bracketCount--;
  }

  if (braceCount !== 0) {
    errors.push({ gate: "typescript", message: `Unbalanced braces: ${braceCount > 0 ? "missing closing" : "extra closing"} brace(s)` });
  }
  if (parenCount !== 0) {
    errors.push({ gate: "typescript", message: `Unbalanced parentheses: ${parenCount > 0 ? "missing closing" : "extra closing"} paren(s)` });
  }
  if (bracketCount !== 0) {
    errors.push({ gate: "typescript", message: `Unbalanced brackets: ${bracketCount > 0 ? "missing closing" : "extra closing"} bracket(s)` });
  }

  // Must have at least one export
  if (!/\bexport\b/.test(source)) {
    errors.push({ gate: "typescript", message: "No export keyword found — component must be exported" });
  }

}

function checkImports(
  source: string,
  errors: ValidationError[],
  warnings: ValidationWarning[],
): void {
  const importRegex = /^import\s+(?:type\s+)?(?:\{[^}]*\}|[\w*]+(?:\s*,\s*\{[^}]*\})?)\s+from\s+["']([^"']+)["']/gm;
  let match: RegExpExecArray | null;

  while ((match = importRegex.exec(source)) !== null) {
    const specifier = match[1];

    // Relative imports (outside the component)
    if (specifier.startsWith("./") || specifier.startsWith("../")) {
      warnings.push({
        gate: "imports",
        message: `Relative import "${specifier}" — ensure this file exists in the target project`,
      });
      continue;
    }

    // Internal @/ imports
    if (specifier.startsWith("@/")) {
      const isKnown = KNOWN_INTERNAL_PREFIXES.some((prefix) =>
        specifier.startsWith(prefix),
      );
      if (!isKnown) {
        errors.push({
          gate: "imports",
          message: `Unknown internal import path "${specifier}" — expected one of: ${KNOWN_INTERNAL_PREFIXES.join(", ")}`,
        });
      }
      continue;
    }

    // External package imports
    const packageName = specifier.startsWith("@")
      ? specifier.split("/").slice(0, 2).join("/")
      : specifier.split("/")[0];

    if (!KNOWN_PACKAGES.has(specifier) && !KNOWN_PACKAGES.has(packageName)) {
      errors.push({
        gate: "imports",
        message: `Unknown external package "${specifier}" — not in the known dependency list`,
      });
    }
  }
}

function checkTailwindClasses(
  source: string,
  errors: ValidationError[],
  warnings: ValidationWarning[],
): void {
  // Extract className values (both static and template literal)
  const classNameRegex = /className=["'`{]([^"'`}]+)/g;
  let match: RegExpExecArray | null;
  const allClasses: string[] = [];

  while ((match = classNameRegex.exec(source)) !== null) {
    const raw = match[1];
    // Split on whitespace and filter out template expressions
    const classes = raw.split(/\s+/).filter((c) => c && !c.includes("${") && !c.startsWith("$"));
    allClasses.push(...classes);
  }

  // Also check cn() calls
  const cnRegex = /cn\(([^)]+)\)/g;
  while ((match = cnRegex.exec(source)) !== null) {
    const raw = match[1];
    const stringLiterals = raw.match(/["'`]([^"'`]+)["'`]/g);
    if (stringLiterals) {
      for (const lit of stringLiterals) {
        const inner = lit.slice(1, -1);
        allClasses.push(...inner.split(/\s+/).filter(Boolean));
      }
    }
  }

  // Check color classes for valid tokens
  const colorClassRegex = /^(?:bg|text|border|ring|outline|shadow|from|via|to|divide|placeholder)-(.+)$/;

  for (const cls of allClasses) {
    const colorMatch = cls.match(colorClassRegex);
    if (!colorMatch) continue;

    const tokenPart = colorMatch[1];

    if (tokenPart.startsWith("[#")) {
      warnings.push({ gate: "tailwind", message: `Hardcoded hex in "${cls}" — prefer semantic tokens` });
      continue;
    }
    if (tokenPart.startsWith("[")) continue;

    const steppedMatch = tokenPart.match(/^(\w+)-(\d+)(?:\/\d+)?$/);
    if (steppedMatch) {
      const [, colorName, step] = steppedMatch;
      if (VALID_COLOR_NAMES.has(colorName) && !VALID_COLOR_STEPS.has(step)) {
        errors.push({ gate: "tailwind", message: `Invalid color step in "${cls}" — "${step}" is not valid` });
      }
    }
  }
}

function checkTestIds(
  source: string,
  context: GenerationContext,
  errors: ValidationError[],
  warnings: ValidationWarning[],
): void {
  const requiredTestIds = context.variant.testIds;

  for (const testId of requiredTestIds) {
    const pattern = `data-testid="${testId}"`;
    const templatePattern = `data-testid={\`${testId}\`}`;
    const bracePattern = `data-testid={"${testId}"}`;

    if (
      !source.includes(pattern) &&
      !source.includes(templatePattern) &&
      !source.includes(bracePattern)
    ) {
      errors.push({
        gate: "testids",
        message: `Missing required data-testid="${testId}" — declared in variant "${context.variant.id}"`,
      });
    }
  }

  // Warn about extra test IDs not in the variant spec
  const foundTestIds = source.match(/data-testid="([^"]+)"/g);
  if (foundTestIds) {
    const requiredSet = new Set(requiredTestIds);
    for (const found of foundTestIds) {
      const id = found.match(/data-testid="([^"]+)"/)?.[1];
      if (id && !requiredSet.has(id)) {
        warnings.push({
          gate: "testids",
          message: `Extra data-testid="${id}" found — not declared in variant spec (this is OK if intentional)`,
        });
      }
    }
  }
}

function checkPrisma(
  source: string,
  context: GenerationContext,
  errors: ValidationError[],
): void {
  const prismaFiles = context.serverFiles.filter((f) => f.type === "prisma");
  if (prismaFiles.length === 0) return;

  for (const pf of prismaFiles) {
    // Extract model names from .prisma content
    const modelRegex = /model\s+(\w+)\s*\{/g;
    let match: RegExpExecArray | null;

    while ((match = modelRegex.exec(pf.content)) !== null) {
      const modelName = match[1];
      // Light check: model name should appear somewhere in the source
      // (as a type reference, import, or comment)
      if (!source.includes(modelName)) {
        errors.push({
          gate: "prisma",
          message: `Prisma model "${modelName}" from ${pf.name} is not referenced in the generated component`,
        });
      }
    }
  }
}
