import React, { useState, useRef } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import {
  RotateCcw,
  Copy,
  Activity,
  Sliders,
  Code2,
} from 'lucide-react';
import { Button } from '../../components/ui/button';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'animation-curve')!;

interface PresetCurve {
  nameEn: string;
  nameZh: string;
  nameJa: string;
  category: 'standard' | 'smooth' | 'bounce';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const PRESET_CURVES: PresetCurve[] = [
  { nameEn: 'Linear', nameZh: 'Linear (匀速)', nameJa: 'Linear (等速)', category: 'standard', x1: 0, y1: 0, x2: 1, y2: 1 },
  { nameEn: 'Ease', nameZh: 'Ease (默认平滑)', nameJa: 'Ease (標準)', category: 'standard', x1: 0.25, y1: 0.1, x2: 0.25, y2: 1 },
  { nameEn: 'Ease-In', nameZh: 'Ease-In (加速起步)', nameJa: 'Ease-In (加速)', category: 'standard', x1: 0.42, y1: 0, x2: 1, y2: 1 },
  { nameEn: 'Ease-Out', nameZh: 'Ease-Out (减速平稳)', nameJa: 'Ease-Out (減速)', category: 'standard', x1: 0, y1: 0, x2: 0.58, y2: 1 },
  { nameEn: 'Ease-In-Out', nameZh: 'Ease-In-Out (慢进慢出)', nameJa: 'Ease-In-Out (加減速)', category: 'standard', x1: 0.42, y1: 0, x2: 0.58, y2: 1 },

  { nameEn: 'Quad In-Out', nameZh: 'Quad In-Out (自然平滑)', nameJa: 'Quad In-Out (自然)', category: 'smooth', x1: 0.45, y1: 0, x2: 0.55, y2: 1 },
  { nameEn: 'Cubic In-Out', nameZh: 'Cubic In-Out (高对比)', nameJa: 'Cubic In-Out (強め)', category: 'smooth', x1: 0.65, y1: 0, x2: 0.35, y2: 1 },
  { nameEn: 'Expo Out', nameZh: 'Expo Out (急速制动)', nameJa: 'Expo Out (急減速)', category: 'smooth', x1: 0.16, y1: 1, x2: 0.3, y2: 1 },

  { nameEn: 'Ease-Out-Back', nameZh: 'Ease-Out-Back (灵动微冲回弹)', nameJa: 'Ease-Out-Back (反発)', category: 'bounce', x1: 0.34, y1: 1.56, x2: 0.64, y2: 1 },
  { nameEn: 'Ease-In-Back', nameZh: 'Ease-In-Back (蓄力下沉拉弓)', nameJa: 'Ease-In-Back (溜め)', category: 'bounce', x1: 0.36, y1: 0, x2: 0.66, y2: -0.56 },
  { nameEn: 'Elastic Out', nameZh: 'Elastic Out (剧烈弹性过冲)', nameJa: 'Elastic Out (弾性)', category: 'bounce', x1: 0.175, y1: 0.885, x2: 0.32, y2: 1.275 },
];

export const AnimationCurveTool: React.FC = () => {
  const { showToast, tr } = useApp();

  // Control points: P1 (x1, y1) and P2 (x2, y2)
  const [x1, setX1] = useState(0.34);
  const [y1, setY1] = useState(1.56);
  const [x2, setX2] = useState(0.64);
  const [y2, setY2] = useState(1.0);

  // Animation settings
  const [durationMs, setDurationMs] = useState(800);
  const [isPlaying, setIsPlaying] = useState(true);
  const [loop, setLoop] = useState(true);
  const [previewWidget, setPreviewWidget] = useState<'translate' | 'scale' | 'rotate' | 'opacity'>(
    'translate'
  );

  // Dragging interaction state
  const svgRef = useRef<SVGSVGElement>(null);
  const [draggingPoint, setDraggingPoint] = useState<1 | 2 | null>(null);

  // Bezier curve string
  const bezierString = `cubic-bezier(${x1.toFixed(2)}, ${y1.toFixed(2)}, ${x2.toFixed(2)}, ${y2.toFixed(2)})`;

  // SVG coordinate transformation (0..1 x -> 30..270 px, 0..1 y -> 240..60 px)
  const pad = 35;
  const graphWidth = 240;
  const graphHeight = 200;

  const toSvgX = (x: number) => pad + x * graphWidth;
  const toSvgY = (y: number) => pad + (1 - y) * graphHeight;

  const fromSvgX = (svgX: number) =>
    Math.min(1, Math.max(0, parseFloat(((svgX - pad) / graphWidth).toFixed(2))));
  const fromSvgY = (svgY: number) =>
    parseFloat((1 - (svgY - pad) / graphHeight).toFixed(2));

  // Handle pointer down on control handle
  const handlePointerDown = (point: 1 | 2) => (e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDraggingPoint(point);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingPoint || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const svgX = e.clientX - rect.left;
    const svgY = e.clientY - rect.top;

    if (draggingPoint === 1) {
      setX1(fromSvgX(svgX));
      setY1(fromSvgY(svgY));
    } else {
      setX2(fromSvgX(svgX));
      setY2(fromSvgY(svgY));
    }
  };

  const handlePointerUp = () => {
    setDraggingPoint(null);
  };

  const restartAnimation = () => {
    setIsPlaying(false);
    requestAnimationFrame(() => {
      setIsPlaying(true);
    });
  };

  const copyText = async (text: string, label: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) showToast(tr(`Copied ${label}: ${text}`, `已复制 ${label}: ${text}`, `${label} をコピーしました: ${text}`));
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onLoadSample={() => {
        setX1(0.34);
        setY1(1.56);
        setX2(0.64);
        setY2(1.0);
        setDurationMs(800);
        restartAnimation();
      }}
    >
      <div className="w-full space-y-3">
        {/* Top Bezier Output & Presets Banner */}
        <div className="flex items-center justify-between bg-white dark:bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800" style={{ color: 'var(--primary)' }}>
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">{tr('Generated CSS easing function:', '当前计算生成的 CSS 缓动函数:', '生成された CSS イージング関数:')}</div>
              <div className="font-mono font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                {bezierString}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="primary"
              size="xs"
              onClick={() => copyText(bezierString, 'Cubic Bezier')}
              leftIcon={<Copy className="w-3 h-3" />}
            >
              {tr('Copy Bezier', '复制规则', 'ルールをコピー')}
            </Button>
            <Button
              variant="secondary"
              size="xs"
              onClick={() =>
                copyText(
                  `transition: all ${durationMs}ms ${bezierString};`,
                  'Transition'
                )
              }
              leftIcon={<Code2 className="w-3 h-3" />}
            >
              {tr('Copy transition', '复制 transition', 'transition をコピー')}
            </Button>
          </div>
        </div>

        {/* Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
          {/* Left: Interactive Bezier Canvas Plane */}
          <div className="lg:col-span-6 flex flex-col gap-3">
            <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Sliders className="w-4 h-4" style={{ color: 'var(--primary)' }} />
                  {tr('2D Interactive Plane (Drag P1 & P2)', '二维交互控制平面 (拖拽 P1 与 P2)', '2D 操作平面 (P1・P2 をドラッグ)')}
                </h3>
                <span className="text-[11px] text-slate-400 font-mono">0.00 ~ 1.00</span>
              </div>

              {/* Interactive SVG Stage */}
              <div className="flex items-center justify-center p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800 relative select-none">
                <svg
                  ref={svgRef}
                  width={310}
                  height={270}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  className="touch-none cursor-crosshair overflow-visible"
                >
                  {/* Grid Lines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((step, idx) => (
                    <g key={idx}>
                      <line
                        x1={toSvgX(step)}
                        y1={toSvgY(0)}
                        x2={toSvgX(step)}
                        y2={toSvgY(1)}
                        stroke="currentColor"
                        strokeDasharray="2,3"
                        className="text-slate-300 dark:text-slate-800"
                      />
                      <line
                        x1={toSvgX(0)}
                        y1={toSvgY(step)}
                        x2={toSvgX(1)}
                        y2={toSvgY(step)}
                        stroke="currentColor"
                        strokeDasharray="2,3"
                        className="text-slate-300 dark:text-slate-800"
                      />
                    </g>
                  ))}

                  {/* Standard Base Diagonal Reference */}
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(0)}
                    x2={toSvgX(1)}
                    y2={toSvgY(1)}
                    stroke="currentColor"
                    className="text-slate-300 dark:text-slate-700"
                    strokeWidth="1.5"
                    strokeDasharray="4,4"
                  />

