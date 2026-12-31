import QRCode from 'qrcode';

export type QrBodyShape =
  | 'square'
  | 'dot'
  | 'bubble'
  | 'diamond'
  | 'rounded-bar'
  | 'hex'
  | 'slash'
  | 'sparkle';

export type QrEyeOuterShape = 'square' | 'rounded' | 'circle' | 'leaf';
export type QrEyeInnerShape = 'square' | 'circle' | 'leaf' | 'chamfer';
export type QrFrameStyle = 'none' | 'stamp' | 'corner-fret' | 'dashed-rings';
export type QrFillMode = 'solid' | 'linear' | 'radial' | 'faceted' | 'prism';
export type QrCenterIconType =
  | 'none'
  | 'fingerprint'
  | 'home'
  | 'wallet'
  | 'signal'
  | 'bag'
  | 'globe'
  | 'sparkles'
  | 'custom';

export type QrLogoShape = 'original' | 'rect' | 'rounded' | 'circle';
export type QrTextEffect = 'none' | 'white-bg' | 'stroke' | 'shadow';
export type QrTextPosition = 'center' | 'bottom';
export type QrTextFontKey = 'system' | 'sans' | 'serif' | 'kaiti' | 'heiti' | 'mono';
export type QrSceneStyle =
  | 'none'
  | 'scan-card'
  | 'wechat-card'
  | 'payment-badge'
  | 'wifi-card'
  | 'ticket-stub';

export interface QrLogoOptions {
  shape: QrLogoShape;
  whiteBg: boolean;
  stroke: boolean;
  strokeColor?: string;
  sizeRatio: number; // 0.16 ~ 0.30
}

export interface QrTextConfig {
  content: string;
  position: QrTextPosition;
  effect: QrTextEffect;
  fontFamily: QrTextFontKey;
  fontSize: number; // 12 ~ 64 px (scaled proportionally to output size)
  color: string;
}

export interface QrStyleConfig {
  id: string;
  name: string;
  bodyShape: QrBodyShape;
  eyeOuterShape: QrEyeOuterShape;
  eyeInnerShape: QrEyeInnerShape;
  frameStyle: QrFrameStyle;
  fillMode: QrFillMode;
  colors: string[]; // 1 color for solid, 2-6 for gradients/faceted
  bgColor: string;
  transparentBg?: boolean;
  eyeOuterColor?: string;
  eyeInnerColor?: string;
  centerIcon: QrCenterIconType;
  centerIconBg?: string;
  customLogoUrl?: string;
  logoOptions?: QrLogoOptions;
  foregroundImageUrl?: string;
  backgroundImageUrl?: string;
  backgroundOpacity?: number; // 0.15 ~ 1.0
  rotationDeg?: number; // -180 ~ 180
  outerMarginPx?: number; // 0 ~ 80
  sceneStyle?: QrSceneStyle;
  sceneAccentColor?: string;
  textConfig?: QrTextConfig;
}

export interface QrRenderOptions {
  size: number;
  margin: number;
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
  style: QrStyleConfig;
}

export const DEFAULT_LOGO_OPTIONS: QrLogoOptions = {
  shape: 'circle',
  whiteBg: true,
  stroke: false,
  strokeColor: '#ffffff',
  sizeRatio: 0.22,
};

export const DEFAULT_TEXT_CONFIG: QrTextConfig = {
  content: '',
  position: 'bottom',
  effect: 'none',
  fontFamily: 'system',
  fontSize: 24,
  color: '#0f172a',
};

export const QR_FONT_MAP: Record<QrTextFontKey, { label: string; stack: string }> = {
  system: {
    label: '系统默认',
    stack: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif",
  },
  sans: {
    label: '现代无衬线',
    stack: "'Helvetica Neue', Arial, 'PingFang SC', 'Noto Sans SC', sans-serif",
  },
  serif: {
    label: '典雅衬线',
    stack: "Georgia, 'Songti SC', 'STSong', 'SimSun', serif",
  },
  kaiti: {
    label: '楷体 (KaiTi)',
    stack: "KaiTi, 'KaiTi_GB2312', STKaiti, 'AR PL UKai CN', serif",
  },
  heiti: {
    label: '醒目黑体',
    stack: "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', SimHei, sans-serif",
  },
  mono: {
    label: '等宽代码',
    stack: "'Fira Code', 'JetBrains Mono', ui-monospace, monospace",
  },
};

