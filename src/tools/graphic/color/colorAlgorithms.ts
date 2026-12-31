// ============================================================================
// DevKit Palette Studio - Core Color Math & Design System Algorithms
// Includes: OKLCH, CIELAB, RGB Interpolation, WCAG 2.1 & APCA Contrast,
// Color Blindness Simulation, Image Extractor, Canvas Export & Tokens
// ============================================================================

export type ColorAlgorithm = 'oklch' | 'cielab' | 'rgb';

export interface ColorStep {
  step: number | string; // e.g. 50, 100, 200, ... 900, 950
  hex: string;
  rgb: [number, number, number];
  contrastOnWhite: number;
  contrastOnBlack: number;
  apcaOnWhite: number;
  apcaOnBlack: number;
  tokenName: string;
  isBase?: boolean;
}

export type ColorBlindnessType = 'normal' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';

// ----------------------------------------------------------------------------
// 1. Basic Color Space Conversions
// ----------------------------------------------------------------------------

export function hexToRgb(hexInput: string): [number, number, number] {
  let hex = hexInput.replace('#', '').trim();
  if (hex.length === 3) {
    hex = hex.split('').map((c) => c + c).join('');
  }
  if (hex.length !== 6) {
    return [16, 185, 129]; // fallback emerald
  }
  const num = parseInt(hex, 16);
  if (isNaN(num)) return [16, 185, 129];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h /= 360;
  s /= 100;
  l /= 100;
  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

// ----------------------------------------------------------------------------
// 2. OKLCH Perceptually Uniform Color Space
// ----------------------------------------------------------------------------

function srgbToLinear(c: number): number {
  c /= 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c: number): number {
  return (
    255 *
    (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(Math.max(0, c), 1 / 2.4) - 0.055)
  );
}

export function rgbToOklch(r: number, g: number, b: number): [number, number, number] {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);

  const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const b_ = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

  const C = Math.sqrt(a * a + b_ * b_);
  let H = (Math.atan2(b_, a) * 180) / Math.PI;
  if (H < 0) H += 360;

  return [L, C, H];
}

