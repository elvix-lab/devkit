import React, { useState, useMemo } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { useApp } from '../../context/AppContext';
import {
  FileCode,
  Download,
  Copy,
  ZoomIn,
  ZoomOut,
  Sparkles,
  Code2,
  Check,
  Shapes,
  Eye,
  AlignLeft,
  Layers,
  FileCheck,
  RotateCcw,
} from 'lucide-react';
import { Button } from '../../components/ui/button';

const toolMeta = {
  id: 'svg-editor',
  categoryId: 'graphics' as const,
  name: 'SVG 矢量图形与代码编辑器',
  nameEn: 'SVG Vector & Code Studio',
  description: '实时 SVG 矢量预览与编辑、路径列表与检测、代码格式化/压缩、React JSX 组件转换与 Data-URI 导出',
  keywords: ['svg', 'vector', 'code', 'editor', 'jsx', 'data-uri', '矢量图', '路径'],
  icon: FileCode,
  sampleInput: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <circle cx="50" cy="50" r="45" fill="#10b981" />
  <circle cx="50" cy="50" r="38" fill="none" stroke="#34d399" stroke-width="2" />
  <path d="M32 50 L45 62 L68 38" stroke="#ffffff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" />
</svg>`,
};

interface PathItem {
  id: number;
  tag: string;
  d?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: string;
  extra?: string;
}

const SAMPLE_SVGS = [
  {
    name: '成功徽章 (Check Badge)',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <circle cx="50" cy="50" r="45" fill="#10b981" />
  <circle cx="50" cy="50" r="38" fill="none" stroke="#34d399" stroke-width="2" />
  <path d="M32 50 L45 62 L68 38" stroke="#ffffff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" />
</svg>`,
  },
  {
    name: '极客星徽 (Cyber Star)',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <polygon points="50,8 63,36 94,36 69,54 78,84 50,66 22,84 31,54 6,36 37,36" fill="#f59e0b" stroke="#d97706" stroke-width="3" stroke-linejoin="round"/>
  <circle cx="50" cy="50" r="14" fill="#fbbf24" opacity="0.8" />
</svg>`,
  },
  {
    name: '双色流体 (Fluid Wave)',
    svg: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3b82f6" />
      <stop offset="100%" stop-color="#8b5cf6" />
    </linearGradient>
  </defs>
  <rect x="10" y="10" width="100" height="100" rx="26" fill="url(#grad1)" />
  <path d="M25 65 C40 45, 80 85, 95 65" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
</svg>`,
  },
];