                  {/* Control Handle Lines */}
                  {/* P0 to P1 */}
                  <line
                    x1={toSvgX(0)}
                    y1={toSvgY(0)}
                    x2={toSvgX(x1)}
                    y2={toSvgY(y1)}
                    stroke="#10b981"
                    strokeWidth="2"
                  />
                  {/* P3 to P2 */}
                  <line
                    x1={toSvgX(1)}
                    y1={toSvgY(1)}
                    x2={toSvgX(x2)}
                    y2={toSvgY(y2)}
                    stroke="#6366f1"
                    strokeWidth="2"
                  />

                  {/* Cubic Bezier Curve */}
                  <path
                    d={`M ${toSvgX(0)} ${toSvgY(0)} C ${toSvgX(x1)} ${toSvgY(y1)}, ${toSvgX(
                      x2
                    )} ${toSvgY(y2)}, ${toSvgX(1)} ${toSvgY(1)}`}
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth="3.5"
                  />

                  {/* P0 Start point */}
                  <circle cx={toSvgX(0)} cy={toSvgY(0)} r="4.5" fill="#64748b" />
                  {/* P3 End point */}
                  <circle cx={toSvgX(1)} cy={toSvgY(1)} r="4.5" fill="#64748b" />

                  {/* P1 Handle (Primary) */}
                  <circle
                    cx={toSvgX(x1)}
                    cy={toSvgY(y1)}
                    r="8"
                    fill="var(--primary)"
                    stroke="#ffffff"
                    strokeWidth="2.5"
                    onPointerDown={handlePointerDown(1)}
                    className="cursor-grab active:cursor-grabbing drop-shadow"
                  />
                  <text
                    x={toSvgX(x1) + 10}
                    y={toSvgY(y1) + 4}
                    className="text-[10px] font-mono font-bold fill-[var(--primary)]"
                  >
                    P1 ({x1.toFixed(2)}, {y1.toFixed(2)})
                  </text>