export function oklchToRgb(L: number, C: number, H: number): [number, number, number] {
  const hRad = (H * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const lr = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const lg = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const lb = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

  return [
    Math.max(0, Math.min(255, Math.round(linearToSrgb(lr)))),
    Math.max(0, Math.min(255, Math.round(linearToSrgb(lg)))),
    Math.max(0, Math.min(255, Math.round(linearToSrgb(lb)))),
  ];
}

// ----------------------------------------------------------------------------
// 3. CIELAB Color Space
// ----------------------------------------------------------------------------

export function rgbToLab(r: number, g: number, b: number): [number, number, number] {
  let [rL, gL, bL] = [srgbToLinear(r), srgbToLinear(g), srgbToLinear(b)];
  // Observer. = 2°, Illuminant = D65
  let X = rL * 0.4124564 + gL * 0.3575761 + bL * 0.1804375;
  let Y = rL * 0.2126729 + gL * 0.7151522 + bL * 0.072175;
  let Z = rL * 0.0193339 + gL * 0.119192 + bL * 0.9503041;

  X /= 0.95047;
  Y /= 1.0;
  Z /= 1.08883;

  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(X), fy = f(Y), fz = f(Z);

  const L = 116 * fy - 16;
  const a = 500 * (fx - fy);
  const bLab = 200 * (fy - fz);
  return [L, a, bLab];
}

export function labToRgb(L: number, a: number, b: number): [number, number, number] {
  const fy = (L + 16) / 116;
  const fx = a / 500 + fy;
  const fz = fy - b / 200;

  const fInv = (t: number) => {
    const t3 = t * t * t;
    return t3 > 0.008856 ? t3 : (t - 16 / 116) / 7.787;
  };

  const X = 0.95047 * fInv(fx);
  const Y = 1.0 * fInv(fy);
  const Z = 1.08883 * fInv(fz);

  const rL = X * 3.2404542 + Y * -1.5371385 + Z * -0.4985314;
  const gL = X * -0.969266 + Y * 1.8760108 + Z * 0.041556;
  const bL = X * 0.0556434 + Y * -0.2040259 + Z * 1.0572252;

  return [
    Math.max(0, Math.min(255, Math.round(linearToSrgb(rL)))),
    Math.max(0, Math.min(255, Math.round(linearToSrgb(gL)))),
    Math.max(0, Math.min(255, Math.round(linearToSrgb(bL)))),
  ];
}

// ----------------------------------------------------------------------------
// 4. Contrast Calculations (WCAG 2.1 & APCA)
// ----------------------------------------------------------------------------

export function getLuminance(r: number, g: number, b: number): number {
  const [lr, lg, lb] = [srgbToLinear(r), srgbToLinear(g), srgbToLinear(b)];
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

export function getWcagContrast(rgb1: [number, number, number], rgb2: [number, number, number]): number {
  const l1 = getLuminance(rgb1[0], rgb1[1], rgb1[2]);
  const l2 = getLuminance(rgb2[0], rgb2[1], rgb2[2]);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const ratio = (lighter + 0.05) / (darker + 0.05);
  return Math.round(ratio * 100) / 100;
}

// APCA Lightness Contrast (Lc) Approximation
export function getApcaContrast(textRgb: [number, number, number], bgRgb: [number, number, number]): number {
  const yTxt = getLuminance(textRgb[0], textRgb[1], textRgb[2]);
  const yBg = getLuminance(bgRgb[0], bgRgb[1], bgRgb[2]);

  // APCA constants
  const normBG = 0.56;
  const normTXT = 0.57;
  const revTXT = 0.62;
  const revBG = 0.65;

  let SAPC = 0;
  if (yBg > yTxt) {
    // Dark text on light background
    SAPC = (Math.pow(yBg, normBG) - Math.pow(yTxt, normTXT)) * 1.14;
  } else {
    // Light text on dark background
    SAPC = (Math.pow(yBg, revBG) - Math.pow(yTxt, revTXT)) * 1.14;
  }

  const output = SAPC * 100;
  return Math.round(output * 10) / 10;
}

// ----------------------------------------------------------------------------
// 5. Palette Steps & Scales Generation (5 to 12 steps)
// ----------------------------------------------------------------------------

const STEP_PRESETS: Record<number, number[]> = {
  5: [100, 300, 500, 700, 900],
  6: [50, 100, 300, 500, 700, 900],
  7: [50, 100, 300, 500, 700, 800, 900],
  8: [50, 100, 200, 400, 500, 700, 800, 900],
  9: [50, 100, 200, 300, 500, 600, 700, 800, 900],
  10: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900],
  11: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950],
  12: [25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950],
};

export function generateColorSteps(
  baseHex: string,
  algorithm: ColorAlgorithm = 'oklch',
  stepCount: number = 10,
  tokenPrefix: string = '--sys-color-primary'
): ColorStep[] {
  const count = Math.max(5, Math.min(12, stepCount));
  const stepNumbers = STEP_PRESETS[count] || STEP_PRESETS[10];
  const baseRgb = hexToRgb(baseHex);
  const midIndex = Math.floor(count / 2);

  return stepNumbers.map((step, idx) => {
    // normalized progress t: 0 (lightest) -> 1 (darkest)
    const t = idx / (count - 1);
    let stepRgb: [number, number, number];

    if (algorithm === 'oklch') {
      const [baseL, baseC, baseH] = rgbToOklch(baseRgb[0], baseRgb[1], baseRgb[2]);
      // Target Lightness curve from ~0.97 down to ~0.16
      const targetL = 0.97 - t * 0.81;
      // Chroma modulation: tapers gently near extremes to prevent clipping
      const chromaMod = Math.sin(t * Math.PI) * 0.4 + 0.6;
      const targetC = Math.min(baseC * 1.1, baseC * chromaMod);
      stepRgb = oklchToRgb(targetL, targetC, baseH);
    } else if (algorithm === 'cielab') {
      const [baseL, baseA, baseB] = rgbToLab(baseRgb[0], baseRgb[1], baseRgb[2]);
      // Target Lightness from 96 to 14
      const targetL = 96 - t * 82;
      // Keep a, b proportional to maintain hue
      const factor = Math.sin(t * Math.PI) * 0.5 + 0.5;
      stepRgb = labToRgb(targetL, baseA * factor, baseB * factor);
    } else {
      // Standard RGB Lerp
      if (t <= 0.5) {
        // Blend from White (#FFFFFF) to Base
        const subT = t * 2; // 0 -> 1
        stepRgb = [
          Math.round(255 * (1 - subT) + baseRgb[0] * subT),
          Math.round(255 * (1 - subT) + baseRgb[1] * subT),
          Math.round(255 * (1 - subT) + baseRgb[2] * subT),
        ];
      } else {
        // Blend from Base to Dark Slate (#020617)
        const subT = (t - 0.5) * 2; // 0 -> 1
        const darkTarget = [15, 23, 42];
        stepRgb = [
          Math.round(baseRgb[0] * (1 - subT) + darkTarget[0] * subT),
          Math.round(baseRgb[1] * (1 - subT) + darkTarget[1] * subT),
          Math.round(baseRgb[2] * (1 - subT) + darkTarget[2] * subT),
        ];
      }
    }

    const hex = rgbToHex(stepRgb[0], stepRgb[1], stepRgb[2]);
    const isBase = idx === midIndex;

    const contrastOnWhite = getWcagContrast(stepRgb, [255, 255, 255]);
    const contrastOnBlack = getWcagContrast(stepRgb, [0, 0, 0]);
    const apcaOnWhite = getApcaContrast(stepRgb, [255, 255, 255]);
    const apcaOnBlack = getApcaContrast(stepRgb, [0, 0, 0]);

    const prefix = tokenPrefix.replace(/-+$/, '');
    const tokenName = `${prefix}-${step}`;

    return {
      step,
      hex,
      rgb: stepRgb,
      contrastOnWhite,
      contrastOnBlack,
      apcaOnWhite,
      apcaOnBlack,
      tokenName,
      isBase,
    };
  });
}

