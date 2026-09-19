import React, { useState } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { Copy, Layers, Sparkles } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'css-shadow')!;

const PRESETS = [
  {
    name: '极简微扩散 (PRD 微阴影)',
    x: 0,
    y: 4,
    blur: 20,
    spread: 0,
    color: '#0f172a',
    opacity: 0.08,
    inset: false,
  },
  {
    name: '悬浮卡片 (Elevated Card)',
    x: 0,
    y: 12,
    blur: 32,
    spread: -4,
    color: '#0f172a',
    opacity: 0.12,
    inset: false,
  },
  {
    name: '多层弥散 (Deep Floating)',
    x: 0,
    y: 20,
    blur: 40,
    spread: -8,
    color: '#0f172a',
    opacity: 0.18,
    inset: false,
  },
  {
    name: '翠绿辉光 (Emerald Glow)',
    x: 0,
    y: 8,
    blur: 24,
    spread: 0,
    color: '#10b981',
    opacity: 0.35,
    inset: false,
  },
  {
    name: '内嵌凹陷 (Inset Shadow)',
    x: 2,
    y: 4,
    blur: 8,
    spread: 0,
    color: '#000000',
    opacity: 0.15,
    inset: true,
  },
];

export const CssShadowTool: React.FC = () => {
  const { showToast } = useApp();

  const [x, setX] = useState(0);
  const [y, setY] = useState(12);
  const [blur, setBlur] = useState(30);
  const [spread, setSpread] = useState(-4);
  const [color, setColor] = useState('#0f172a');
  const [opacity, setOpacity] = useState(0.12);
  const [inset, setInset] = useState(false);

  const [boxBg, setBoxBg] = useState('#ffffff');

  // Convert hex color + opacity to rgba
  const hexToRgba = (hex: string, alpha: number) => {
    let clean = hex.replace('#', '');
    if (clean.length === 3) clean = clean.split('').map((c) => c + c).join('');
    const num = parseInt(clean, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const rgbaStr = hexToRgba(color, opacity);
  const cssValue = `${inset ? 'inset ' : ''}${x}px ${y}px ${blur}px ${spread}px ${rgbaStr}`;
  const cssRule = `box-shadow: ${cssValue};`;
  const tailwindClass = `shadow-[${inset ? 'inset_' : ''}${x}px_${y}px_${blur}px_${spread}px_${rgbaStr.replace(
    /\s+/g,
    ''
  )}]`;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast(`已复制 ${label}`);
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => {
        setX(0);
        setY(4);
        setBlur(20);
        setSpread(0);
        setColor('#0f172a');
        setOpacity(0.08);
        setInset(false);
      }}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>X: {x}px</span>
          <span>Y: {y}px</span>
          <span>Blur: {blur}px</span>
          <span>Spread: {spread}px</span>
          <span>类型: {inset ? '内阴影 (Inset)' : '外阴影 (Outset)'}</span>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full">
        {/* Controls Column */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {/* Sliders Box */}
          <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                阴影参数精细调节
              </span>
              <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inset}
                  onChange={(e) => setInset(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-500"
                />
                <span>内阴影 (Inset)</span>
              </label>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-slate-500 mb-1">
                  <span>水平偏移 (X-Offset): {x}px</span>
                </div>
                <input
                  type="range"
                  min={-60}
                  max={60}
                  value={x}
                  onChange={(e) => setX(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-slate-500 mb-1">
                  <span>垂直偏移 (Y-Offset): {y}px</span>
                </div>
                <input
                  type="range"
                  min={-60}
                  max={60}
                  value={y}
                  onChange={(e) => setY(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-slate-500 mb-1">
                  <span>模糊半径 (Blur Radius): {blur}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={blur}
                  onChange={(e) => setBlur(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-slate-500 mb-1">
                  <span>扩散大小 (Spread Radius): {spread}px</span>
                </div>
                <input
                  type="range"
                  min={-30}
                  max={60}
                  value={spread}
                  onChange={(e) => setSpread(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-slate-500 mb-1">
                  <span>阴影不透明度 (Opacity): {Math.round(opacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.01}
                  max={1.0}
                  step={0.01}
                  value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              {/* Color pickers */}
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <label className="block text-slate-500 mb-1">阴影基色:</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-7 h-7 rounded border-0 cursor-pointer p-0 bg-transparent"
                    />
                    <span className="font-mono text-slate-700 dark:text-slate-300">{color}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-500 mb-1">预览卡片底色:</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={boxBg}
                      onChange={(e) => setBoxBg(e.target.value)}
                      className="w-7 h-7 rounded border-0 cursor-pointer p-0 bg-transparent"
                    />
                    <span className="font-mono text-slate-700 dark:text-slate-300">{boxBg}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Presets */}
          <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              <span>常用质感阴影预设</span>
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {PRESETS.map((p) => (
                <button
                  key={p.name}
                  onClick={() => {
                    setX(p.x);
                    setY(p.y);
                    setBlur(p.blur);
                    setSpread(p.spread);
                    setColor(p.color);
                    setOpacity(p.opacity);
                    setInset(p.inset);
                    showToast(`已加载「${p.name}」`);
                  }}
                  className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-left transition-colors"
                >
                  <span className="font-medium text-slate-800 dark:text-slate-200 block">
                    {p.name}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                    {p.x}px {p.y}px {p.blur}px
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Preview & Code Column */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {/* Visual Canvas */}
          <div className="flex-1 p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-950 flex items-center justify-center min-h-[260px]">
            <div
              className="w-48 h-48 rounded-2xl flex items-center justify-center p-4 text-center transition-all duration-150"
              style={{
                backgroundColor: boxBg,
                boxShadow: cssValue,
              }}
            >
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-800">
                预览效果卡片
                <br />
                <span className="font-normal text-[11px] text-slate-400">
                  {Math.round(blur)}px 柔化
                </span>
              </span>
            </div>
          </div>

          {/* Generated Code Boxes */}
          <div className="flex flex-col gap-3">
            {/* Standard CSS */}
            <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  标准 CSS 规则 (box-shadow)
                </span>
                <button
                  onClick={() => handleCopy(cssRule, 'CSS 规则')}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>复制</span>
                </button>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 font-mono text-[11px] text-emerald-600 dark:text-emerald-400 break-all select-all">
                {cssRule}
              </div>
            </div>

            {/* Tailwind CSS class */}
            <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Tailwind CSS 任意值类名 (Arbitrary Class)
                </span>
                <button
                  onClick={() => handleCopy(tailwindClass, 'Tailwind 类名')}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>复制</span>
                </button>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 font-mono text-[11px] text-purple-600 dark:text-purple-400 break-all select-all">
                {tailwindClass}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