export const SvgEditorTool: React.FC = () => {
  const { showToast } = useApp();
  const [svgCode, setSvgCode] = useState(SAMPLE_SVGS[0].svg);
  const [zoom, setZoom] = useState(1);
  const [bgStyle, setBgStyle] = useState<'checker' | 'white' | 'dark'>('checker');
  const [showWireframe, setShowWireframe] = useState(false);
  const [activeTab, setActiveTab] = useState<'paths' | 'jsx' | 'datauri'>('paths');

  // Extract metadata and element paths from SVG string
  const { pathsList, svgMeta } = useMemo(() => {
    const list: PathItem[] = [];
    let viewBox = '未指定';
    let width = '';
    let height = '';

    const vbMatch = svgCode.match(/viewBox=["']([^"']+)["']/i);
    if (vbMatch) viewBox = vbMatch[1];

    const wMatch = svgCode.match(/width=["']([^"']+)["']/i);
    if (wMatch) width = wMatch[1];

    const hMatch = svgCode.match(/height=["']([^"']+)["']/i);
    if (hMatch) height = hMatch[1];

    // Find all <path ...>
    const pathRegex = /<path\b([^>]*)\/?>/gi;
    let match;
    let idx = 1;
    while ((match = pathRegex.exec(svgCode)) !== null) {
      const attrs = match[1];
      const dMatch = attrs.match(/\bd=["']([^"']+)["']/i);
      const fillMatch = attrs.match(/\bfill=["']([^"']+)["']/i);
      const strokeMatch = attrs.match(/\bstroke=["']([^"']+)["']/i);
      const strokeWidthMatch = attrs.match(/\bstroke-width=["']([^"']+)["']/i);

      list.push({
        id: idx++,
        tag: 'path',
        d: dMatch ? dMatch[1] : '',
        fill: fillMatch ? fillMatch[1] : undefined,
        stroke: strokeMatch ? strokeMatch[1] : undefined,
        strokeWidth: strokeWidthMatch ? strokeWidthMatch[1] : undefined,
      });
    }

    // Find <circle ...>
    const circleRegex = /<circle\b([^>]*)\/?>/gi;
    while ((match = circleRegex.exec(svgCode)) !== null) {
      const attrs = match[1];
      const cx = attrs.match(/\bcx=["']([^"']+)["']/i)?.[1] || '0';
      const cy = attrs.match(/\bcy=["']([^"']+)["']/i)?.[1] || '0';
      const r = attrs.match(/\br=["']([^"']+)["']/i)?.[1] || '0';
      const fillMatch = attrs.match(/\bfill=["']([^"']+)["']/i);
      const strokeMatch = attrs.match(/\bstroke=["']([^"']+)["']/i);

      list.push({
        id: idx++,
        tag: 'circle',
        extra: `cx=${cx} cy=${cy} r=${r}`,
        fill: fillMatch ? fillMatch[1] : undefined,
        stroke: strokeMatch ? strokeMatch[1] : undefined,
      });
    }

    // Find <rect ...>
    const rectRegex = /<rect\b([^>]*)\/?>/gi;
    while ((match = rectRegex.exec(svgCode)) !== null) {
      const attrs = match[1];
      const w = attrs.match(/\bwidth=["']([^"']+)["']/i)?.[1] || '';
      const h = attrs.match(/\bheight=["']([^"']+)["']/i)?.[1] || '';
      const rx = attrs.match(/\brx=["']([^"']+)["']/i)?.[1];
      const fillMatch = attrs.match(/\bfill=["']([^"']+)["']/i);
      const strokeMatch = attrs.match(/\bstroke=["']([^"']+)["']/i);

      list.push({
        id: idx++,
        tag: 'rect',
        extra: `w=${w} h=${h}${rx ? ` rx=${rx}` : ''}`,
        fill: fillMatch ? fillMatch[1] : undefined,
        stroke: strokeMatch ? strokeMatch[1] : undefined,
      });
    }

    // Find <polygon ...>
    const polyRegex = /<polygon\b([^>]*)\/?>/gi;
    while ((match = polyRegex.exec(svgCode)) !== null) {
      const attrs = match[1];
      const pts = attrs.match(/\bpoints=["']([^"']+)["']/i)?.[1] || '';
      const fillMatch = attrs.match(/\bfill=["']([^"']+)["']/i);
      const strokeMatch = attrs.match(/\bstroke=["']([^"']+)["']/i);

      list.push({
        id: idx++,
        tag: 'polygon',
        extra: `顶点: ${pts.split(/\s+/).length}个`,
        d: pts,
        fill: fillMatch ? fillMatch[1] : undefined,
        stroke: strokeMatch ? strokeMatch[1] : undefined,
      });
    }

    return {
      pathsList: list,
      svgMeta: { viewBox, width, height, totalElements: list.length },
    };
  }, [svgCode]);

  // Ensure injected SVG reliably expands within the viewport stage
  const renderableSvg = useMemo(() => {
    let code = svgCode.trim();
    if (!code.startsWith('<svg')) return code;

    // If SVG doesn't have width or height, inject width="100%" height="100%" to guarantee rendering
    if (!code.includes('width=') && !code.includes('height=')) {
      code = code.replace(/<svg\b/i, '<svg width="100%" height="100%" ');
    }
    return code;
  }, [svgCode]);

  // React JSX Component code
  const jsxCode = useMemo(() => {
    let jsx = svgCode
      .replace(/stroke-width/g, 'strokeWidth')
      .replace(/stroke-linecap/g, 'strokeLinecap')
      .replace(/stroke-linejoin/g, 'strokeLinejoin')
      .replace(/stroke-dasharray/g, 'strokeDasharray')
      .replace(/fill-opacity/g, 'fillOpacity')
      .replace(/stroke-opacity/g, 'strokeOpacity')
      .replace(/stop-color/g, 'stopColor')
      .replace(/stop-opacity/g, 'stopOpacity')
      .replace(/clip-path/g, 'clipPath');

    jsx = jsx.replace('xmlns="http://www.w3.org/2000/svg"', '{...props}');

    return `import React from 'react';

export const SvgIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  ${jsx.trim()}
);`;
  }, [svgCode]);

  // Data URI
  const dataUri = useMemo(() => {
    const encoded = encodeURIComponent(svgCode.trim())
      .replace(/'/g, '%27')
      .replace(/"/g, '%22');
    return `data:image/svg+xml;charset=utf-8,${encoded}`;
  }, [svgCode]);

  const cssBackground = useMemo(() => {
    return `background-image: url("${dataUri}");
background-repeat: no-repeat;
background-size: contain;`;
  }, [dataUri]);

  // Download SVG
  const handleDownload = () => {
    const blob = new Blob([svgCode], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vector-graphic.svg';
    a.click();
    URL.revokeObjectURL(url);
    showToast('已下载 SVG 文件', 'success');
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast(`已复制 ${label}`, 'success');
  };

  // Minify SVG
  const handleMinify = () => {
    const minified = svgCode
      .replace(/\s+/g, ' ')
      .replace(/>\s+</g, '><')
      .trim();
    setSvgCode(minified);
    showToast('已压缩 SVG 代码');
  };

  // Prettify SVG Indentation
  const handleFormat = () => {
    try {
      let formatted = '';
      let pad = 0;
      const clean = svgCode.replace(/>\s+</g, '><').trim();
      const tags = clean.split(/(?=<)|(?<=>)/);

      tags.forEach((element) => {
        if (!element.trim()) return;
        if (element.match(/^<\/\w/)) {
          pad = Math.max(0, pad - 1);
        }
        formatted += '  '.repeat(pad) + element.trim() + '\n';
        if (element.match(/^<\w[^>]*[^\/]>$/) && !element.startsWith('<!')) {
          pad++;
        }
      });
      setSvgCode(formatted.trim());
      showToast('已格式化 SVG 缩进');
    } catch {
      showToast('格式化失败，请检查 SVG 语法', 'error');
    }
  };

  return (
    <ToolLayout tool={toolMeta as any}>
      <div className="w-full space-y-3">
        {/* Compact Top Action Bar */}
        <div className="flex items-center justify-between bg-white dark:bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex-wrap gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-semibold text-slate-500 shrink-0">
              内置矢量范例:
            </span>
            {SAMPLE_SVGS.map((s, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setSvgCode(s.svg);
                  showToast(`已载入「${s.name}」`);
                }}
                className="px-2.5 py-1 text-xs rounded-lg bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors font-medium"
              >
                {s.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant="secondary"
              size="xs"
              onClick={handleFormat}
              leftIcon={<AlignLeft className="w-3.5 h-3.5 text-slate-500" />}
            >
              格式化
            </Button>
            <Button
              variant="secondary"
              size="xs"
              onClick={handleMinify}
              leftIcon={<Sparkles className="w-3.5 h-3.5 text-amber-500" />}
            >
              压缩
            </Button>
            <Button
              variant="primary"
              size="xs"
              onClick={handleDownload}
              leftIcon={<Download className="w-3.5 h-3.5" />}
            >
              下载 .SVG
            </Button>
          </div>
        </div>

        {/* Main Grid: Left Code Editor, Right Live Render Stage + Paths Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
          {/* Left: Code Editor Card */}
          <div className="lg:col-span-6 flex flex-col bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800/80 mb-2.5">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <FileCode className="w-4 h-4 text-emerald-500" />
                SVG 源码编辑 (实时双向联动)
              </span>
              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                <span>{svgCode.length} 字符</span>
                <span>•</span>
                <span>{svgCode.split('\n').length} 行</span>
              </div>
            </div>

            <textarea
              value={svgCode}
              onChange={(e) => setSvgCode(e.target.value)}
              placeholder="粘贴或编写 <svg> ... </svg> 代码"
              className="w-full h-[420px] p-3 rounded-lg bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1.5 focus:ring-emerald-500 leading-relaxed resize-none"
            />

            <div className="flex items-center justify-between pt-2.5 mt-1 border-t border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center gap-1.5">
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => copyText(svgCode, 'SVG 源码')}
                  leftIcon={<Copy className="w-3 h-3" />}
                >
                  复制 SVG 源码
                </Button>
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => copyText(dataUri, 'Data URI')}
                >
                  复制 Data URI
                </Button>
              </div>

              <div className="text-[11px] text-slate-400 font-mono">
                {svgMeta.viewBox !== '未指定' ? `viewBox: ${svgMeta.viewBox}` : '无 viewBox'}
              </div>
            </div>
          </div>

          {/* Right: Live Viewport & Inspector */}
          <div className="lg:col-span-6 flex flex-col gap-3">
            {/* Visual Viewport Card */}
            <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex flex-col">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800/80 mb-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-sky-500" />
                    矢量渲染视口
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 font-semibold border border-sky-200 dark:border-sky-800/50">
                    {pathsList.length} 个矢量元素
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs">
                  {/* Wireframe path outline toggle */}
                  <button
                    onClick={() => setShowWireframe(!showWireframe)}
                    title="高亮显示路径轮廓与骨架"
                    className={`px-2 py-0.5 rounded text-[10px] font-medium border transition-colors ${
                      showWireframe
                        ? 'bg-amber-500 text-white border-amber-500 font-bold'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {showWireframe ? '已显轮廓' : '轮廓高亮'}
                  </button>

                  {/* Zoom controls */}
                  <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700">
                    <button
                      onClick={() => setZoom(Math.max(0.3, zoom - 0.2))}
                      className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      title="缩小"
                    >
                      <ZoomOut className="w-3 h-3" />
                    </button>
                    <span className="font-mono text-[10px] px-1 font-bold">
                      {Math.round(zoom * 100)}%
                    </span>
                    <button
                      onClick={() => setZoom(Math.min(3, zoom + 0.2))}
                      className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      title="放大"
                    >
                      <ZoomIn className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => setZoom(1)}
                      className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      title="重置缩放 100%"
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                    </button>
                  </div>

                  {/* Bg switcher */}
                  {(['checker', 'white', 'dark'] as const).map((bg) => (
                    <button
                      key={bg}
                      onClick={() => setBgStyle(bg)}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${
                        bgStyle === bg
                          ? 'bg-slate-800 text-white dark:bg-white dark:text-slate-900 font-bold border-transparent'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {bg === 'checker' ? '网格' : bg === 'white' ? '白底' : '黑底'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Viewport Canvas: Guarantees Visible Scaled Vector Graphic */}
              <div
                className={`w-full h-[250px] rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center overflow-hidden transition-all relative ${
                  bgStyle === 'dark'
                    ? 'bg-slate-950'
                    : bgStyle === 'white'
                    ? 'bg-white'
                    : 'bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:16px_16px] bg-slate-50 dark:bg-slate-900'
                }`}
              >
                <div
                  style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}
                  className={`transition-transform duration-150 flex items-center justify-center w-56 h-56 sm:w-64 sm:h-64 [&>svg]:w-full [&>svg]:h-full [&>svg]:max-w-full [&>svg]:max-h-full [&>svg]:block [&>svg]:object-contain ${
                    showWireframe
                      ? '[&_path]:stroke-sky-500! [&_path]:stroke-[2px]! [&_circle]:stroke-emerald-500! [&_circle]:stroke-[2px]! [&_polygon]:stroke-amber-500! [&_polygon]:stroke-[2px]!'
                      : ''
                  }`}
                  dangerouslySetInnerHTML={{ __html: renderableSvg }}
                />
              </div>
            </div>

            {/* Bottom Panel: Tabbed View for Paths, JSX Component, and CSS */}
            <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex flex-col">
              {/* Tab Selector */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800/80 mb-2.5">
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full">
                  <button
                    onClick={() => setActiveTab('paths')}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      activeTab === 'paths'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <Shapes className="w-3.5 h-3.5 shrink-0" />
                    <span className="whitespace-nowrap shrink-0">矢量图元 ({pathsList.length})</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('jsx')}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      activeTab === 'jsx'
                        ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 font-bold'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="whitespace-nowrap shrink-0">React JSX</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('datauri')}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      activeTab === 'datauri'
                        ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 font-bold'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <FileCheck className="w-3.5 h-3.5 shrink-0" />
                    <span className="whitespace-nowrap shrink-0">CSS Data-URI</span>
                  </button>
                </div>

                {activeTab === 'jsx' && (
                  <Button
                    variant="primary"
                    size="xs"
                    onClick={() => copyText(jsxCode, 'React JSX 组件代码')}
                    leftIcon={<Copy className="w-3 h-3" />}
                  >
                    复制组件
                  </Button>
                )}
                {activeTab === 'datauri' && (
                  <Button
                    variant="primary"
                    size="xs"
                    onClick={() => copyText(cssBackground, 'CSS Background 代码')}
                    leftIcon={<Copy className="w-3 h-3" />}
                  >
                    复制 CSS
                  </Button>
                )}
              </div>

              {/* Tab 1: Paths Inspector */}
              {activeTab === 'paths' && (
                <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                  {pathsList.length === 0 ? (
                    <div className="text-center py-6 text-xs text-slate-400">
                      未在当前 SVG 中解析出常见路径标签 (&lt;path&gt;, &lt;circle&gt;, &lt;rect&gt;)
                    </div>
                  ) : (
                    pathsList.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold shrink-0">
                            &lt;{item.tag}&gt;
                          </span>
                          {item.d ? (
                            <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300 truncate max-w-xs">
                              d="{item.d}"
                            </span>
                          ) : item.extra ? (
                            <span className="font-mono text-[11px] text-slate-500 truncate max-w-xs">
                              {item.extra}
                            </span>
                          ) : null}
                          {item.fill && (
                            <span
                              className="w-3 h-3 rounded-full border border-black/10 shrink-0"
                              style={{ backgroundColor: item.fill }}
                              title={`fill: ${item.fill}`}
                            />
                          )}
                          {item.stroke && (
                            <span
                              className="w-3 h-3 rounded border border-black/20 shrink-0"
                              style={{ borderColor: item.stroke }}
                              title={`stroke: ${item.stroke}`}
                            />
                          )}
                        </div>

                        {item.d && (
                          <button
                            onClick={() => copyText(item.d!, `路径 #${item.id} 数据`)}
                            className="text-[11px] px-2 py-0.5 rounded bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 hover:text-emerald-500 shrink-0 ml-2 font-medium"
                          >
                            复制路径 d
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Tab 2: React JSX */}
              {activeTab === 'jsx' && (
                <pre className="p-2.5 rounded-lg bg-slate-950 text-slate-200 font-mono text-xs overflow-x-auto max-h-[160px] select-all whitespace-pre-wrap leading-relaxed">
                  <code>{jsxCode}</code>
                </pre>
              )}

              {/* Tab 3: CSS Data-URI */}
              {activeTab === 'datauri' && (
                <pre className="p-2.5 rounded-lg bg-slate-950 text-slate-200 font-mono text-xs overflow-x-auto max-h-[160px] select-all whitespace-pre-wrap leading-relaxed">
                  <code>{cssBackground}</code>
                </pre>
              )}
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};

export default SvgEditorTool;