// ----------------------------------------------------------------------------
// 6. Color Blindness Simulation
// ----------------------------------------------------------------------------

export const COLOR_BLINDNESS_MATRICES = {
  normal: '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0',
  protanopia: '0.56667 0.43333 0 0 0  0.55833 0.44167 0 0 0  0 0.24167 0.75833 0 0  0 0 0 1 0',
  deuteranopia: '0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0',
  tritanopia: '0.95 0.05 0 0 0  0 0.43333 0.56667 0 0  0 0.475 0.525 0 0  0 0 0 1 0',
  achromatopsia: '0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0',
};

export function simulateColorBlindness(
  hex: string,
  type: ColorBlindnessType = 'normal'
): string {
  if (type === 'normal') return hex;
  const [r, g, b] = hexToRgb(hex);

  let simR = r, simG = g, simB = b;
  if (type === 'protanopia') {
    simR = 0.56667 * r + 0.43333 * g;
    simG = 0.55833 * r + 0.44167 * g;
    simB = 0.24167 * g + 0.75833 * b;
  } else if (type === 'deuteranopia') {
    simR = 0.625 * r + 0.375 * g;
    simG = 0.7 * r + 0.3 * g;
    simB = 0.3 * g + 0.7 * b;
  } else if (type === 'tritanopia') {
    simR = 0.95 * r + 0.05 * g;
    simG = 0.43333 * g + 0.56667 * b;
    simB = 0.475 * g + 0.525 * b;
  } else if (type === 'achromatopsia') {
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    simR = simG = simB = gray;
  }
  return rgbToHex(simR, simG, simB);
}

// ----------------------------------------------------------------------------
// 7. Pure-Client Canvas Image Dominant Colors Extractor
// ----------------------------------------------------------------------------

export async function extractPaletteFromImage(file: File | Blob): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image data'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(['#10b981', '#3b82f6', '#f59e0b', '#ec4899']);
          return;
        }

        // Limit size for rapid quantization
        const maxDim = 120;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        ctx.drawImage(img, 0, 0, w, h);

        const imgData = ctx.getImageData(0, 0, w, h).data;
        const colorBuckets = new Map<string, { r: number; g: number; b: number; count: number }>();

        for (let i = 0; i < imgData.length; i += 16) {
          const r = imgData[i];
          const g = imgData[i + 1];
          const b = imgData[i + 2];
          const a = imgData[i + 3];

          // Skip transparent or near-black/near-white extremes
          if (a < 128) continue;
          const [hVal, sVal, lVal] = rgbToHsl(r, g, b);
          if (lVal < 5 || lVal > 95) continue;

          // Quantize into 32-level steps
          const qr = Math.round(r / 24) * 24;
          const qg = Math.round(g / 24) * 24;
          const qb = Math.round(b / 24) * 24;
          const key = `${qr},${qg},${qb}`;

          const existing = colorBuckets.get(key);
          if (existing) {
            existing.count++;
          } else {
            colorBuckets.set(key, { r: qr, g: qg, b: qb, count: 1 });
          }
        }

        // Sort by frequency and filter distinct hues
        const sorted = Array.from(colorBuckets.values()).sort((a, b) => b.count - a.count);
        const result: string[] = [];

        for (const item of sorted) {
          const hex = rgbToHex(item.r, item.g, item.b);
          // Check visual distance against already picked colors
          const isDistinct = result.every((existingHex) => {
            const rgbA = hexToRgb(existingHex);
            const dist = Math.hypot(rgbA[0] - item.r, rgbA[1] - item.g, rgbA[2] - item.b);
            return dist > 42;
          });

          if (isDistinct) {
            result.push(hex);
            if (result.length >= 8) break;
          }
        }

        if (result.length === 0) {
          result.push('#10b981', '#3b82f6', '#f59e0b', '#8b5cf6');
        }
        resolve(result);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