export const QR_STYLE_PRESETS: QrStyleConfig[] = [
  {
    id: 'classic',
    name: '经典黑白',
    bodyShape: 'square',
    eyeOuterShape: 'square',
    eyeInnerShape: 'square',
    frameStyle: 'none',
    fillMode: 'solid',
    colors: ['#000000'],
    bgColor: '#ffffff',
    centerIcon: 'none',
  },
  {
    id: 'cyan-fingerprint',
    name: '青环圆点',
    bodyShape: 'dot',
    eyeOuterShape: 'circle',
    eyeInnerShape: 'circle',
    frameStyle: 'none',
    fillMode: 'faceted',
    colors: ['#007ea7', '#00a6a6', '#00b4b8', '#0087a8'],
    bgColor: '#ffffff',
    centerIcon: 'fingerprint',
    centerIconBg: '#e53874',
  },
  {
    id: 'chinese-diamond',
    name: '回纹菱格',
    bodyShape: 'diamond',
    eyeOuterShape: 'rounded',
    eyeInnerShape: 'square',
    frameStyle: 'corner-fret',
    fillMode: 'solid',
    colors: ['#0a0a0a'],
    bgColor: '#ffffff',
    centerIcon: 'none',
  },
  {
    id: 'eco-bubble',
    name: '生态气泡',
    bodyShape: 'bubble',
    eyeOuterShape: 'circle',
    eyeInnerShape: 'circle',
    frameStyle: 'none',
    fillMode: 'faceted',
    colors: ['#009e49', '#6ab04c', '#457b6a', '#006f78'],
    bgColor: '#ffffff',
    centerIcon: 'home',
    centerIconBg: '#1dc692',
  },
  {
    id: 'prism-liquid',
    name: '棱彩液态',
    bodyShape: 'rounded-bar',
    eyeOuterShape: 'leaf',
    eyeInnerShape: 'leaf',
    frameStyle: 'dashed-rings',
    fillMode: 'prism',
    colors: ['#00a650', '#589b32', '#2684b3', '#dc5a7d'],
    bgColor: '#ffffff',
    centerIcon: 'none',
  },
  {
    id: 'crimson-pop',
    name: '赤夜波普',
    bodyShape: 'dot',
    eyeOuterShape: 'circle',
    eyeInnerShape: 'square',
    frameStyle: 'none',
    fillMode: 'faceted',
    colors: ['#ff2400', '#e0575a', '#633560', '#9f2a2b', '#1b2638', '#dd8084'],
    bgColor: '#ffffff',
    centerIcon: 'none',
  },
  {
    id: 'amber-bubble',
    name: '炽焰琥珀',
    bodyShape: 'bubble',
    eyeOuterShape: 'rounded',
    eyeInnerShape: 'circle',
    frameStyle: 'none',
    fillMode: 'linear',
    colors: ['#f5a623', '#ea580c', '#c1121f'],
    bgColor: '#ffffff',
    centerIcon: 'none',
  },
  {
    id: 'stamp-classic',
    name: '邮票方格',
    bodyShape: 'square',
    eyeOuterShape: 'square',
    eyeInnerShape: 'square',
    frameStyle: 'stamp',
    fillMode: 'solid',
    colors: ['#1a1a1a'],
    bgColor: '#ffffff',
    centerIcon: 'none',
  },
  {
    id: 'honeycomb-teal',
    name: '蜂巢六边',
    bodyShape: 'hex',
    eyeOuterShape: 'rounded',
    eyeInnerShape: 'square',
    frameStyle: 'none',
    fillMode: 'faceted',
    colors: ['#3cb4ab', '#2d989d', '#1d7876', '#105c55'],
    bgColor: '#ffffff',
    centerIcon: 'wallet',
    centerIconBg: '#1890ff',
  },
  {
    id: 'diagonal-slash',
    name: '斜纹折线',
    bodyShape: 'slash',
    eyeOuterShape: 'rounded',
    eyeInnerShape: 'chamfer',
    frameStyle: 'none',
    fillMode: 'faceted',
    colors: ['#45c1b7', '#2aa2a2', '#177e7e', '#106262'],
    bgColor: '#ffffff',
    centerIcon: 'none',
  },
  {
    id: 'azure-signal',
    name: '曜蓝星点',
    bodyShape: 'dot',
    eyeOuterShape: 'circle',
    eyeInnerShape: 'circle',
    frameStyle: 'none',
    fillMode: 'radial',
    colors: ['#00b4ff', '#005fa3', '#003262'],
    bgColor: '#ffffff',
    eyeOuterColor: '#000000',
    eyeInnerColor: '#00e5ff',
    centerIcon: 'signal',
    centerIconBg: '#e1251b',
  },
  {
    id: 'cobalt-facet',
    name: '深蓝切面',
    bodyShape: 'square',
    eyeOuterShape: 'leaf',
    eyeInnerShape: 'leaf',
    frameStyle: 'none',
    fillMode: 'faceted',
    colors: ['#3373c4', '#1d4da1', '#0f3682', '#265eb3'],
    bgColor: '#ffffff',
    centerIcon: 'none',
  },
  {
    id: 'emerald-dot',
    name: '翡翠渐变',
    bodyShape: 'dot',
    eyeOuterShape: 'rounded',
    eyeInnerShape: 'square',
    frameStyle: 'none',
    fillMode: 'linear',
    colors: ['#0d9488', '#10b981', '#34d399'],
    bgColor: '#ffffff',
    centerIcon: 'none',
  },
  {
    id: 'sunset-dot',
    name: '暖橘波纹',
    bodyShape: 'dot',
    eyeOuterShape: 'rounded',
    eyeInnerShape: 'square',
    frameStyle: 'none',
    fillMode: 'linear',
    colors: ['#f59e0b', '#e65100', '#b71c1c'],
    bgColor: '#ffffff',
    centerIcon: 'bag',
    centerIconBg: '#ff6d00',
  },
  {
    id: 'sparkle-teal',
    name: '星芒碧蓝',
    bodyShape: 'sparkle',
    eyeOuterShape: 'circle',
    eyeInnerShape: 'circle',
    frameStyle: 'none',
    fillMode: 'faceted',
    colors: ['#3fb5b5', '#2a8f9a', '#16706f', '#0d5958'],
    bgColor: '#ffffff',
    centerIcon: 'bag',
    centerIconBg: '#ff6d00',
  },
  {
    id: 'prism-grid',
    name: '棱彩方格',
    bodyShape: 'square',
    eyeOuterShape: 'leaf',
    eyeInnerShape: 'leaf',
    frameStyle: 'dashed-rings',
    fillMode: 'prism',
    colors: ['#00a650', '#589b32', '#2684b3', '#dc5a7d'],
    bgColor: '#ffffff',
    centerIcon: 'none',
  },
  {
    id: 'stamp-capsule',
    name: '邮票胶囊',
    bodyShape: 'rounded-bar',
    eyeOuterShape: 'rounded',
    eyeInnerShape: 'circle',
    frameStyle: 'stamp',
    fillMode: 'solid',
    colors: ['#181818'],
    bgColor: '#ffffff',
    centerIcon: 'none',
  },
];

