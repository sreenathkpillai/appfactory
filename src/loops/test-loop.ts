import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { LoadedFeature } from "../compose/catalog.js";
import type { VariantEntry } from "../compose/variant-schema.js";

// --- Public types ---

export interface TestStep {
  action: "navigate" | "click" | "fill" | "hover" | "wait";
  target?: string;
  value?: string;
  url?: string;
  timeout?: number;
}

export interface TestAssertion {
  type: "visible" | "text-content" | "attribute" | "count" | "not-visible";
  target: string;
  expected?: string;
  attribute?: string;
}

export interface TestScenario {
  name: string;
  steps: TestStep[];
  assertions: TestAssertion[];
}

export interface TestLoopOptions {
  feature: LoadedFeature;
  variantId: string;
  baseUrl: string;
}

export interface TestLoopResult {
  variant: VariantEntry;
  scenarios: TestScenario[];
  playwrightTestSource: string;
}

// --- Pattern detectors ---

interface DetectedPatterns {
  hasForm: boolean; hasAuth: boolean; hasButtons: boolean;
  hasError: boolean; hasInputs: boolean;
  formIds: string[]; buttonIds: string[];
  inputIds: string[]; errorIds: string[];
}

function detectPatterns(testIds: string[]): DetectedPatterns {
  const formIds = testIds.filter((id) => id.endsWith("-form"));
  const buttonIds = testIds.filter(
    (id) => id.endsWith("-btn") || id.endsWith("-submit")
  );
  const inputIds = testIds.filter((id) => id.endsWith("-input"));
  const errorIds = testIds.filter((id) => id.endsWith("-error"));

  const hasAuth = testIds.some((id) => id.includes("email-input"))
    && testIds.some((id) => id.includes("password-input"));
  return {
    hasForm: formIds.length > 0, hasAuth, hasButtons: buttonIds.length > 0,
    hasError: errorIds.length > 0, hasInputs: inputIds.length > 0,
    formIds, buttonIds, inputIds, errorIds,
  };
}

// --- Scenario generators ---

function visibilityScenario(testIds: string[]): TestScenario {
  return {
    name: "all required elements are visible",
    steps: [],
    assertions: testIds.map((id) => ({ type: "visible" as const, target: id })),
  };
}

function authFormScenario(
  testIds: string[],
  patterns: DetectedPatterns
): TestScenario {
  const emailId = testIds.find((id) => id.includes("email-input"));
  const passwordId = testIds.find((id) => id.includes("password-input"));
  const submitId = patterns.buttonIds.find((id) => id.includes("submit"));

  const steps: TestStep[] = [];
  if (emailId) steps.push({ action: "fill", target: emailId, value: "test@example.com" });
  if (passwordId) steps.push({ action: "fill", target: passwordId, value: "password123" });
  if (submitId) steps.push({ action: "click", target: submitId });

  const assertions: TestAssertion[] = [];
  if (submitId) assertions.push({ type: "visible", target: submitId });
  if (patterns.formIds[0]) assertions.push({ type: "visible", target: patterns.formIds[0] });
  return { name: "auth form submission flow", steps, assertions };
}

function formSubmissionScenario(patterns: DetectedPatterns): TestScenario {
  const steps: TestStep[] = patterns.inputIds.map((id) => ({
    action: "fill" as const,
    target: id,
    value: "test-value",
  }));

  const submitId = patterns.buttonIds.find((id) => id.includes("submit"));
  if (submitId) steps.push({ action: "click", target: submitId });

  const assertions: TestAssertion[] = [];
  if (patterns.formIds[0]) assertions.push({ type: "visible", target: patterns.formIds[0] });
  if (submitId) assertions.push({ type: "visible", target: submitId });
  return { name: "form submission flow", steps, assertions };
}

function buttonClickScenarios(patterns: DetectedPatterns): TestScenario[] {
  return patterns.buttonIds.map((btnId) => ({
    name: `click ${btnId}`,
    steps: [{ action: "click" as const, target: btnId }],
    assertions: [{ type: "visible" as const, target: btnId }],
  }));
}

function inputInteractionScenarios(patterns: DetectedPatterns): TestScenario[] {
  return patterns.inputIds.map((inputId) => ({
    name: `interact with ${inputId}`,
    steps: [
      { action: "click" as const, target: inputId },
      { action: "fill" as const, target: inputId, value: "test input value" },
    ],
    assertions: [{ type: "visible" as const, target: inputId }],
  }));
}

function errorStateScenario(patterns: DetectedPatterns): TestScenario {
  return {
    name: "error elements present in DOM",
    steps: [],
    assertions: patterns.errorIds.map((id) => ({
      type: "not-visible" as const,
      target: id,
    })),
  };
}

// --- Scenario assembly ---

