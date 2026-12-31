import React, { useState, useMemo } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import {
  Copy,
  Layers,
  Sparkles,
  Palette,
  Check,
  RotateCcw,
  Plus,
  Trash2,
  Compass,
  Sliders,
  Sun,
  Type,
  Maximize2,
} from 'lucide-react';
import { Button } from '../../components/ui/button';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'css-gradient' || t.id === 'css-shadow')!;

interface ColorStop {
  id: string;
  color: string;
  position: number;
}

interface ShadowLayer {
  id: string;
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  inset: boolean;
}

const GRADIENT_PRESETS_DATA = [
  {
    nameEn: 'Emerald Pulse',
    nameZh: '翡翠生机',
    nameJa: 'エメラルドパルス',
    type: 'linear' as const,
    angle: 135,
    stops: [
      { id: '1', color: '#10b981', position: 0 },
      { id: '2', color: '#047857', position: 100 },
    ],
  },
  {
    nameEn: 'Aurora Violet',
    nameZh: '极光霓虹',
    nameJa: 'オーロラバイオレット',
    type: 'linear' as const,
    angle: 90,
    stops: [
      { id: '1', color: '#6366f1', position: 0 },
      { id: '2', color: '#a855f7', position: 50 },
      { id: '3', color: '#ec4899', position: 100 },
    ],
  },
  {
    nameEn: 'Sunset Glow',
    nameZh: '日落暖霞',
    nameJa: 'サンセットグロウ',
    type: 'linear' as const,
    angle: 45,
    stops: [
      { id: '1', color: '#f59e0b', position: 0 },
      { id: '2', color: '#ef4444', position: 100 },
    ],
  },
  {
    nameEn: 'Conic Spectrum',
    nameZh: '圆锥雷达',
    nameJa: 'コニックスペクトラム',
    type: 'conic' as const,
    angle: 0,
    stops: [
      { id: '1', color: '#3b82f6', position: 0 },
      { id: '2', color: '#10b981', position: 33 },
      { id: '3', color: '#f59e0b', position: 66 },
      { id: '4', color: '#3b82f6', position: 100 },
    ],
  },
  {
    nameEn: 'Radial Glow',
    nameZh: '深海发光',
    nameJa: 'ラジアルグロウ',
    type: 'radial' as const,
    angle: 0,
    stops: [
      { id: '1', color: '#38bdf8', position: 0 },
      { id: '2', color: '#0f172a', position: 100 },
    ],
  },
  {
    nameEn: 'Obsidian Gold',
    nameZh: '黑金曜石',
    nameJa: 'オブシディアンゴールド',
    type: 'linear' as const,
    angle: 135,
    stops: [
      { id: '1', color: '#27272a', position: 0 },
      { id: '2', color: '#d97706', position: 100 },
    ],
  },
];

