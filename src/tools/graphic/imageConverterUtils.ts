/**
 * Utility functions for image format conversion, ICO generation, and SVG wrapping.
 */

import { Locale, pickLocale } from '../../i18n';

export interface IcoSizeOption {
  id: string;
  name: string;
  sizes: number[];
  description: string;
}

export function getIcoSizePresets(locale: Locale = 'en'): IcoSizeOption[] {
  const p = (en: string, zh: string, ja: string) => pickLocale(locale, en, zh, ja);
  return [
    {
      id: 'multi-full',
      name: p('All-in-one Multi-size (Recommended)', '多尺寸合一 (全平台兼容，推荐)', 'マルチサイズ一括 (推奨)'),
      sizes: [16, 32, 48, 64, 128, 256],
      description: p(
        'Includes 16/32/48/64/128/256 px frames for automatic DPI scaling in browsers & Windows',
        '包含 16/32/48/64/128/256 全套尺寸，浏览器与 Windows 自动根据屏幕 DPI 智能缩放',
        '16/32/48/64/128/256 px をすべて同梱し、DPI に応じて自動最適化'
      ),
    },
    {
      id: 'multi-web',
      name: p('Web Standard Favicon Pack', '网页标准 Favicon 包', 'Web 標準 Favicon パック'),
      sizes: [16, 32, 48],
      description: p(
        'Compact 16/32/48 px pack ideal for most website favicons',
        '包含 16/32/48 三种尺寸，适合绝大多数网站 favicon.ico，文件精简',
        '16/32/48 px の軽量パック。一般的な Web サイト向け'
      ),
    },
    {
      id: '16',
      name: p('16 × 16 px (Browser Tab)', '16 × 16 px (浏览器标签页)', '16 × 16 px (ブラウザタブ)'),
      sizes: [16],
      description: p(
        'Classic size for browser tabs, favorites, and bookmarks',
        '经典浏览器标签栏、收藏夹与书签极小尺寸',
        'ブラウザタブ・お気に入り・ブックマーク用の最小サイズ'
      ),
    },
    {
      id: '32',
      name: p('32 × 32 px (Retina Favicon)', '32 × 32 px (高清视网膜 Favicon)', '32 × 32 px (Retina Favicon)'),
      sizes: [32],
      description: p(
        'Standard Retina favicon and desktop shortcut size',
        '桌面快捷方式与 Retina 视网膜屏标准 Favicon',
        'Retina 画面・デスクトップショートカット向け標準サイズ'
      ),
    },
    {
      id: '48',
      name: p('48 × 48 px (Windows Taskbar)', '48 × 48 px (Windows 任务栏)', '48 × 48 px (Windows タスクバー)'),
      sizes: [48],
      description: p(
        'Common for Windows taskbar and desktop shortcuts',
        'Windows 任务栏、大图标与桌面快捷方式常用',
        'Windows タスクバーやデスクトップアイコン向け'
      ),
    },
    {
      id: '64',
      name: p('64 × 64 px (HiDPI App Icon)', '64 × 64 px (高分屏应用图标)', '64 × 64 px (高DPI アプリアイコン)'),
      sizes: [64],
      description: p(
        'Sharp icon for HiDPI scaling and app launchers',
        '桌面高 DPI 缩放与深色模式启动图标',
        '高 DPI 環境・ランチャー用のアイコン'
      ),
    },
    {
      id: '128',
      name: p('128 × 128 px (Web App Store)', '128 × 128 px (Web 应用商店)', '128 × 128 px (Web アプリストア)'),
      sizes: [128],
      description: p(
        'Ideal for PWA manifests and desktop app windows',
        'PWA 应用清单与桌面应用窗口图标',
        'PWA マニフェストやデスクトップアプリ向け'
      ),
    },
    {
      id: '256',
      name: p('256 × 256 px (Ultra-HD Icon)', '256 × 256 px (超高清大图标)', '256 × 256 px (超高解像度)'),
      sizes: [256],
      description: p(
        'Extra-large icons for Windows 11 / macOS displays',
        'Windows 11 / macOS 超大图标模式与高保真展示',
        'Windows 11 / macOS の特大アイコン表示向け'
      ),
    },
    {
      id: 'custom',
      name: p('Keep Current Resolution', '保持当前设置的分辨率', '現在の解像度を維持'),
      sizes: [], // Handled dynamically
      description: p(
        'Generate a single-size ICO at the current width × height',
        '直接以当前调整后的宽高生成单尺寸 ICO',
        '現在設定されている幅 × 高さのまま単一サイズ ICO を生成'
      ),
    },
  ];
}