function buildScenarios(testIds: string[]): TestScenario[] {
  const patterns = detectPatterns(testIds);
  const scenarios: TestScenario[] = [];

  // Always include visibility check for all testIds
  scenarios.push(visibilityScenario(testIds));

  // Auth-specific flow (superset of generic form)
  if (patterns.hasAuth) {
    scenarios.push(authFormScenario(testIds, patterns));
  } else if (patterns.hasForm && patterns.hasInputs) {
    scenarios.push(formSubmissionScenario(patterns));
  }

  // Button clicks (skip submit — already covered by form flows)
  const nonSubmitButtons = patterns.buttonIds.filter(
    (id) => !id.includes("submit")
  );
  if (nonSubmitButtons.length > 0) {
    scenarios.push(
      ...buttonClickScenarios({ ...patterns, buttonIds: nonSubmitButtons })
    );
  }

  // Input interactions (skip if auth flow already covers them)
  if (!patterns.hasAuth && patterns.hasInputs) {
    scenarios.push(...inputInteractionScenarios(patterns));
  }

  // Error state — expect hidden by default
  if (patterns.hasError) {
    scenarios.push(errorStateScenario(patterns));
  }

  return scenarios;
}

// --- Playwright source code generation ---

function indent(depth: number): string {
  return "  ".repeat(depth);
}

function stepToPlaywright(step: TestStep, depth: number): string {
  const pad = indent(depth);
  switch (step.action) {
    case "navigate":
      return `${pad}await page.goto("${step.url ?? ""}");`;
    case "click":
      return `${pad}await page.getByTestId("${step.target}").click();`;
    case "fill":
      return `${pad}await page.getByTestId("${step.target}").fill("${step.value ?? ""}");`;
    case "hover":
      return `${pad}await page.getByTestId("${step.target}").hover();`;
    case "wait":
      return `${pad}await page.waitForTimeout(${step.timeout ?? 1000});`;
  }
}

function assertionToPlaywright(a: TestAssertion, depth: number): string {
  const pad = indent(depth);
  const locator = `page.getByTestId("${a.target}")`;
  switch (a.type) {
    case "visible":
      return `${pad}await expect(${locator}).toBeVisible();`;
    case "not-visible":
      return `${pad}await expect(${locator}).not.toBeVisible();`;
    case "text-content":
      return `${pad}await expect(${locator}).toHaveText("${a.expected ?? ""}");`;
    case "attribute":
      return `${pad}await expect(${locator}).toHaveAttribute("${a.attribute ?? ""}", "${a.expected ?? ""}");`;
    case "count":
      return `${pad}await expect(${locator}).toHaveCount(${a.expected ?? "1"});`;
  }
}

function generatePlaywrightSource(
  featureId: string,
  variantId: string,
  baseUrl: string,
  scenarios: TestScenario[]
): string {
  const componentParam = `${featureId}/${variantId}`;
  const lines: string[] = [];

  lines.push("// Generated by App Factory Test Loop");
  lines.push('import { test, expect } from "@playwright/test";');
  lines.push("");
  lines.push(`test.describe("${featureId} / ${variantId}", () => {`);
  lines.push(`  test.beforeEach(async ({ page }) => {`);
  lines.push(
    `    await page.goto("${baseUrl}?component=${encodeURIComponent(componentParam)}");`
  );
  lines.push(`  });`);

  for (const scenario of scenarios) {
    lines.push("");
    lines.push(`  test("${scenario.name}", async ({ page }) => {`);
    for (const step of scenario.steps) {
      lines.push(stepToPlaywright(step, 2));
    }
    for (const assertion of scenario.assertions) {
      lines.push(assertionToPlaywright(assertion, 2));
    }
    lines.push(`  });`);
  }

  lines.push("});");
  lines.push("");

  return lines.join("\n");
}

// --- Public API ---

export async function generateTests(
  options: TestLoopOptions
): Promise<TestLoopResult> {
  const { feature, variantId, baseUrl } = options;

  if (!feature.variants) {
    throw new Error(
      `Feature "${feature.manifest.id}" has no variants loaded`
    );
  }

  const variant = feature.variants.find((v) => v.id === variantId);
  if (!variant) {
    throw new Error(
      `Variant "${variantId}" not found in feature "${feature.manifest.id}". ` +
        `Available: ${feature.variants.map((v) => v.id).join(", ")}`
    );
  }

  // Read variant source for potential future analysis (kept pure — read only)
  const variantPath = join(feature.dir, "variants", variant.file);
  try {
    await readFile(variantPath, "utf-8");
  } catch {
    // Source read is best-effort; testIds are the primary contract
  }

  const scenarios = buildScenarios(variant.testIds);
  const playwrightTestSource = generatePlaywrightSource(
    feature.manifest.id,
    variantId,
    baseUrl,
    scenarios
  );

  return { variant, scenarios, playwrightTestSource };
}
