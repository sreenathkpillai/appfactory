/** Convert hex (#rrggbb) to HSL [h, s, l] where h=0-360, s=0-100, l=0-100 */
export function hexToHsl(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;

  if (max === min) return [0, 0, Math.round(l * 100)];

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;

  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

/** Convert HSL to hex */
export function hslToHex(h: number, s: number, l: number): string {
  const sNorm = s / 100;
  const lNorm = l / 100;

  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lNorm - c / 2;

  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }

  const toHex = (n: number) => Math.round((n + m) * 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/** Lightness targets for generating 50-950 scale from a base color */
const SCALE_LIGHTNESS: Record<string, number> = {
  "50": 97, "100": 94, "200": 86, "300": 76, "400": 62,
  "500": 50, "600": 42, "700": 34, "800": 26, "900": 20, "950": 14,
};

export interface ColorScale {
  [step: string]: string; // "50" → "#f5f3ff"
}

/** Generate a 50-950 color scale from a single hex color */
export function generateScale(hex: string): ColorScale {
  const [h, s] = hexToHsl(hex);
  const scale: ColorScale = {};

  for (const [step, lightness] of Object.entries(SCALE_LIGHTNESS)) {
    // Slightly desaturate lighter shades, boost darker shades
    const satAdj = lightness > 80 ? s * 0.8 : lightness < 30 ? Math.min(s * 1.1, 100) : s;
    scale[step] = hslToHex(h, satAdj, lightness);
  }

  return scale;
}

/** Generate a neutral gray scale (very low saturation, hue from primary) */
export function generateNeutralScale(primaryHex: string): ColorScale {
  const [h] = hexToHsl(primaryHex);
  const scale: ColorScale = {};

  const neutralLightness: Record<string, number> = {
    "50": 98, "100": 96, "200": 90, "300": 82, "400": 64,
    "500": 46, "600": 37, "700": 28, "800": 19, "900": 12, "950": 8,
  };

  for (const [step, lightness] of Object.entries(neutralLightness)) {
    scale[step] = hslToHex(h, 5, lightness);
  }

  return scale;
}

export interface GeneratedPalette {
  primary: ColorScale;
  secondary: ColorScale;
  tertiary: ColorScale;
  neutral: ColorScale;
}

/** Generate all palettes from config colors */
export function generatePalettes(colors: {
  primary: string;
  secondary: string;
  tertiary: string;
}): GeneratedPalette {
  return {
    primary: generateScale(colors.primary),
    secondary: generateScale(colors.secondary),
    tertiary: generateScale(colors.tertiary),
    neutral: generateNeutralScale(colors.primary),
  };
}