export const ICO_SIZE_PRESETS: IcoSizeOption[] = getIcoSizePresets('en');

/**
 * Renders source canvas to specific target size with smooth bicubic-like downsampling
 */
function renderCanvasToSize(srcCanvas: HTMLCanvasElement, width: number, height: number): HTMLCanvasElement {
  const destCanvas = document.createElement('canvas');
  destCanvas.width = width;
  destCanvas.height = height;
  const ctx = destCanvas.getContext('2d');
  if (!ctx) return destCanvas;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(srcCanvas, 0, 0, width, height);
  return destCanvas;
}

/**
 * Creates an ICO binary Blob containing one or more PNG-compressed sub-images
 * Modern ICO format supports PNG streams natively (since Windows Vista and across all browsers).
 */
export async function createIcoBlob(
  sourceCanvas: HTMLCanvasElement,
  sizes: number[],
  customDimensions?: { width: number; height: number }
): Promise<{ blob: Blob; previews: { size: number; url: string }[] }> {
  // If custom or empty sizes, use customDimensions
  const actualSizes = sizes.length > 0 ? sizes : [customDimensions?.width || 32];

  const imageEntries: { width: number; height: number; buffer: ArrayBuffer; previewUrl: string }[] = [];
  const previews: { size: number; url: string }[] = [];

  for (const s of actualSizes) {
    const w = sizes.length > 0 ? s : (customDimensions?.width || s);
    const h = sizes.length > 0 ? s : (customDimensions?.height || s);

    const canvas = renderCanvasToSize(sourceCanvas, w, h);
    const pngBlob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!pngBlob) continue;

    const buffer = await pngBlob.arrayBuffer();
    const previewUrl = URL.createObjectURL(pngBlob);

    imageEntries.push({ width: w, height: h, buffer, previewUrl });
    previews.push({ size: w, url: previewUrl });
  }

  if (imageEntries.length === 0) {
    throw new Error('Failed to render icon frames');
  }

  // Calculate ICO binary layout
  // Header: 6 bytes
  // Directory entries: 16 bytes per image
  const count = imageEntries.length;
  const headerSize = 6;
  const dirSize = count * 16;
  let currentOffset = headerSize + dirSize;

  let totalLength = currentOffset;
  for (const entry of imageEntries) {
    totalLength += entry.buffer.byteLength;
  }

  const output = new Uint8Array(totalLength);
  const view = new DataView(output.buffer);

  // 1. ICONDIR Header (6 bytes)
  view.setUint16(0, 0, true); // Reserved, must be 0
  view.setUint16(2, 1, true); // Image type: 1 for ICO
  view.setUint16(4, count, true); // Number of images

  // 2. ICONDIRENTRY Directory (16 bytes each)
  imageEntries.forEach((entry, i) => {
    const entryOffset = headerSize + i * 16;
    const w = entry.width >= 256 ? 0 : entry.width;
    const h = entry.height >= 256 ? 0 : entry.height;

    view.setUint8(entryOffset + 0, w); // Width (0 means 256)
    view.setUint8(entryOffset + 1, h); // Height (0 means 256)
    view.setUint8(entryOffset + 2, 0); // Color count in palette (0 if >= 8bpp)
    view.setUint8(entryOffset + 3, 0); // Reserved, must be 0
    view.setUint16(entryOffset + 4, 1, true); // Color planes
    view.setUint16(entryOffset + 6, 32, true); // Bits per pixel (32-bit RGBA PNG)
    view.setUint32(entryOffset + 8, entry.buffer.byteLength, true); // Size of image data in bytes
    view.setUint32(entryOffset + 12, currentOffset, true); // File offset of image data

    // 3. Write image data
    output.set(new Uint8Array(entry.buffer), currentOffset);
    currentOffset += entry.buffer.byteLength;
  });

  const blob = new Blob([output], { type: 'image/x-icon' });
  return { blob, previews };
}

/**
 * Creates an SVG wrapper file embedding the image
 */
export function createSvgContainerBlob(canvas: HTMLCanvasElement): Blob {
  const dataUrl = canvas.toDataURL('image/png');
  const w = canvas.width;
  const h = canvas.height;
  const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <!-- Generated by DevKit Image Studio -->
  <image width="${w}" height="${h}" href="${dataUrl}" />
</svg>`;
  return new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
}

/**
 * Checks whether the current browser environment supports encoding to AVIF
 */
export function isAvifSupported(): boolean {
  try {
    const c = document.createElement('canvas');
    c.width = 1;
    c.height = 1;
    return c.toDataURL('image/avif').startsWith('data:image/avif');
  } catch {
    return false;
  }
}
