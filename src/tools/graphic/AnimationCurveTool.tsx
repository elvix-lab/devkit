import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import {
  Play,
  RotateCcw,
  Copy,
  Check,
  Sparkles,
  Activity,
  Sliders,
  Maximize2,
  Minimize2,
  Code2,
} from 'lucide-react';
import { Button } from '../../components/ui/button';

const toolMeta = {
  id: 'animation-curve',
  categoryId: 'graphics' as const,
  name: 'CSS 动画与贝塞尔缓动曲线',
  nameEn: 'Cubic Bezier & Animation Curve Studio',
  description: '交互式调节三次贝塞尔曲线 (cubic-bezier)，可视化对比动画加速/减速/回弹动效与代码导出',
  keywords: ['bezier', 'cubic-bezier', 'animation', 'easing', 'css', '缓动曲线', '动画'],
  icon: Activity,
  sampleInput: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
};

interface PresetCurve {
  name: string;
  category: '标准' | '平滑' | '回弹';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const PRESET_CURVES: PresetCurve[] = [
  { name: 'Linear (匀速)', category: '标准', x1: 0, y1: 0, x2: 1, y2: 1 },
  { name: 'Ease (默认平滑)', category: '标准', x1: 0.25, y1: 0.1, x2: 0.25, y2: 1 },
  { name: 'Ease-In (加速起步)', category: '标准', x1: 0.42, y1: 0, x2: 1, y2: 1 },
  { name: 'Ease-Out (减速平稳)', category: '标准', x1: 0, y1: 0, x2: 0.58, y2: 1 },
  { name: 'Ease-In-Out (慢进慢出)', category: '标准', x1: 0.42, y1: 0, x2: 0.58, y2: 1 },

  { name: 'Quad In-Out (自然平滑)', category: '平滑', x1: 0.45, y1: 0, x2: 0.55, y2: 1 },
  { name: 'Cubic In-Out (高对比)', category: '平滑', x1: 0.65, y1: 0, x2: 0.35, y2: 1 },
  { name: 'Expo Out (急速制动)', category: '平滑', x1: 0.16, y1: 1, x2: 0.3, y2: 1 },

  { name: 'Ease-Out-Back (灵动微冲回弹)', category: '回弹', x1: 0.34, y1: 1.56, x2: 0.64, y2: 1 },
  { name: 'Ease-In-Back (蓄力下沉拉弓)', category: '回弹', x1: 0.36, y1: 0, x2: 0.66, y2: -0.56 },
  { name: 'Elastic Out (剧烈弹性过冲)', category: '回弹', x1: 0.175, y1: 0.885, x2: 0.32, y2: 1.275 },
];

export const AnimationCurveTool: React.FC = () => {
  const { showToast } = useApp();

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

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast(`已复制 ${label}: ${text}`);
  };

  return (
    <ToolLayout tool={toolMeta as any}>
      <div className="w-full space-y-3">
        {/* Top Bezier Output & Presets Banner */}
        <div className="flex items-center justify-between bg-white dark:bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">当前计算生成的 CSS 缓动函数:</div>
              <div className="font-mono font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                {bezierString}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="primary"
              size="xs"
              onClick={() => copyText(bezierString, 'Cubic Bezier 规则')}
              leftIcon={<Copy className="w-3 h-3" />}
            >
              复制规则
            </Button>
            <Button
              variant="secondary"
              size="xs"
              onClick={() =>
                copyText(
                  `transition: all ${durationMs}ms ${bezierString};`,
                  '完整 Transition 语句'
                )
              }
              leftIcon={<Code2 className="w-3 h-3" />}
            >
              复制 transition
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
                  <Sliders className="w-4 h-4 text-emerald-500" />
                  二维交互控制平面 (拖拽 P1 与 P2 控制柄)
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
                    stroke="#0f172a"
                    strokeWidth="3.5"
                    className="dark:stroke-emerald-400"
                  />

                  {/* P0 Start point */}
                  <circle cx={toSvgX(0)} cy={toSvgY(0)} r="4.5" fill="#64748b" />
                  {/* P3 End point */}
                  <circle cx={toSvgX(1)} cy={toSvgY(1)} r="4.5" fill="#64748b" />

                  {/* P1 Handle (Green) */}
                  <circle
                    cx={toSvgX(x1)}
                    cy={toSvgY(y1)}
                    r="8"
                    fill="#10b981"
                    stroke="#ffffff"
                    strokeWidth="2.5"
                    onPointerDown={handlePointerDown(1)}
                    className="cursor-grab active:cursor-grabbing drop-shadow"
                  />
                  <text
                    x={toSvgX(x1) + 10}
                    y={toSvgY(y1) + 4}
                    className="text-[10px] font-mono fill-emerald-600 dark:fill-emerald-400 font-bold"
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
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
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
                    className="w-full accent-emerald-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-500">
                    <span>Y1 (-0.5~1.5)</span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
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
                    className="w-full accent-emerald-500"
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
                  经典动效贝塞尔曲线库 (点击即可套用)
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {PRESET_CURVES.length} 个预设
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
                    className="p-2.5 rounded-xl border border-slate-200/90 dark:border-slate-800/90 hover:border-emerald-500/50 flex flex-col gap-1.5 text-left transition-all hover:bg-slate-50 dark:hover:bg-slate-800/60 group shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-1.5 min-w-0">
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate min-w-0 flex-1 text-xs">
                        {p.name}
                      </span>
                      <span
                        className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md whitespace-nowrap shrink-0 leading-none ${
                          p.category === '标准'
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/50 dark:border-blue-800/50'
                            : p.category === '平滑'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/50'
                            : 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200/50 dark:border-amber-800/50'
                        }`}
                      >
                        {p.category}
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
                  动效加速实况对比 (Live Dynamic Preview)
                </h3>

                {/* Animation Controls */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={restartAnimation}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                    title="重启动画"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <label className="flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={loop}
                      onChange={(e) => setLoop(e.target.checked)}
                      className="rounded accent-emerald-500"
                    />
                    <span>循环动效</span>
                  </label>
                </div>
              </div>

              {/* Mode Switcher */}
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">动效类型:</span>
                {[
                  { id: 'translate', label: '平移动态' },
                  { id: 'scale', label: '缩放回弹' },
                  { id: 'rotate', label: '旋转加速度' },
                  { id: 'opacity', label: '透明度淡入' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => {
                      setPreviewWidget(mode.id as any);
                      restartAnimation();
                    }}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      previewWidget === mode.id
                        ? 'bg-emerald-500 text-white font-medium shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {/* Duration Slider */}
              <div className="flex items-center gap-3 text-xs">
                <span className="text-slate-400 w-20">持续时间:</span>
                <input
                  type="range"
                  min="200"
                  max="3000"
                  step="50"
                  value={durationMs}
                  onChange={(e) => setDurationMs(Number(e.target.value))}
                  className="flex-1 accent-emerald-500"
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
                    <span className="text-emerald-600 dark:text-emerald-400">
                      ★ 自定义曲线 (Your Custom Curve)
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {bezierString}
                    </span>
                  </div>

                  <div className="h-14 w-full bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-2 flex items-center relative overflow-hidden">
                    {isPlaying && (
                      <div
                        className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold text-xs shadow-md"
                        style={{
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
                    <span>匀速基准 (Linear Reference)</span>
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
                Tailwind CSS 配置代码片段 (tailwind.config.js)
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