// ----------------------------------------------------------------------------
// 8. Design Tokens & Multi-Format Exporters
// ----------------------------------------------------------------------------

export function exportFigmaTokens(steps: ColorStep[], tokenPrefix: string): string {
  const baseName = tokenPrefix.replace(/^--/, '').replace(/-/g, '.');
  const tokens: Record<string, any> = {};

  steps.forEach((s) => {
    tokens[String(s.step)] = {
      $value: s.hex,
      $type: 'color',
      $description: `Contrast on White: ${s.contrastOnWhite}:1, on Black: ${s.contrastOnBlack}:1`,
    };
  });

  const output = {
    [baseName || 'primary']: tokens,
  };
  return JSON.stringify(output, null, 2);
}

export function exportTailwindV3(steps: ColorStep[], tokenPrefix: string): string {
  const key = tokenPrefix.replace(/^--/, '').replace(/-/g, '_');
  const items = steps.map((s) => `      '${s.step}': '${s.hex}',`).join('\n');
  return `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: {\n        '${key}': {\n${items}\n        },\n      },\n    },\n  },\n};`;
}

export function exportTailwindV4(steps: ColorStep[], tokenPrefix: string): string {
  const prefix = tokenPrefix.replace(/^--/, '');
  const items = steps.map((s) => `  --color-${prefix}-${s.step}: ${s.hex};`).join('\n');
  return `/* Tailwind CSS v4 @theme */\n@theme {\n${items}\n}`;
}

export function exportCssVariables(steps: ColorStep[], tokenPrefix: string): string {
  const items = steps.map((s) => `  ${s.tokenName}: ${s.hex};`).join('\n');
  return `:root {\n${items}\n}`;
}

export function exportScss(steps: ColorStep[], tokenPrefix: string): string {
  const prefix = tokenPrefix.replace(/^--/, '$');
  return steps.map((s) => `${prefix}-${s.step}: ${s.hex};`).join('\n');
}

export function exportLess(steps: ColorStep[], tokenPrefix: string): string {
  const prefix = tokenPrefix.replace(/^--/, '@');
  return steps.map((s) => `${prefix}-${s.step}: ${s.hex};`).join('\n');
}