// Validate color strings strictly to prevent SVG injection
function safeHex(color: string | undefined, fallback = '#000000'): string {
  if (!color) return fallback;
  const trimmed = color.trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeDataImageUrl(url: string | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (/^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

function clamp(num: number, min: number, max: number): number {
  if (!Number.isFinite(num)) return min;
  return Math.min(max, Math.max(min, num));
}

// Deterministic pseudo-random in [0, 1)
function hash2d(r: number, c: number): number {
  let x = (r * 374761393 + c * 668265263) ^ 0x5bf03635;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

function isFinderArea(r: number, c: number, n: number): boolean {
  if (r < 7 && c < 7) return true;
  if (r < 7 && c >= n - 7) return true;
  if (r >= n - 7 && c < 7) return true;
  return false;
}

function isCenterClearZone(
  r: number,
  c: number,
  n: number,
  hasIcon: boolean,
  clearRadius: number,
  centerTextBox: { halfW: number; halfH: number } | null
): boolean {
  const center = (n - 1) / 2;
  if (centerTextBox) {
    if (Math.abs(c - center) <= centerTextBox.halfW && Math.abs(r - center) <= centerTextBox.halfH) {
      return true;
    }
  }
  if (!hasIcon) return false;
  const dist = Math.hypot(r - center, c - center);
  return dist < clearRadius;
}

function roundedRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  tl: number,
  tr: number,
  br: number,
  bl: number
): string {
  return [
    `M${x + tl} ${y}`,
    `H${x + w - tr}`,
    `Q${x + w} ${y} ${x + w} ${y + tr}`,
    `V${y + h - br}`,
    `Q${x + w} ${y + h} ${x + w - br} ${y + h}`,
    `H${x + bl}`,
    `Q${x} ${y + h} ${x} ${y + h - bl}`,
    `V${y + tl}`,
    `Q${x} ${y} ${x + tl} ${y}`,
    'Z',
  ].join(' ');
}

function buildEyePaths(
  ox: number,
  oy: number,
  outerShape: QrEyeOuterShape,
  innerShape: QrEyeInnerShape,
  corner: 'tl' | 'tr' | 'bl'
): { outer: string; inner: string } {
  let outer = '';
  if (outerShape === 'square') {
    outer = `<path d="M${ox} ${oy}h7v7h-7z M${ox + 1} ${oy + 1}v5h5v-5z" fill-rule="evenodd"/>`;
  } else if (outerShape === 'rounded') {
    outer = `<path d="M${ox + 1.2} ${oy}h4.6a1.2 1.2 0 0 1 1.2 1.2v4.6a1.2 1.2 0 0 1 -1.2 1.2h-4.6a1.2 1.2 0 0 1 -1.2 -1.2v-4.6a1.2 1.2 0 0 1 1.2 -1.2z M${ox + 1.7} ${oy + 1}a0.7 0.7 0 0 0 -0.7 0.7v3.6a0.7 0.7 0 0 0 0.7 0.7h3.6a0.7 0.7 0 0 0 0.7 -0.7v-3.6a0.7 0.7 0 0 0 -0.7 -0.7z" fill-rule="evenodd"/>`;
  } else if (outerShape === 'circle') {
    const cx = ox + 3.5;
    const cy = oy + 3.5;
    outer = `<path d="M${cx} ${oy}a3.5 3.5 0 1 0 0.001 0z M${cx} ${oy + 1}a2.5 2.5 0 1 1 -0.001 0z" fill-rule="evenodd"/>`;
  } else {
    const r = corner === 'tl' ? [0.2, 2.2, 2.2, 2.2] : corner === 'tr' ? [2.2, 0.2, 2.2, 2.2] : [2.2, 2.2, 2.2, 0.2];
    const outerD = roundedRectPath(ox, oy, 7, 7, r[0], r[1], r[2], r[3]);
    const ir = r.map((v) => Math.max(0.15, v * 0.65));
    const innerD = roundedRectPath(ox + 1, oy + 1, 5, 5, ir[0], ir[1], ir[2], ir[3]);
    outer = `<path d="${outerD} ${innerD}" fill-rule="evenodd"/>`;
  }

  let inner = '';
  const ix = ox + 2;
  const iy = oy + 2;
  if (innerShape === 'circle') {
    inner = `<circle cx="${ox + 3.5}" cy="${oy + 3.5}" r="1.5"/>`;
  } else if (innerShape === 'leaf') {
    const r = corner === 'tl' ? [0.15, 1.1, 1.1, 1.1] : corner === 'tr' ? [1.1, 0.15, 1.1, 1.1] : [1.1, 1.1, 1.1, 0.15];
    inner = `<path d="${roundedRectPath(ix, iy, 3, 3, r[0], r[1], r[2], r[3])}"/>`;
  } else if (innerShape === 'chamfer') {
    inner = `<path d="M${ix + 0.9} ${iy}h2.1v2.1l-0.9 0.9h-2.1v-2.1z"/>`;
  } else {
    inner =
      outerShape === 'rounded'
        ? `<rect x="${ix}" y="${iy}" width="3" height="3" rx="0.55" ry="0.55"/>`
        : `<rect x="${ix}" y="${iy}" width="3" height="3"/>`;
  }

  return { outer, inner };
}

function buildBodyShapes(
  n: number,
  isDark: (r: number, c: number) => boolean,
  shape: QrBodyShape,
  ox: number,
  oy: number,
  hasIcon: boolean,
  clearRadius: number,
  centerTextBox: { halfW: number; halfH: number } | null
): string {
  const parts: string[] = [];
  const shouldSkip = (r: number, c: number) =>
    isFinderArea(r, c, n) || isCenterClearZone(r, c, n, hasIcon, clearRadius, centerTextBox);

  if (shape === 'rounded-bar') {
    const visited = new Uint8Array(n * n);
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (visited[r * n + c] || shouldSkip(r, c) || !isDark(r, c)) continue;
        let hLen = 1;
        while (c + hLen < n && !visited[r * n + c + hLen] && !shouldSkip(r, c + hLen) && isDark(r, c + hLen)) {
          hLen++;
        }
        if (hLen >= 2) {
          for (let k = 0; k < hLen; k++) visited[r * n + c + k] = 1;
          parts.push(
            `<rect x="${ox + c + 0.08}" y="${oy + r + 0.14}" width="${hLen - 0.16}" height="0.72" rx="0.36" ry="0.36"/>`
          );
          continue;
        }
        let vLen = 1;
        while (r + vLen < n && !visited[(r + vLen) * n + c] && !shouldSkip(r + vLen, c) && isDark(r + vLen, c)) {
          vLen++;
        }
        for (let k = 0; k < vLen; k++) visited[(r + k) * n + c] = 1;
        if (vLen >= 2) {
          parts.push(
            `<rect x="${ox + c + 0.14}" y="${oy + r + 0.08}" width="0.72" height="${vLen - 0.16}" rx="0.36" ry="0.36"/>`
          );
        } else {
          parts.push(`<circle cx="${ox + c + 0.5}" cy="${oy + r + 0.5}" r="0.36"/>`);
        }
      }
    }
    return parts.join('');
  }

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (shouldSkip(r, c) || !isDark(r, c)) continue;
      const cx = ox + c + 0.5;
      const cy = oy + r + 0.5;

      switch (shape) {
        case 'square':
          parts.push(`<rect x="${ox + c}" y="${oy + r}" width="1.015" height="1.015"/>`);
          break;
        case 'dot':
          parts.push(`<circle cx="${cx}" cy="${cy}" r="0.43"/>`);
          break;
        case 'bubble': {
          const right = c + 1 < n && !isFinderArea(r, c + 1, n) && isDark(r, c + 1);
          const down = r + 1 < n && !isFinderArea(r + 1, c, n) && isDark(r + 1, c);
          const diag = r + 1 < n && c + 1 < n && isDark(r + 1, c + 1);
          const h = hash2d(r, c);
          const radius = right && down && diag && h > 0.35 ? 0.63 : (right || down) && h > 0.5 ? 0.52 : 0.36 + h * 0.1;
          parts.push(`<circle cx="${cx}" cy="${cy}" r="${radius.toFixed(3)}"/>`);
          break;
        }
        case 'diamond':
          parts.push(
            `<polygon points="${cx},${oy + r + 0.02} ${ox + c + 0.98},${cy} ${cx},${oy + r + 0.98} ${ox + c + 0.02},${cy}"/>`
          );
          break;
        case 'hex': {
          const rad = 0.59;
          const pts: string[] = [];
          for (let i = 0; i < 6; i++) {
            const ang = (Math.PI / 3) * i - Math.PI / 6;
            pts.push(`${(cx + rad * Math.cos(ang)).toFixed(2)},${(cy + rad * Math.sin(ang)).toFixed(2)}`);
          }
          parts.push(`<polygon points="${pts.join(' ')}"/>`);
          break;
        }
        case 'slash': {
          const dr = r + 1 < n && c + 1 < n && !isFinderArea(r + 1, c + 1, n) && isDark(r + 1, c + 1);
          const dl = r + 1 < n && c - 1 >= 0 && !isFinderArea(r + 1, c - 1, n) && isDark(r + 1, c - 1);
          if (dr) {
            parts.push(
              `<line x1="${cx}" y1="${cy}" x2="${cx + 1}" y2="${cy + 1}" stroke-width="0.54" stroke-linecap="round"/>`
            );
          }
          if (dl) {
            parts.push(
              `<line x1="${cx}" y1="${cy}" x2="${cx - 1}" y2="${cy + 1}" stroke-width="0.54" stroke-linecap="round"/>`
            );
          }
          if (!dr && !dl) {
            parts.push(`<circle cx="${cx}" cy="${cy}" r="0.3"/>`);
          }
          break;
        }
        case 'sparkle': {
          parts.push(`<circle cx="${cx}" cy="${cy}" r="0.46"/>`);
          if (
            r + 1 < n &&
            c + 1 < n &&
            !isFinderArea(r + 1, c + 1, n) &&
            isDark(r + 1, c + 1) &&
            !isDark(r, c + 1) &&
            !isDark(r + 1, c)
          ) {
            const mx = ox + c + 1;
            const my = oy + r + 1;
            parts.push(
              `<path d="M${mx} ${my - 0.52}Q${mx} ${my} ${mx + 0.52} ${my}Q${mx} ${my} ${mx} ${my + 0.52}Q${mx} ${my} ${mx - 0.52} ${my}Q${mx} ${my} ${mx} ${my - 0.52}Z"/>`
            );
          }
          break;
        }
      }
    }
  }

  return parts.join('');
}