                  {/* P2 Handle (Indigo) */}
                  <circle
                    cx={toSvgX(x2)}
                    cy={toSvgY(y2)}
                    r="8"
                    fill="#6366f1"
                    stroke="#ffffff"
                    strokeWidth="2.5"
                    onPointerDown={handlePointerDown(2)}
                    className="cursor-grab active:cursor-grabbing drop-shadow"
                  />
                  <text
                    x={toSvgX(x2) + 10}
                    y={toSvgY(y2) + 4}
                    className="text-[10px] font-mono fill-indigo-600 dark:fill-indigo-400 font-bold"
                  >
                    P2 ({x2.toFixed(2)}, {y2.toFixed(2)})
                  </text>
                </svg>
              </div>

              {/* Point Values Manual Sliders */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                <div>
                  <div className="flex justify-between text-slate-500">
                    <span>X1 (0~1)</span>
                    <span className="font-mono text-[var(--primary)] font-bold">
                      {x1}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={x1}
                    onChange={(e) => setX1(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-500">
                    <span>Y1 (-0.5~1.5)</span>
                    <span className="font-mono text-[var(--primary)] font-bold">
                      {y1}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-0.5"
                    max="1.5"
                    step="0.01"
                    value={y1}
                    onChange={(e) => setY1(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-500">
                    <span>X2 (0~1)</span>
                    <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">
                      {x2}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={x2}
                    onChange={(e) => setX2(parseFloat(e.target.value))}
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-500">
                    <span>Y2 (-0.5~1.5)</span>
                    <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">
                      {y2}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-0.5"
                    max="1.5"
                    step="0.01"
                    value={y2}
                    onChange={(e) => setY2(parseFloat(e.target.value))}
                    className="w-full accent-indigo-500"
                  />
                </div>
              </div>
            </div>

            {/* Presets Gallery */}
            <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {tr('Preset Bezier Curves (click to apply)', '经典动效贝塞尔曲线库 (点击即可套用)', '定番イージングプリセット')}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {tr(`${PRESET_CURVES.length} presets`, `${PRESET_CURVES.length} 个预设`, `${PRESET_CURVES.length} 件`)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2 text-xs">
                {PRESET_CURVES.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setX1(p.x1);
                      setY1(p.y1);
                      setX2(p.x2);
                      setY2(p.y2);
                      restartAnimation();
                    }}
                    className="p-2.5 rounded-xl border border-slate-200/90 dark:border-slate-800/90 hover:border-[var(--primary)]/50 flex flex-col gap-1.5 text-left transition-[transform,background-color,border-color,color,box-shadow,opacity] hover:bg-slate-50 dark:hover:bg-slate-800/60 group shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-1.5 min-w-0">
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate min-w-0 flex-1 text-xs">
                        {tr(p.nameEn, p.nameZh, p.nameJa)}
                      </span>
                      <span
                        className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md whitespace-nowrap shrink-0 leading-none ${
                          p.category === 'standard'
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/50 dark:border-blue-800/50'
                            : p.category === 'smooth'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/50'
                            : 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200/50 dark:border-amber-800/50'
                        }`}
                      >
                        {p.category === 'standard'
                          ? tr('Std', '标准', '標準')
                          : p.category === 'smooth'
                          ? tr('Smooth', '平滑', '滑らか')
                          : tr('Bounce', '回弹', '弾性')}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500 truncate">
                      {p.x1}, {p.y1}, {p.x2}, {p.y2}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Live Animation Comparator */}
          <div className="lg:col-span-6 flex flex-col gap-3">
            {/* Comparator Dashboard */}
            <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex flex-col gap-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {tr('Live Dynamic Preview', '动效加速实况对比 (Live Dynamic Preview)', 'リアルタイム比較プレビュー')}
                </h3>

                {/* Animation Controls */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={restartAnimation}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                    title={tr('Restart animation', '重启动画', 'アニメーションを再再生')}
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <label className="flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={loop}
                      onChange={(e) => setLoop(e.target.checked)}
                      className="rounded"
                    />
                    <span>{tr('Loop', '循环动效', 'ループ')}</span>
                  </label>
                </div>
              </div>

              {/* Mode Switcher */}
              <div className="flex items-center gap-2 text-xs flex-wrap">
                <span className="text-slate-400">{tr('Motion:', '动效类型:', '種類:')}</span>
                {[
                  { id: 'translate', label: tr('Translate', '平移动态', '移動') },
                  { id: 'scale', label: tr('Scale', '缩放回弹', '拡大縮小') },
                  { id: 'rotate', label: tr('Rotate', '旋转加速度', '回転') },
                  { id: 'opacity', label: tr('Opacity', '透明度淡入', '不透明度') },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => {
                      setPreviewWidget(mode.id as any);
                      restartAnimation();
                    }}
                    className={`px-2.5 py-1 rounded-lg transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                      previewWidget === mode.id
                        ? 'text-white font-medium shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                    style={previewWidget === mode.id ? { backgroundColor: 'var(--primary)' } : undefined}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {/* Duration Slider */}
              <div className="flex items-center gap-3 text-xs">
                <span className="text-slate-400 w-20">{tr('Duration:', '持续时间:', '時間:')}</span>
                <input
                  type="range"
                  min="200"
                  max="3000"
                  step="50"
                  value={durationMs}
                  onChange={(e) => setDurationMs(Number(e.target.value))}
                  className="flex-1"
                />
                <span className="font-mono text-slate-700 dark:text-slate-200 w-14 text-right font-bold">
                  {durationMs}ms
                </span>
              </div>

              {/* Visual Test Tracks */}
              <div className="flex flex-col gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                {/* Track 1: Custom Curve */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span style={{ color: 'var(--primary)' }}>
                      {tr('★ Custom Curve', '★ 自定义曲线', '★ カスタム曲線')}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {bezierString}
                    </span>
                  </div>

                  <div className="h-14 w-full bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-2 flex items-center relative overflow-hidden">
                    {isPlaying && (
                      <div
                        className="w-10 h-10 rounded-xl text-white flex items-center justify-center font-bold text-xs shadow-md"
                        style={{
                          backgroundColor: 'var(--primary)',
                          animation: `curveCustomAnim ${durationMs}ms ${bezierString} ${
                            loop ? 'infinite alternate' : 'forwards'
                          }`,
                        }}
                      >
                        ⚡
                      </div>
                    )}
                  </div>
                </div>

                {/* Track 2: Linear Baseline Reference */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-xs font-medium text-slate-500">
                    <span>{tr('Linear Reference', '匀速基准 (Linear Reference)', 'リニア基準 (Linear)')}</span>
                    <span className="font-mono text-[10px]">linear</span>
                  </div>

                  <div className="h-14 w-full bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-2 flex items-center relative overflow-hidden">
                    {isPlaying && (
                      <div
                        className="w-10 h-10 rounded-xl bg-slate-400 text-white flex items-center justify-center font-bold text-xs"
                        style={{
                          animation: `curveLinearAnim ${durationMs}ms linear ${
                            loop ? 'infinite alternate' : 'forwards'
                          }`,
                        }}
                      >
                        ⏱
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Dynamic CSS Keyframes for animation preview */}
              <style>{`
                @keyframes curveCustomAnim {
                  0% {
                    ${
                      previewWidget === 'translate'
                        ? 'transform: translateX(0);'
                        : previewWidget === 'scale'
                        ? 'transform: scale(0.4);'
                        : previewWidget === 'rotate'
                        ? 'transform: rotate(0deg);'
                        : 'opacity: 0.1;'
                    }
                  }
                  100% {
                    ${
                      previewWidget === 'translate'
                        ? 'transform: translateX(calc(100% + 220px));'
                        : previewWidget === 'scale'
                        ? 'transform: scale(1.3);'
                        : previewWidget === 'rotate'
                        ? 'transform: rotate(360deg);'
                        : 'opacity: 1;'
                    }
                  }
                }
                @keyframes curveLinearAnim {
                  0% {
                    ${
                      previewWidget === 'translate'
                        ? 'transform: translateX(0);'
                        : previewWidget === 'scale'
                        ? 'transform: scale(0.4);'
                        : previewWidget === 'rotate'
                        ? 'transform: rotate(0deg);'
                        : 'opacity: 0.1;'
                    }
                  }
                  100% {
                    ${
                      previewWidget === 'translate'
                        ? 'transform: translateX(calc(100% + 220px));'
                        : previewWidget === 'scale'
                        ? 'transform: scale(1.3);'
                        : previewWidget === 'rotate'
                        ? 'transform: rotate(360deg);'
                        : 'opacity: 1;'
                    }
                  }
                }
              `}</style>
            </div>

            {/* Code Generation Snippets */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-3">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {tr('Tailwind CSS config snippet (tailwind.config.js)', 'Tailwind CSS 配置代码片段 (tailwind.config.js)', 'Tailwind CSS 設定スニペット (tailwind.config.js)')}
              </span>

              <pre className="p-3 rounded-lg bg-slate-950 text-slate-200 font-mono text-xs overflow-x-auto select-all">
                <code>{`// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      transitionTimingFunction: {
        'custom-curve': '${bezierString}',
      }
    }
  }
}`}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