export function exportSvgPalette(
  steps: ColorStep[],
  tokenPrefix: string,
  baseHex: string,
  algorithm: string
): string {
  const width = Math.max(800, steps.length * 100 + 40);
  const cardWidth = Math.floor((width - 40) / steps.length);
  const height = 280;

  const swatchesSvg = steps
    .map((s, idx) => {
      const x = 20 + idx * cardWidth;
      const textColor = s.contrastOnWhite > s.contrastOnBlack ? '#000000' : '#FFFFFF';
      return `
    <g transform="translate(${x}, 70)">
      <rect width="${cardWidth - 6}" height="120" rx="8" fill="${s.hex}" />
      <text x="${(cardWidth - 6) / 2}" y="65" fill="${textColor}" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">${s.step}</text>
      <text x="${(cardWidth - 6) / 2}" y="145" fill="#334155" font-family="monospace" font-size="11" text-anchor="middle">${s.hex.toUpperCase()}</text>
      <text x="${(cardWidth - 6) / 2}" y="162" fill="#64748b" font-family="sans-serif" font-size="10" text-anchor="middle">${s.contrastOnWhite}:1</text>
    </g>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <rect width="${width}" height="${height}" rx="16" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>
  <text x="20" y="36" font-family="sans-serif" font-size="18" font-weight="bold" fill="#0F172A">DevKit Palette Studio - ${tokenPrefix}</text>
  <text x="20" y="54" font-family="sans-serif" font-size="12" fill="#64748B">Base: ${baseHex.toUpperCase()} | Algorithm: ${algorithm.toUpperCase()} | Steps: ${steps.length}</text>
  ${swatchesSvg}
</svg>`;
}

// ----------------------------------------------------------------------------
// 9. Canvas High-Res Image Exporter (PNG)
// ----------------------------------------------------------------------------

export async function renderCanvasPalettePng(
  steps: ColorStep[],
  tokenPrefix: string,
  baseHex: string,
  algorithm: string
): Promise<string> {
  const canvas = document.createElement('canvas');
  const scale = 2; // 2x Retina resolution
  const width = Math.max(900, steps.length * 105 + 48);
  const height = 360;

  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(0, 0, width, height, 16);
  ctx.fill();

  // Subtle Border
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Header Logo & Title
  // 1. Draw Mini DevKit Logo Icon
  const logoX = 24;
  const logoY = 20;
  const logoSize = 36;
  ctx.save();
  ctx.fillStyle = '#10B981';
  ctx.beginPath();
  ctx.roundRect(logoX, logoY, logoSize, logoSize, 9);
  ctx.fill();

  // Mini glyph inside logo
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Left bracket <
  ctx.beginPath();
  ctx.moveTo(logoX + 13, logoY + 11);
  ctx.lineTo(logoX + 7, logoY + 18);
  ctx.lineTo(logoX + 13, logoY + 25);
  ctx.stroke();
  // Center slash /
  ctx.beginPath();
  ctx.moveTo(logoX + 21, logoY + 10);
  ctx.lineTo(logoX + 16, logoY + 26);
  ctx.stroke();
  // Right bracket >
  ctx.beginPath();
  ctx.moveTo(logoX + 23, logoY + 11);
  ctx.lineTo(logoX + 29, logoY + 18);
  ctx.lineTo(logoX + 23, logoY + 25);
  ctx.stroke();
  ctx.restore();

  // 2. Title and metadata aligned to logo
  ctx.fillStyle = '#F8FAFC';
  ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('DevKit Palette Studio', 68, 34);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText(`Prefix: ${tokenPrefix}   ·   Base Color: ${baseHex.toUpperCase()}   ·   Algorithm: ${algorithm.toUpperCase()} (${steps.length} Steps)`, 68, 52);

  // Swatches
  const startX = 24;
  const startY = 80;
  const totalW = width - 48;
  const swatchW = Math.floor((totalW - (steps.length - 1) * 8) / steps.length);
  const swatchH = 160;

  steps.forEach((s, idx) => {
    const x = startX + idx * (swatchW + 8);

    // Swatch box
    ctx.fillStyle = s.hex;
    ctx.beginPath();
    ctx.roundRect(x, startY, swatchW, swatchH, 10);
    ctx.fill();

    // Border
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Step Number inside swatch
    const isDarkBg = s.contrastOnWhite > s.contrastOnBlack;
    ctx.fillStyle = isDarkBg ? '#0F172A' : '#FFFFFF';
    ctx.font = 'bold 13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(s.step), x + swatchW / 2, startY + swatchH / 2 + 5);

    // If base, add tiny dot
    if (s.isBase) {
      ctx.beginPath();
      ctx.arc(x + swatchW / 2, startY + swatchH / 2 + 20, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hex label below
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F1F5F9';
    ctx.font = 'bold 11px "Fira Code", monospace';
    ctx.fillText(s.hex.toUpperCase(), x + swatchW / 2, startY + swatchH + 22);

    // Contrast stats
    ctx.fillStyle = '#64748B';
    ctx.font = '10px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(`${s.contrastOnWhite}:1`, x + swatchW / 2, startY + swatchH + 38);

    // Pass label badge
    const passesAA = s.contrastOnWhite >= 4.5 || s.contrastOnBlack >= 4.5;
    ctx.fillStyle = passesAA ? '#10B981' : '#F59E0B';
    ctx.fillText(passesAA ? 'AA Pass' : 'Low Cont', x + swatchW / 2, startY + swatchH + 52);
  });

  // Footer branding
  ctx.textAlign = 'right';
  ctx.fillStyle = '#475569';
  ctx.font = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('Generated by DevKit (Pure Client-Side Security)', width - 24, height - 16);

  return canvas.toDataURL('image/png');
}
