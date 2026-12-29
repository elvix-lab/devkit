import React, { useState } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import {
  LayoutGrid,
  Columns,
  Trash2,
  Sliders,
  Code2,
} from 'lucide-react';
import { Button } from '../../components/ui/button';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'css-layout')!;

interface GridCell {
  id: number;
  colSpan: number;
  rowSpan: number;
  label: string;
}

export const CssLayoutTool: React.FC = () => {
  const { showToast } = useApp();
  const [layoutMode, setLayoutMode] = useState<'grid' | 'flex'>('grid');

  // GRID STATE
  const [gridCols, setGridCols] = useState(3);
  const [gridRows, setGridRows] = useState(3);
  const [gridGap, setGridGap] = useState(16);
  const [gridJustifyItems, setGridJustifyItems] = useState('stretch');
  const [gridAlignItems, setGridAlignItems] = useState('stretch');

  const [gridCells, setGridCells] = useState<GridCell[]>([
    { id: 1, colSpan: 2, rowSpan: 1, label: '顶部横幅 (Span 2)' },
    { id: 2, colSpan: 1, rowSpan: 2, label: '侧边高卡 (Span Row 2)' },
    { id: 3, colSpan: 1, rowSpan: 1, label: '核心指标 A' },
    { id: 4, colSpan: 1, rowSpan: 1, label: '核心指标 B' },
    { id: 5, colSpan: 3, rowSpan: 1, label: '底部通栏 (Span 3)' },
  ]);
  const [selectedCellId, setSelectedCellId] = useState<number>(1);

  // FLEXBOX STATE
  const [flexDirection, setFlexDirection] = useState<'row' | 'row-reverse' | 'column' | 'column-reverse'>('row');
  const [flexWrap, setFlexWrap] = useState<'nowrap' | 'wrap' | 'wrap-reverse'>('wrap');
  const [justifyContent, setJustifyContent] = useState('space-between');
  const [alignItems, setAlignItems] = useState('center');
  const [flexGap, setFlexGap] = useState(16);
  const [flexItemsCount, setFlexItemsCount] = useState(5);

  // Compute CSS Grid output
  const gridCss = `display: grid;
grid-template-columns: repeat(${gridCols}, 1fr);
grid-template-rows: repeat(${gridRows}, auto);
gap: ${gridGap}px;
justify-items: ${gridJustifyItems};
align-items: ${gridAlignItems};`;

  // Compute Tailwind Grid classes
  const gridTailwind = `grid grid-cols-${gridCols} gap-[${gridGap}px] justify-items-${gridJustifyItems} items-${gridAlignItems}`;

  // Compute Flexbox output
  const flexCss = `display: flex;
flex-direction: ${flexDirection};
flex-wrap: ${flexWrap};
justify-content: ${justifyContent};
align-items: ${alignItems};
gap: ${flexGap}px;`;

  // Compute Tailwind Flex classes
  const flexTailwind = `flex ${
    flexDirection === 'row'
      ? 'flex-row'
      : flexDirection === 'column'
      ? 'flex-col'
      : flexDirection === 'row-reverse'
      ? 'flex-row-reverse'
      : 'flex-col-reverse'
  } ${flexWrap} justify-${justifyContent.replace('flex-', '').replace('space-', '')} items-${alignItems.replace(
    'flex-',
    ''
  )} gap-[${flexGap}px]`;

  const copyText = async (text: string, label: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) showToast(`已复制 ${label}`, 'success');
  };

  const updateSelectedCell = (updates: Partial<GridCell>) => {
    setGridCells(gridCells.map((c) => (c.id === selectedCellId ? { ...c, ...updates } : c)));
  };

  // Bento layout preset
  const applyBentoPreset = () => {
    setGridCols(4);
    setGridRows(3);
    setGridGap(16);
    setGridCells([
      { id: 1, colSpan: 2, rowSpan: 2, label: ' Bento 大展板 (2x2)' },
      { id: 2, colSpan: 2, rowSpan: 1, label: '横向功能条 (2x1)' },
      { id: 3, colSpan: 1, rowSpan: 1, label: '微状态 A' },
      { id: 4, colSpan: 1, rowSpan: 1, label: '微状态 B' },
      { id: 5, colSpan: 4, rowSpan: 1, label: '宽屏数据折线图 (4x1)' },
    ]);
    setSelectedCellId(1);
    showToast('已载入 Bento 网格模版');
  };

  // Holy Grail preset
  const applyHolyGrailPreset = () => {
    setGridCols(3);
    setGridRows(3);
    setGridGap(12);
    setGridCells([
      { id: 1, colSpan: 3, rowSpan: 1, label: 'Header 页面头部 (Span 3)' },
      { id: 2, colSpan: 1, rowSpan: 1, label: 'Nav 导航' },
      { id: 3, colSpan: 1, rowSpan: 1, label: 'Main 主内容区' },
      { id: 4, colSpan: 1, rowSpan: 1, label: 'Aside 侧边栏' },
      { id: 5, colSpan: 3, rowSpan: 1, label: 'Footer 页脚 (Span 3)' },
    ]);
    setSelectedCellId(1);
    showToast('已载入圣杯布局 (Holy Grail)');
  };

  const activeCell = gridCells.find((c) => c.id === selectedCellId);

  return (
    <ToolLayout tool={toolMeta}>
      <div className="w-full space-y-3">
        {/* Layout Switcher Header */}
        <div className="flex items-center justify-between bg-white dark:bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex-wrap gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setLayoutMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                layoutMode === 'grid'
                  ? 'text-white shadow-2xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
              style={layoutMode === 'grid' ? { backgroundColor: 'var(--primary)' } : undefined}
            >
              <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap shrink-0">CSS Grid 网格</span>
            </button>
            <button
              onClick={() => setLayoutMode('flex')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                layoutMode === 'flex'
                  ? 'text-white shadow-2xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
              style={layoutMode === 'flex' ? { backgroundColor: 'var(--primary)' } : undefined}
            >
              <Columns className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap shrink-0">CSS Flexbox 弹性</span>
            </button>
          </div>

          {layoutMode === 'grid' && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <Button variant="secondary" size="xs" onClick={applyBentoPreset} className="whitespace-nowrap shrink-0">
                Bento 便当盒
              </Button>
              <Button variant="secondary" size="xs" onClick={applyHolyGrailPreset} className="whitespace-nowrap shrink-0">
                圣杯布局
              </Button>
            </div>
          )}
        </div>

        {/* WORKSPACE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
          {/* Controls Column */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            {layoutMode === 'grid' ? (
              <>
                {/* Grid Container Controls */}
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex flex-col gap-3">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Sliders className="w-4 h-4" style={{ color: 'var(--primary)' }} />
                    Grid 容器属性参数
                  </h3>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="flex justify-between text-slate-500 mb-1">
                        <span>列数 (Columns):</span>
                        <span className="font-mono font-bold">{gridCols}</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="8"
                        value={gridCols}
                        onChange={(e) => setGridCols(Number(e.target.value))}
                        className="w-full"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-500 mb-1">
                        <span>间隙 (Gap):</span>
                        <span className="font-mono font-bold">{gridGap}px</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="48"
                        step="4"
                        value={gridGap}
                        onChange={(e) => setGridGap(Number(e.target.value))}
                        className="w-full"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-500 mb-1">水平对齐 (Justify)</label>
                      <select
                        value={gridJustifyItems}
                        onChange={(e) => setGridJustifyItems(e.target.value)}
                        className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                      >
                        <option value="stretch">stretch (拉伸填充)</option>
                        <option value="start">start (居左对齐)</option>
                        <option value="center">center (居中)</option>
                        <option value="end">end (居右)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-500 mb-1">垂直对齐 (Align)</label>
                      <select
                        value={gridAlignItems}
                        onChange={(e) => setGridAlignItems(e.target.value)}
                        className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                      >
                        <option value="stretch">stretch (拉伸)</option>
                        <option value="start">start (顶部)</option>
                        <option value="center">center (居中)</option>
                        <option value="end">end (底部)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Selected Cell Span Controls */}
                {activeCell && (
                  <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        选中子项 #{activeCell.id} 跨度配置
                      </h4>
                      <span className="text-[11px] text-[var(--primary)] font-mono font-semibold">
                        grid-column: span {activeCell.colSpan}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <div className="flex justify-between text-slate-500 mb-1">
                          <span>跨列数 (Col Span):</span>
                          <span className="font-mono font-bold">{activeCell.colSpan}</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max={gridCols}
                          value={activeCell.colSpan}
                          onChange={(e) =>
                            updateSelectedCell({ colSpan: Number(e.target.value) })
                          }
                          className="w-full"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-slate-500 mb-1">
                          <span>跨行数 (Row Span):</span>
                          <span className="font-mono font-bold">{activeCell.rowSpan}</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="4"
                          value={activeCell.rowSpan}
                          onChange={(e) =>
                            updateSelectedCell({ rowSpan: Number(e.target.value) })
                          }
                          className="w-full"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={activeCell.label}
                        onChange={(e) => updateSelectedCell({ label: e.target.value })}
                        placeholder="卡片标题"
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                      />
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => {
                          if (gridCells.length <= 1) return;
                          setGridCells(gridCells.filter((c) => c.id !== activeCell.id));
                          setSelectedCellId(gridCells[0].id);
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* Flexbox Controls */
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-4">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <Sliders className="w-4 h-4" style={{ color: 'var(--primary)' }} />
                  Flexbox 弹性盒属性参数
                </h3>

                <div className="flex flex-col gap-3 text-xs">
                  <div>
                    <label className="block text-slate-500 mb-1">主轴方向 (flex-direction)</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['row', 'row-reverse', 'column', 'column-reverse'] as const).map((dir) => (
                        <button
                          key={dir}
                          onClick={() => setFlexDirection(dir)}
                          className={`py-1.5 px-2 rounded-lg text-xs border transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                            flexDirection === dir
                              ? 'bg-[rgba(var(--primary-rgb),0.1)] border-[var(--primary)] text-[var(--primary)] font-semibold'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {dir}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1">
                      主轴对齐 (justify-content)
                    </label>
                    <select
                      value={justifyContent}
                      onChange={(e) => setJustifyContent(e.target.value)}
                      className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    >
                      <option value="flex-start">flex-start (起点对齐)</option>
                      <option value="center">center (居中)</option>
                      <option value="flex-end">flex-end (终点对齐)</option>
                      <option value="space-between">space-between (两端分散)</option>
                      <option value="space-around">space-around (环绕等距)</option>
                      <option value="space-evenly">space-evenly (完全均分)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1">交叉轴对齐 (align-items)</label>
                    <select
                      value={alignItems}
                      onChange={(e) => setAlignItems(e.target.value)}
                      className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    >
                      <option value="stretch">stretch (拉伸适应)</option>
                      <option value="flex-start">flex-start (顶部对齐)</option>
                      <option value="center">center (垂直居中)</option>
                      <option value="flex-end">flex-end (底部对齐)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <div className="flex justify-between text-slate-500 mb-1">
                        <span>间距 (Gap):</span>
                        <span className="font-mono font-bold">{flexGap}px</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="48"
                        step="4"
                        value={flexGap}
                        onChange={(e) => setFlexGap(Number(e.target.value))}
                        className="w-full"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-500 mb-1">
                        <span>子项数量:</span>
                        <span className="font-mono font-bold">{flexItemsCount}</span>
                      </div>
                      <input
                        type="range"
                        min="2"
                        max="10"
                        value={flexItemsCount}
                        onChange={(e) => setFlexItemsCount(Number(e.target.value))}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Canvas & Code Column */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            {/* Live Interactive Layout Stage */}
            <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200/90 dark:border-slate-800/90 min-h-[300px] flex items-center justify-center relative overflow-hidden">
              {layoutMode === 'grid' ? (
                <div
                  className="w-full transition-[transform,background-color,border-color,color,box-shadow,opacity]"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
                    gap: `${gridGap}px`,
                    justifyItems: gridJustifyItems,
                    alignItems: gridAlignItems,
                  }}
                >
                  {gridCells.map((cell) => {
                    const isSelected = cell.id === selectedCellId;
                    return (
                      <div
                        key={cell.id}
                        onClick={() => setSelectedCellId(cell.id)}
                        className={`p-4 rounded-xl cursor-pointer transition-[transform,background-color,border-color,color,box-shadow,opacity] flex flex-col justify-between min-h-[70px] ${
                          isSelected
                            ? 'text-white shadow-md ring-2 ring-cyan-400/60 ring-offset-2 dark:ring-offset-slate-900'
                            : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-cyan-500/50'
                        }`}
                        style={{
                          ...(isSelected ? { backgroundColor: 'var(--primary)' } : {}),
                          gridColumn: `span ${Math.min(gridCols, cell.colSpan)}`,
                          gridRow: `span ${cell.rowSpan}`,
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono opacity-70">#{cell.id}</span>
                          <span className="text-[10px] font-mono opacity-80">
                            {cell.colSpan}x{cell.rowSpan}
                          </span>
                        </div>
                        <span className="text-xs font-semibold mt-2">{cell.label}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Flexbox Preview */
                <div
                  className="w-full min-h-[240px] p-4 bg-white/60 dark:bg-slate-900/60 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 transition-[transform,background-color,border-color,color,box-shadow,opacity]"
                  style={{
                    display: 'flex',
                    flexDirection,
                    flexWrap,
                    justifyContent,
                    alignItems,
                    gap: `${flexGap}px`,
                  }}
                >
                  {Array.from({ length: flexItemsCount }).map((_, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 shadow-sm flex flex-col items-center justify-center min-w-[70px] min-h-[60px]"
                    >
                      <span className="text-xs font-bold" style={{ color: 'var(--primary)' }}>
                        Item {idx + 1}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">auto</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Generated Code Blocks */}
            <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <Code2 className="w-4 h-4" style={{ color: 'var(--primary)' }} />
                  生成代码 (CSS & Tailwind)
                </h4>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="xs"
                    onClick={() =>
                      copyText(
                        layoutMode === 'grid' ? gridTailwind : flexTailwind,
                        'Tailwind 类名'
                      )
                    }
                  >
                    复制 Tailwind 类
                  </Button>
                  <Button
                    variant="primary"
                    size="xs"
                    onClick={() =>
                      copyText(layoutMode === 'grid' ? gridCss : flexCss, 'CSS 代码')
                    }
                  >
                    复制 CSS
                  </Button>
                </div>
              </div>

              {/* Code display */}
              <div className="flex flex-col gap-2 font-mono text-xs">
                <div className="p-3 rounded-lg bg-slate-950 text-slate-200 overflow-x-auto select-all whitespace-pre-wrap">
                  <code>{layoutMode === 'grid' ? gridCss : flexCss}</code>
                </div>
                <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 text-[11px] overflow-x-auto select-all">
                  <span className="font-bold mr-2">Tailwind:</span>
                  <code>{layoutMode === 'grid' ? gridTailwind : flexTailwind}</code>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