function buildFillMarkup(style: QrStyleConfig, total: number, bg: string): string {
  const safeFgUrl = safeDataImageUrl(style.foregroundImageUrl);
  if (safeFgUrl) {
    return `<image href="${safeFgUrl}" x="0" y="0" width="${total}" height="${total}" preserveAspectRatio="xMidYMid slice"/>`;
  }

  const colors = style.colors.map((c) => safeHex(c, '#000000'));
  const c0 = colors[0] || '#000000';
  const c1 = colors[1] || c0;
  const c2 = colors[2] || c1;
  const c3 = colors[3] || c0;

  if (style.fillMode === 'solid') {
    return `<rect x="0" y="0" width="${total}" height="${total}" fill="${c0}"/>`;
  }
  if (style.fillMode === 'linear' || style.fillMode === 'radial') {
    return `<rect x="0" y="0" width="${total}" height="${total}" fill="url(#qr-grad)"/>`;
  }
  if (style.fillMode === 'prism') {
    return [
      `<rect x="0" y="0" width="${total}" height="${total}" fill="${c2}"/>`,
      `<polygon points="0,0 ${total * 0.72},0 0,${total * 0.72}" fill="${c1}"/>`,
      `<polygon points="0,0 ${total * 0.25},0 0,${total * 0.55}" fill="${c0}" opacity="0.65"/>`,
      `<polygon points="${total},${total * 0.26} ${total},${total} ${total * 0.26},${total}" fill="${c3}"/>`,
    ].join('');
  }

  const c4 = colors[4] || c1;
  const c5 = colors[5] || c2;
  return [
    `<rect x="0" y="0" width="${total}" height="${total}" fill="${c0}"/>`,
    `<polygon points="0,0 ${total * 0.62},0 ${total * 0.3},${total * 0.6} 0,${total * 0.45}" fill="${c1}" opacity="0.88"/>`,
    `<polygon points="${total * 0.48},0 ${total},0 ${total},${total * 0.48} ${total * 0.38},${total * 0.58}" fill="${c2}" opacity="0.85"/>`,
    `<polygon points="0,${total * 0.4} ${total * 0.42},${total * 0.35} ${total * 0.55},${total} 0,${total}" fill="${c3}" opacity="0.9"/>`,
    `<polygon points="${total * 0.42},${total * 0.52} ${total},${total * 0.36} ${total},${total} ${total * 0.3},${total}" fill="${c4}" opacity="0.88"/>`,
    `<polygon points="${total * 0.22},${total * 0.72} ${total * 0.85},${total * 0.66} ${total},${total} ${total * 0.1},${total}" fill="${c5}" opacity="0.45"/>`,
    `<rect x="0" y="0" width="${total}" height="${total}" fill="${bg}" opacity="0"/>`,
  ].join('');
}

function buildDefs(style: QrStyleConfig): string {
  const colors = style.colors.map((c) => safeHex(c, '#000000'));
  const parts: string[] = [];

  if (style.fillMode === 'linear') {
    const stops = colors
      .map((col, idx) => {
        const pct = colors.length === 1 ? 0 : (idx / (colors.length - 1)) * 100;
        return `<stop offset="${pct.toFixed(0)}%" stop-color="${col}"/>`;
      })
      .join('');
    parts.push(`<linearGradient id="qr-grad" x1="0%" y1="0%" x2="0%" y2="100%">${stops}</linearGradient>`);
  } else if (style.fillMode === 'radial') {
    const stops = colors
      .map((col, idx) => {
        const pct = colors.length === 1 ? 0 : (idx / (colors.length - 1)) * 100;
        return `<stop offset="${pct.toFixed(0)}%" stop-color="${col}"/>`;
      })
      .join('');
    parts.push(`<radialGradient id="qr-grad" cx="50%" cy="50%" r="68%">${stops}</radialGradient>`);
  }

  if (style.textConfig?.effect === 'shadow') {
    parts.push(
      `<filter id="qr-text-shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="0.35" stdDeviation="0.4" flood-color="#0f172a" flood-opacity="0.32"/></filter>`
    );
  }

  return parts.join('');
}

