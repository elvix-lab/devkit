import type { QRCode as JsQRResult } from 'jsqr';

type JsQRFn = typeof import('jsqr').default;

export type DecodedQrKind =
  | 'url'
  | 'wifi'
  | 'vcard'
  | 'email'
  | 'sms'
  | 'tel'
  | 'geo'
  | 'json'
  | 'text';

export interface ParsedQrField {
  label: string;
  value: string;
  copyable?: boolean;
}

export interface ParsedQrPayload {
  kind: DecodedQrKind;
  kindLabel: string;
  rawText: string;
  safeUrl?: string;
  fields?: ParsedQrField[];
  formattedJson?: string;
}

export interface QrLocationPoints {
  topLeft: { x: number; y: number };
  topRight: { x: number; y: number };
  bottomRight: { x: number; y: number };
  bottomLeft: { x: number; y: number };
}

export interface QrDecodeResult {
  rawText: string;
  parsed: ParsedQrPayload;
  imageWidth: number;
  imageHeight: number;
  previewUrl: string;
  fileName: string;
  fileSize: number;
  location?: QrLocationPoints;
}

function unescapeWifiValue(val: string): string {
  return val.replace(/\\([\\;,:"])/g, '$1');
}

export function parseQrPayload(rawText: string): ParsedQrPayload {
  const trimmed = rawText.trim();

  // 1. URL (http / https)
  if (/^https?:\/\/\S+$/i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return {
          kind: 'url',
          kindLabel: 'URL 网址链接',
          rawText,
          safeUrl: parsed.href,
        };
      }
    } catch {
      // fall through
    }
  }

  // Domain without scheme like www.example.com
  if (/^www\.[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+([/?#]\S*)?$/i.test(trimmed)) {
    try {
      const parsed = new URL(`https://${trimmed}`);
      return {
        kind: 'url',
        kindLabel: 'URL 网址链接',
        rawText,
        safeUrl: parsed.href,
      };
    } catch {
      // fall through
    }
  }

  // 2. Wi-Fi
  if (/^WIFI:/i.test(trimmed)) {
    const body = trimmed.slice(5);
    const extractTag = (tag: string): string => {
      const regex = new RegExp(`(?:^|(?<!\\\\);)${tag}:((?:\\\\.|[^;])*)`, 'i');
      const m = body.match(regex);
      return m ? unescapeWifiValue(m[1]) : '';
    };
    const ssid = extractTag('S');
    const password = extractTag('P');
    const security = extractTag('T') || 'nopass';
    const hidden = extractTag('H').toLowerCase() === 'true';

    const fields: ParsedQrField[] = [
      { label: '网络名称 (SSID)', value: ssid || '(未命名)', copyable: true },
      { label: '连接密码', value: password || '(无密码)', copyable: Boolean(password) },
      {
        label: '加密方式',
        value: security === 'nopass' ? '开放网络 (无密码)' : security.toUpperCase(),
      },
      { label: '隐藏网络', value: hidden ? '是' : '否' },
    ];

    return {
      kind: 'wifi',
      kindLabel: 'Wi-Fi 配网信息',
      rawText,
      fields,
    };
  }

  // 3. vCard
  if (/^BEGIN:VCARD/i.test(trimmed)) {
    const lines = trimmed.split(/\r?\n/);
    const getProp = (prefix: string) => {
      const line = lines.find((l) => l.toUpperCase().startsWith(prefix.toUpperCase()));
      if (!line) return '';
      const idx = line.indexOf(':');
      return idx !== -1 ? line.slice(idx + 1).trim() : '';
    };
    const fn = getProp('FN:') || getProp('N:').replace(/;/g, ' ').trim();
    const org = getProp('ORG');
    const title = getProp('TITLE');
    const tel = getProp('TEL');
    const email = getProp('EMAIL');
    const url = getProp('URL');

    const fields: ParsedQrField[] = [];
    if (fn) fields.push({ label: '姓名', value: fn, copyable: true });
    if (tel) fields.push({ label: '电话', value: tel, copyable: true });
    if (email) fields.push({ label: '邮箱', value: email, copyable: true });
    if (org) fields.push({ label: '公司/组织', value: org, copyable: true });
    if (title) fields.push({ label: '职务', value: title });
    if (url) fields.push({ label: '主页', value: url, copyable: true });

    return {
      kind: 'vcard',
      kindLabel: '电子名片 (vCard)',
      rawText,
      fields,
    };
  }

  // 4. Email
  if (/^mailto:/i.test(trimmed)) {
    try {
      const u = new URL(trimmed);
      const to = u.pathname;
      const subject = u.searchParams.get('subject') || '';
      const body = u.searchParams.get('body') || '';
      const fields: ParsedQrField[] = [{ label: '收件人', value: to, copyable: true }];
      if (subject) fields.push({ label: '邮件主题', value: subject, copyable: true });
      if (body) fields.push({ label: '邮件正文', value: body, copyable: true });
      return {
        kind: 'email',
        kindLabel: '电子邮件 (Mailto)',
        rawText,
        fields,
      };
    } catch {
      // fall through
    }
  }

  // 5. SMS
  if (/^smsto:/i.test(trimmed) || /^sms:/i.test(trimmed)) {
    const withoutScheme = trimmed.replace(/^sms(?:to)?:/i, '');
    const colonIdx = withoutScheme.indexOf(':');
    const phone = colonIdx !== -1 ? withoutScheme.slice(0, colonIdx) : withoutScheme;
    const message = colonIdx !== -1 ? withoutScheme.slice(colonIdx + 1) : '';
    const fields: ParsedQrField[] = [{ label: '接收号码', value: phone, copyable: true }];
    if (message) fields.push({ label: '短信内容', value: message, copyable: true });
    return {
      kind: 'sms',
      kindLabel: '短信快捷发送',
      rawText,
      fields,
    };
  }

  // 6. Tel
  if (/^tel:/i.test(trimmed)) {
    const phone = trimmed.slice(4);
    return {
      kind: 'tel',
      kindLabel: '电话直拨号码',
      rawText,
      fields: [{ label: '电话号码', value: phone, copyable: true }],
    };
  }

  // 7. Geo
  if (/^geo:/i.test(trimmed)) {
    const coords = trimmed.slice(4).split('?')[0].split(',');
    const fields: ParsedQrField[] = [];
    if (coords[0]) fields.push({ label: '纬度 (Lat)', value: coords[0], copyable: true });
    if (coords[1]) fields.push({ label: '经度 (Lng)', value: coords[1], copyable: true });
    return {
      kind: 'geo',
      kindLabel: '地理坐标定位',
      rawText,
      fields,
    };
  }

  // 8. JSON
  if (
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    try {
      const obj = JSON.parse(trimmed);
      return {
        kind: 'json',
        kindLabel: 'JSON 结构化数据',
        rawText,
        formattedJson: JSON.stringify(obj, null, 2),
      };
    } catch {
      // fall through
    }
  }

  // 9. Plain Text
  return {
    kind: 'text',
    kindLabel: '纯文本内容',
    rawText,
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('无法读取图片，请确认文件为有效的图片格式'));
    img.src = src;
  });
}

function tryJsQrOnCanvas(
  jsQR: JsQRFn,
  img: HTMLImageElement,
  targetW: number,
  targetH: number,
  padding: number,
  highContrast: boolean
): { result: JsQRResult; scaleX: number; scaleY: number; padding: number } | null {
  const canvas = document.createElement('canvas');
  canvas.width = targetW + padding * 2;
  canvas.height = targetH + padding * 2;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = targetW >= img.naturalWidth;
  ctx.drawImage(img, padding, padding, targetW, targetH);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

  if (highContrast) {
    const d = imageData.data;
    // Compute luminance & boost contrast around adaptive midpoint
    let minL = 255;
    let maxL = 0;
    for (let i = 0; i < d.length; i += 4) {
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      if (lum < minL) minL = lum;
      if (lum > maxL) maxL = lum;
    }
    const threshold = (minL + maxL) * 0.5;
    for (let i = 0; i < d.length; i += 4) {
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const v = lum > threshold ? 255 : 0;
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 255;
    }
  }

  const decoded = jsQR(imageData.data, canvas.width, canvas.height, {
    inversionAttempts: 'attemptBoth',
  });

  if (!decoded) return null;

  return {
    result: decoded,
    scaleX: img.naturalWidth / targetW,
    scaleY: img.naturalHeight / targetH,
    padding,
  };
}

function mapLocation(
  loc: JsQRResult['location'],
  scaleX: number,
  scaleY: number,
  padding: number
): QrLocationPoints {
  const mapPt = (pt: { x: number; y: number }) => ({
    x: (pt.x - padding) * scaleX,
    y: (pt.y - padding) * scaleY,
  });
  return {
    topLeft: mapPt(loc.topLeftCorner),
    topRight: mapPt(loc.topRightCorner),
    bottomRight: mapPt(loc.bottomRightCorner),
    bottomLeft: mapPt(loc.bottomLeftCorner),
  };
}

export async function decodeQrFromImageSource(
  src: string,
  fileName: string,
  fileSize: number
): Promise<QrDecodeResult> {
  const img = await loadImage(src);
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;

  if (!w || !h) {
    throw new Error('图片尺寸无效，无法进行二维码识别');
  }

  const maxSide = Math.max(w, h);
  const attempts: Array<{ tw: number; th: number; pad: number; hc: boolean }> = [
    // 1. Original size with quiet-zone white border (crucial for tightly cropped screenshots)
    { tw: w, th: h, pad: 24, hc: false },
    // 2. Original size without padding
    { tw: w, th: h, pad: 0, hc: false },
  ];

  // 3. Downscale high-res photos for clearer finder pattern matching
  if (maxSide > 1000) {
    const ratio = 1000 / maxSide;
    attempts.push({ tw: Math.round(w * ratio), th: Math.round(h * ratio), pad: 24, hc: false });
  }
  if (maxSide > 600) {
    const ratio = 600 / maxSide;
    attempts.push({ tw: Math.round(w * ratio), th: Math.round(h * ratio), pad: 20, hc: false });
  }
  // 4. Upscale tiny QR thumbnails
  if (maxSide < 240) {
    const ratio = Math.ceil(360 / maxSide);
    attempts.push({ tw: w * ratio, th: h * ratio, pad: 24, hc: false });
  }
  // 5. High-contrast binarized passes for colored / stylized / low-contrast QR codes
  attempts.push({ tw: w, th: h, pad: 24, hc: true });
  if (maxSide > 800) {
    const ratio = 800 / maxSide;
    attempts.push({ tw: Math.round(w * ratio), th: Math.round(h * ratio), pad: 24, hc: true });
  }

  const { default: jsQR } = await import('jsqr');

  for (const attempt of attempts) {
    const hit = tryJsQrOnCanvas(jsQR, img, attempt.tw, attempt.th, attempt.pad, attempt.hc);
    if (hit && hit.result.data) {
      return {
        rawText: hit.result.data,
        parsed: parseQrPayload(hit.result.data),
        imageWidth: w,
        imageHeight: h,
        previewUrl: src,
        fileName,
        fileSize,
        location: mapLocation(hit.result.location, hit.scaleX, hit.scaleY, hit.padding),
      };
    }
  }

  // 6. Native BarcodeDetector fallback (handles rotated/skewed photos in Chromium browsers)
  if (typeof window !== 'undefined' && 'BarcodeDetector' in window) {
    try {
      const Detector = (window as unknown as {
        BarcodeDetector: new (opts?: { formats?: string[] }) => {
          detect: (img: HTMLImageElement) => Promise<Array<{ rawValue?: string }>>;
        };
      }).BarcodeDetector;
      const detector = new Detector({ formats: ['qr_code'] });
      const barcodes = await detector.detect(img);
      const firstValid = barcodes.find((b) => Boolean(b.rawValue));
      if (firstValid?.rawValue) {
        return {
          rawText: firstValid.rawValue,
          parsed: parseQrPayload(firstValid.rawValue),
          imageWidth: w,
          imageHeight: h,
          previewUrl: src,
          fileName,
          fileSize,
        };
      }
    } catch {
      // Ignore native BarcodeDetector failure
    }
  }

  throw new Error('未能从图片中识别出有效的二维码，请确保二维码清晰完整且无严重遮挡或反光');
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('读取图片数据失败'));
      }
    };
    reader.onerror = () => reject(new Error('读取图片文件失败'));
    reader.readAsDataURL(file);
  });
}
