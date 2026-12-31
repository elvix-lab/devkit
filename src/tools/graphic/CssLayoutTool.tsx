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
  const { showToast, tr } = useApp();
  const [layoutMode, setLayoutMode] = useState<'grid' | 'flex'>('grid');

  // GRID STATE
  const [gridCols, setGridCols] = useState(3);
  const [gridRows, setGridRows] = useState(3);
  const [gridGap, setGridGap] = useState(16);
  const [gridJustifyItems, setGridJustifyItems] = useState('stretch');
  const [gridAlignItems, setGridAlignItems] = useState('stretch');

  const [gridCells, setGridCells] = useState<GridCell[]>([
    { id: 1, colSpan: 2, rowSpan: 1, label: 'Hero Banner (Span 2)' },
    { id: 2, colSpan: 1, rowSpan: 2, label: 'Tall Sidebar (Row Span 2)' },
    { id: 3, colSpan: 1, rowSpan: 1, label: 'Metric Card A' },
    { id: 4, colSpan: 1, rowSpan: 1, label: 'Metric Card B' },
    { id: 5, colSpan: 3, rowSpan: 1, label: 'Footer Bar (Span 3)' },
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
    if (ok) showToast(tr(`Copied ${label}`, `已复制 ${label}`, `${label} をコピーしました`), 'success');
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
      { id: 1, colSpan: 2, rowSpan: 2, label: tr('Bento Showcase (2x2)', 'Bento 大展板 (2x2)', 'Bento ショーケース (2x2)') },
      { id: 2, colSpan: 2, rowSpan: 1, label: tr('Feature Strip (2x1)', '横向功能条 (2x1)', '機能バー (2x1)') },
      { id: 3, colSpan: 1, rowSpan: 1, label: tr('Stat A', '微状态 A', '統計 A') },
      { id: 4, colSpan: 1, rowSpan: 1, label: tr('Stat B', '微状态 B', '統計 B') },
      { id: 5, colSpan: 4, rowSpan: 1, label: tr('Wide Chart (4x1)', '宽屏数据折线图 (4x1)', 'ワイドチャート (4x1)') },
    ]);
    setSelectedCellId(1);
    showToast(tr('Loaded Bento grid preset', '已载入 Bento 网格模版', 'Bento グリッドを読み込みました'));
  };

  // Holy Grail preset
  const applyHolyGrailPreset = () => {
    setGridCols(3);
    setGridRows(3);
    setGridGap(12);
    setGridCells([
      { id: 1, colSpan: 3, rowSpan: 1, label: tr('Header (Span 3)', 'Header 页面头部 (Span 3)', 'Header (Span 3)') },
      { id: 2, colSpan: 1, rowSpan: 1, label: tr('Nav', 'Nav 导航', 'Nav') },
      { id: 3, colSpan: 1, rowSpan: 1, label: tr('Main Content', 'Main 主内容区', 'Main コンテンツ') },
      { id: 4, colSpan: 1, rowSpan: 1, label: tr('Aside Sidebar', 'Aside 侧边栏', 'Aside サイドバー') },
      { id: 5, colSpan: 3, rowSpan: 1, label: tr('Footer (Span 3)', 'Footer 页脚 (Span 3)', 'Footer (Span 3)') },
    ]);
    setSelectedCellId(1);
    showToast(tr('Loaded Holy Grail preset', '已载入圣杯布局 (Holy Grail)', 'ホーリーグレイルを読み込みました'));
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
              <span className="whitespace-nowrap shrink-0">{tr('CSS Grid', 'CSS Grid 网格', 'CSS Grid')}</span>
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
              <span className="whitespace-nowrap shrink-0">{tr('CSS Flexbox', 'CSS Flexbox 弹性', 'CSS Flexbox')}</span>
            </button>
          </div>

          {layoutMode === 'grid' && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <Button variant="secondary" size="xs" onClick={applyBentoPreset} className="whitespace-nowrap shrink-0">
                {tr('Bento Box', 'Bento 便当盒', 'Bento ボックス')}
              </Button>
              <Button variant="secondary" size="xs" onClick={applyHolyGrailPreset} className="whitespace-nowrap shrink-0">
                {tr('Holy Grail', '圣杯布局', 'ホーリーグレイル')}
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
                    {tr('Grid Container Properties', 'Grid 容器属性参数', 'Grid コンテナ設定')}
                  </h3>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="flex justify-between text-slate-500 mb-1">
                        <span>{tr('Columns:', '列数 (Columns):', '列数:')}</span>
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
                        <span>{tr('Gap:', '间隙 (Gap):', '余白 (Gap):')}</span>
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
                      <label className="block text-slate-500 mb-1">{tr('Justify Items', '水平对齐 (Justify)', '水平揃え (Justify)')}</label>
                      <select
                        value={gridJustifyItems}
                        onChange={(e) => setGridJustifyItems(e.target.value)}
                        className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                      >
                        <option value="stretch">{tr('stretch (Fill)', 'stretch (拉伸填充)', 'stretch (引き伸ばし)')}</option>
                        <option value="start">{tr('start (Left)', 'start (居左对齐)', 'start (左寄せ)')}</option>
                        <option value="center">{tr('center (Center)', 'center (居中)', 'center (中央)')}</option>
                        <option value="end">{tr('end (Right)', 'end (居右)', 'end (右寄せ)')}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-500 mb-1">{tr('Align Items', '垂直对齐 (Align)', '垂直揃え (Align)')}</label>
                      <select
                        value={gridAlignItems}
                        onChange={(e) => setGridAlignItems(e.target.value)}
                        className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                      >
                        <option value="stretch">{tr('stretch (Fill)', 'stretch (拉伸)', 'stretch (引き伸ばし)')}</option>
                        <option value="start">{tr('start (Top)', 'start (顶部)', 'start (上寄せ)')}</option>
                        <option value="center">{tr('center (Center)', 'center (居中)', 'center (中央)')}</option>
                        <option value="end">{tr('end (Bottom)', 'end (底部)', 'end (下寄せ)')}</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Selected Cell Span Controls */}
                {activeCell && (
                  <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {tr(`Item #${activeCell.id} Span Config`, `选中子项 #${activeCell.id} 跨度配置`, `選択アイテム #${activeCell.id} スパン設定`)}
                      </h4>
                      <span className="text-[11px] text-[var(--primary)] font-mono font-semibold">
                        grid-column: span {activeCell.colSpan}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <div className="flex justify-between text-slate-500 mb-1">
                          <span>{tr('Col Span:', '跨列数 (Col Span):', '列スパン:')}</span>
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
                          <span>{tr('Row Span:', '跨行数 (Row Span):', '行スパン:')}</span>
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
                        placeholder={tr('Card label', '卡片标题', 'カードラベル')}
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
                  {tr('Flexbox Container Properties', 'Flexbox 弹性盒属性参数', 'Flexbox コンテナ設定')}
                </h3>

                <div className="flex flex-col gap-3 text-xs">
                  <div>
                    <label className="block text-slate-500 mb-1">{tr('Main Axis (flex-direction)', '主轴方向 (flex-direction)', '主軸方向 (flex-direction)')}</label>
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
                      {tr('Justify Content (justify-content)', '主轴对齐 (justify-content)', '主軸揃え (justify-content)')}
                    </label>
                    <select
                      value={justifyContent}
                      onChange={(e) => setJustifyContent(e.target.value)}
                      className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    >
                      <option value="flex-start">{tr('flex-start (Start)', 'flex-start (起点对齐)', 'flex-start (開始位置)')}</option>
                      <option value="center">{tr('center (Center)', 'center (居中)', 'center (中央)')}</option>
                      <option value="flex-end">{tr('flex-end (End)', 'flex-end (终点对齐)', 'flex-end (終了位置)')}</option>
                      <option value="space-between">{tr('space-between', 'space-between (两端分散)', 'space-between (両端揃え)')}</option>
                      <option value="space-around">{tr('space-around', 'space-around (环绕等距)', 'space-around (均等余白)')}</option>
                      <option value="space-evenly">{tr('space-evenly', 'space-evenly (完全均分)', 'space-evenly (完全均等)')}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1">{tr('Align Items (align-items)', '交叉轴对齐 (align-items)', '交差軸揃え (align-items)')}</label>
                    <select
                      value={alignItems}
                      onChange={(e) => setAlignItems(e.target.value)}
                      className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    >
                      <option value="stretch">{tr('stretch (Fill)', 'stretch (拉伸适应)', 'stretch (引き伸ばし)')}</option>
                      <option value="flex-start">{tr('flex-start (Top)', 'flex-start (顶部对齐)', 'flex-start (上寄せ)')}</option>
                      <option value="center">{tr('center (Middle)', 'center (垂直居中)', 'center (中央)')}</option>
                      <option value="flex-end">{tr('flex-end (Bottom)', 'flex-end (底部对齐)', 'flex-end (下寄せ)')}</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <div className="flex justify-between text-slate-500 mb-1">
                        <span>{tr('Gap:', '间距 (Gap):', '余白 (Gap):')}</span>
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
                        <span>{tr('Items:', '子项数量:', 'アイテム数:')}</span>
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
                  {tr('Generated Code (CSS & Tailwind)', '生成代码 (CSS & Tailwind)', '生成コード (CSS & Tailwind)')}
                </h4>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="xs"
                    onClick={() =>
                      copyText(
                        layoutMode === 'grid' ? gridTailwind : flexTailwind,
                        'Tailwind'
                      )
                    }
                  >
                    {tr('Copy Tailwind', '复制 Tailwind 类', 'Tailwind をコピー')}
                  </Button>
                  <Button
                    variant="primary"
                    size="xs"
                    onClick={() =>
                      copyText(layoutMode === 'grid' ? gridCss : flexCss, 'CSS')
                    }
                  >
                    {tr('Copy CSS', '复制 CSS', 'CSS をコピー')}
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