function buildFrame(frame: QrFrameStyle, total: number, ox: number, oy: number, n: number, bg: string): string {
  if (frame === 'none') return '';

  if (frame === 'stamp') {
    const pad = 1.4;
    const x = ox - pad;
    const y = oy - pad;
    const s = n + pad * 2;
    const notches: string[] = [];
    const step = 1.6;
    const count = Math.floor(s / step);
    const r = 0.42;
    for (let i = 0; i <= count; i++) {
      const p = (i / count) * s;
      notches.push(`<circle cx="${(x + p).toFixed(2)}" cy="${y.toFixed(2)}" r="${r}" fill="${bg}"/>`);
      notches.push(`<circle cx="${(x + p).toFixed(2)}" cy="${(y + s).toFixed(2)}" r="${r}" fill="${bg}"/>`);
      notches.push(`<circle cx="${x.toFixed(2)}" cy="${(y + p).toFixed(2)}" r="${r}" fill="${bg}"/>`);
      notches.push(`<circle cx="${(x + s).toFixed(2)}" cy="${(y + p).toFixed(2)}" r="${r}" fill="${bg}"/>`);
    }
    return [
      `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${s.toFixed(2)}" height="${s.toFixed(2)}" fill="none" stroke="currentColor" stroke-width="1.25"/>`,
      notches.join(''),
    ].join('');
  }

  if (frame === 'corner-fret') {
    const m = 0.7;
    const len = 5.4;
    const t = 0.78;
    return [
      `<path d="M${m} ${m + len}V${m}H${m + len} M${m + 1.4} ${m}V${m + 2.4}H${m + 2.8}V${m + 1.1}H${m + 1.4} M${m} ${m + 2.4}H${m + 1.4}" fill="none" stroke="#0a0a0a" stroke-width="${t}" stroke-linecap="square"/>`,
      `<path d="M${total - m - len} ${m}H${total - m}V${m + len} M${total - m - 1.4} ${m}V${m + 2.4}H${total - m - 2.8}V${m + 1.1}H${total - m - 1.4} M${total - m} ${m + 2.4}H${total - m - 1.4}" fill="none" stroke="#0a0a0a" stroke-width="${t}" stroke-linecap="square"/>`,
      `<path d="M${m} ${total - m - len}V${total - m}H${m + len} M${m + 1.4} ${total - m}V${total - m - 2.4}H${m + 2.8}V${total - m - 1.1}H${m + 1.4} M${m} ${total - m - 2.4}H${m + 1.4}" fill="none" stroke="#0a0a0a" stroke-width="${t}" stroke-linecap="square"/>`,
      `<path d="M${total - m - len} ${total - m}H${total - m}V${total - m - len} M${total - m - 1.4} ${total - m}V${total - m - 2.4}H${total - m - 2.8}V${total - m - 1.1}H${total - m - 1.4} M${total - m} ${total - m - 2.4}H${total - m - 1.4}" fill="none" stroke="#0a0a0a" stroke-width="${t}" stroke-linecap="square"/>`,
    ].join('');
  }

  return '';
}

function buildCenterIcon(style: QrStyleConfig, total: number, n: number): string {
  const icon = style.centerIcon;
  if (icon === 'none') return '';

  const logoOpts: QrLogoOptions = {
    ...DEFAULT_LOGO_OPTIONS,
    ...(style.logoOptions || {}),
  };
  const ratio = clamp(logoOpts.sizeRatio, 0.14, 0.32);
  const side = Math.max(4.8, n * ratio);
  const cx = total / 2;
  const cy = total / 2;
  const x = cx - side / 2;
  const y = cy - side / 2;
  const platePad = 0.56;
  const strokeCol = safeHex(logoOpts.strokeColor, safeHex(style.colors[0], '#0f172a'));

  const buildPlateShape = (padExtra: number, fill: string, strokeAttr = '') => {
    const px = x - padExtra;
    const py = y - padExtra;
    const ps = side + padExtra * 2;
    if (logoOpts.shape === 'circle') {
      return `<circle cx="${cx}" cy="${cy}" r="${(ps / 2).toFixed(2)}" fill="${fill}"${strokeAttr}/>`;
    }
    if (logoOpts.shape === 'rounded') {
      const rx = ps * 0.22;
      return `<rect x="${px.toFixed(2)}" y="${py.toFixed(2)}" width="${ps.toFixed(2)}" height="${ps.toFixed(2)}" rx="${rx.toFixed(2)}" ry="${rx.toFixed(2)}" fill="${fill}"${strokeAttr}/>`;
    }
    return `<rect x="${px.toFixed(2)}" y="${py.toFixed(2)}" width="${ps.toFixed(2)}" height="${ps.toFixed(2)}" fill="${fill}"${strokeAttr}/>`;
  };

  if (icon === 'custom') {
    const safeUrl = safeDataImageUrl(style.customLogoUrl);
    if (!safeUrl) return '';
    const bgPlateColor = safeHex(style.bgColor, '#ffffff');
    const plate = logoOpts.whiteBg
      ? buildPlateShape(platePad, bgPlateColor)
      : '';
    const strokeOverlay = logoOpts.stroke
      ? buildPlateShape(logoOpts.whiteBg ? platePad : 0.12, 'none', ` stroke="${strokeCol}" stroke-width="0.48"`)
      : '';

    const preserve = logoOpts.shape === 'original' ? 'xMidYMid meet' : 'xMidYMid slice';
    let clipDef = '';
    let clipAttr = '';
    if (logoOpts.shape === 'circle') {
      clipDef = `<clipPath id="qr-logo-clip"><circle cx="${cx}" cy="${cy}" r="${(side / 2).toFixed(2)}"/></clipPath>`;
      clipAttr = ' clip-path="url(#qr-logo-clip)"';
    } else if (logoOpts.shape === 'rounded') {
      const rx = side * 0.22;
      clipDef = `<clipPath id="qr-logo-clip"><rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${side.toFixed(2)}" height="${side.toFixed(2)}" rx="${rx.toFixed(2)}" ry="${rx.toFixed(2)}"/></clipPath>`;
      clipAttr = ' clip-path="url(#qr-logo-clip)"';
    }

    return [
      plate,
      clipDef,
      `<image href="${safeUrl}" x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${side.toFixed(2)}" height="${side.toFixed(2)}" preserveAspectRatio="${preserve}"${clipAttr}/>`,
      strokeOverlay,
    ].join('');
  }

  const r = side / 2;
  const badgeColor = safeHex(style.centerIconBg, safeHex(style.colors[0], '#06b6d4'));
  const iconScale = (r * 1.15) / 24;
  const tx = cx - 12 * iconScale;
  const ty = cy - 12 * iconScale;

  let glyph = '';
  switch (icon) {
    case 'fingerprint':
      glyph = `<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/><path d="M14 13.12c0 2.38 0 6.38-1 8.88"/><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/><path d="M2 12a10 10 0 0 1 18-6"/><path d="M2 16h.01"/><path d="M21.8 16c.2-2 .131-5.354 0-6"/><path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"/><path d="M8.65 22c.21-.66.45-1.32.57-2"/><path d="M9 6.8a6 6 0 0 1 9 5.2v2"/></g>`;
      break;
    case 'home':
      glyph = `<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" fill="#fff"/>`;
      break;
    case 'wallet':
      glyph = `<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H19a1 1 0 0 1 1 1v3h-4.5a3 3 0 0 0 0 6H20v3a1 1 0 0 1-1 1H6.5A2.5 2.5 0 0 1 4 16.5z" fill="#fff"/><circle cx="15.8" cy="12" r="1.4" fill="${badgeColor}"/>`;
      break;
    case 'signal':
      glyph = `<g fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2a6 6 0 0 1 0-8.4"/><circle cx="12" cy="12" r="2" fill="#fff" stroke="none"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4"/><path d="M19.1 4.9c3.9 3.9 3.9 10.3 0 14.2"/></g>`;
      break;
    case 'bag':
      glyph = `<path d="M6 8h12l1 12H5L6 8z" fill="#fff"/><path d="M9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
      break;
    case 'globe':
      glyph = `<g fill="none" stroke="#fff" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18"/></g>`;
      break;
    case 'sparkles':
      glyph = `<path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9L12 3z" fill="#fff"/>`;
      break;
  }

  const plate = logoOpts.whiteBg ? buildPlateShape(platePad, safeHex(style.bgColor, '#ffffff')) : '';
  const strokeOverlay = logoOpts.stroke
    ? buildPlateShape(logoOpts.whiteBg ? platePad : 0.14, 'none', ` stroke="${strokeCol}" stroke-width="0.48"`)
    : '';
  const badgeShape = buildPlateShape(0, badgeColor);

  return [
    plate,
    badgeShape,
    `<g transform="translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${iconScale.toFixed(4)})">${glyph}</g>`,
    strokeOverlay,
  ].join('');
}