export const CssGradientTool: React.FC = () => {
  const { showToast, tr } = useApp();
  const [activeTab, setActiveTab] = useState<'gradient' | 'shadow' | 'neumorphism'>('gradient');

  const gradientPresets = useMemo(
    () =>
      GRADIENT_PRESETS_DATA.map((p) => ({
        ...p,
        name: tr(p.nameEn, p.nameZh, p.nameJa),
      })),
    [tr]
  );

  // Gradient State
  const [gradientType, setGradientType] = useState<'linear' | 'radial' | 'conic' | 'mesh'>('linear');
  const [gradientAngle, setGradientAngle] = useState(135);
  const [radialShape, setRadialShape] = useState<'circle' | 'ellipse'>('circle');
  const [radialOrigin, setRadialOrigin] = useState('center');
  const [conicAngle, setConicAngle] = useState(0);

  // Mesh 4-color spots
  const [meshColors, setMeshColors] = useState(['#10b981', '#6366f1', '#f59e0b', '#ec4899']);

  const [stops, setStops] = useState<ColorStop[]>([
    { id: '1', color: '#10b981', position: 0 },
    { id: '2', color: '#047857', position: 100 },
  ]);

  // Multi-layer Shadow State
  const [shadowLayers, setShadowLayers] = useState<ShadowLayer[]>([
    {
      id: '1',
      x: 0,
      y: 10,
      blur: 25,
      spread: -5,
      color: '#0f172a',
      opacity: 0.1,
      inset: false,
    },
    {
      id: '2',
      x: 0,
      y: 8,
      blur: 10,
      spread: -6,
      color: '#0f172a',
      opacity: 0.1,
      inset: false,
    },
  ]);

  // Neumorphism State
  const [neuColor, setNeuColor] = useState('#e0e5ec');
  const [neuDistance, setNeuDistance] = useState(12);
  const [neuBlur, setNeuBlur] = useState(24);
  const [neuShape, setNeuShape] = useState<'flat' | 'concave' | 'convex' | 'pressed'>('flat');
  const [neuRadius, setNeuRadius] = useState(24);

  // Text Shadow State
  const [textShadowX, setTextShadowX] = useState(2);
  const [textShadowY, setTextShadowY] = useState(2);
  const [textShadowBlur, setTextShadowBlur] = useState(8);
  const [textShadowColor, setTextShadowColor] = useState('#10b981');
  const [textShadowOpacity, setTextShadowOpacity] = useState(0.6);

  // Preview Background
  const [previewBg, setPreviewBg] = useState<'light' | 'dark' | 'grid'>('light');

  // Compute Gradient CSS
  const gradientCss = useMemo(() => {
    const sortedStops = [...stops].sort((a, b) => a.position - b.position);
    const stopsStr = sortedStops.map((s) => `${s.color} ${s.position}%`).join(', ');

    if (gradientType === 'linear') {
      return `linear-gradient(${gradientAngle}deg, ${stopsStr})`;
    } else if (gradientType === 'radial') {
      return `radial-gradient(${radialShape} at ${radialOrigin}, ${stopsStr})`;
    } else if (gradientType === 'conic') {
      return `conic-gradient(from ${conicAngle}deg at 50% 50%, ${stopsStr})`;
    } else {
      // Mesh diffuse simulation
      return `radial-gradient(circle at 15% 25%, ${meshColors[0]} 0%, transparent 50%),
radial-gradient(circle at 85% 20%, ${meshColors[1]} 0%, transparent 50%),
radial-gradient(circle at 80% 80%, ${meshColors[2]} 0%, transparent 50%),
radial-gradient(circle at 20% 80%, ${meshColors[3]} 0%, transparent 50%)`;
    }
  }, [gradientType, gradientAngle, radialShape, radialOrigin, conicAngle, stops, meshColors]);

  // Compute Multi-layer Box Shadow CSS
  const shadowCss = useMemo(() => {
    return shadowLayers
      .map((l) => {
        let r = 0,
          g = 0,
          b = 0;
        if (l.color.startsWith('#') && l.color.length === 7) {
          r = parseInt(l.color.slice(1, 3), 16);
          g = parseInt(l.color.slice(3, 5), 16);
          b = parseInt(l.color.slice(5, 7), 16);
        }
        const colorStr = `rgba(${r}, ${g}, ${b}, ${l.opacity.toFixed(2)})`;
        const insetText = l.inset ? 'inset ' : '';
        return `${insetText}${l.x}px ${l.y}px ${l.blur}px ${l.spread}px ${colorStr}`;
      })
      .join(',\n    ');
  }, [shadowLayers]);

  // Compute Neumorphism CSS
  const neuCss = useMemo(() => {
    const hex = neuColor.replace('#', '');
    const num = parseInt(hex || '0', 16);
    let r = (num >> 16) & 255;
    let g = (num >> 8) & 255;
    let b = num & 255;

    // Dark shadow color
    const darkR = Math.max(0, Math.round(r * 0.8));
    const darkG = Math.max(0, Math.round(g * 0.8));
    const darkB = Math.max(0, Math.round(b * 0.8));

    // Light highlight color
    const lightR = Math.min(255, Math.round(r * 1.15));
    const lightG = Math.min(255, Math.round(g * 1.15));
    const lightB = Math.min(255, Math.round(b * 1.15));

    const darkHex = `rgb(${darkR}, ${darkG}, ${darkB})`;
    const lightHex = `rgb(${lightR}, ${lightG}, ${lightB})`;

    if (neuShape === 'pressed') {
      return `box-shadow: inset ${neuDistance}px ${neuDistance}px ${neuBlur}px ${darkHex},
            inset -${neuDistance}px -${neuDistance}px ${neuBlur}px ${lightHex};`;
    }

    let bgStyle = `background: ${neuColor};`;
    if (neuShape === 'concave') {
      bgStyle = `background: linear-gradient(145deg, ${darkHex}, ${lightHex});`;
    } else if (neuShape === 'convex') {
      bgStyle = `background: linear-gradient(145deg, ${lightHex}, ${darkHex});`;
    }

    return `${bgStyle}\nbox-shadow: ${neuDistance}px ${neuDistance}px ${neuBlur}px ${darkHex},
            -${neuDistance}px -${neuDistance}px ${neuBlur}px ${lightHex};`;
  }, [neuColor, neuDistance, neuBlur, neuShape]);

  // Text Shadow CSS
  const textShadowCss = useMemo(() => {
    let r = 0,
      g = 0,
      b = 0;
    if (textShadowColor.startsWith('#') && textShadowColor.length === 7) {
      r = parseInt(textShadowColor.slice(1, 3), 16);
      g = parseInt(textShadowColor.slice(3, 5), 16);
      b = parseInt(textShadowColor.slice(5, 7), 16);
    }
    return `${textShadowX}px ${textShadowY}px ${textShadowBlur}px rgba(${r}, ${g}, ${b}, ${textShadowOpacity})`;
  }, [textShadowX, textShadowY, textShadowBlur, textShadowColor, textShadowOpacity]);

  const addColorStop = () => {
    if (stops.length >= 8) {
      showToast(tr('Maximum 8 gradient stops supported', '最多支持 8 个渐变色标', 'グラデーションストップは最大8個です'));
      return;
    }
    const lastPos = stops[stops.length - 1]?.position ?? 80;
    const newPos = Math.min(100, Math.round(lastPos * 0.5 + 50));
    setStops([
      ...stops,
      {
        id: String(Date.now()),
        color: '#6366f1',
        position: newPos,
      },
    ]);
  };

  const removeColorStop = (id: string) => {
    if (stops.length <= 2) {
      showToast(tr('At least 2 color stops required', '渐变至少需要 2 个色标', '少なくとも2つのカラーストップが必要です'));
      return;
    }
    setStops(stops.filter((s) => s.id !== id));
  };

  const addShadowLayer = () => {
    if (shadowLayers.length >= 5) {
      showToast(tr('Maximum 5 shadow layers supported', '最多支持 5 层阴影堆叠', 'シャドウレイヤーは最大5層です'));
      return;
    }
    setShadowLayers([
      ...shadowLayers,
      {
        id: String(Date.now()),
        x: 0,
        y: 4,
        blur: 12,
        spread: 0,
        color: '#000000',
        opacity: 0.15,
        inset: false,
      },
    ]);
  };

  const removeShadowLayer = (id: string) => {
    if (shadowLayers.length <= 1) {
      showToast(tr('Keep at least 1 shadow layer', '至少保留 1 层阴影', '少なくとも1層のシャドウが必要です'));
      return;
    }
    setShadowLayers(shadowLayers.filter((l) => l.id !== id));
  };

  const copyCode = async (text: string, label: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      showToast(tr(`Copied (${label})`, `已复制代码 (${label})`, `コピーしました (${label})`), 'success');
    } else {
      showToast(tr('Copy failed, check clipboard permissions', '复制失败，请检查剪贴板权限', 'コピーに失敗しました。権限を確認してください'), 'error');
    }
  };

  return (
    <ToolLayout tool={toolMeta}>
      <div className="flex flex-col gap-4 w-full">
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 flex-wrap gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 max-w-full">
            <button
              onClick={() => setActiveTab('gradient')}
              style={activeTab === 'gradient' ? { backgroundColor: 'var(--primary)' } : undefined}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                activeTab === 'gradient'
                  ? 'text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap shrink-0">{tr('CSS Gradients', '高级 CSS 渐变', 'CSS グラデーション')}</span>
            </button>
            <button
              onClick={() => setActiveTab('shadow')}
              style={activeTab === 'shadow' ? { backgroundColor: 'var(--primary)' } : undefined}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                activeTab === 'shadow'
                  ? 'text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap shrink-0">{tr('Box Shadows', '多层盒阴影', 'ボックスシャドウ')}</span>
            </button>
            <button
              onClick={() => setActiveTab('neumorphism')}
              style={activeTab === 'neumorphism' ? { backgroundColor: 'var(--primary)' } : undefined}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                activeTab === 'neumorphism'
                  ? 'text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap shrink-0">{tr('Neumorphism & Text', '新拟态与文字阴影', 'ニューモーフィズム')}</span>
            </button>
          </div>

          {/* Background preview switcher */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>{tr('Canvas:', '画布背景:', '背景:')}</span>
            {(['light', 'dark', 'grid'] as const).map((bg) => (
              <button
                key={bg}
                onClick={() => setPreviewBg(bg)}
                className={`px-2 py-0.5 rounded text-[11px] font-mono ${
                  previewBg === bg
                    ? 'bg-slate-800 text-white dark:bg-white dark:text-slate-900 font-bold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                }`}
              >
                {bg === 'light' ? tr('Light', '浅色', 'ライト') : bg === 'dark' ? tr('Dark', '深色', 'ダーク') : tr('Grid', '网格', 'グリッド')}
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: GRADIENTS */}
        {activeTab === 'gradient' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Controls */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              {/* Type Switcher */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-3">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Gradient Mode', '渐变类型模式', 'グラデーション形式')}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'linear', label: tr('Linear', '线性 Linear', '線形 Linear') },
                    { id: 'radial', label: tr('Radial', '径向 Radial', '放射 Radial') },
                    { id: 'conic', label: tr('Conic', '圆锥 Conic', '扇形 Conic') },
                    { id: 'mesh', label: tr('Mesh', '弥散 Mesh', 'メッシュ Mesh') },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setGradientType(t.id as any)}
                      className={`py-2 px-1 rounded-lg text-xs font-medium border text-center transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                        gradientType === t.id
                          ? 'bg-[rgba(var(--primary-rgb),0.1)] border-[var(--primary)] text-[var(--primary)] font-semibold'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {/* Sub-parameters depending on type */}
                {gradientType === 'linear' && (
                  <div className="flex flex-col gap-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-400">{tr('Angle:', '旋转角度:', '角度:')}</span>
                      <span className="font-mono font-semibold">{gradientAngle}°</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={gradientAngle}
                      onChange={(e) => setGradientAngle(Number(e.target.value))}
                      className="w-full"
                    />
                    <div className="flex justify-between gap-1 pt-1">
                      {[0, 45, 90, 135, 180, 270].map((deg) => (
                        <button
                          key={deg}
                          onClick={() => setGradientAngle(deg)}
                          className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-500 hover:text-slate-800 dark:hover:text-white"
                        >
                          {deg}°
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {gradientType === 'radial' && (
                  <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                    <div>
                      <label className="block text-slate-500 mb-1">{tr('Shape', '扩散形状', '形状')}</label>
                      <select
                        value={radialShape}
                        onChange={(e) => setRadialShape(e.target.value as any)}
                        className="w-full p-1.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      >
                        <option value="circle">{tr('Circle', '圆形 (Circle)', '円形 (Circle)')}</option>
                        <option value="ellipse">{tr('Ellipse', '椭圆 (Ellipse)', '楕円 (Ellipse)')}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">{tr('Origin', '中心起点', '中心位置')}</label>
                      <select
                        value={radialOrigin}
                        onChange={(e) => setRadialOrigin(e.target.value)}
                        className="w-full p-1.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      >
                        <option value="center">{tr('Center', '正中心 (Center)', '中央 (Center)')}</option>
                        <option value="top left">{tr('Top Left', '左上方 (Top Left)', '左上 (Top Left)')}</option>
                        <option value="top right">{tr('Top Right', '右上方 (Top Right)', '右上 (Top Right)')}</option>
                        <option value="bottom left">{tr('Bottom Left', '左下方 (Bottom Left)', '左下 (Bottom Left)')}</option>
                        <option value="bottom right">{tr('Bottom Right', '右下方 (Bottom Right)', '右下 (Bottom Right)')}</option>
                      </select>
                    </div>
                  </div>
                )}

                {gradientType === 'conic' && (
                  <div className="flex flex-col gap-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-400">{tr('Start Angle:', '起始角度 (From):', '開始角度:')}</span>
                      <span className="font-mono font-semibold">{conicAngle}°</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={conicAngle}
                      onChange={(e) => setConicAngle(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                )}
              </div>

              {/* Color Stops Manager */}
              {gradientType !== 'mesh' ? (
                <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {tr('Color Stops', '色彩节点编辑 (Stops)', 'カラーストップ編集')}
                    </span>
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={addColorStop}
                      leftIcon={<Plus className="w-3.5 h-3.5" />}
                    >
                      {tr('Add Stop', '添加色标', 'ストップ追加')}
                    </Button>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {stops.map((stop, idx) => (
                      <div
                        key={stop.id}
                        className="flex items-center gap-3 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs"
                      >
                        <span className="font-mono text-slate-400 w-5">#{idx + 1}</span>
                        <input
                          type="color"
                          value={stop.color}
                          onChange={(e) =>
                            setStops(
                              stops.map((s) =>
                                s.id === stop.id ? { ...s, color: e.target.value } : s
                              )
                            )
                          }
                          className="w-7 h-7 rounded cursor-pointer border-0"
                        />
                        <input
                          type="text"
                          value={stop.color}
                          onChange={(e) =>
                            setStops(
                              stops.map((s) =>
                                s.id === stop.id ? { ...s, color: e.target.value } : s
                              )
                            )
                          }
                          className="w-20 px-1.5 py-1 rounded bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 font-mono text-[11px]"
                        />
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={stop.position}
                          onChange={(e) =>
                            setStops(
                              stops.map((s) =>
                                s.id === stop.id
                                  ? { ...s, position: Number(e.target.value) }
                                  : s
                              )
                            )
                          }
                          className="flex-1"
                        />
                        <span className="font-mono w-10 text-right">{stop.position}%</span>
                        <button
                          onClick={() => removeColorStop(stop.id)}
                          className="text-slate-400 hover:text-rose-500 p-1"
                          title={tr('Remove stop', '删除色标', 'ストップを削除')}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* Mesh Colors Picker */
                <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-3">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {tr('4-Point Mesh Gradient Colors', '弥散光斑 4 点色彩设置', 'メッシュ4点カラー設定')}
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      tr('Top Left Glow', '左上方光斑', '左上'),
                      tr('Top Right Glow', '右上方光斑', '右上'),
                      tr('Bottom Right Glow', '右下方光斑', '右下'),
                      tr('Bottom Left Glow', '左下方光斑', '左下'),
                    ].map((pos, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs"
                      >
                        <input
                          type="color"
                          value={meshColors[idx]}
                          onChange={(e) => {
                            const copy = [...meshColors];
                            copy[idx] = e.target.value;
                            setMeshColors(copy);
                          }}
                          className="w-7 h-7 rounded cursor-pointer border-0"
                        />
                        <span className="text-slate-600 dark:text-slate-300">{pos}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Presets Gallery */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-2.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Curated Gradient Presets', '甄选经典渐变预设', 'グラデーションプリセット')}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {gradientPresets.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setGradientType(p.type as any);
                        setGradientAngle(p.angle);
                        setStops(p.stops);
                      }}
                      className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-[var(--primary)]/50 flex flex-col gap-1.5 transition-[transform,background-color,border-color,color,box-shadow,opacity] text-left"
                    >
                      <div
                        className="h-8 w-full rounded"
                        style={{
                          background: `linear-gradient(${p.angle}deg, ${p.stops.map((s) => s.color).join(', ')})`,
                        }}
                      />
                      <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate">
                        {p.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Canvas Preview & Export */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              <div
                className={`w-full h-72 sm:h-80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md flex items-center justify-center p-6 relative overflow-hidden transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                  previewBg === 'dark'
                    ? 'bg-slate-950'
                    : previewBg === 'grid'
                    ? 'bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px]'
                    : 'bg-white'
                }`}
              >
                <div
                  className="w-full h-full rounded-xl shadow-lg border border-black/5 transition-[transform,background-color,border-color,color,box-shadow,opacity]"
                  style={{ background: gradientCss }}
                />
              </div>

              {/* Code Snippets */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {tr('CSS Output', 'CSS 规则输出', 'CSS 出力')}
                  </span>
                  <Button
                    variant="primary"
                    size="xs"
                    onClick={() => copyCode(`background: ${gradientCss};`, 'CSS')}
                    leftIcon={<Copy className="w-3.5 h-3.5" />}
                  >
                    {tr('Copy CSS', '复制代码', 'コードをコピー')}
                  </Button>
                </div>

                <div className="p-3 rounded-lg bg-slate-950 text-slate-200 font-mono text-xs overflow-x-auto select-all">
                  <code>{`background: ${gradientCss};`}</code>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MULTI-LAYER BOX SHADOW */}
        {activeTab === 'shadow' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Shadow Layers Control */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {tr(`Layered Box Shadows (${shadowLayers.length} layers)`, `多层叠置阴影控制器 (${shadowLayers.length} 层)`, `マルチレイヤーシャドウ (${shadowLayers.length} 層)`)}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {tr('Stack soft shadows of varied blur for subtle modern depth.', '叠加多层不同模糊度的微阴影是现代 Apple & Stripe 级柔和质感的核心', '異なるぼかし量のシャドウを重ねて自然な奥行きを表現します')}
                    </p>
                  </div>

                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={addShadowLayer}
                    leftIcon={<Plus className="w-3.5 h-3.5" />}
                  >
                    {tr('Add Layer', '增加一层', 'レイヤー追加')}
                  </Button>
                </div>

                <div className="flex flex-col gap-3">
                  {shadowLayers.map((layer, idx) => (
                    <div
                      key={layer.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 flex flex-col gap-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {tr(`Layer #${idx + 1} (${layer.inset ? 'Inset' : 'Outset'})`, `层级 #${idx + 1} ${layer.inset ? '(内阴影)' : '(外阴影)'}`, `レイヤー #${idx + 1} (${layer.inset ? '内側' : '外側'})`)}
                        </span>
                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-1 text-[11px] text-slate-500 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={layer.inset}
                              onChange={(e) =>
                                setShadowLayers(
                                  shadowLayers.map((l) =>
                                    l.id === layer.id ? { ...l, inset: e.target.checked } : l
                                  )
                                )
                              }
                              className="rounded"
                            />
                            <span>{tr('Inset', 'Inset 内嵌', 'Inset 内側')}</span>
                          </label>
                          <button
                            onClick={() => removeShadowLayer(layer.id)}
                            className="text-slate-400 hover:text-rose-500 p-0.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Sliders */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div>
                          <div className="flex justify-between text-[10px] text-slate-500">
                            <span>{tr('Offset X', '偏移 X', 'X オフセット')}</span>
                            <span className="font-mono">{layer.x}px</span>
                          </div>
                          <input
                            type="range"
                            min="-50"
                            max="50"
                            value={layer.x}
                            onChange={(e) =>
                              setShadowLayers(
                                shadowLayers.map((l) =>
                                  l.id === layer.id ? { ...l, x: Number(e.target.value) } : l
                                )
                              )
                            }
                            className="w-full"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-[10px] text-slate-500">
                            <span>{tr('Offset Y', '偏移 Y', 'Y オフセット')}</span>
                            <span className="font-mono">{layer.y}px</span>
                          </div>
                          <input
                            type="range"
                            min="-50"
                            max="50"
                            value={layer.y}
                            onChange={(e) =>
                              setShadowLayers(
                                shadowLayers.map((l) =>
                                  l.id === layer.id ? { ...l, y: Number(e.target.value) } : l
                                )
                              )
                            }
                            className="w-full"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-[10px] text-slate-500">
                            <span>{tr('Blur', '模糊 Blur', 'ぼかし')}</span>
                            <span className="font-mono">{layer.blur}px</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={layer.blur}
                            onChange={(e) =>
                              setShadowLayers(
                                shadowLayers.map((l) =>
                                  l.id === layer.id ? { ...l, blur: Number(e.target.value) } : l
                                )
                              )
                            }
                            className="w-full"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-[10px] text-slate-500">
                            <span>{tr('Spread', '扩展 Spread', '広がり')}</span>
                            <span className="font-mono">{layer.spread}px</span>
                          </div>
                          <input
                            type="range"
                            min="-25"
                            max="50"
                            value={layer.spread}
                            onChange={(e) =>
                              setShadowLayers(
                                shadowLayers.map((l) =>
                                  l.id === layer.id ? { ...l, spread: Number(e.target.value) } : l
                                )
                              )
                            }
                            className="w-full"
                          />
                        </div>
                      </div>

                      {/* Color & Opacity */}
                      <div className="flex items-center gap-3 pt-1">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            value={layer.color}
                            onChange={(e) =>
                              setShadowLayers(
                                shadowLayers.map((l) =>
                                  l.id === layer.id ? { ...l, color: e.target.value } : l
                                )
                              )
                            }
                            className="w-6 h-6 rounded cursor-pointer border-0"
                          />
                          <input
                            type="text"
                            value={layer.color}
                            onChange={(e) =>
                              setShadowLayers(
                                shadowLayers.map((l) =>
                                  l.id === layer.id ? { ...l, color: e.target.value } : l
                                )
                              )
                            }
                            className="w-16 px-1.5 py-0.5 rounded bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 font-mono text-[10px]"
                          />
                        </div>

                        <div className="flex-1 flex items-center gap-2">
                          <span className="text-[10px] text-slate-400">{tr('Opacity:', '不透明度:', '不透明度:')}</span>
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.02"
                            value={layer.opacity}
                            onChange={(e) =>
                              setShadowLayers(
                                shadowLayers.map((l) =>
                                  l.id === layer.id
                                    ? { ...l, opacity: Number(e.target.value) }
                                    : l
                                )
                              )
                            }
                            className="flex-1"
                          />
                          <span className="font-mono text-[10px] w-8">
                            {Math.round(layer.opacity * 100)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Preview & Output */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              <div
                className={`w-full h-72 sm:h-80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-center p-6 ${
                  previewBg === 'dark' ? 'bg-slate-950' : 'bg-slate-100'
                }`}
              >
                <div
                  className="w-48 h-36 sm:w-56 sm:h-44 bg-white dark:bg-slate-800 rounded-2xl flex flex-col items-center justify-center p-4 transition-[transform,background-color,border-color,color,box-shadow,opacity] border border-black/5 dark:border-white/5"
                  style={{ boxShadow: shadowCss }}
                >
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {tr('Shadow Card', '立体阴影卡片', 'シャドウカード')}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-1">Elevated Surface</span>
                </div>
              </div>

              {/* Code Snippet */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {tr('CSS box-shadow', 'CSS box-shadow 代码', 'CSS box-shadow')}
                  </span>
                  <Button
                    variant="primary"
                    size="xs"
                    onClick={() => copyCode(`box-shadow: ${shadowCss};`, 'box-shadow')}
                    leftIcon={<Copy className="w-3.5 h-3.5" />}
                  >
                    {tr('Copy Code', '复制代码', 'コードをコピー')}
                  </Button>
                </div>

                <pre className="p-3 rounded-lg bg-slate-950 text-slate-200 font-mono text-xs overflow-x-auto select-all whitespace-pre-wrap leading-relaxed">
                  <code>{`box-shadow:\n    ${shadowCss};`}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: NEUMORPHISM & TEXT SHADOW */}
        {activeTab === 'neumorphism' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Neumorphism */}
            <div className="lg:col-span-6 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[var(--primary)]" />
                {tr('Neumorphism Generator', '新拟态柔光生成器 (Neumorphism)', 'ニューモーフィズム生成')}
              </h3>

              {/* Controls */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-500 mb-1">{tr('Base Color', '基底颜色', 'ベースカラー')}</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={neuColor}
                      onChange={(e) => setNeuColor(e.target.value)}
                      className="w-7 h-7 rounded cursor-pointer border-0"
                    />
                    <input
                      type="text"
                      value={neuColor}
                      onChange={(e) => setNeuColor(e.target.value)}
                      className="w-20 px-2 py-1 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-500 mb-1">{tr('Surface Shape', '表面质感 (Shape)', '形状 (Shape)')}</label>
                  <select
                    value={neuShape}
                    onChange={(e) => setNeuShape(e.target.value as any)}
                    className="w-full p-1.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <option value="flat">{tr('Flat', '平滑 (Flat)', 'フラット (Flat)')}</option>
                    <option value="concave">{tr('Concave', '内凹 (Concave)', '凹面 (Concave)')}</option>
                    <option value="convex">{tr('Convex', '微凸 (Convex)', '凸面 (Convex)')}</option>
                    <option value="pressed">{tr('Pressed', '下按 (Pressed)', '押下 (Pressed)')}</option>
                  </select>
                </div>

                <div>
                  <div className="flex justify-between text-slate-500 mb-1">
                    <span>{tr(`Distance: ${neuDistance}px`, `投影距离: ${neuDistance}px`, `距離: ${neuDistance}px`)}</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="40"
                    value={neuDistance}
                    onChange={(e) => setNeuDistance(Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-500 mb-1">
                    <span>{tr(`Blur: ${neuBlur}px`, `模糊柔度: ${neuBlur}px`, `ぼかし: ${neuBlur}px`)}</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="60"
                    value={neuBlur}
                    onChange={(e) => setNeuBlur(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>

              {/* Neumorphism Preview Box */}
              <div
                className="w-full h-44 rounded-2xl flex items-center justify-center p-4 transition-[transform,background-color,border-color,color,box-shadow,opacity]"
                style={{ backgroundColor: neuColor }}
              >
                <div
                  className="w-32 h-32 rounded-2xl flex items-center justify-center text-xs font-semibold text-slate-700"
                  style={{
                    borderRadius: `${neuRadius}px`,
                    ...Object.fromEntries(
                      neuCss
                        .split(';')
                        .map((s) => s.trim())
                        .filter(Boolean)
                        .map((s) => {
                          const [k, v] = s.split(':');
                          const camelK = k.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
                          return [camelK, v];
                        })
                    ),
                  }}
                >
                  Neumorphic
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono">{tr('Style CSS:', '样式代码:', 'CSS コード:')}</span>
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => copyCode(neuCss, 'Neumorphism CSS')}
                  leftIcon={<Copy className="w-3.5 h-3.5" />}
                >
                  {tr('Copy CSS', '复制新拟态代码', 'CSS をコピー')}
                </Button>
              </div>
            </div>

            {/* Text Shadow */}
            <div className="lg:col-span-6 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Type className="w-4 h-4 text-purple-500" />
                {tr('Text Shadow Generator', '文字立体与发光阴影 (Text Shadow)', 'テキストシャドウ生成')}
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <div className="flex justify-between text-slate-500 mb-1">
                    <span>{tr(`X Offset: ${textShadowX}px`, `X 偏移: ${textShadowX}px`, `X 位置: ${textShadowX}px`)}</span>
                  </div>
                  <input
                    type="range"
                    min="-20"
                    max="20"
                    value={textShadowX}
                    onChange={(e) => setTextShadowX(Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-500 mb-1">
                    <span>{tr(`Y Offset: ${textShadowY}px`, `Y 偏移: ${textShadowY}px`, `Y 位置: ${textShadowY}px`)}</span>
                  </div>
                  <input
                    type="range"
                    min="-20"
                    max="20"
                    value={textShadowY}
                    onChange={(e) => setTextShadowY(Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-500 mb-1">
                    <span>{tr(`Blur: ${textShadowBlur}px`, `模糊: ${textShadowBlur}px`, `ぼかし: ${textShadowBlur}px`)}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="40"
                    value={textShadowBlur}
                    onChange={(e) => setTextShadowBlur(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>

              {/* Text Preview */}
              <div className="w-full h-44 rounded-2xl bg-slate-950 flex items-center justify-center p-4">
                <span
                  className="text-3xl sm:text-4xl font-black tracking-wider text-white"
                  style={{ textShadow: textShadowCss }}
                >
                  NEON GLOW
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs text-slate-400 font-mono">
                  text-shadow: {textShadowCss};
                </span>
                <Button
                  variant="primary"
                  size="xs"
                  onClick={() =>
                    copyCode(`text-shadow: ${textShadowCss};`, 'Text Shadow')
                  }
                  leftIcon={<Copy className="w-3.5 h-3.5" />}
                >
                  {tr('Copy Text Shadow', '复制文字阴影代码', 'シャドウをコピー')}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
};
