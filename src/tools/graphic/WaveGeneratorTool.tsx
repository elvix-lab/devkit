import React, { useState, useMemo } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import {
  Download,
  Copy,
  ArrowUpDown,
  RefreshCw,
  Code2,
  Palette,
  Pipette,
  Layers,
  Activity,
  Check,
} from 'lucide-react';
import { Button } from '../../components/ui/button';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'wave-generator')!;

const WAVE_PRESETS = [
  {
    nameEn: 'Glacier',
    nameZh: '冰雪之境',
    nameJa: '氷河',
    layers: 4,
    frequency: 3,
    amplitude: 70,
    color: '#06b6d4',
  },
  {
    nameEn: 'Ocean Swell',
    nameZh: '海浪涌动',
    nameJa: 'オーシャン',
    layers: 3,
    frequency: 3,
    amplitude: 65,
    color: '#10b981',
  },
  {
    nameEn: 'Stacked',
    nameZh: '多重层叠',
    nameJa: 'マルチレイヤー',
    layers: 4,
    frequency: 4,
    amplitude: 75,
    color: '#3b82f6',
  },
  {
    nameEn: 'Deep Tide',
    nameZh: '动感深澜',
    nameJa: 'ディープタイド',
    layers: 3,
    frequency: 2,
    amplitude: 95,
    color: '#8b5cf6',
  },
  {
    nameEn: 'Minimal',
    nameZh: '极简微澜',
    nameJa: 'ミニマル',
    layers: 2,
    frequency: 2,
    amplitude: 45,
    color: '#f59e0b',
  },
];