function estimateTextWidthUnits(text: string, fontSizeUnits: number): number {
  let width = 0;
  for (const ch of text) {
    width += ch.charCodeAt(0) > 127 ? fontSizeUnits * 1.02 : fontSizeUnits * 0.58;
  }
  return width;
}

function buildTextElement(
  textConfig: QrTextConfig,
  cx: number,
  cy: number,
  fontSizeUnits: number,
  bgFill: string
): string {
  const safeContent = escapeXml(textConfig.content.trim());
  if (!safeContent) return '';

  const fontDef = QR_FONT_MAP[textConfig.fontFamily] || QR_FONT_MAP.system;
  const fill = safeHex(textConfig.color, '#0f172a');
  const tw = estimateTextWidthUnits(textConfig.content.trim(), fontSizeUnits);

  const platePadX = fontSizeUnits * 0.55;
  const platePadY = fontSizeUnits * 0.3;
  const plateMarkup =
    textConfig.effect === 'white-bg'
      ? `<rect x="${(cx - tw / 2 - platePadX).toFixed(2)}" y="${(cy - fontSizeUnits / 2 - platePadY).toFixed(2)}" width="${(tw + platePadX * 2).toFixed(2)}" height="${(fontSizeUnits + platePadY * 2).toFixed(2)}" rx="${(fontSizeUnits * 0.35).toFixed(2)}" fill="${bgFill}" opacity="0.96"/>`
      : '';

  const strokeAttrs =
    textConfig.effect === 'stroke'
      ? ` stroke="#ffffff" stroke-width="${(fontSizeUnits * 0.22).toFixed(2)}" paint-order="stroke fill" stroke-linejoin="round"`
      : '';
  const filterAttr = textConfig.effect === 'shadow' ? ` filter="url(#qr-text-shadow)"` : '';

  return [
    plateMarkup,
    `<text x="${cx.toFixed(2)}" y="${cy.toFixed(2)}" text-anchor="middle" dominant-baseline="central" font-family="${fontDef.stack}" font-size="${fontSizeUnits.toFixed(2)}" font-weight="600" fill="${fill}"${strokeAttrs}${filterAttr}>${safeContent}</text>`,
  ].join('');
}

export function getSvgAspectRatio(svg: string): number {
  const match = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  if (!match) return 1;
  const w = Number(match[1]);
  const h = Number(match[2]);
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return 1;
  return w / h;
}

