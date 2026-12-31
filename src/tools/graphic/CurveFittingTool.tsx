import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import {
  LineChart,
  Activity,
  Calculator,
  Copy,
  Check,
  Download,
  Sparkles,
  Award,
  Sigma,
  Table,
  Snowflake,
  ChevronRight,
  AlertCircle,
  FlaskConical,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import {
  FitModelType,
  FitResult,
  getAvailableModels,
  getSampleDatasets,
  parseSeparatedData,
  parseCombinedData,
  fitCurve,
  findBestFit,
  formatNum,
} from '../../utils/curveFitting';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'curve-fitting')!;

export const CurveFittingTool: React.FC = () => {
  const { showToast, crystalGlass, tr, locale } = useApp();
  const availableModels = useMemo(() => getAvailableModels(locale), [locale]);
  const sampleDatasets = useMemo(() => getSampleDatasets(locale), [locale]);

  // Input mode: 'separated' (X and Y textareas like screenshot) | 'combined' (table/CSV)
  const [inputMode, setInputMode] = useState<'separated' | 'combined'>('separated');
  const [xInput, setXInput] = useState<string>('1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 9.0, 10.0');
  const [yInput, setYInput] = useState<string>('5.2, 7.8, 14.1, 28.5, 51.2, 72.8, 86.4, 93.6, 97.2, 98.9');
  const [combinedInput, setCombinedInput] = useState<string>(
    '1.0 5.2\n2.0 7.8\n3.0 14.1\n4.0 28.5\n5.0 51.2\n6.0 72.8\n7.0 86.4\n8.0 93.6\n9.0 97.2\n10.0 98.9'
  );

  // Selected fitting model or 'auto' for best fit recommendation
  const [selectedModel, setSelectedModel] = useState<FitModelType | 'auto'>('auto');
  const [activeTab, setActiveTab] = useState<'chart' | 'residuals' | 'compare' | 'table'>('chart');
  const [codeLang, setCodeLang] = useState<'latex' | 'js' | 'python' | 'excel'>('latex');

  // Value prediction inputs
  const [predictX, setPredictX] = useState<string>('5.5');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Hover state for interactive SVG chart
  const [hoveredPoint, setHoveredPoint] = useState<{
    x: number;
    y: number;
    yHat?: number;
    residual?: number;
    screenX: number;
    screenY: number;
  } | null>(null);

  // Parse current points
  const parseResult = useMemo(() => {
    if (inputMode === 'separated') {
      return parseSeparatedData(xInput, yInput, locale);
    } else {
      return parseCombinedData(combinedInput, locale);
    }
  }, [inputMode, xInput, yInput, combinedInput, locale]);

  const points = parseResult.points;
  const parseError = parseResult.error;

  // Auto best fit ranking across all models
  const autoFitEvaluation = useMemo(() => {
    if (points.length < 2) return null;
    return findBestFit(points, locale);
  }, [points, locale]);

  // Active fitted result based on model selection
  const fitResult = useMemo<FitResult | null>(() => {
    if (points.length < 2) return null;
    if (selectedModel === 'auto') {
      return autoFitEvaluation?.bestResult || null;
    }
    return fitCurve(points, selectedModel, locale);
  }, [points, selectedModel, autoFitEvaluation, locale]);

  // Load a sample dataset
  const handleLoadSample = useCallback((datasetId?: string) => {
    const dataset = datasetId
      ? sampleDatasets.find(d => d.id === datasetId) || sampleDatasets[0]
      : sampleDatasets[0];

    const xVals = dataset.data.map(p => p.x).join(', ');
    const yVals = dataset.data.map(p => p.y).join(', ');
    const combined = dataset.data.map(p => `${p.x} ${p.y}`).join('\n');

    setXInput(xVals);
    setYInput(yVals);
    setCombinedInput(combined);
    setSelectedModel(dataset.recommendedModel);
    setPredictX(String(dataset.data[Math.floor(dataset.data.length / 2)].x + 0.5));
    showToast(
      tr(
        `${dataset.name} (recommended: ${dataset.recommendedModel})`,
        `${dataset.name}（推荐：${dataset.recommendedModel} 拟合）`,
        `${dataset.name}（推奨：${dataset.recommendedModel}）`
      ),
      'info',
      tr('Sample dataset loaded', '已加载预设数据集', 'サンプルデータを読み込みました')
    );
  }, [sampleDatasets, showToast, tr]);

  // Copy helper
  const handleCopy = async (text: string, key: string) => {
    const ok = await copyTextToClipboard(text);
    if (!ok) return;
    setCopiedKey(key);
    showToast(tr('Copied to clipboard', '已复制到剪贴板', 'クリップボードにコピーしました'), 'success');
    setTimeout(() => {
      setCopiedKey(prev => (prev === key ? null : prev));
    }, 2000);
  };

  // Add random realistic noise to current data points
  const handleAddNoise = () => {
    if (points.length === 0) return;
    const noisy = points.map(pt => {
      const noise = (Math.random() - 0.5) * (Math.abs(pt.y) * 0.08 || 1);
      return {
        x: Number(pt.x.toFixed(3)),
        y: Number((pt.y + noise).toFixed(3)),
      };
    });
    const xVals = noisy.map(p => p.x).join(', ');
    const yVals = noisy.map(p => p.y).join(', ');
    setXInput(xVals);
    setYInput(yVals);
    setCombinedInput(noisy.map(p => `${p.x} ${p.y}`).join('\n'));
    showToast(
      tr('Simulated random measurement noise', '模拟实验测量中的随机环境噪声', '測定時のランダムノイズを追加しました'),
      'info',
      tr('Noise added', '已叠加微量随机扰动', 'ノイズを追加しました')
    );
  };

  // Clear inputs
  const handleClear = () => {
    setXInput('');
    setYInput('');
    setCombinedInput('');
    showToast(
      tr('Enter new X and Y data sequences', '请输入新的 X 和 Y 数据序列', '新しい X / Y データ列を入力してください'),
      'info',
      tr('Data cleared', '已清空数据', 'データをクリアしました')
    );
  };

  // Predicted Y calculation
  const predictedValue = useMemo(() => {
    if (!fitResult) return null;
    const x = Number(predictX);
    if (isNaN(x) || !isFinite(x)) return null;
    try {
      const y = fitResult.predict(x);
      return isFinite(y) && !isNaN(y) ? y : null;
    } catch {
      return null;
    }
  }, [fitResult, predictX]);

  // Export CSV
  const handleExportCSV = () => {
    if (!fitResult || fitResult.points.length === 0) return;
    let csv = 'X,Actual_Y,Fitted_Y,Residual\n';
    for (const pt of fitResult.points) {
      csv += `${pt.x},${pt.y},${formatNum(pt.yHat, 6)},${formatNum(pt.residual, 6)}\n`;
    }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `curve_fit_${fitResult.modelType}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(
      tr('Downloaded fitted data CSV table', '已下载拟合数据 CSV 表格', '近似結果の CSV をダウンロードしました'),
      'success',
      tr('Export complete', '导出成功', 'エクスポート完了')
    );
  };

  // SVG Chart bounds & coordinates mapping
  const chartBounds = useMemo(() => {
    if (points.length < 2) return null;
    const xVals = points.map(p => p.x);
    const yVals = points.map(p => p.y);

    let minX = Math.min(...xVals);
    let maxX = Math.max(...xVals);
    let minY = Math.min(...yVals);
    let maxY = Math.max(...yVals);

    // If fitting result exists, include curve extremes to avoid clipping
    if (fitResult) {
      const step = (maxX - minX) / 40;
      for (let x = minX; x <= maxX; x += step) {
        const yH = fitResult.predict(x);
        if (isFinite(yH) && !isNaN(yH)) {
          minY = Math.min(minY, yH);
          maxY = Math.max(maxY, yH);
        }
      }
    }

    // Add 10% visual padding
    const paddingX = Math.max((maxX - minX) * 0.1, 0.5);
    const paddingY = Math.max((maxY - minY) * 0.15, 0.5);

    return {
      minX: minX - paddingX,
      maxX: maxX + paddingX,
      minY: minY - paddingY,
      maxY: maxY + paddingY,
    };
  }, [points, fitResult]);

  // Generate SVG path for smooth fitted curve
  const curvePathD = useMemo(() => {
    if (!fitResult || !chartBounds) return '';
    const width = 640;
    const height = 360;
    const padding = { top: 25, right: 30, bottom: 45, left: 60 };

    const plotW = width - padding.left - padding.right;
    const plotH = height - padding.top - padding.bottom;

    const toSvgX = (x: number) =>
      padding.left + ((x - chartBounds.minX) / (chartBounds.maxX - chartBounds.minX)) * plotW;
    const toSvgY = (y: number) =>
      padding.top + plotH - ((y - chartBounds.minY) / (chartBounds.maxY - chartBounds.minY)) * plotH;

    const numSamples = 120;
    const step = (chartBounds.maxX - chartBounds.minX) / numSamples;
    const pathSegments: string[] = [];

    let isDrawing = false;
    for (let i = 0; i <= numSamples; i++) {
      const x = chartBounds.minX + i * step;
      try {
        const y = fitResult.predict(x);
        if (isFinite(y) && !isNaN(y) && y >= chartBounds.minY - 100 && y <= chartBounds.maxY + 100) {
          const sx = toSvgX(x);
          const sy = toSvgY(y);
          if (!isDrawing) {
            pathSegments.push(`M ${sx.toFixed(1)} ${sy.toFixed(1)}`);
            isDrawing = true;
          } else {
            pathSegments.push(`L ${sx.toFixed(1)} ${sy.toFixed(1)}`);
          }
        } else {
          isDrawing = false;
        }
      } catch {
        isDrawing = false;
      }
    }

    return pathSegments.join(' ');
  }, [fitResult, chartBounds]);

  // Multi-model overlay paths for comparison tab
  const multiModelPaths = useMemo(() => {
    if (!autoFitEvaluation || !chartBounds || activeTab !== 'compare') return [];
    const width = 640;
    const height = 360;
    const padding = { top: 25, right: 30, bottom: 45, left: 60 };
    const plotW = width - padding.left - padding.right;
    const plotH = height - padding.top - padding.bottom;

    const toSvgX = (x: number) =>
      padding.left + ((x - chartBounds.minX) / (chartBounds.maxX - chartBounds.minX)) * plotW;
    const toSvgY = (y: number) =>
      padding.top + plotH - ((y - chartBounds.minY) / (chartBounds.maxY - chartBounds.minY)) * plotH;

    const colors = ['#06b6d4', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
    const modelsToCompare = autoFitEvaluation.rankedResults.slice(0, 4);

    return modelsToCompare.map((res, idx) => {
      const numSamples = 80;
      const step = (chartBounds.maxX - chartBounds.minX) / numSamples;
      const segs: string[] = [];
      let isDrawing = false;
      for (let i = 0; i <= numSamples; i++) {
        const x = chartBounds.minX + i * step;
        try {
          const y = res.predict(x);
          if (isFinite(y) && !isNaN(y)) {
            const sx = toSvgX(x);
            const sy = toSvgY(y);
            if (!isDrawing) {
              segs.push(`M ${sx.toFixed(1)} ${sy.toFixed(1)}`);
              isDrawing = true;
            } else {
              segs.push(`L ${sx.toFixed(1)} ${sy.toFixed(1)}`);
            }
          }
        } catch {
          isDrawing = false;
        }
      }
      return {
        name: res.modelName.replace(/\s*\(.*\)$/, ''),
        type: res.modelType,
        color: colors[idx % colors.length],
        d: segs.join(' '),
        r2: res.rSquared,
      };
    });
  }, [autoFitEvaluation, chartBounds, activeTab]);

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={handleClear}
      onLoadSample={() => handleLoadSample()}
      extraActions={
        <div className="flex items-center gap-1.5 flex-wrap">
          <Button
            size="sm"
            variant="outline"
            onClick={handleAddNoise}
            className="h-7.5 px-2.5 text-xs gap-1.5 bg-white/70 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700"
          >
            <FlaskConical className="w-3.5 h-3.5 text-cyan-500" />
            <span className="hidden sm:inline">{tr('Add noise', '微量扰动', 'ノイズ追加')}</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleExportCSV}
            disabled={!fitResult}
            className="h-7.5 px-2.5 text-xs gap-1.5 bg-white/70 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">{tr('Export CSV', '导出 CSV', 'CSV 出力')}</span>
          </Button>
        </div>
      }
    >
      <div className="w-full space-y-4">
        {/* Sample Datasets Bar */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-2xs">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
              {tr('Quick sample datasets', '快速测试数据集', 'サンプルデータセット')}
            </span>
            <span className="text-[11px] text-slate-400">
              {tr(`${points.length} points loaded`, `已载入 ${points.length} 个数据点`, `${points.length} 点読み込み済み`)}
            </span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {sampleDatasets.map(ds => (
              <button
                key={ds.id}
                onClick={() => handleLoadSample(ds.id)}
                className="shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-[transform,background-color,border-color,color,box-shadow,opacity] text-slate-600 dark:text-slate-300 bg-slate-50/80 dark:bg-slate-800/60 border-slate-200/90 dark:border-slate-700/80 hover:border-cyan-400 dark:hover:border-cyan-500 hover:text-cyan-600 dark:hover:text-cyan-400 active:scale-95"
              >
                {ds.name}
              </button>
            ))}
          </div>
        </div>

        {/* Main Grid: Data Input (Left) & Results Visualization (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Data Input & Model Configuration */}
          <div className="lg:col-span-5 space-y-4">
            {/* Input Card */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs">
              <div className="flex items-center justify-between mb-3 border-b border-slate-100 dark:border-slate-800/80 pb-2.5">
                <div className="flex items-center gap-2">
                  <Table className="w-4 h-4 text-cyan-500" />
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {tr('Input dataset', '拟合原始数据源', '入力データソース')}
                  </span>
                </div>
                {/* Input Mode Toggle */}
                <div className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
                  <button
                    onClick={() => setInputMode('separated')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                      inputMode === 'separated'
                        ? 'bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-400 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {tr('Separate X / Y', 'X/Y 分离输入', 'X/Y 分離入力')}
                  </button>
                  <button
                    onClick={() => setInputMode('combined')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                      inputMode === 'combined'
                        ? 'bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-400 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {tr('Table / CSV', '二维表格/CSV', 'テーブル/CSV')}
                  </button>
                </div>
              </div>

              {inputMode === 'separated' ? (
                <div className="space-y-3.5">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-cyan-500" />
                        {tr('X values (independent)', 'X 轴自变量数据序列', 'X 軸データ列（独立変数）')}
                      </label>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {tr('Comma / space / newline', '逗号/空格/换行分隔', 'カンマ/空白/改行区切り')}
                      </span>
                    </div>
                    <textarea
                      value={xInput}
                      onChange={e => setXInput(e.target.value)}
                      rows={3}
                      placeholder={tr('e.g., 1, 2, 3, 4, 5, 6, 7, 8', '例如: 1, 2, 3, 4, 5, 6, 7, 8', '例: 1, 2, 3, 4, 5, 6, 7, 8')}
                      className="w-full text-xs font-mono p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-sky-500" />
                        {tr('Y values (dependent)', 'Y 轴因变量数据序列', 'Y 軸データ列（従属変数）')}
                      </label>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {tr('Comma / space / newline', '逗号/空格/换行分隔', 'カンマ/空白/改行区切り')}
                      </span>
                    </div>
                    <textarea
                      value={yInput}
                      onChange={e => setYInput(e.target.value)}
                      rows={3}
                      placeholder={tr('e.g., 5.2, 7.8, 14.1, 28.5, 51.2, 72.8', '例如: 5.2, 7.8, 14.1, 28.5, 51.2, 72.8', '例: 5.2, 7.8, 14.1, 28.5, 51.2, 72.8')}
                      className="w-full text-xs font-mono p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {tr('(X, Y) coordinate pairs', '(X, Y) 坐标对矩阵', '(X, Y) 座標ペア')}
                    </label>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {tr('One X Y pair per line', '每行一组 X Y', '1 行ごとに X Y')}
                    </span>
                  </div>
                  <textarea
                    value={combinedInput}
                    onChange={e => setCombinedInput(e.target.value)}
                    rows={8}
                    placeholder="1.0 5.2&#10;2.0 7.8&#10;3.0 14.1&#10;4.0 28.5"
                    className="w-full text-xs font-mono p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500"
                  />
                </div>
              )}

              {/* Data Verification Message */}
              {parseError ? (
                <div className="mt-3 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/50 flex items-start gap-2 text-rose-600 dark:text-rose-400 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{parseError}</span>
                </div>
              ) : (
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 px-3 py-1.5 rounded-xl border border-slate-100 dark:border-slate-800">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    {tr('Valid points:', '有效点数:', '有効データ点:')}{' '}
                    <strong className="text-slate-700 dark:text-slate-200">{points.length}</strong>
                  </span>
                  {points.length > 0 && (
                    <span>
                      X: [{points[0]?.x}, {points[points.length - 1]?.x}]
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Model Selection Card */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sigma className="w-4 h-4 text-cyan-500" />
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {tr('Regression model', '拟合方程模型选择', '回帰モデル選択')}
                  </span>
                </div>
                {autoFitEvaluation?.bestResult && (
                  <Badge variant="info" className="text-[10px] bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400 border-cyan-300 dark:border-cyan-800">
                    {tr('Best:', '最佳推荐:', '最適:')}{' '}
                    {autoFitEvaluation.bestResult.modelName.replace(/\s*\(.*\)$/, '')}
                  </Badge>
                )}
              </div>

              {/* Auto Fit Champion Button */}
              <button
                onClick={() => setSelectedModel('auto')}
                className={`w-full p-2.5 rounded-xl border text-left transition-[transform,background-color,border-color,color,box-shadow,opacity] flex items-center justify-between group ${
                  selectedModel === 'auto'
                    ? 'bg-gradient-to-r from-cyan-500/15 to-blue-500/15 border-cyan-500 shadow-2xs text-cyan-900 dark:text-cyan-100 ring-2 ring-cyan-500/20'
                    : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:border-cyan-400'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-cyan-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      <span>{tr('Auto best fit', '智能自动最佳拟合', '自動ベストフィット')}</span>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      {tr(
                        'Compares all models and ranks by R² and AIC',
                        '自动对比所有模型，按 R² 与 AIC 择优推荐',
                        '全モデルを比較し R² と AIC で最適モデルを推奨'
                      )}
                    </p>
                  </div>
                </div>
                {selectedModel === 'auto' && <Check className="w-4 h-4 text-cyan-500" />}
              </button>

              {/* Models List Grid */}
              <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
                {availableModels.map(m => {
                  const isSelected = selectedModel === m.type;
                  const isBest = autoFitEvaluation?.bestResult?.modelType === m.type;
                  return (
                    <button
                      key={m.type}
                      onClick={() => setSelectedModel(m.type)}
                      className={`w-full p-2.5 rounded-xl border text-left transition-[transform,background-color,border-color,color,box-shadow,opacity] flex items-center justify-between ${
                        isSelected
                          ? 'bg-cyan-50/70 dark:bg-cyan-950/40 border-cyan-500 text-cyan-900 dark:text-cyan-100 ring-1 ring-cyan-500/30'
                          : 'bg-white dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold truncate">{m.name}</span>
                          {isBest && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-bold shrink-0">
                              {tr('Best R²', 'R² 最佳', '最適 R²')}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-cyan-600 dark:text-cyan-400 truncate mt-0.5">
                          {m.formula}
                        </div>
                      </div>
                      <div className="shrink-0">
                        {isSelected ? (
                          <div className="w-4 h-4 rounded-full bg-cyan-500 text-white flex items-center justify-center text-[10px]">
                            <Check className="w-3 h-3" />
                          </div>
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Mathematical Formula, Metrics, Chart & Predictions */}
          <div className="lg:col-span-7 space-y-4">
            {fitResult ? (
              <>
                {/* Equation & Goodness-of-Fit Hero Card */}
                <div
                  className={`p-5 rounded-2xl border shadow-sm transition-[transform,background-color,border-color,color,box-shadow,opacity] duration-300 relative overflow-hidden ${
                    crystalGlass
                      ? 'bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border-cyan-200/60 dark:border-cyan-900/40'
                      : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800/90'
                  }`}
                >
                  {/* Subtle ice background glow */}
                  <div className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-cyan-400/10 dark:bg-cyan-500/10 blur-2xl pointer-events-none" />

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
                        <Snowflake className="w-3.5 h-3.5" />
                        {tr('Fitted equation', '拟合结果方程', '近似方程式')}
                      </span>
                      <span className="text-xs text-slate-400">·</span>
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        {fitResult.modelName}
                      </span>
                    </div>

                    {/* Copy Equation Button */}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleCopy(fitResult.equationText, 'eq')}
                      className="h-7 px-2.5 text-xs gap-1.5 self-start sm:self-auto text-slate-600 dark:text-slate-300 hover:text-cyan-600"
                    >
                      {copiedKey === 'eq' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span className="text-emerald-500">{tr('Copied', '已复制公式', 'コピー済み')}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{tr('Copy equation', '复制方程', '式をコピー')}</span>
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Highlighted Mathematical Equation Display */}
                  <div className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800/80 text-center sm:text-left overflow-x-auto">
                    <div className="text-base sm:text-lg font-mono font-bold text-slate-900 dark:text-slate-50 tracking-wide select-all">
                      {fitResult.equationText}
                    </div>
                  </div>

                  {/* Metrics Badges Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
                    {/* R² */}
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex flex-col">
                      <span className="text-[10px] text-slate-400 uppercase font-mono">
                        {tr('R-Squared (R²)', '决定系数 R²', '決定係数 R²')}
                      </span>
                      <span
                        className={`text-base font-bold font-mono mt-0.5 ${
                          fitResult.rSquared >= 0.95
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : fitResult.rSquared >= 0.8
                            ? 'text-cyan-600 dark:text-cyan-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {formatNum(fitResult.rSquared, 4)}
                      </span>
                      <span className="text-[9px] text-slate-400">
                        {fitResult.rSquared >= 0.98
                          ? tr('Excellent fit', '极高拟合优度', '極めて高い適合度')
                          : fitResult.rSquared >= 0.9
                          ? tr('Strong fit', '高度拟合', '高い適合度')
                          : tr('Moderate fit', '中度拟合', '中程度の適合度')}
                      </span>
                    </div>

                    {/* Adjusted R² */}
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex flex-col">
                      <span className="text-[10px] text-slate-400 uppercase font-mono">
                        {tr('Adjusted R²', '校正 R² (Adj R²)', '自由度調整済 R²')}
                      </span>
                      <span className="text-base font-bold font-mono mt-0.5 text-slate-900 dark:text-slate-100">
                        {formatNum(fitResult.adjRSquared, 4)}
                      </span>
                      <span className="text-[9px] text-slate-400">
                        {tr('Penalizes complexity', '惩罚自由度', '自由度補正')}
                      </span>
                    </div>

                    {/* RMSE */}
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex flex-col">
                      <span className="text-[10px] text-slate-400 uppercase font-mono">
                        {tr('RMSE', '均方根误差 (RMSE)', 'RMSE（二乗平均平方根誤差）')}
                      </span>
                      <span className="text-base font-bold font-mono mt-0.5 text-slate-900 dark:text-slate-100">
                        {formatNum(fitResult.rmse, 4)}
                      </span>
                      <span className="text-[9px] text-slate-400">
                        {tr('Lower is better', '越低越精准', '低いほど高精度')}
                      </span>
                    </div>

                    {/* SSE / Residual Sum */}
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex flex-col">
                      <span className="text-[10px] text-slate-400 uppercase font-mono">
                        {tr('SSE', '残差平方和 (SSE)', '残差平方和 (SSE)')}
                      </span>
                      <span className="text-base font-bold font-mono mt-0.5 text-slate-900 dark:text-slate-100">
                        {formatNum(fitResult.sse, 4)}
                      </span>
                      <span className="text-[9px] text-slate-400">AIC: {formatNum(fitResult.aic, 1)}</span>
                    </div>
                  </div>
                </div>

                {/* Interactive Chart Container */}
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs space-y-3">
                  {/* View Tabs */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs self-start">
                      <button
                        onClick={() => setActiveTab('chart')}
                        className={`px-3 py-1 rounded-md font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                          activeTab === 'chart'
                            ? 'bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-400 shadow-2xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {tr('Curve fit', '拟合曲线图', '近似曲線')}
                      </button>
                      <button
                        onClick={() => setActiveTab('residuals')}
                        className={`px-3 py-1 rounded-md font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                          activeTab === 'residuals'
                            ? 'bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-400 shadow-2xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {tr('Residuals', '残差离差图', '残差プロット')}
                      </button>
                      <button
                        onClick={() => setActiveTab('compare')}
                        className={`px-3 py-1 rounded-md font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                          activeTab === 'compare'
                            ? 'bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-400 shadow-2xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {tr('Compare models', '多模型对比', 'モデル比較')}
                      </button>
                      <button
                        onClick={() => setActiveTab('table')}
                        className={`px-3 py-1 rounded-md font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                          activeTab === 'table'
                            ? 'bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-400 shadow-2xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {tr('Data table', '残差明细表', '残差テーブル')}
                      </button>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 inline-block" />
                        {tr('Observed', '实测数据点', '実測点')}
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-4 h-0.5 bg-cyan-400 inline-block" />
                        {tr('Fitted curve', '拟合方程线', '近似曲線')}
                      </span>
                    </div>
                  </div>

                  {/* SVG Chart Display */}
                  {chartBounds && (
                    <div className="relative w-full aspect-[16/9] max-h-[380px] bg-slate-50/60 dark:bg-slate-950/60 rounded-xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden flex items-center justify-center">
                      {activeTab === 'table' ? (
                        /* Residuals Detail Table */
                        <div className="w-full h-full overflow-auto p-2 text-xs">
                          <table className="w-full text-left font-mono">
                            <thead>
                              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-400">
                                <th className="p-2">#</th>
                                <th className="p-2">{tr('X', 'X 坐标', 'X 座標')}</th>
                                <th className="p-2">{tr('Actual Y', '实测 Y', '実測 Y')}</th>
                                <th className="p-2">{tr('Predicted Ŷ', '拟合预测 Ŷ', '予測値 Ŷ')}</th>
                                <th className="p-2">{tr('Residual Δy', '残差 Δy', '残差 Δy')}</th>
                              </tr>
                            </thead>
                            <tbody>
                              {fitResult.points.map((pt, idx) => (
                                <tr
                                  key={idx}
                                  className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-100/50 dark:hover:bg-slate-800/40"
                                >
                                  <td className="p-2 text-slate-400">{idx + 1}</td>
                                  <td className="p-2 text-slate-800 dark:text-slate-200 font-semibold">
                                    {pt.x}
                                  </td>
                                  <td className="p-2 text-cyan-600 dark:text-cyan-400">{pt.y}</td>
                                  <td className="p-2 text-slate-700 dark:text-slate-300">
                                    {formatNum(pt.yHat, 4)}
                                  </td>
                                  <td
                                    className={`p-2 font-bold ${
                                      Math.abs(pt.residual) < 0.1
                                        ? 'text-emerald-500'
                                        : pt.residual > 0
                                        ? 'text-sky-500'
                                        : 'text-amber-500'
                                    }`}
                                  >
                                    {pt.residual > 0 ? `+${formatNum(pt.residual, 4)}` : formatNum(pt.residual, 4)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <svg
                          viewBox="0 0 640 360"
                          className="w-full h-full select-none"
                          onMouseLeave={() => setHoveredPoint(null)}
                        >
                          <defs>
                            <linearGradient id="curveGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.9" />
                              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.9" />
                            </linearGradient>
                            <linearGradient id="areaGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.18" />
                              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                            </linearGradient>
                          </defs>

                          {/* Grid lines */}
                          {[0, 1, 2, 3, 4].map(i => {
                            const yPos = 25 + (i * (360 - 70)) / 4;
                            const yVal =
                              chartBounds.maxY - (i * (chartBounds.maxY - chartBounds.minY)) / 4;
                            return (
                              <g key={`ygrid-${i}`}>
                                <line
                                  x1={60}
                                  y1={yPos}
                                  x2={610}
                                  y2={yPos}
                                  stroke="currentColor"
                                  className="text-slate-200 dark:text-slate-800"
                                  strokeDasharray="3 3"
                                  strokeWidth="1"
                                />
                                <text
                                  x={52}
                                  y={yPos + 4}
                                  textAnchor="end"
                                  className="fill-slate-400 font-mono text-[10px]"
                                >
                                  {formatNum(yVal, 2)}
                                </text>
                              </g>
                            );
                          })}

                          {[0, 1, 2, 3, 4, 5].map(i => {
                            const xPos = 60 + (i * (610 - 60)) / 5;
                            const xVal =
                              chartBounds.minX + (i * (chartBounds.maxX - chartBounds.minX)) / 5;
                            return (
                              <g key={`xgrid-${i}`}>
                                <line
                                  x1={xPos}
                                  y1={25}
                                  x2={xPos}
                                  y2={315}
                                  stroke="currentColor"
                                  className="text-slate-200 dark:text-slate-800"
                                  strokeDasharray="3 3"
                                  strokeWidth="1"
                                />
                                <text
                                  x={xPos}
                                  y={335}
                                  textAnchor="middle"
                                  className="fill-slate-400 font-mono text-[10px]"
                                >
                                  {formatNum(xVal, 2)}
                                </text>
                              </g>
                            );
                          })}

                          {/* Axes */}
                          <line
                            x1={60}
                            y1={315}
                            x2={610}
                            y2={315}
                            stroke="currentColor"
                            className="text-slate-300 dark:text-slate-700"
                            strokeWidth="1.5"
                          />
                          <line
                            x1={60}
                            y1={25}
                            x2={60}
                            y2={315}
                            stroke="currentColor"
                            className="text-slate-300 dark:text-slate-700"
                            strokeWidth="1.5"
                          />

                          {/* Curve Path in Single Curve Tab */}
                          {activeTab === 'chart' && curvePathD && (
                            <path
                              d={curvePathD}
                              fill="none"
                              stroke="url(#curveGlow)"
                              strokeWidth="3.2"
                              strokeLinecap="round"
                              className="filter drop-shadow-[0_2px_8px_rgba(6,182,212,0.35)]"
                            />
                          )}

                          {/* Multi-model comparison lines */}
                          {activeTab === 'compare' &&
                            multiModelPaths.map(mp => (
                              <path
                                key={mp.type}
                                d={mp.d}
                                fill="none"
                                stroke={mp.color}
                                strokeWidth="2.5"
                                strokeLinecap="round"
                              />
                            ))}

                          {/* Residual Lines in Residuals View */}
                          {activeTab === 'residuals' &&
                            fitResult.points.map((pt, idx) => {
                              const sx =
                                60 +
                                ((pt.x - chartBounds.minX) / (chartBounds.maxX - chartBounds.minX)) *
                                  (610 - 60);
                              const syActual =
                                25 +
                                (315 - 25) -
                                ((pt.y - chartBounds.minY) / (chartBounds.maxY - chartBounds.minY)) *
                                  (315 - 25);
                              const syFitted =
                                25 +
                                (315 - 25) -
                                ((pt.yHat - chartBounds.minY) /
                                  (chartBounds.maxY - chartBounds.minY)) *
                                  (315 - 25);

                              return (
                                <g key={`residual-${idx}`}>
                                  <line
                                    x1={sx}
                                    y1={syActual}
                                    x2={sx}
                                    y2={syFitted}
                                    stroke="#ef4444"
                                    strokeWidth="1.5"
                                    strokeDasharray="2 2"
                                    opacity="0.8"
                                  />
                                </g>
                              );
                            })}

                          {/* Data points */}
                          {fitResult.points.map((pt, idx) => {
                            const sx =
                              60 +
                              ((pt.x - chartBounds.minX) / (chartBounds.maxX - chartBounds.minX)) *
                                (610 - 60);
                            const sy =
                              25 +
                              (315 - 25) -
                              ((pt.y - chartBounds.minY) / (chartBounds.maxY - chartBounds.minY)) *
                                (315 - 25);

                            const isHovered =
                              hoveredPoint?.x === pt.x && hoveredPoint?.y === pt.y;

                            return (
                              <g
                                key={`pt-${idx}`}
                                className="cursor-pointer"
                                onMouseEnter={e => {
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  setHoveredPoint({
                                    x: pt.x,
                                    y: pt.y,
                                    yHat: pt.yHat,
                                    residual: pt.residual,
                                    screenX: sx,
                                    screenY: sy,
                                  });
                                }}
                              >
                                {isHovered && (
                                  <circle
                                    cx={sx}
                                    cy={sy}
                                    r="10"
                                    fill="#06b6d4"
                                    opacity="0.25"
                                    className="animate-ping"
                                  />
                                )}
                                <circle
                                  cx={sx}
                                  cy={sy}
                                  r={isHovered ? '6' : '4.5'}
                                  fill="#06b6d4"
                                  stroke="#ffffff"
                                  strokeWidth="2"
                                  className="transition-[transform,background-color,border-color,color,box-shadow,opacity] duration-150 drop-shadow-xs"
                                />
                              </g>
                            );
                          })}

                          {/* Hover Tooltip inside SVG */}
                          {hoveredPoint && (
                            <g
                              transform={`translate(${Math.min(
                                Math.max(hoveredPoint.screenX - 70, 65),
                                500
                              )}, ${Math.max(hoveredPoint.screenY - 55, 10)})`}
                            >
                              <rect
                                width="140"
                                height="48"
                                rx="8"
                                fill="#0f172a"
                                opacity="0.92"
                                stroke="#38bdf8"
                                strokeWidth="1"
                              />
                              <text
                                x="70"
                                y="20"
                                textAnchor="middle"
                                fill="#f8fafc"
                                className="font-mono text-[11px] font-bold"
                              >
                                ({hoveredPoint.x}, {hoveredPoint.y})
                              </text>
                              {hoveredPoint.residual !== undefined && (
                                <text
                                  x="70"
                                  y="36"
                                  textAnchor="middle"
                                  fill="#38bdf8"
                                  className="font-mono text-[10px]"
                                >
                                  Δy: {formatNum(hoveredPoint.residual, 3)} (Ŷ:{' '}
                                  {formatNum(hoveredPoint.yHat || 0, 2)})
                                </text>
                              )}
                            </g>
                          )}
                        </svg>
                      )}
                    </div>
                  )}

                  {/* Multi-model comparison legend */}
                  {activeTab === 'compare' && multiModelPaths.length > 0 && (
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {multiModelPaths.map(mp => (
                        <div key={mp.type} className="flex items-center gap-1.5 text-xs">
                          <span
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: mp.color }}
                          />
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {mp.name}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            (R²: {formatNum(mp.r2, 3)})
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Predict Value Calculator */}
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs">
                  <div className="flex items-center gap-2 mb-2.5">
                    <Calculator className="w-4 h-4 text-cyan-500" />
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {tr('Predict value', '方程值预测', '値の予測')}
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    <div className="flex-1 w-full flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-500">X =</span>
                      <input
                        type="text"
                        value={predictX}
                        onChange={e => setPredictX(e.target.value)}
                        placeholder={tr('Enter X to predict Y', '输入自变量 x 预测 y', '予測する X を入力')}
                        className="flex-1 text-xs font-mono px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/30"
                      />
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 hidden sm:block" />
                    <div className="flex-1 w-full px-3 py-2 rounded-xl bg-cyan-50/80 dark:bg-cyan-950/40 border border-cyan-200/80 dark:border-cyan-800/80 flex items-center justify-between">
                      <span className="text-xs font-mono text-cyan-800 dark:text-cyan-300">
                        {tr('Predicted Ŷ =', '预测 Ŷ =', '予測値 Ŷ =')}
                      </span>
                      <span className="text-sm font-bold font-mono text-cyan-900 dark:text-cyan-100">
                        {predictedValue !== null ? formatNum(predictedValue, 6) : tr('N/A', '无法预测', '予測不可')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Parameters & Multi-language Code Generator */}
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-cyan-500" />
                      {tr('Parameters & code export', '模型参数详情与代码导出', 'パラメータ詳細とコード出力')}
                    </span>
                    {/* Code language tabs */}
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs">
                      {(['latex', 'js', 'python', 'excel'] as const).map(lang => (
                        <button
                          key={lang}
                          onClick={() => setCodeLang(lang)}
                          className={`px-2.5 py-0.5 rounded-md text-[11px] font-mono uppercase transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                            codeLang === lang
                              ? 'bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-400 shadow-2xs font-bold'
                              : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                          }`}
                        >
                          {lang}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Parameter Estimates Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {fitResult.parameters.map((p, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold font-mono text-cyan-600 dark:text-cyan-400">
                            {p.symbol}
                          </span>
                          <span className="text-[10px] text-slate-400 truncate ml-1">
                            {p.name.replace(/\s*\(.*\)$/, '')}
                          </span>
                        </div>
                        <div className="text-xs font-mono font-bold text-slate-800 dark:text-slate-100 mt-1 select-all truncate">
                          {formatNum(p.value, 6)}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Code snippet display */}
                  <div className="relative group">
                    <pre className="p-3 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto select-all">
                      <code>
                        {codeLang === 'latex' && fitResult.latexEquation}
                        {codeLang === 'js' && fitResult.jsCode}
                        {codeLang === 'python' && fitResult.pythonCode}
                        {codeLang === 'excel' && fitResult.excelFormula}
                      </code>
                    </pre>
                    <button
                      onClick={() => {
                        const content =
                          codeLang === 'latex'
                            ? fitResult.latexEquation
                            : codeLang === 'js'
                            ? fitResult.jsCode
                            : codeLang === 'python'
                            ? fitResult.pythonCode
                            : fitResult.excelFormula;
                        handleCopy(content, codeLang);
                      }}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-800/90 text-slate-300 hover:text-white hover:bg-slate-700 transition-[transform,background-color,border-color,color,box-shadow,opacity] opacity-80 group-hover:opacity-100"
                      title={tr('Copy code', '复制代码', 'コードをコピー')}
                    >
                      {copiedKey === codeLang ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-3">
                <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {tr('Unable to fit equation', '无法计算拟合方程', '近似式を計算できません')}
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {tr(
                    'Make sure you entered at least 2 valid (X, Y) data pairs on the left, or load a sample dataset above.',
                    '请检查左侧输入的数据点数量是否充足（至少需要 2 组数据点），或点击顶部的「快速测试数据集」加载示例。',
                    '左側の入力に 2 組以上の有効なデータがあるか確認するか、上部のサンプルデータを読み込んでください。'
                  )}
                </p>
                <Button size="sm" onClick={() => handleLoadSample()} className="mt-2">
                  <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                  {tr('Load sample data', '载入示例数据', 'サンプルを読み込む')}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