export const WaveGeneratorTool: React.FC = () => {
  const { showToast, crystalGlass, tr } = useApp();

  // Wave parameters
  const [layersCount, setLayersCount] = useState(3);
  const [frequency, setFrequency] = useState(3); // number of wave peaks
  const [amplitude, setAmplitude] = useState(65); // wave height / amplitude
  const [isTop, setIsTop] = useState(false); // top or bottom divider
  const [baseColor, setBaseColor] = useState('#06b6d4');
  const [seed, setSeed] = useState(42);
  const [activeTab, setActiveTab] = useState<'svg' | 'css'>('svg');

  // Generate multi-layer wave SVG paths with Catmull-Rom cubic Bezier curves
  const waveSvgData = useMemo(() => {
    const width = 1440;
    const height = 300;
    const numPoints = 64; // High sample resolution across width
    const layers = [];

    for (let layerIdx = 0; layerIdx < layersCount; layerIdx++) {
      const layerOffset = (layersCount - 1 - layerIdx) * 24;
      const layerAmp = amplitude * (0.8 + layerIdx * 0.12);
      const layerPhase = (seed * 1.7 + layerIdx * 1.6) % (Math.PI * 2);

      // Sample points along the wave
      const points: { x: number; y: number }[] = [];
      for (let i = 0; i <= numPoints; i++) {
        const progress = i / numPoints; // 0 to 1
        const x = progress * width;
        const angle = progress * frequency * Math.PI * 2 + layerPhase;

        // Primary sine wave + secondary subtle harmonic for natural fluid wave shape
        const waveY =
          Math.sin(angle) * layerAmp +
          Math.cos(angle * 2 + 0.8) * (layerAmp * 0.24);

        const baseY = isTop
          ? height - 85 - layerOffset
          : 85 + layerOffset;

        const y = Math.max(10, Math.min(height - 10, baseY + waveY));
        points.push({ x, y });
      }

      // Convert points to smooth cubic Bezier path
      let pathD = isTop
        ? `M 0 0 L 0 ${points[0].y.toFixed(1)}`
        : `M 0 ${height} L 0 ${points[0].y.toFixed(1)}`;

      for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[Math.max(i - 1, 0)];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = points[Math.min(i + 2, points.length - 1)];

        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;

        pathD += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
      }

      pathD += isTop ? ` L ${width} 0 Z` : ` L ${width} ${height} Z`;

      const opacity = (0.35 + (layerIdx + 1) * (0.65 / layersCount)).toFixed(2);
      layers.push({ pathD, opacity });
    }

    return { width, height, layers };
  }, [layersCount, frequency, amplitude, isTop, seed]);

  // Validate hex color before injecting into SVG markup or color input
  const safeBaseColor = useMemo(() => {
    const trimmed = baseColor.trim();
    return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed)
      ? trimmed
      : '#06b6d4';
  }, [baseColor]);

  // Construct raw SVG code
  const svgCode = useMemo(() => {
    const { width, height, layers } = waveSvgData;
    const paths = layers
      .map(
        (l) =>
          `  <path fill="${safeBaseColor}" fill-opacity="${l.opacity}" d="${l.pathD}"/>`
      )
      .join('\n');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
${paths}
</svg>`;
  }, [waveSvgData, safeBaseColor]);

  // CSS snippet
  const cssCode = useMemo(() => {
    const encoded = encodeURIComponent(svgCode.trim())
      .replace(/'/g, '%27')
      .replace(/"/g, '%22');

    return `.wave-divider {
  width: 100%;
  height: 120px;
  background-image: url("data:image/svg+xml;charset=utf-8,${encoded}");
  background-repeat: no-repeat;
  background-size: 100% 100%;
  background-position: ${isTop ? 'top' : 'bottom'};
}`;
  }, [svgCode, isTop]);

  const copyText = async (text: string, label: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) showToast(tr(`Copied ${label}`, `已复制 ${label}`, `${label} をコピーしました`), 'success');
  };

  const handleDownload = () => {
    const blob = new Blob([svgCode], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wave-divider-${isTop ? 'top' : 'bottom'}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(tr('Wave SVG downloaded', '已下载波浪 SVG 文件', '波形 SVG を保存しました'), 'success');
  };

  const handleRandomize = () => {
    setSeed(Math.floor(Math.random() * 1000) + 1);
    showToast(tr('Generated new random wave', '已生成全新随机波形', 'ランダムな波形を生成しました'));
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onLoadSample={() => {
        setLayersCount(4);
        setFrequency(3);
        setAmplitude(70);
        setBaseColor('#06b6d4');
        setIsTop(false);
        setSeed(42);
      }}
    >
      <div className="w-full space-y-3">
        {/* Preset & Quick Actions Toolbar */}
        <div className="flex items-center justify-between bg-white dark:bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex-wrap gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-semibold text-slate-500 shrink-0">
              {tr('Presets:', '波浪预设:', 'プリセット:')}
            </span>
            {WAVE_PRESETS.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setLayersCount(preset.layers);
                  setFrequency(preset.frequency);
                  setAmplitude(preset.amplitude);
                  setBaseColor(preset.color);
                  showToast(tr(`Applied "${preset.nameEn}"`, `已应用「${preset.nameZh}」`, `「${preset.nameJa}」を適用しました`));
                }}
                className="px-2.5 py-1 text-xs rounded-lg bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors font-medium"
              >
                {tr(preset.nameEn, preset.nameZh, preset.nameJa)}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant="secondary"
              size="xs"
              onClick={handleRandomize}
              leftIcon={<RefreshCw className="w-3 h-3 text-slate-500" />}
            >
              {tr('Randomize', '随机波形', 'ランダム')}
            </Button>
            <Button
              variant="secondary"
              size="xs"
              onClick={() => setIsTop(!isTop)}
              leftIcon={<ArrowUpDown className="w-3 h-3 text-sky-500" />}
            >
              {isTop ? tr('Flip to Bottom', '翻转到底部分割', '下部へ反転') : tr('Flip to Top', '翻转到顶部分割', '上部へ反転')}
            </Button>
            <Button
              variant="primary"
              size="xs"
              onClick={handleDownload}
              leftIcon={<Download className="w-3 h-3" />}
            >
              {tr('Download .SVG', '下载 .SVG', '.SVG を保存')}
            </Button>
          </div>
        </div>

        {/* Parameters & Wave Color Section */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* Left Zone: 3 Numeric Geometry Sliders (7 cols on lg) */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <Activity className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                <span>{tr('Wave Geometry', '波动几何参数', '波形パラメータ')}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                {/* Layers */}
                <div className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/60">
                  <div className="flex justify-between items-center text-slate-600 dark:text-slate-300 mb-1.5 font-medium">
                    <span className="text-[11px]">{tr('Layers:', '波浪层数:', 'レイヤー数:')}</span>
                    <span className="px-1.5 py-0.5 rounded-md font-mono text-[10px] font-bold bg-cyan-100 dark:bg-cyan-950/80 text-cyan-700 dark:text-cyan-300 border border-cyan-300/60 dark:border-cyan-700/60">
                      {tr(`${layersCount}`, `${layersCount} 层`, `${layersCount} 層`)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={layersCount}
                    onChange={(e) => setLayersCount(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                    <span>1</span>
                    <span>5</span>
                  </div>
                </div>

                {/* Frequency */}
                <div className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/60">
                  <div className="flex justify-between items-center text-slate-600 dark:text-slate-300 mb-1.5 font-medium">
                    <span className="text-[11px]">{tr('Frequency:', '波峰频率:', '周波数:')}</span>
                    <span className="px-1.5 py-0.5 rounded-md font-mono text-[10px] font-bold bg-cyan-100 dark:bg-cyan-950/80 text-cyan-700 dark:text-cyan-300 border border-cyan-300/60 dark:border-cyan-700/60">
                      {tr(`${frequency} peaks`, `${frequency} 峰`, `${frequency} 山`)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="6"
                    value={frequency}
                    onChange={(e) => setFrequency(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                    <span>1</span>
                    <span>6</span>
                  </div>
                </div>

                {/* Amplitude */}
                <div className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/60">
                  <div className="flex justify-between items-center text-slate-600 dark:text-slate-300 mb-1.5 font-medium">
                    <span className="text-[11px]">{tr('Amplitude:', '波浪振幅:', '振幅:')}</span>
                    <span className="px-1.5 py-0.5 rounded-md font-mono text-[10px] font-bold bg-cyan-100 dark:bg-cyan-950/80 text-cyan-700 dark:text-cyan-300 border border-cyan-300/60 dark:border-cyan-700/60">
                      {amplitude}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="120"
                    value={amplitude}
                    onChange={(e) => setAmplitude(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                    <span>20</span>
                    <span>120</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Zone: Color Designer & Swatches (5 cols on lg, with elegant vertical separator) */}
            <div className="lg:col-span-5 lg:border-l lg:border-slate-200/80 lg:dark:border-slate-800/80 lg:pl-5 flex flex-col justify-between space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                <div className="flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                  <span>{tr('Wave Color & Swatches', '波浪色彩与色板', 'カラーとスウォッチ')}</span>
                </div>
                <span className="font-mono text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {baseColor}
                </span>
              </div>

              {/* Color input bar + curated swatches in one well-spaced responsive flow */}
              <div className="flex items-center gap-2.5 flex-wrap">
                {/* Main color input bar */}
                <div className="relative flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-600 transition-colors w-36 shrink-0 shadow-2xs">
                  <div
                    className="w-5 h-5 rounded-full ring-1 ring-black/10 dark:ring-white/20 shadow-2xs shrink-0 cursor-pointer overflow-hidden relative"
                    style={{ backgroundColor: safeBaseColor }}
                    title={tr('Open color picker', '点击打开系统调色盘', 'カラーピッカーを開く')}
                  >
                    <input
                      type="color"
                      value={safeBaseColor.length === 7 ? safeBaseColor : '#06b6d4'}
                      onChange={(e) => setBaseColor(e.target.value)}
                      className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                    />
                  </div>
                  <input
                    type="text"
                    value={baseColor}
                    onChange={(e) => setBaseColor(e.target.value)}
                    placeholder="#06b6d4"
                    maxLength={7}
                    className="w-full bg-transparent font-mono text-xs font-bold text-slate-800 dark:text-slate-200 uppercase focus:outline-none"
                  />
                  {'EyeDropper' in window && (
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const dropper = new (window as any).EyeDropper();
                          const result = await dropper.open();
                          if (result?.sRGBHex) {
                            setBaseColor(result.sRGBHex);
                            showToast(tr(`Picked color: ${result.sRGBHex}`, `已吸取颜色: ${result.sRGBHex}`, `色を取得しました: ${result.sRGBHex}`));
                          }
                        } catch {}
                      }}
                      className="p-1 rounded text-slate-400 hover:text-cyan-500 hover:bg-slate-200/50 dark:hover:bg-slate-700/50 transition-colors shrink-0 cursor-pointer"
                      title={tr('Pick color from screen', '屏幕吸色', 'スポイト')}
                    >
                      <Pipette className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Curated quick color swatches - fully responsive, no scrollbars, elegant checkmarks */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { name: tr('Cyan', '海青/冰晶', 'シアン'), color: '#06b6d4' },
                    { name: tr('Emerald', '翠绿', 'エメラルド'), color: '#10b981' },
                    { name: tr('Blue', '科技蓝', 'ブルー'), color: '#3b82f6' },
                    { name: tr('Violet', '魅紫', 'バイオレット'), color: '#8b5cf6' },
                    { name: tr('Rose', '赤霞', 'ローズ'), color: '#f43f5e' },
                    { name: tr('Orange', '暖橙', 'オレンジ'), color: '#f97316' },
                    { name: tr('Amber', '金珀', 'アンバー'), color: '#f59e0b' },
                    { name: tr('Obsidian', '曜黑', 'オブシディアン'), color: '#0f172a' },
                  ].map((swatch) => {
                    const isSelected = baseColor.toLowerCase() === swatch.color.toLowerCase();
                    return (
                      <button
                        key={swatch.color}
                        type="button"
                        onClick={() => setBaseColor(swatch.color)}
                        title={swatch.name}
                        className={`relative w-6 h-6 rounded-full transition-[transform,background-color,border-color,color,box-shadow,opacity] hover:scale-110 shrink-0 cursor-pointer flex items-center justify-center ${
                          isSelected
                            ? 'ring-2 ring-cyan-400 dark:ring-cyan-300 ring-offset-2 dark:ring-offset-slate-900 scale-105 shadow-xs'
                            : 'border border-black/10 dark:border-white/10 hover:shadow-2xs'
                        }`}
                        style={{ backgroundColor: swatch.color }}
                      >
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Visual Stage Preview */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs overflow-hidden flex flex-col">
          {/* If Top Wave, place at top */}
          {isTop && (
            <div className="w-full h-28 sm:h-36 overflow-hidden">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox={`0 0 ${waveSvgData.width} ${waveSvgData.height}`}
                preserveAspectRatio="none"
                className="w-full h-full block"
              >
                {waveSvgData.layers.map((l, idx) => (
                  <path key={idx} fill={safeBaseColor} fillOpacity={l.opacity} d={l.pathD} />
                ))}
              </svg>
            </div>
          )}

          {/* Simulated Web Page Hero Section */}
          <div className="py-8 px-4 sm:py-10 sm:px-6 bg-slate-50/80 dark:bg-slate-950/80 flex flex-col items-center justify-center text-center gap-2">
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-400/20 uppercase tracking-wider">
              {isTop ? tr('Top Wave Divider', '网页顶部波浪分割', '上部ウェーブ区切り') : tr('Bottom Fluid Wave', '网页底部流体波浪', '下部ウェーブ区切り')}
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
              {tr('Fluid section transitions for modern web layouts', '打造极具视觉冲击力的流体设计', 'モダンなWebレイアウトの流体デザイン')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-lg leading-relaxed">
              {tr('Drop smooth multi-layer SVG waves between sections to replace flat straight edges with natural depth.', '将生成的平滑多层 SVG 波浪置入页头或内容段落之间，告别呆板的平直线条，增强界面生动感与空间进深。', '滑らかな多層 SVG 波形をセクション間に配置して、奥行きと動きのある界面を作ります。')}
            </p>
          </div>

          {/* If Bottom Wave, place at bottom */}
          {!isTop && (
            <div className="w-full h-28 sm:h-36 overflow-hidden">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox={`0 0 ${waveSvgData.width} ${waveSvgData.height}`}
                preserveAspectRatio="none"
                className="w-full h-full block"
              >
                {waveSvgData.layers.map((l, idx) => (
                  <path key={idx} fill={safeBaseColor} fillOpacity={l.opacity} d={l.pathD} />
                ))}
              </svg>
            </div>
          )}
        </div>

        {/* Code Snippet & Export */}
        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex flex-col gap-2.5">
          <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setActiveTab('svg')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === 'svg'
                    ? 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 font-bold border border-cyan-300/30'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Code2 className="w-3.5 h-3.5 shrink-0" />
                <span className="whitespace-nowrap shrink-0">{tr('SVG Code', 'SVG 矢量代码', 'SVG コード')}</span>
              </button>

              <button
                onClick={() => setActiveTab('css')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === 'css'
                    ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 font-bold'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5 shrink-0" />
                <span className="whitespace-nowrap shrink-0">{tr('CSS Background', 'CSS 背景类', 'CSS 背景')}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                variant="primary"
                size="xs"
                onClick={() =>
                  copyText(
                    activeTab === 'svg' ? svgCode : cssCode,
                    activeTab === 'svg' ? 'SVG' : 'CSS'
                  )
                }
                leftIcon={<Copy className="w-3 h-3" />}
              >
                {activeTab === 'svg' ? tr('Copy SVG', '复制 SVG 代码', 'SVG をコピー') : tr('Copy CSS', '复制 CSS 代码', 'CSS をコピー')}
              </Button>
            </div>
          </div>

          <pre className="p-3 rounded-lg bg-slate-950 text-slate-200 font-mono text-xs overflow-x-auto select-all max-h-40 whitespace-pre-wrap leading-relaxed">
            <code>{activeTab === 'svg' ? svgCode : cssCode}</code>
          </pre>
        </div>
      </div>
    </ToolLayout>
  );
};

export default WaveGeneratorTool;