export function renderQrToSvgString(payload: string, options: QrRenderOptions): string {
  const { size, margin, errorCorrectionLevel, style } = options;
  const effectivePayload = payload || 'https://github.com';
  const qr = QRCode.create(effectivePayload, { errorCorrectionLevel });
  const n = qr.modules.size;
  const data = qr.modules.data;
  const isDark = (r: number, c: number) => data[r * n + c] === 1;

  const extraFramePad =
    style.frameStyle === 'stamp'
      ? 2.4
      : style.frameStyle === 'dashed-rings'
      ? 3.1
      : style.frameStyle === 'corner-fret'
      ? 2.6
      : 0;
  const pad = Math.max(1, margin) + extraFramePad;
  const baseTotal = n + pad * 2;
  const bg = safeHex(style.bgColor, '#ffffff');
  const transparentBg = Boolean(style.transparentBg);
  const safeBgImg = safeDataImageUrl(style.backgroundImageUrl);
  const bgOpacity = clamp(style.backgroundOpacity ?? 0.85, 0.15, 1);

  const logoOpts: QrLogoOptions = { ...DEFAULT_LOGO_OPTIONS, ...(style.logoOptions || {}) };
  const hasIcon =
    style.centerIcon !== 'none' &&
    (style.centerIcon !== 'custom' || Boolean(safeDataImageUrl(style.customLogoUrl)));
  const clearRadius = Math.max(2.6, (n * clamp(logoOpts.sizeRatio, 0.14, 0.32)) / 2 + 0.35);

  const textConfig: QrTextConfig = { ...DEFAULT_TEXT_CONFIG, ...(style.textConfig || {}) };
  const hasText = Boolean(textConfig.content.trim());
  const isCenterText = hasText && textConfig.position === 'center';
  const isBottomText = hasText && textConfig.position === 'bottom';

  // Proportional font size in SVG module units
  const textUnits = (clamp(textConfig.fontSize, 12, 64) / 256) * baseTotal;
  const centerTextBox = isCenterText
    ? {
        halfW: Math.min(n * 0.34, estimateTextWidthUnits(textConfig.content.trim(), textUnits) / 2 + 0.9),
        halfH: Math.min(n * 0.18, textUnits * 0.72),
      }
    : null;

  const bodyShapes = buildBodyShapes(
    n,
    isDark,
    style.bodyShape,
    pad,
    pad,
    hasIcon,
    clearRadius,
    centerTextBox
  );
  const tl = buildEyePaths(pad, pad, style.eyeOuterShape, style.eyeInnerShape, 'tl');
  const tr = buildEyePaths(pad + n - 7, pad, style.eyeOuterShape, style.eyeInnerShape, 'tr');
  const bl = buildEyePaths(pad, pad + n - 7, style.eyeOuterShape, style.eyeInnerShape, 'bl');

  const customOuter = style.eyeOuterColor ? safeHex(style.eyeOuterColor) : null;
  const customInner = style.eyeInnerColor ? safeHex(style.eyeInnerColor) : null;

  const bodyMaskGroup =
    style.bodyShape === 'slash'
      ? `<g fill="white" stroke="white">${bodyShapes}</g>`
      : `<g fill="white">${bodyShapes}</g>`;

  const eyeMaskContent = [
    !customOuter ? tl.outer + tr.outer + bl.outer : '',
    !customInner ? tl.inner + tr.inner + bl.inner : '',
  ].join('');

  const frameMaskPart =
    style.frameStyle === 'dashed-rings'
      ? [
          `<rect x="1.05" y="1.05" width="${baseTotal - 2.1}" height="${baseTotal - 2.1}" fill="none" stroke="white" stroke-width="0.38"/>`,
          `<rect x="2.05" y="2.05" width="${baseTotal - 4.1}" height="${baseTotal - 4.1}" fill="none" stroke="white" stroke-width="0.22" stroke-dasharray="0.9 0.7"/>`,
          `<circle cx="1.05" cy="1.05" r="0.72" fill="black" stroke="white" stroke-width="0.4"/>`,
          `<circle cx="${baseTotal - 1.05}" cy="1.05" r="0.72" fill="black" stroke="white" stroke-width="0.4"/>`,
          `<circle cx="1.05" cy="${baseTotal - 1.05}" r="0.72" fill="black" stroke="white" stroke-width="0.4"/>`,
          `<circle cx="${baseTotal - 1.05}" cy="${baseTotal - 1.05}" r="0.72" fill="black" stroke="white" stroke-width="0.4"/>`,
        ].join('')
      : '';

  const defs = buildDefs({ ...style, textConfig });
  const fillLayer = buildFillMarkup(style, baseTotal, bg);

  const stampFrame =
    style.frameStyle === 'stamp'
      ? buildFrame('stamp', baseTotal, pad, pad, n, bg).replace(
          'currentColor',
          safeHex(style.colors[0], '#1a1a1a')
        )
      : '';
  const cornerFretFrame =
    style.frameStyle === 'corner-fret' ? buildFrame('corner-fret', baseTotal, pad, pad, n, bg) : '';

  const customEyeOverlay = [
    customOuter ? `<g fill="${customOuter}">${tl.outer}${tr.outer}${bl.outer}</g>` : '',
    customInner ? `<g fill="${customInner}">${tl.inner}${tr.inner}${bl.inner}</g>` : '',
  ].join('');

  const centerBadge = buildCenterIcon(style, baseTotal, n);
  const centerTextMarkup = isCenterText
    ? buildTextElement(textConfig, baseTotal / 2, baseTotal / 2, textUnits, bg)
    : '';

  // Inner QR core (possibly rotated without clipping)
  const rotation = clamp(style.rotationDeg ?? 0, -180, 180);
  const rad = (rotation * Math.PI) / 180;
  const rotScale = rotation === 0 ? 1 : Math.abs(Math.cos(rad)) + Math.abs(Math.sin(rad));
  const qrBoxSize = baseTotal * rotScale;
  const qrOffset = (qrBoxSize - baseTotal) / 2;

  const qrCoreContent = [
    `<g mask="url(#qr-mask)">${fillLayer}</g>`,
    stampFrame,
    cornerFretFrame,
    customEyeOverlay,
    centerBadge,
    centerTextMarkup,
  ].join('');

  const rotatedCore =
    rotation !== 0
      ? `<g transform="translate(${qrOffset.toFixed(2)}, ${qrOffset.toFixed(2)}) rotate(${rotation.toFixed(1)}, ${(baseTotal / 2).toFixed(2)}, ${(baseTotal / 2).toFixed(2)})">${qrCoreContent}</g>`
      : qrCoreContent;

  // Scene card wrapper & bottom caption
  const scene = style.sceneStyle || 'none';
  const accent = safeHex(style.sceneAccentColor, safeHex(style.colors[0], '#0f172a'));
  const outerMarginUnits = (clamp(style.outerMarginPx ?? 0, 0, 80) / 256) * baseTotal;

  let cardPadSide = 0;
  let cardPadTop = 0;
  let cardPadBottom = 0;
  if (scene === 'scan-card' || scene === 'wechat-card' || scene === 'wifi-card') {
    cardPadSide = 2.6;
    cardPadTop = scene === 'wechat-card' ? 3.8 : 2.6;
    cardPadBottom = isBottomText ? Math.max(4.6, textUnits * 1.9) : 2.4;
  } else if (scene === 'payment-badge') {
    cardPadSide = 2.8;
    cardPadTop = 5.4;
    cardPadBottom = isBottomText ? Math.max(5.0, textUnits * 2.0) : 2.6;
  } else if (scene === 'ticket-stub') {
    cardPadSide = 2.6;
    cardPadTop = 2.4;
    cardPadBottom = isBottomText ? Math.max(5.4, textUnits * 2.1) : 3.6;
  } else if (isBottomText) {
    cardPadBottom = Math.max(3.6, textUnits * 1.75);
  }

  const cardW = qrBoxSize + cardPadSide * 2;
  const cardH = qrBoxSize + cardPadTop + cardPadBottom;
  const finalW = cardW + outerMarginUnits * 2;
  const finalH = cardH + outerMarginUnits * 2;
  const outWidth = Math.round(size);
  const outHeight = Math.round(size * (finalH / finalW));

  const cardX = outerMarginUnits;
  const cardY = outerMarginUnits;
  const qrX = cardX + cardPadSide;
  const qrY = cardY + cardPadTop;

  const sceneBgBase = transparentBg
    ? ''
    : `<rect x="0" y="0" width="${finalW.toFixed(2)}" height="${finalH.toFixed(2)}" fill="${scene !== 'none' ? '#f8fafc' : bg}"/>`;
  const bgImageMarkup = safeBgImg
    ? `<image href="${safeBgImg}" x="0" y="0" width="${finalW.toFixed(2)}" height="${finalH.toFixed(2)}" preserveAspectRatio="xMidYMid slice" opacity="${bgOpacity.toFixed(2)}"/>`
    : '';

  let sceneChrome = '';
  if (scene === 'scan-card') {
    sceneChrome = [
      `<rect x="${cardX.toFixed(2)}" y="${cardY.toFixed(2)}" width="${cardW.toFixed(2)}" height="${cardH.toFixed(2)}" rx="2.8" fill="${transparentBg ? 'none' : '#ffffff'}" stroke="${accent}" stroke-width="0.32" stroke-opacity="0.28"/>`,
    ].join('');
  } else if (scene === 'wechat-card') {
    const pillW = Math.min(cardW * 0.42, 12);
    sceneChrome = [
      `<rect x="${cardX.toFixed(2)}" y="${cardY.toFixed(2)}" width="${cardW.toFixed(2)}" height="${cardH.toFixed(2)}" rx="3.2" fill="${transparentBg ? 'none' : '#ffffff'}" stroke="${accent}" stroke-width="0.4" stroke-opacity="0.35"/>`,
      `<rect x="${(cardX + (cardW - pillW) / 2).toFixed(2)}" y="${(cardY + 1.3).toFixed(2)}" width="${pillW.toFixed(2)}" height="1.1" rx="0.55" fill="${accent}" opacity="0.88"/>`,
    ].join('');
  } else if (scene === 'payment-badge') {
    sceneChrome = [
      `<rect x="${cardX.toFixed(2)}" y="${cardY.toFixed(2)}" width="${cardW.toFixed(2)}" height="${cardH.toFixed(2)}" rx="3" fill="${transparentBg ? 'none' : '#ffffff'}" stroke="${accent}" stroke-width="0.42" stroke-opacity="0.35"/>`,
      `<path d="${roundedRectPath(cardX, cardY, cardW, 4.1, 3, 3, 0, 0)}" fill="${accent}"/>`,
      `<circle cx="${(cardX + cardW / 2 - 2.4).toFixed(2)}" cy="${(cardY + 2.05).toFixed(2)}" r="0.55" fill="#ffffff" opacity="0.9"/>`,
      `<rect x="${(cardX + cardW / 2 - 1.2).toFixed(2)}" y="${(cardY + 1.6).toFixed(2)}" width="4.4" height="0.9" rx="0.45" fill="#ffffff" opacity="0.92"/>`,
    ].join('');
  } else if (scene === 'wifi-card') {
    sceneChrome = [
      `<rect x="${cardX.toFixed(2)}" y="${cardY.toFixed(2)}" width="${cardW.toFixed(2)}" height="${cardH.toFixed(2)}" rx="3" fill="${transparentBg ? 'none' : '#ffffff'}" stroke="${accent}" stroke-width="0.65"/>`,
      `<rect x="${(cardX + 0.9).toFixed(2)}" y="${(cardY + 0.9).toFixed(2)}" width="${(cardW - 1.8).toFixed(2)}" height="${(cardH - 1.8).toFixed(2)}" rx="2.3" fill="none" stroke="${accent}" stroke-width="0.18" stroke-dasharray="1.1 0.8" opacity="0.6"/>`,
    ].join('');
  } else if (scene === 'ticket-stub') {
    const lineY = qrY + qrBoxSize + 0.7;
    sceneChrome = [
      `<rect x="${cardX.toFixed(2)}" y="${cardY.toFixed(2)}" width="${cardW.toFixed(2)}" height="${cardH.toFixed(2)}" rx="2.4" fill="${transparentBg ? 'none' : '#ffffff'}" stroke="${accent}" stroke-width="0.45" stroke-opacity="0.45"/>`,
      `<line x1="${(cardX + 1.8).toFixed(2)}" y1="${lineY.toFixed(2)}" x2="${(cardX + cardW - 1.8).toFixed(2)}" y2="${lineY.toFixed(2)}" stroke="${accent}" stroke-width="0.28" stroke-dasharray="0.95 0.75" opacity="0.55"/>`,
      `<circle cx="${cardX.toFixed(2)}" cy="${lineY.toFixed(2)}" r="1.25" fill="${transparentBg ? '#f8fafc' : '#f1f5f9'}"/>`,
      `<circle cx="${(cardX + cardW).toFixed(2)}" cy="${lineY.toFixed(2)}" r="1.25" fill="${transparentBg ? '#f8fafc' : '#f1f5f9'}"/>`,
    ].join('');
  }

  const bottomTextMarkup = isBottomText
    ? buildTextElement(
        textConfig,
        cardX + cardW / 2,
        qrY + qrBoxSize + cardPadBottom / 2 + (scene === 'ticket-stub' ? 0.4 : 0),
        textUnits,
        bg
      )
    : '';

  // Inner QR background plate when there is a background image and scene === 'none' and not transparent
  const qrPlate =
    safeBgImg && !transparentBg && scene === 'none'
      ? `<rect x="${qrX.toFixed(2)}" y="${qrY.toFixed(2)}" width="${qrBoxSize.toFixed(2)}" height="${qrBoxSize.toFixed(2)}" rx="1.6" fill="${bg}" opacity="0.18"/>`
      : '';

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${finalW.toFixed(2)} ${finalH.toFixed(2)}" width="${outWidth}" height="${outHeight}" shape-rendering="geometricPrecision">`,
    `<defs>`,
    defs,
    `<mask id="qr-mask">`,
    `<rect x="0" y="0" width="${baseTotal}" height="${baseTotal}" fill="black"/>`,
    bodyMaskGroup,
    `<g fill="white">${eyeMaskContent}</g>`,
    frameMaskPart,
    `</mask>`,
    `</defs>`,
    sceneBgBase,
    bgImageMarkup,
    sceneChrome,
    qrPlate,
    `<g transform="translate(${qrX.toFixed(2)}, ${qrY.toFixed(2)})">${rotatedCore}</g>`,
    bottomTextMarkup,
    `</svg>`,
  ].join('');
}

export function svgStringToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export async function svgStringToPngBlob(svg: string, size: number): Promise<Blob> {
  const aspect = getSvgAspectRatio(svg);
  const dataUrl = svgStringToDataUrl(svg);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Failed to render SVG to PNG'));
    el.src = dataUrl;
  });

  const scale = Math.max(2, Math.min(4, Math.round(1024 / Math.max(size, 128))));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(size * scale);
  canvas.height = Math.round((size / aspect) * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not supported in this browser');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to export PNG'));
    }, 'image/png');
  });
}

export async function svgStringToPngDataUrl(svg: string, size: number): Promise<string> {
  const aspect = getSvgAspectRatio(svg);
  const dataUrl = svgStringToDataUrl(svg);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Failed to render QR code'));
    el.src = dataUrl;
  });

  const scale = Math.max(2, Math.min(3, Math.round(768 / Math.max(size, 128))));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(size * scale);
  canvas.height = Math.round((size / aspect) * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not supported in this browser');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/png');
}
