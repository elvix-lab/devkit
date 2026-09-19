import React, { useState, useMemo } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import {
  Copy,
  Check,
  CheckCircle2,
  XCircle,
  Sparkles,
  Palette,
  Sliders,
  Eye,
  Layers,
  Code2,
  RefreshCw,
} from 'lucide-react';
import { Button } from '../../components/ui/button';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'color-converter') || {
  id: 'color-converter',
  categoryId: 'graphics',
  name: '颜色转换与专业配色方案',
  nameEn: 'Color Converter & Palette Studio',
  description: '全格式颜色转换、WCAG 无障碍对比度测试、Tailwind 50-950 色阶生成与专业设计调色板',
  keywords: ['color', 'hex', 'rgb', 'hsl', 'cmyk', 'palette', 'tailwind', 'wcag', '调色板'],
  icon: Palette,
  sampleInput: '#10b981',
};

// Helper to convert HSL to Hex
function hslToHex(h: number, s: number, l: number): string {
  l /= 100;
  const a = (s * Math.min(l, 1 - l)) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

// 8 Curated Design System Palettes
const CURATED_PALETTES = [
  {
    name: '极客终端 (Geek Emerald)',
    description: '终端科技、极客开发者、现代 Dashboard',
    colors: ['#047857', '#10b981', '#34d399', '#064e3b', '#ecfdf5'],
  },
  {
    name: '曜石琥珀 (Obsidian Gold)',
    description: '暖金、质感金融、尊贵沉稳',
    colors: ['#b45309', '#f59e0b', '#fbbf24', '#78350f', '#fefce8'],
  },
  {
    name: '赤焰霞光 (Crimson Flame)',
    description: '热情活力、时尚潮流、视觉聚焦点',
    colors: ['#be123c', '#f43f5e', '#fb7185', '#881337', '#fff1f2'],
  },
  {
    name: '深海理智 (Deep Navy)',
    description: 'SaaS 商业企业、企业软件标准蓝',
    colors: ['#1d4ed8', '#3b82f6', '#60a5fa', '#1e3a8a', '#eff6ff'],
  },
  {
    name: '暗夜霓虹 (Cyber Violet)',
    description: 'Web3、AI 人工智能、未来感霓虹',
    colors: ['#6d28d9', '#8b5cf6', '#a78bfa', '#4c1d95', '#faf5ff'],
  },
  {
    name: '北欧美学 (Nordic Slate)',
    description: '极简北欧风、高级黑白灰与岩青',
    colors: ['#334155', '#64748b', '#94a3b8', '#0f172a', '#f8fafc'],
  },
  {
    name: '京都抹茶 (Kyoto Zen)',
    description: '日系淡雅、自然茶系、护眼舒适',
    colors: ['#3f6212', '#65a30d', '#a3e635', '#1a2e05', '#f7fee7'],
  },
  {
    name: '日落落霞 (Sunset Horizon)',
    description: '橙粉渐层、温暖社交、生活消费',
    colors: ['#c2410c', '#ea580c', '#f97316', '#ffedd5', '#7c2d12'],
  },
];

export const ColorTool: React.FC = () => {
  const { showToast } = useApp();
  const [hexColor, setHexColor] = useState('#10b981');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Hex to RGB
  const rgb = useMemo(() => {
    let hex = hexColor.replace('#', '');
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    const num = parseInt(hex || '0', 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255,
    };
  }, [hexColor]);

  // RGB to HSL
  const hsl = useMemo(() => {
    const r = rgb.r / 255;
    const g = rgb.g / 255;
    const b = rgb.b / 255;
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

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100),
    };
  }, [rgb]);

  // RGB to CMYK
  const cmyk = useMemo(() => {
    const r = rgb.r / 255;
    const g = rgb.g / 255;
    const b = rgb.b / 255;
    const k = 1 - Math.max(r, g, b);
    if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
    const c = Math.round(((1 - r - k) / (1 - k)) * 100);
    const m = Math.round(((1 - g - k) / (1 - k)) * 100);
    const y = Math.round(((1 - b - k) / (1 - k)) * 100);
    return { c, m, y, k: Math.round(k * 100) };
  }, [rgb]);

  // Relative Luminance & WCAG contrast
  const lum = useMemo(() => {
    const a = [rgb.r, rgb.g, rgb.b].map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  }, [rgb]);

  const contrastOnWhite = useMemo(() => (1.05 / (lum + 0.05)).toFixed(2), [lum]);
  const contrastOnBlack = useMemo(() => ((lum + 0.05) / 0.05).toFixed(2), [lum]);

  // Tailwind 10-step scale generator (50 to 950)
  const tailwindScale = useMemo(() => {
    const stops = [
      { step: '50', l: 96, sOffset: -10 },
      { step: '100', l: 90, sOffset: -6 },
      { step: '200', l: 80, sOffset: -2 },
      { step: '300', l: 70, sOffset: 0 },
      { step: '400', l: 60, sOffset: 4 },
      { step: '500', l: 50, sOffset: 8 }, // base tone
      { step: '600', l: 42, sOffset: 10 },
      { step: '700', l: 34, sOffset: 8 },
      { step: '800', l: 26, sOffset: 6 },
      { step: '900', l: 18, sOffset: 4 },
      { step: '950', l: 10, sOffset: 0 },
    ];

    return stops.map(({ step, l, sOffset }) => {
      const adjustedS = Math.min(100, Math.max(10, hsl.s + sOffset));
      const hex = hslToHex(hsl.h, adjustedS, l);
      return { step, hex, l, s: adjustedS };
    });
  }, [hsl]);

  // Comprehensive Harmonic Schemes
  const harmonies = useMemo(() => {
    const { h, s, l } = hsl;
    return {
      // 互补
      complement: [hslToHex((h + 180) % 360, s, l)],
      // 分裂互补
      splitComplement: [
        hslToHex((h + 150) % 360, s, l),
        hslToHex((h + 210) % 360, s, l),
      ],
      // 类似色
      analogous: [
        hslToHex((h + 330) % 360, s, l),
        hslToHex((h + 30) % 360, s, l),
        hslToHex((h + 60) % 360, s, l),
      ],
      // 三色调和
      triadic: [
        hslToHex((h + 120) % 360, s, l),
        hslToHex((h + 240) % 360, s, l),
      ],
      // 四色矩形
      tetradic: [
        hslToHex((h + 90) % 360, s, l),
        hslToHex((h + 180) % 360, s, l),
        hslToHex((h + 270) % 360, s, l),
      ],
      // 单色灰阶轻重层
      monochromatic: [
        hslToHex(h, s, Math.min(95, l + 30)),
        hslToHex(h, s, Math.min(90, l + 15)),
        hexColor,
        hslToHex(h, s, Math.max(15, l - 15)),
        hslToHex(h, s, Math.max(10, l - 30)),
      ],
    };
  }, [hsl, hexColor]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(label);
    showToast(`已复制 ${label}: ${text}`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleRandomColor = () => {
    const randomHex =
      '#' +
      Math.floor(Math.random() * 16777215)
        .toString(16)
        .padStart(6, '0');
    setHexColor(randomHex);
  };

  const handleCopyTailwindConfig = () => {
    const configObj = tailwindScale.reduce((acc, curr) => {
      acc[curr.step] = curr.hex;
      return acc;
    }, {} as Record<string, string>);
    const jsonStr = JSON.stringify({ custom: configObj }, null, 2);
    navigator.clipboard.writeText(jsonStr);
    showToast('已复制 Tailwind 色阶配置对象 (JSON)');
  };

  return (
    <ToolLayout tool={toolMeta}>
      <div className="flex flex-col gap-4 w-full">
        {/* Top Header Card: Main Picker & Format Matrix */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          {/* Color Preview Block */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center gap-4">
            <div
              className="w-full h-36 sm:h-44 rounded-2xl shadow-inner border border-black/10 flex items-center justify-center relative group overflow-hidden transition-all"
              style={{ backgroundColor: hexColor }}
            >
              <span
                className="font-mono font-bold text-lg px-3 py-1.5 rounded-lg backdrop-blur-md shadow-sm border border-white/20"
                style={{
                  color: Number(contrastOnWhite) > Number(contrastOnBlack) ? '#ffffff' : '#0f172a',
                  backgroundColor:
                    Number(contrastOnWhite) > Number(contrastOnBlack)
                      ? 'rgba(0,0,0,0.35)'
                      : 'rgba(255,255,255,0.7)',
                }}
              >
                {hexColor.toUpperCase()}
              </span>

              <button
                onClick={handleRandomColor}
                title="随机换色"
                className="absolute right-3 bottom-3 p-2 rounded-xl bg-black/40 hover:bg-black/60 text-white backdrop-blur-md opacity-80 hover:opacity-100 transition-opacity"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3 w-full">
              <input
                type="color"
                value={hexColor}
                onChange={(e) => setHexColor(e.target.value)}
                className="w-12 h-10 rounded-xl cursor-pointer border border-slate-200 dark:border-slate-700 p-0.5 bg-transparent"
              />
              <input
                type="text"
                value={hexColor}
                onChange={(e) => setHexColor(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={handleRandomColor}
                leftIcon={<Sparkles className="w-3.5 h-3.5" />}
              >
                随机
              </Button>
            </div>
          </div>

          {/* Formats Grid */}
          <div className="lg:col-span-8 flex flex-col justify-center gap-2.5">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              多标准编码矩阵 (点击一键复制)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {[
                { label: 'HEX', value: hexColor.toUpperCase() },
                { label: 'RGB', value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
                {
                  label: 'RGBA (85%)',
                  value: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.85)`,
                },
                { label: 'HSL', value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
                {
                  label: 'CMYK (印刷)',
                  value: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`,
                },
                {
                  label: 'CSS Var (RGB)',
                  value: `${rgb.r}, ${rgb.g}, ${rgb.b}`,
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => handleCopy(item.value, item.label)}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 hover:border-emerald-500/50 cursor-pointer group transition-all"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-500 text-[11px] w-16">
                      {item.label}
                    </span>
                    <span className="font-mono text-slate-800 dark:text-slate-200">
                      {item.value}
                    </span>
                  </div>
                  <span className="text-slate-400 group-hover:text-emerald-500 transition-colors">
                    {copiedKey === item.label ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tailwind 50-950 Step Scale Generator */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-500" />
                Tailwind CSS 10 级完整色阶系统 (50 - 950)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                根据视觉感知均匀度生成的完整 UI 色盘系统，可直接导入 tailwind.config
              </p>
            </div>

            <Button
              variant="secondary"
              size="xs"
              onClick={handleCopyTailwindConfig}
              leftIcon={<Code2 className="w-3.5 h-3.5" />}
            >
              复制 Tailwind JSON 配置
            </Button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-2 pt-2">
            {tailwindScale.map((item) => (
              <div
                key={item.step}
                onClick={() => {
                  setHexColor(item.hex);
                  handleCopy(item.hex, `Tailwind ${item.step}`);
                }}
                className="flex flex-col rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 cursor-pointer group hover:scale-105 transition-transform"
              >
                <div
                  className="h-16 w-full flex items-end justify-end p-1.5 text-[10px] font-mono font-bold"
                  style={{ backgroundColor: item.hex }}
                >
                  <span
                    style={{
                      color: item.l > 60 ? '#0f172a' : '#ffffff',
                    }}
                  >
                    {item.step}
                  </span>
                </div>
                <div className="p-1.5 bg-slate-50 dark:bg-slate-800 text-center font-mono text-[10px] text-slate-600 dark:text-slate-300">
                  {item.hex}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Color Harmonies & Designer Palettes Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Harmonies & Schemes */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Palette className="w-4 h-4 text-sky-500" />
              专业色彩调和学说 (Color Harmonies)
            </h3>

            <div className="flex flex-col gap-3 text-xs">
              {/* 互补色 */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300 font-medium">互补色 (180°)</span>
                <div className="flex items-center gap-2">
                  <div
                    className="w-10 h-7 rounded-lg border border-black/10 cursor-pointer hover:scale-110 transition-transform"
                    style={{ backgroundColor: hexColor }}
                    title={`主色: ${hexColor}`}
                  />
                  {harmonies.complement.map((c, idx) => (
                    <div
                      key={idx}
                      onClick={() => setHexColor(c)}
                      className="w-10 h-7 rounded-lg border border-black/10 cursor-pointer hover:scale-110 transition-transform"
                      style={{ backgroundColor: c }}
                      title={`点击设为主色: ${c}`}
                    />
                  ))}
                </div>
              </div>

              {/* 类似色 */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300 font-medium">类似色 (±30°/60°)</span>
                <div className="flex items-center gap-1.5">
                  {harmonies.analogous.map((c, idx) => (
                    <div
                      key={idx}
                      onClick={() => setHexColor(c)}
                      className="w-8 h-7 rounded-lg border border-black/10 cursor-pointer hover:scale-110 transition-transform"
                      style={{ backgroundColor: c }}
                      title={`点击设为主色: ${c}`}
                    />
                  ))}
                </div>
              </div>

              {/* 三色调和 */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300 font-medium">三角色调 (120°)</span>
                <div className="flex items-center gap-2">
                  {harmonies.triadic.map((c, idx) => (
                    <div
                      key={idx}
                      onClick={() => setHexColor(c)}
                      className="w-10 h-7 rounded-lg border border-black/10 cursor-pointer hover:scale-110 transition-transform"
                      style={{ backgroundColor: c }}
                      title={`点击设为主色: ${c}`}
                    />
                  ))}
                </div>
              </div>

              {/* 四色调和 */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300 font-medium">四色矩形 (90°)</span>
                <div className="flex items-center gap-1.5">
                  {harmonies.tetradic.map((c, idx) => (
                    <div
                      key={idx}
                      onClick={() => setHexColor(c)}
                      className="w-8 h-7 rounded-lg border border-black/10 cursor-pointer hover:scale-110 transition-transform"
                      style={{ backgroundColor: c }}
                      title={`点击设为主色: ${c}`}
                    />
                  ))}
                </div>
              </div>

              {/* 单色调和 */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300 font-medium">单色明暗层</span>
                <div className="flex items-center gap-1.5">
                  {harmonies.monochromatic.map((c, idx) => (
                    <div
                      key={idx}
                      onClick={() => setHexColor(c)}
                      className="w-8 h-7 rounded-lg border border-black/10 cursor-pointer hover:scale-110 transition-transform"
                      style={{ backgroundColor: c }}
                      title={`点击设为主色: ${c}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Curated Design System Palettes */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-500" />
              设计师甄选体系主题色库 (点击应用)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {CURATED_PALETTES.map((p, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setHexColor(p.colors[1]);
                    showToast(`已应用「${p.name}」配色方案`);
                  }}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 cursor-pointer flex flex-col gap-2 transition-all hover:shadow-sm"
                >
                  <div className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                    {p.name}
                  </div>
                  <div className="flex items-center gap-1 h-6 rounded-lg overflow-hidden">
                    {p.colors.map((c, cIdx) => (
                      <div
                        key={cIdx}
                        className="flex-1 h-full"
                        style={{ backgroundColor: c }}
                        title={c}
                      />
                    ))}
                  </div>
                  <div className="text-[10px] text-slate-400 line-clamp-1">
                    {p.description}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Real-world UI Simulation Mockup & WCAG AA Contrast */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* WCAG Accessibility Tester */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-4 text-xs">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Eye className="w-4 h-4 text-amber-500" />
              WCAG 2.1 可读性与无障碍对比度检测
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* White bg */}
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white flex flex-col gap-2.5">
                <div
                  className="p-3 rounded-lg text-center font-bold text-sm shadow-xs border border-black/5"
                  style={{ backgroundColor: '#ffffff', color: hexColor }}
                >
                  White Background
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">对比度比值:</span>
                  <span className="font-mono font-bold text-slate-800 text-sm">
                    {contrastOnWhite} : 1
                  </span>
                </div>
                <div>
                  {Number(contrastOnWhite) >= 4.5 ? (
                    <span className="text-emerald-600 flex items-center gap-1 font-semibold text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 达标 AA 标准 (常规正文)
                    </span>
                  ) : Number(contrastOnWhite) >= 3.0 ? (
                    <span className="text-amber-600 flex items-center gap-1 font-medium text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 达标 AA 大号标题 (18pt+)
                    </span>
                  ) : (
                    <span className="text-rose-500 flex items-center gap-1 text-[11px]">
                      <XCircle className="w-3.5 h-3.5" /> 未达标 (白底阅读较吃力)
                    </span>
                  )}
                </div>
              </div>

              {/* Black bg */}
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 flex flex-col gap-2.5">
                <div
                  className="p-3 rounded-lg text-center font-bold text-sm shadow-xs border border-white/10"
                  style={{ backgroundColor: '#020617', color: hexColor }}
                >
                  Dark Background
                </div>
                <div className="flex items-center justify-between text-slate-200">
                  <span className="text-slate-400">对比度比值:</span>
                  <span className="font-mono font-bold text-sm">
                    {contrastOnBlack} : 1
                  </span>
                </div>
                <div>
                  {Number(contrastOnBlack) >= 4.5 ? (
                    <span className="text-emerald-400 flex items-center gap-1 font-semibold text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 达标 AA 标准 (常规正文)
                    </span>
                  ) : Number(contrastOnBlack) >= 3.0 ? (
                    <span className="text-amber-400 flex items-center gap-1 font-medium text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 达标 AA 大号标题 (18pt+)
                    </span>
                  ) : (
                    <span className="text-rose-400 flex items-center gap-1 text-[11px]">
                      <XCircle className="w-3.5 h-3.5" /> 未达标 (深底对比度低)
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Real-world UI Simulation Card */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-3">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              真实应用界面实况预览 (Live UI Components)
            </h3>

            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: hexColor }}
                  />
                  <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                    产品控制台卡片
                  </span>
                </div>
                <span
                  className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                  style={{
                    backgroundColor: `${hexColor}20`,
                    color: hexColor,
                  }}
                >
                  活跃服务
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-white shadow-sm transition-opacity hover:opacity-90"
                  style={{ backgroundColor: hexColor }}
                >
                  主操作按钮
                </button>
                <button
                  className="px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                  style={{ borderColor: hexColor, color: hexColor }}
                >
                  线框次按钮
                </button>
              </div>

              {/* Mini metric bar */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>服务器吞吐量</span>
                  <span className="font-mono font-semibold" style={{ color: hexColor }}>
                    84.6%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: '84.6%', backgroundColor: hexColor }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
