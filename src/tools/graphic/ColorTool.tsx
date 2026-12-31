import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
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
  Download,
  Image as ImageIcon,
  Pipette,
  Undo2,
  Redo2,
  Bookmark,
  Trash2,
  Sun,
  Moon,
  Upload,
  FileCode,
  Share2,
  RefreshCw,
  Info,
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import {
  ColorAlgorithm,
  ColorBlindnessType,
  ColorStep,
  COLOR_BLINDNESS_MATRICES,
  extractPaletteFromImage,
  generateColorSteps,
  getApcaContrast,
  getWcagContrast,
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  exportFigmaTokens,
  exportTailwindV3,
  exportTailwindV4,
  exportCssVariables,
  exportScss,
  exportLess,
  exportSvgPalette,
  renderCanvasPalettePng,
} from './color/colorAlgorithms';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'color-converter')!;

// 8 Curated Design System Palettes
const CURATED_PALETTES = [
  {
    name: '极客终端 (Geek Emerald)',
    description: '终端科技、极客开发者、现代 Dashboard',
    hex: '#10b981',
    colors: ['#047857', '#10b981', '#34d399', '#064e3b', '#ecfdf5'],
  },
  {
    name: '曜石琥珀 (Obsidian Gold)',
    description: '暖金、质感金融、尊贵沉稳',
    hex: '#f59e0b',
    colors: ['#b45309', '#f59e0b', '#fbbf24', '#78350f', '#fefce8'],
  },
  {
    name: '赤焰霞光 (Crimson Flame)',
    description: '热情活力、时尚潮流、视觉聚焦点',
    hex: '#f43f5e',
    colors: ['#be123c', '#f43f5e', '#fb7185', '#881337', '#fff1f2'],
  },
  {
    name: '深海理智 (Deep Navy)',
    description: 'SaaS 商业企业、企业软件标准蓝',
    hex: '#3b82f6',
    colors: ['#1d4ed8', '#3b82f6', '#60a5fa', '#1e3a8a', '#eff6ff'],
  },
  {
    name: '暗夜霓虹 (Cyber Violet)',
    description: 'Web3、AI 人工智能、未来感霓虹',
    hex: '#8b5cf6',
    colors: ['#6d28d9', '#8b5cf6', '#a78bfa', '#4c1d95', '#faf5ff'],
  },
  {
    name: '北欧美学 (Nordic Slate)',
    description: '极简北欧风、高级黑白灰与岩青',
    hex: '#64748b',
    colors: ['#334155', '#64748b', '#94a3b8', '#0f172a', '#f8fafc'],
  },
  {
    name: '京都抹茶 (Kyoto Zen)',
    description: '日系淡雅、自然茶系、护眼舒适',
    hex: '#65a30d',
    colors: ['#3f6212', '#65a30d', '#a3e635', '#1a2e05', '#f7fee7'],
  },
  {
    name: '日落落霞 (Sunset Horizon)',
    description: '橙粉渐层、温暖社交、生活消费',
    hex: '#ea580c',
    colors: ['#c2410c', '#ea580c', '#f97316', '#ffedd5', '#7c2d12'],
  },
];

interface CustomSavedTheme {
  id: string;
  name: string;
  baseHex: string;
  algorithm: ColorAlgorithm;
  stepCount: number;
  tokenPrefix: string;
  createdAt: string;
}

export const ColorTool: React.FC = () => {
  const { showToast, tr } = useApp();

  const curatedPalettes = useMemo(() => [
    {
      name: tr('Geek Emerald', '极客终端 (Geek Emerald)', 'ギーク・エメラルド'),
      description: tr('Developer terminals & modern dashboards', '终端科技、极客开发者、现代 Dashboard', '開発ツール・モダンダッシュボード'),
      hex: '#10b981',
      colors: ['#047857', '#10b981', '#34d399', '#064e3b', '#ecfdf5'],
    },
    {
      name: tr('Obsidian Gold', '曜石琥珀 (Obsidian Gold)', 'オブシディアン・ゴールド'),
      description: tr('Warm amber, fintech, refined contrast', '暖金、质感金融、尊贵沉稳', 'ウォームゴールド・金融系'),
      hex: '#f59e0b',
      colors: ['#b45309', '#f59e0b', '#fbbf24', '#78350f', '#fefce8'],
    },
    {
      name: tr('Crimson Flame', '赤焰霞光 (Crimson Flame)', 'クリムゾン・フレイム'),
      description: tr('Bold accents & visual highlights', '热情活力、时尚潮流、视觉聚焦点', '鮮やかなアクセント・強調表示'),
      hex: '#f43f5e',
      colors: ['#be123c', '#f43f5e', '#fb7185', '#881337', '#fff1f2'],
    },
    {
      name: tr('Deep Navy', '深海理智 (Deep Navy)', 'ディープ・ネイビー'),
      description: tr('Enterprise SaaS & reliable blue', 'SaaS 商业企业、企业软件标准蓝', 'エンタープライズ SaaS 標準ブルー'),
      hex: '#3b82f6',
      colors: ['#1d4ed8', '#3b82f6', '#60a5fa', '#1e3a8a', '#eff6ff'],
    },
    {
      name: tr('Cyber Violet', '暗夜霓虹 (Cyber Violet)', 'サイバー・バイオレット'),
      description: tr('AI products & futuristic accents', 'Web3、AI 人工智能、未来感霓虹', 'AI・未来的なネオン調'),
      hex: '#8b5cf6',
      colors: ['#6d28d9', '#8b5cf6', '#a78bfa', '#4c1d95', '#faf5ff'],
    },
    {
      name: tr('Nordic Slate', '北欧美学 (Nordic Slate)', 'ノルディック・スレート'),
      description: tr('Minimal neutral grays & slate blue', '极简北欧风、高级黑白灰与岩青', 'ミニマルな北欧モノトーン'),
      hex: '#64748b',
      colors: ['#334155', '#64748b', '#94a3b8', '#0f172a', '#f8fafc'],
    },
    {
      name: tr('Kyoto Zen', '京都抹茶 (Kyoto Zen)', '京都抹茶'),
      description: tr('Calm botanical green & soft contrast', '日系淡雅、自然茶系、护眼舒适', '和モダン・目に優しい自然色'),
      hex: '#65a30d',
      colors: ['#3f6212', '#65a30d', '#a3e635', '#1a2e05', '#f7fee7'],
    },
    {
      name: tr('Sunset Horizon', '日落落霞 (Sunset Horizon)', 'サンセット・ホライズン'),
      description: tr('Warm orange gradients & lifestyle apps', '橙粉渐层、温暖社交、生活消费', '暖色系・ライフスタイル向け'),
      hex: '#ea580c',
      colors: ['#c2410c', '#ea580c', '#f97316', '#ffedd5', '#7c2d12'],
    },
  ], [tr]);

  // Core color state
  const [hexColor, setHexColor] = useState('#10b981');
  const [algorithm, setAlgorithm] = useState<ColorAlgorithm>('oklch');
  const [stepCount, setStepCount] = useState<number>(10);
  const [tokenPrefix, setTokenPrefix] = useState('--sys-color-primary');
  const [activeTab, setActiveTab] = useState<'matrix' | 'sandbox' | 'contrast' | 'export' | 'extractor' | 'presets'>('matrix');

  // Interactive states
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [exportFormat, setExportFormat] = useState<'tokens' | 'tailwind3' | 'tailwind4' | 'css' | 'scss' | 'less' | 'svg'>('tokens');
  const [sandboxDark, setSandboxDark] = useState(false);
  const [colorBlindness, setColorBlindness] = useState<ColorBlindnessType>('normal');
  const [isExportingCanvas, setIsExportingCanvas] = useState(false);

  // History stack for Undo / Redo
  const [history, setHistory] = useState<string[]>(['#10b981']);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Extracted colors
  const [extractedColors, setExtractedColors] = useState<string[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [uploadedImagePreview, setUploadedImagePreview] = useState<string | null>(null);
  const uploadedPreviewUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (uploadedPreviewUrlRef.current) {
        URL.revokeObjectURL(uploadedPreviewUrlRef.current);
        uploadedPreviewUrlRef.current = null;
      }
    };
  }, []);

  // Custom Local Saved Themes
  const [savedThemes, setSavedThemes] = useState<CustomSavedTheme[]>(() => {
    try {
      const stored = localStorage.getItem('devkit_custom_palettes');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [newThemeName, setNewThemeName] = useState('');

  // Handle color change with history push
  const updateColor = (newHex: string, recordHistory = true) => {
    let clean = newHex.trim();
    if (!clean.startsWith('#')) clean = `#${clean}`;
    setHexColor(clean);

    if (recordHistory && clean !== history[historyIndex]) {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(clean);
      if (newHistory.length > 20) newHistory.shift();
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    }
  };

  const undo = () => {
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      setHexColor(prev);
      showToast(tr(`Undo: ${prev}`, `撤销到: ${prev}`, `元に戻しました: ${prev}`));
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      setHexColor(next);
      showToast(tr(`Redo: ${next}`, `重做到: ${next}`, `やり直しました: ${next}`));
    }
  };

  // EyeDropper API
  const handleEyeDropper = async () => {
    if (typeof window !== 'undefined' && 'EyeDropper' in window) {
      try {
        const eyeDropper = new (window as any).EyeDropper();
        const result = await eyeDropper.open();
        if (result && result.sRGBHex) {
          updateColor(result.sRGBHex);
          showToast(tr(`Picked screen color: ${result.sRGBHex}`, `已拾取屏幕颜色: ${result.sRGBHex}`, `画面から色を取得しました: ${result.sRGBHex}`));
        }
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          showToast(tr('Color picking canceled or failed', '吸色已取消或发生错误', 'スポイトがキャンセルされたか失敗しました'));
        }
      }
    } else {
      showToast(tr('EyeDropper API is not supported in this browser (try Chrome / Edge)', '当前浏览器暂不支持原生 EyeDropper API (推荐 Chrome / Edge)', 'このブラウザは EyeDropper API に非対応です (Chrome / Edge 推奨)'));
    }
  };

  // Handle image upload & color extraction
  const handleImageFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast(tr('Please upload a valid image (PNG, JPG, WEBP, SVG)', '请上传有效的图片文件 (PNG, JPG, WEBP, SVG)', '有効な画像ファイルを選択してください (PNG, JPG, WEBP, SVG)'));
      return;
    }

    setIsExtracting(true);
    if (uploadedPreviewUrlRef.current) {
      URL.revokeObjectURL(uploadedPreviewUrlRef.current);
    }
    const nextPreviewUrl = URL.createObjectURL(file);
    uploadedPreviewUrlRef.current = nextPreviewUrl;
    setUploadedImagePreview(nextPreviewUrl);

    try {
      const colors = await extractPaletteFromImage(file);
      setExtractedColors(colors);
      if (colors.length > 0) {
        updateColor(colors[0]);
        showToast(tr(`Extracted ${colors.length} dominant colors`, `成功从图片提取 ${colors.length} 种主色调！`, `画像から ${colors.length} 色を抽出しました`));
      }
    } catch (err) {
      showToast(tr('Failed to extract colors from image', '提取图片颜色失败，请重试', '画像からの色抽出に失敗しました'));
    } finally {
      setIsExtracting(false);
    }
  };

  // Save custom theme to localStorage
  const handleSaveTheme = () => {
    const name = newThemeName.trim() || tr(`My Theme ${savedThemes.length + 1}`, `我的主题色 ${savedThemes.length + 1}`, `マイテーマ ${savedThemes.length + 1}`);
    const newTheme: CustomSavedTheme = {
      id: Date.now().toString(),
      name,
      baseHex: hexColor,
      algorithm,
      stepCount,
      tokenPrefix,
      createdAt: new Date().toLocaleDateString(),
    };
    const updated = [newTheme, ...savedThemes];
    setSavedThemes(updated);
    try {
      localStorage.setItem('devkit_custom_palettes', JSON.stringify(updated));
    } catch {}
    setNewThemeName('');
    showToast(tr(`Saved theme "${name}" locally`, `主题「${name}」已保存到本地！`, `テーマ「${name}」をローカルに保存しました`));
  };

  // Delete saved theme
  const handleDeleteTheme = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedThemes.filter((t) => t.id !== id);
    setSavedThemes(updated);
    try {
      localStorage.setItem('devkit_custom_palettes', JSON.stringify(updated));
    } catch {}
    showToast(tr('Deleted custom theme', '已删除该自定义主题', 'カスタムテーマを削除しました'));
  };

  // Export saved themes to JSON file
  const handleExportThemesJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(savedThemes, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute('download', 'devkit-palettes.json');
    dlAnchor.click();
    showToast(tr('Exported saved palettes JSON', '已导出本地主题库配置文件', '保存済みパレット JSON を書き出しました'));
  };

  // Import themes from JSON
  const handleImportThemesJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          setSavedThemes(parsed);
          localStorage.setItem('devkit_custom_palettes', JSON.stringify(parsed));
          showToast(tr(`Imported ${parsed.length} themes`, `成功导入 ${parsed.length} 个本地主题`, `${parsed.length} 件のテーマを読み込みました`));
        }
      } catch {
        showToast(tr('Import failed: invalid JSON format', '导入失败，文件格式不合法', '読み込みに失敗しました。JSON 形式が不正です'));
      }
    };
    reader.readAsText(file);
  };

  // Derived conversions
  const rgb = useMemo(() => hexToRgb(hexColor), [hexColor]);
  const hsl = useMemo(() => rgbToHsl(rgb[0], rgb[1], rgb[2]), [rgb]);

  // Derived color steps based on algorithm, stepCount and tokenPrefix
  const colorSteps = useMemo(() => {
    return generateColorSteps(hexColor, algorithm, stepCount, tokenPrefix);
  }, [hexColor, algorithm, stepCount, tokenPrefix]);

  // Contrast against White & Black for the base color
  const baseContrastWhite = useMemo(() => getWcagContrast(rgb, [255, 255, 255]), [rgb]);
  const baseContrastBlack = useMemo(() => getWcagContrast(rgb, [0, 0, 0]), [rgb]);
  const baseApcaWhite = useMemo(() => getApcaContrast(rgb, [255, 255, 255]), [rgb]);
  const baseApcaBlack = useMemo(() => getApcaContrast(rgb, [0, 0, 0]), [rgb]);

  // Copy helper
  const copyToClipboard = async (text: string, key: string, label?: string) => {
    const ok = await copyTextToClipboard(text);
    if (!ok) {
      showToast(tr('Copy failed, check clipboard permission', '复制失败，请检查剪贴板权限', 'コピーに失敗しました。クリップボード権限を確認してください'), 'error');
      return;
    }
    setCopiedKey(key);
    showToast(label || tr('Copied to clipboard', '已复制到剪贴板', 'クリップボードにコピーしました'));
    setTimeout(() => setCopiedKey(null), 1800);
  };

  // File download helper
  const downloadFile = (content: string, filename: string, type = 'text/plain') => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showToast(tr(`Downloading ${filename}...`, `文件 ${filename} 下载中...`, `${filename} をダウンロード中...`));
  };

  // Canvas PNG Long Image Export
  const handleExportCanvasImage = async () => {
    setIsExportingCanvas(true);
    try {
      const dataUrl = await renderCanvasPalettePng(colorSteps, tokenPrefix, hexColor, algorithm);
      if (dataUrl) {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `devkit-palette-${hexColor.replace('#', '')}.png`;
        a.click();
        showToast(tr('High-res palette PNG downloaded', '高清色板长图已生成并开始下载！', '高解像度パレット画像をダウンロードしました'));
      }
    } catch (err) {
      showToast(tr('Failed to export palette PNG', '生成色板长图失败', 'パレット画像の生成に失敗しました'));
    } finally {
      setIsExportingCanvas(false);
    }
  };

  // Generated code string based on exportFormat
  const exportCode = useMemo(() => {
    switch (exportFormat) {
      case 'tokens':
        return exportFigmaTokens(colorSteps, tokenPrefix);
      case 'tailwind3':
        return exportTailwindV3(colorSteps, tokenPrefix);
      case 'tailwind4':
        return exportTailwindV4(colorSteps, tokenPrefix);
      case 'css':
        return exportCssVariables(colorSteps, tokenPrefix);
      case 'scss':
        return exportScss(colorSteps, tokenPrefix);
      case 'less':
        return exportLess(colorSteps, tokenPrefix);
      case 'svg':
        return exportSvgPalette(colorSteps, tokenPrefix, hexColor, algorithm);
      default:
        return '';
    }
  }, [exportFormat, colorSteps, tokenPrefix, hexColor, algorithm]);

  // Color Blindness Filter Style
  const colorBlindnessFilterStyle = useMemo(() => {
    if (colorBlindness === 'normal') return {};
    return {
      filter: `url(#filter-${colorBlindness})`,
    };
  }, [colorBlindness]);

  return (
    <ToolLayout tool={toolMeta}>
      {/* Invisible SVG filter definitions for color blindness simulation */}
      <svg className="hidden">
        <defs>
          <filter id="filter-protanopia">
            <feColorMatrix type="matrix" values={COLOR_BLINDNESS_MATRICES.protanopia} />
          </filter>
          <filter id="filter-deuteranopia">
            <feColorMatrix type="matrix" values={COLOR_BLINDNESS_MATRICES.deuteranopia} />
          </filter>
          <filter id="filter-tritanopia">
            <feColorMatrix type="matrix" values={COLOR_BLINDNESS_MATRICES.tritanopia} />
          </filter>
          <filter id="filter-achromatopsia">
            <feColorMatrix type="matrix" values={COLOR_BLINDNESS_MATRICES.achromatopsia} />
          </filter>
        </defs>
      </svg>

      <div className="flex flex-col gap-6">
        {/* Top Control Bar: Color Input, Eyedropper, Undo/Redo, Color Blindness */}
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left: Interactive Primary Color Picker */}
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap sm:flex-nowrap">
            <div className="relative group shrink-0">
              <div
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 border-white dark:border-slate-800 shadow-md transition-transform group-hover:scale-105 overflow-hidden flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: hexColor, ...colorBlindnessFilterStyle }}
              >
                <input
                  type="color"
                  value={hexColor.length === 7 ? hexColor : '#10b981'}
                  onChange={(e) => updateColor(e.target.value)}
                  className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                  title={tr('Open native color picker', '点击打开原生拾色器', 'カラーピッカーを開く')}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {tr('Base Hex Color', '主色彩基底 (Base Hex)', 'ベースカラー (HEX)')}
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  RGB({rgb.join(', ')})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={hexColor}
                  onChange={(e) => updateColor(e.target.value)}
                  className="h-9 w-28 sm:w-32 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 font-mono font-bold text-sm text-slate-900 dark:text-white uppercase focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
                  maxLength={7}
                />
                <button
                  onClick={handleEyeDropper}
                  className="h-9 w-9 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors shrink-0 cursor-pointer"
                  title={tr('EyeDropper screen picker', 'EyeDropper 屏幕吸色', 'EyeDropper 画面スポイト')}
                >
                  <Pipette className="w-4 h-4 text-[var(--primary)]" />
                </button>
                <button
                  onClick={() => {
                    const randomHex = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
                    updateColor(randomHex);
                  }}
                  className="h-9 w-9 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors shrink-0 cursor-pointer"
                  title={tr('Random color', '随机色彩推演', 'ランダムカラー')}
                >
                  <RefreshCw className="w-4 h-4 text-slate-500" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Action Stack: Undo/Redo & Color Blindness Simulator */}
          <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap shrink-0">
            {/* Undo / Redo */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={undo}
                disabled={historyIndex <= 0}
                className="h-9 w-9 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors shrink-0 cursor-pointer"
                title={tr('Undo', '撤销 (Undo)', '元に戻す (Undo)')}
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                onClick={redo}
                disabled={historyIndex >= history.length - 1}
                className="h-9 w-9 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors shrink-0 cursor-pointer"
                title={tr('Redo', '重做 (Redo)', 'やり直す (Redo)')}
              >
                <Redo2 className="w-4 h-4" />
              </button>
            </div>

            {/* Color Blindness Simulation Selector */}
            <div className="h-9 flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/60 px-3 rounded-xl border border-slate-200 dark:border-slate-700/60 shrink-0">
              <Eye className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                {tr('Vision:', '色盲模拟:', '色覚模拟:')}
              </span>
              <select
                value={colorBlindness}
                onChange={(e) => setColorBlindness(e.target.value as ColorBlindnessType)}
                className="bg-transparent text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="normal" className="dark:bg-slate-900">{tr('Normal', '正常视觉 (Normal)', '標準視覚 (Normal)')}</option>
                <option value="protanopia" className="dark:bg-slate-900">{tr('Protanopia', '红色盲 (Protanopia)', '1型色覚 (Protanopia)')}</option>
                <option value="deuteranopia" className="dark:bg-slate-900">{tr('Deuteranopia', '绿色盲 (Deuteranopia)', '2型色覚 (Deuteranopia)')}</option>
                <option value="tritanopia" className="dark:bg-slate-900">{tr('Tritanopia', '蓝色盲 (Tritanopia)', '3型色覚 (Tritanopia)')}</option>
                <option value="achromatopsia" className="dark:bg-slate-900">{tr('Achromatopsia', '全色盲 (Achromatopsia)', '全色盲 (Achromatopsia)')}</option>
              </select>
            </div>

            {/* Quick PNG Export */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCanvasImage}
              disabled={isExportingCanvas}
              leftIcon={<Download className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />}
              className="h-9 px-3 text-xs font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              {isExportingCanvas ? tr('Rendering PNG...', '渲染长图中...', 'PNG生成中...') : tr('Export PNG', '导出长图', 'PNG書き出し')}
            </Button>
          </div>
        </div>

        {/* Studio Sub-Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800 no-scrollbar">
          {[
            { id: 'matrix', label: tr('Color Scale Matrix', '色彩矩阵与色阶推演', 'カラースケール'), icon: Sliders },
            { id: 'sandbox', label: tr('UI Live Sandbox', 'UI 组件实时沙盒', 'UI プレビュー'), icon: Sparkles },
            { id: 'contrast', label: tr('WCAG / APCA Contrast', 'WCAG / APCA 对比度', 'コントラスト検証'), icon: Eye },
            { id: 'export', label: tr('Export Tokens & PNG', '多格式导出与长图', 'エクスポート'), icon: Code2 },
            { id: 'extractor', label: tr('Image Color Extractor', '图片智能吸色', '画像から色抽出'), icon: ImageIcon },
            { id: 'presets', label: tr('Presets & Saved', '设计系统预设 & 收藏', 'プリセット & 保存'), icon: Bookmark },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                style={isActive ? { backgroundColor: 'var(--primary)' } : undefined}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                  isActive
                    ? 'text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="whitespace-nowrap shrink-0">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: COLOR MATRIX & SCALE DEDUCTION */}
        {activeTab === 'matrix' && (
          <div className="flex flex-col gap-6" style={colorBlindnessFilterStyle}>
            {/* Algorithm & Steps Control Bar */}
            <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              {/* Algorithm Switcher */}
              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                  {tr('Algorithm:', '色彩推演算法:', '生成アルゴリズム:')}
                </span>
                <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-700/60">
                  {[
                    { id: 'oklch', label: tr('OKLCH Perceptual', 'OKLCH 均匀视觉感知', 'OKLCH 均等知覚') },
                    { id: 'cielab', label: tr('CIELAB Gradient', 'CIELAB 渐变', 'CIELAB グラデ') },
                    { id: 'rgb', label: tr('RGB Linear', 'RGB 线性插值', 'RGB 線形補間') },
                  ].map((algo) => (
                    <button
                      key={algo.id}
                      onClick={() => setAlgorithm(algo.id as ColorAlgorithm)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                        algorithm === algo.id
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-semibold'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {algo.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Step Count Slider (5 - 12) */}
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                  {tr(`Steps (${stepCount}):`, `色阶步长 (${stepCount} 级):`, `ステップ数 (${stepCount}):`)}
                </span>
                <input
                  type="range"
                  min={5}
                  max={12}
                  value={stepCount}
                  onChange={(e) => setStepCount(Number(e.target.value))}
                  className="w-28 sm:w-36 cursor-pointer"
                />
                <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200 w-6 text-center">
                  {stepCount}
                </span>
              </div>
            </div>

            {/* Generated Color Steps Swatch Matrix */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[var(--primary)] shrink-0" />
                  <span>{tr('Generated scale (click to copy HEX, double-click to set base)', '生成的色阶矩阵 (点击复制 HEX / 双击设为主色)', '生成スケール (クリックでコピー / ダブルクリックで基準色)')}</span>
                </h3>
                <span className="text-xs text-slate-400">
                  {tr('Algorithm:', '当前算法:', 'アルゴリズム:')} {algorithm.toUpperCase()}
                </span>
              </div>

              {/* Swatches Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 xl:grid-cols-12 gap-2.5">
                {colorSteps.map((step) => {
                  const textColor = step.contrastOnWhite > step.contrastOnBlack ? '#000000' : '#FFFFFF';
                  const isCopied = copiedKey === step.hex;

                  return (
                    <div
                      key={step.step}
                      onClick={() => copyToClipboard(step.hex, step.hex, tr(`Copied step ${step.step}: ${step.hex}`, `已复制色阶 ${step.step}: ${step.hex}`, `ステップ ${step.step} をコピー: ${step.hex}`))}
                      onDoubleClick={() => {
                        updateColor(step.hex);
                        showToast(tr(`Set step ${step.step} (${step.hex}) as base`, `已将色阶 ${step.step} (${step.hex}) 设为主色`, `ステップ ${step.step} (${step.hex}) をベース色に設定しました`));
                      }}
                      className={`relative group rounded-xl p-3 flex flex-col justify-between gap-3 cursor-pointer transition-[transform,background-color,border-color,color,box-shadow,opacity] duration-200 hover:-translate-y-1 hover:shadow-md border border-black/5 ${
                        step.isBase ? 'ring-2 ring-[var(--primary)] ring-offset-2 dark:ring-offset-slate-950' : ''
                      }`}
                      style={{ backgroundColor: step.hex }}
                    >
                      {/* Top Header inside card */}
                      <div className="flex items-center justify-between">
                        <span
                          className="font-mono font-bold text-xs"
                          style={{ color: textColor }}
                        >
                          {step.step}
                        </span>
                        {step.isBase && (
                          <span
                            className="w-2 h-2 rounded-full ring-2 ring-white"
                            style={{ backgroundColor: textColor }}
                            title={tr('Current base color', '当前基准主色', '現在のベース色')}
                          />
                        )}
                      </div>

                      {/* Bottom Info inside card */}
                      <div className="flex flex-col gap-1">
                        <span
                          className="font-mono text-[11px] font-semibold tracking-tight"
                          style={{ color: textColor }}
                        >
                          {isCopied ? 'COPIED!' : step.hex.toUpperCase()}
                        </span>
                        <div
                          className="flex items-center justify-between text-[9px] opacity-85"
                          style={{ color: textColor }}
                        >
                          <span>W: {step.contrastOnWhite}:1</span>
                          <span>B: {step.contrastOnBlack}:1</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Semantic Token Configuration & CSS Variable Tree */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Token Rule Configuration */}
              <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col gap-4">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-cyan-500 shrink-0" />
                  <span>{tr('Semantic Token Config', '语义化 Token 规则配置', 'セマンティック Token 設定')}</span>
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {tr('Customize the CSS custom property prefix to preview the generated variable tree in real time.', '为设计系统定制色彩变量前缀，系统将自动映射并实时渲染完整的 CSS 变量结构树。', 'デザインシステム用の CSS 変数プレフィックスを設定すると、変数ツリーをリアルタイムに生成します。')}
                </p>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {tr('CSS Custom Property Prefix', 'Token 前缀 (CSS Custom Property Prefix)', 'Token プレフィックス (CSS 変数)')}
                  </label>
                  <input
                    type="text"
                    value={tokenPrefix}
                    onChange={(e) => setTokenPrefix(e.target.value)}
                    placeholder="--sys-color-primary"
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 font-mono text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setTokenPrefix('--sys-color-primary')}
                    className="text-xs whitespace-nowrap shrink-0"
                  >
                    --sys-color-primary
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setTokenPrefix('--color-brand')}
                    className="text-xs whitespace-nowrap shrink-0"
                  >
                    --color-brand
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setTokenPrefix('--theme-accent')}
                    className="text-xs whitespace-nowrap shrink-0"
                  >
                    --theme-accent
                  </Button>
                </div>
              </div>

              {/* Live Rendered CSS Variable Tree */}
              <div className="lg:col-span-7 bg-slate-950 p-5 rounded-2xl border border-slate-800 shadow-2xs flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-xs font-semibold text-slate-300">
                      {tr('Live CSS Variable Tree (:root)', '实时生成 CSS 变量树 (:root)', 'CSS 変数ツリー (:root)')}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(exportCssVariables(colorSteps, tokenPrefix), 'css-tree', tr('Copied CSS variables', '已复制 CSS 变量树代码', 'CSS 変数をコピーしました'))}
                    className="h-7 text-xs bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700"
                  >
                    {copiedKey === 'css-tree' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{tr('Copy CSS', '复制变量树', 'コピー')}</span>
                  </Button>
                </div>

                <div className="bg-slate-900/90 rounded-xl p-3.5 font-mono text-xs text-emerald-400 overflow-x-auto max-h-56 leading-relaxed border border-slate-800/80">
                  <pre>{exportCssVariables(colorSteps, tokenPrefix)}</pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: UI LIVE SANDBOX SIMULATION */}
        {activeTab === 'sandbox' && (
          <div className="flex flex-col gap-6" style={colorBlindnessFilterStyle}>
            {/* Sandbox Theme Switcher Bar */}
            <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--primary)] shrink-0" />
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {tr('Live Component Sandbox (synced with palette)', '微型组件实时沙盒 (随调色板实时联动改变)', 'UI コンポーネントライブプレビュー')}
                </span>
              </div>

              {/* Light / Dark Sandbox Toggle */}
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
                <button
                  onClick={() => setSandboxDark(false)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                    !sandboxDark
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span>{tr('Light', '浅色预览', 'ライト')}</span>
                </button>
                <button
                  onClick={() => setSandboxDark(true)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                    sandboxDark
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{tr('Dark', '深色预览', 'ダーク')}</span>
                </button>
              </div>
            </div>

            {/* Sandbox Canvas Container */}
            <div
              className={`p-6 sm:p-8 rounded-3xl border transition-colors duration-300 flex flex-col gap-8 ${
                sandboxDark
                  ? 'bg-slate-950 border-slate-800 text-slate-100'
                  : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            >
              {/* Row 1: Interactive Buttons & Badges */}
              <div className="flex flex-col gap-3">
                <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  {tr('1. Buttons & Badges', '1. 按钮与操作组件 (Buttons & Chips)', '1. ボタン & バッジ')}
                </span>
                <div className="flex items-center gap-3 flex-wrap">
                  {/* Primary Solid Button */}
                  <button
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm transition-[transform,background-color,border-color,color,box-shadow,opacity] hover:opacity-95 active:scale-95"
                    style={{ backgroundColor: colorSteps[Math.floor(colorSteps.length / 2)]?.hex || hexColor }}
                  >
                    {tr('Primary Button', '主实心按钮 (Primary)', 'プライマリボタン')}
                  </button>

                  {/* Outline Button */}
                  <button
                    className="px-4 py-2 rounded-xl text-xs font-semibold border-2 transition-[transform,background-color,border-color,color,box-shadow,opacity] hover:bg-black/5 active:scale-95"
                    style={{
                      borderColor: colorSteps[Math.floor(colorSteps.length / 2)]?.hex || hexColor,
                      color: colorSteps[Math.floor(colorSteps.length / 2)]?.hex || hexColor,
                    }}
                  >
                    {tr('Outline Button', '线框次按钮 (Outline)', 'アウトライン')}
                  </button>

                  {/* Subtle Soft Button */}
                  <button
                    className="px-4 py-2 rounded-xl text-xs font-semibold transition-[transform,background-color,border-color,color,box-shadow,opacity] hover:opacity-90 active:scale-95"
                    style={{
                      backgroundColor: `${hexColor}18`,
                      color: colorSteps[Math.floor(colorSteps.length / 2)]?.hex || hexColor,
                    }}
                  >
                    {tr('Subtle Button', '浅色弱按钮 (Subtle)', 'サブボタン')}
                  </button>

                  {/* Status Badges */}
                  <span
                    className="px-3 py-1 rounded-full text-[11px] font-bold"
                    style={{
                      backgroundColor: `${hexColor}25`,
                      color: colorSteps[Math.floor(colorSteps.length / 2)]?.hex || hexColor,
                    }}
                  >
                    {tr('● Operational', '● 服务运行中', '● 稼働中')}
                  </span>
                  <span
                    className="px-3 py-1 rounded-full text-[11px] font-semibold text-white"
                    style={{
                      backgroundColor: colorSteps[Math.min(colorSteps.length - 1, 7)]?.hex || hexColor,
                    }}
                  >
                    {tr('PRO Developer', 'PRO 开发者', 'PRO 開発者')}
                  </span>
                </div>
              </div>

              {/* Row 2: Form Input & Switches */}
              <div className="flex flex-col gap-3">
                <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  {tr('2. Inputs & Focus States', '2. 输入框与表单聚焦状态 (Inputs & Form Controls)', '2. 入力フォーム & フォーカス')}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-slate-500">
                      {tr('Email address (focused)', '电子邮箱地址 (聚焦预览)', 'メールアドレス (フォーカス)')}
                    </label>
                    <input
                      type="text"
                      defaultValue="engineer@devkit.studio"
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-mono border transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                        sandboxDark
                          ? 'bg-slate-900 border-slate-700 text-slate-100'
                          : 'bg-white border-slate-300 text-slate-900'
                      }`}
                      style={{
                        borderColor: hexColor,
                        outline: `2px solid ${hexColor}30`,
                      }}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-slate-500">
                      {tr('Organization API Token', '组织 API Token', '組織 API Token')}
                    </label>
                    <input
                      type="password"
                      defaultValue="devkit_live_99201"
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-mono border ${
                        sandboxDark
                          ? 'bg-slate-900 border-slate-700 text-slate-100'
                          : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>

                  <div className="flex flex-col justify-end gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-11 h-6 rounded-full p-0.5 flex items-center cursor-pointer transition-colors"
                        style={{ backgroundColor: hexColor }}
                      >
                        <div className="w-5 h-5 rounded-full bg-white shadow-xs transform translate-x-5 transition-transform" />
                      </div>
                      <span className="text-xs font-medium">{tr('Enable live cloud sync', '启用实时云端同步', 'クラウド同期を有効化')}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 3: Product Dashboard Metric Card */}
              <div className="flex flex-col gap-3">
                <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  {tr('3. Dashboard Metric Card', '3. 数据展示卡片 (Dashboard Metric Card)', '3. ダッシュボードカード')}
                </span>
                <div
                  className={`p-6 rounded-2xl border shadow-sm flex flex-col gap-5 ${
                    sandboxDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-base shadow-xs"
                        style={{ backgroundColor: hexColor }}
                      >
                        DK
                      </div>
                      <div>
                        <h4 className="text-sm font-bold">{tr('API Cluster & Service Health', 'API 调用集群与系统健康度', 'API クラスター稼働状況')}</h4>
                        <p className="text-xs text-slate-400">Node Cluster: AP-Northeast-1</p>
                      </div>
                    </div>
                    <span
                      className="px-2.5 py-1 rounded-lg text-xs font-bold font-mono"
                      style={{
                        backgroundColor: `${hexColor}20`,
                        color: hexColor,
                      }}
                    >
                      {tr('99.98% Uptime', '99.98% 正常率', '99.98% 稼働率')}
                    </span>
                  </div>

                  {/* Metric Progress Bar */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-400">{tr('Compute node utilization', '计算节点资源利用率', 'ノード使用率')}</span>
                      <span className="font-mono" style={{ color: hexColor }}>
                        86.4%
                      </span>
                    </div>
                    <div
                      className={`w-full h-3 rounded-full overflow-hidden ${
                        sandboxDark ? 'bg-slate-800' : 'bg-slate-100'
                      }`}
                    >
                      <div
                        className="h-full rounded-full transition-[transform,background-color,border-color,color,box-shadow,opacity] duration-500"
                        style={{ width: '86.4%', backgroundColor: hexColor }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: WCAG 2.1 & APCA CONTRAST CHECKER */}
        {activeTab === 'contrast' && (
          <div className="flex flex-col gap-6" style={colorBlindnessFilterStyle}>
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Eye className="w-4 h-4 text-amber-500 shrink-0" />
                <span>{tr('WCAG 2.1 & APCA Contrast Evaluation', 'WCAG 2.1 与 APCA (高级视觉感知) 对比度深度评测', 'WCAG 2.1 / APCA コントラスト評価')}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tr('Evaluate contrast ratios and APCA Lc scores against pure white (#FFFFFF) and dark slate (#020617).', '实时评估主色调与纯白 (#FFFFFF) 及深黑 (#020617) 的对比度比值与 APCA Lc 视敏度得分。', '白 (#FFFFFF) と黒 (#020617) に対するコントラスト比と APCA Lc スコアをリアルタイム判定します。')}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* On White */}
                <div className="p-5 rounded-2xl border border-slate-200 bg-white text-slate-900 flex flex-col gap-4 shadow-2xs">
                  <div
                    className="p-4 rounded-xl text-center font-bold text-base shadow-xs border border-slate-100"
                    style={{ backgroundColor: '#ffffff', color: hexColor }}
                  >
                    {tr('White Background Preview', '白底预览文本', '白背景プレビュー')}
                  </div>

                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className="text-xs font-medium text-slate-500">{tr('WCAG 2.1 Ratio:', 'WCAG 2.1 对比度:', 'WCAG 2.1 比:')}</span>
                    <span className="font-mono font-bold text-lg text-slate-900">
                      {baseContrastWhite} : 1
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className="text-xs font-medium text-slate-500">{tr('APCA Lc Score:', 'APCA Lc 得分:', 'APCA Lc スコア:')}</span>
                    <span className="font-mono font-bold text-sm text-slate-800">
                      {baseApcaWhite} Lc
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600">{tr('Body text (16px / AA 4.5:1):', '常规正文 (16px / AA 4.5:1):', '本文 (16px / AA 4.5:1):')}</span>
                      {baseContrastWhite >= 4.5 ? (
                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {tr('Pass', '达标 Pass', '合格 Pass')}
                        </span>
                      ) : (
                        <span className="text-rose-500 font-bold flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" /> {tr('Fail', '未达标 Fail', '不合格 Fail')}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600">{tr('Large text (18pt+ / AA 3.0:1):', '大号标题 (18pt+ / AA 3.0:1):', '大文字 (18pt+ / AA 3.0:1):')}</span>
                      {baseContrastWhite >= 3.0 ? (
                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {tr('Pass', '达标 Pass', '合格 Pass')}
                        </span>
                      ) : (
                        <span className="text-rose-500 font-bold flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" /> {tr('Fail', '未达标 Fail', '不合格 Fail')}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600">{tr('Enhanced (AAA 7.0:1):', '最高标准 (AAA 7.0:1):', '最高基準 (AAA 7.0:1):')}</span>
                      {baseContrastWhite >= 7.0 ? (
                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {tr('AAA Pass', 'AAA 优秀', 'AAA 合格')}
                        </span>
                      ) : (
                        <span className="text-amber-600 font-medium flex items-center gap-1">
                          {tr('Below AAA', '未达 AAA', 'AAA 未達')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* On Dark */}
                <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 flex flex-col gap-4 shadow-2xs">
                  <div
                    className="p-4 rounded-xl text-center font-bold text-base shadow-xs border border-slate-800"
                    style={{ backgroundColor: '#020617', color: hexColor }}
                  >
                    {tr('Dark Background Preview', '黑底预览文本', '黒背景プレビュー')}
                  </div>

                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <span className="text-xs font-medium text-slate-400">{tr('WCAG 2.1 Ratio:', 'WCAG 2.1 对比度:', 'WCAG 2.1 比:')}</span>
                    <span className="font-mono font-bold text-lg text-white">
                      {baseContrastBlack} : 1
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <span className="text-xs font-medium text-slate-400">{tr('APCA Lc Score:', 'APCA Lc 得分:', 'APCA Lc スコア:')}</span>
                    <span className="font-mono font-bold text-sm text-slate-200">
                      {baseApcaBlack} Lc
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">{tr('Body text (16px / AA 4.5:1):', '常规正文 (16px / AA 4.5:1):', '本文 (16px / AA 4.5:1):')}</span>
                      {baseContrastBlack >= 4.5 ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {tr('Pass', '达标 Pass', '合格 Pass')}
                        </span>
                      ) : (
                        <span className="text-rose-400 font-bold flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" /> {tr('Fail', '未达标 Fail', '不合格 Fail')}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">{tr('Large text (18pt+ / AA 3.0:1):', '大号标题 (18pt+ / AA 3.0:1):', '大文字 (18pt+ / AA 3.0:1):')}</span>
                      {baseContrastBlack >= 3.0 ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {tr('Pass', '达标 Pass', '合格 Pass')}
                        </span>
                      ) : (
                        <span className="text-rose-400 font-bold flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" /> {tr('Fail', '未达标 Fail', '不合格 Fail')}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">{tr('Enhanced (AAA 7.0:1):', '最高标准 (AAA 7.0:1):', '最高基準 (AAA 7.0:1):')}</span>
                      {baseContrastBlack >= 7.0 ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {tr('AAA Pass', 'AAA 优秀', 'AAA 合格')}
                        </span>
                      ) : (
                        <span className="text-amber-400 font-medium flex items-center gap-1">
                          {tr('Below AAA', '未达 AAA', 'AAA 未達')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Whole Palette Steps Contrast Matrix Table */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col gap-4">
              <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                {tr('Readability matrix across light & dark surfaces', '各色阶在白底与黑底上的可读性速查表', '白背景・黒背景の可読性マトリクス')}
              </h4>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                      <th className="py-2.5 px-3">{tr('Step', '色阶', 'ステップ')}</th>
                      <th className="py-2.5 px-3">{tr('Swatch', '色块', '色見本')}</th>
                      <th className="py-2.5 px-3 font-mono">HEX</th>
                      <th className="py-2.5 px-3">{tr('On White', '白底对比度', '白背景比')}</th>
                      <th className="py-2.5 px-3">{tr('On Black', '黑底对比度', '黒背景比')}</th>
                      <th className="py-2.5 px-3">{tr('Recommended Surface', '正文推荐背景', '推奨背景')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {colorSteps.map((step) => (
                      <tr key={step.step} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="py-2 px-3 font-mono font-bold text-slate-800 dark:text-slate-200">
                          {step.step} {step.isBase && '★'}
                        </td>
                        <td className="py-2 px-3">
                          <div
                            className="w-6 h-6 rounded-md border border-black/10 shadow-2xs"
                            style={{ backgroundColor: step.hex }}
                          />
                        </td>
                        <td className="py-2 px-3 font-mono text-slate-600 dark:text-slate-300 font-semibold">
                          {step.hex.toUpperCase()}
                        </td>
                        <td className="py-2 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-md font-mono font-bold ${
                              step.contrastOnWhite >= 4.5
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                                : 'text-slate-400'
                            }`}
                          >
                            {step.contrastOnWhite}:1
                          </span>
                        </td>
                        <td className="py-2 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-md font-mono font-bold ${
                              step.contrastOnBlack >= 4.5
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                                : 'text-slate-400'
                            }`}
                          >
                            {step.contrastOnBlack}:1
                          </span>
                        </td>
                        <td className="py-2 px-3">
                          {step.contrastOnWhite >= 4.5 ? (
                            <Badge variant="default" size="sm">{tr('Light surface', '适合白底/浅色背景', '白/ライト背景向け')}</Badge>
                          ) : step.contrastOnBlack >= 4.5 ? (
                            <Badge variant="info" size="sm">{tr('Dark surface', '适合黑底/深色背景', '黒/ダーク背景向け')}</Badge>
                          ) : (
                            <span className="text-amber-500 font-medium">{tr('Large icons / accents', '适合大图标或装饰', 'アイコン・装飾向け')}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: MULTI-FORMAT EXPORT & CANVAS */}
        {activeTab === 'export' && (
          <div className="flex flex-col gap-6">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-[var(--primary)] shrink-0" />
                    <span>{tr('Client-side code & design token export', '纯浏览器端代码与设计文件导出', 'ローカル完結のコード & トークン書き出し')}</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {tr('All calculations run locally without uploading any data.', '基于客户端安全计算，无需上传任何数据到服务器。', 'すべてブラウザ内で処理され、データは送信されません。')}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportCanvasImage}
                    disabled={isExportingCanvas}
                    leftIcon={<Download className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />}
                    className="text-xs font-medium whitespace-nowrap shrink-0"
                  >
                    {tr('Export PNG Sheet', '导出高清 PNG 长图', 'PNG シート書き出し')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const svgStr = exportSvgPalette(colorSteps, tokenPrefix, hexColor, algorithm);
                      downloadFile(svgStr, `palette-${hexColor.replace('#', '')}.svg`, 'image/svg+xml');
                    }}
                    leftIcon={<Download className="w-3.5 h-3.5 text-cyan-500 shrink-0" />}
                    className="text-xs font-medium whitespace-nowrap shrink-0"
                  >
                    {tr('Download SVG Palette', '下载 SVG 色板', 'SVG パレット保存')}
                  </Button>
                </div>
              </div>

              {/* Format selection pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {[
                  { id: 'tokens', label: 'Figma Tokens (JSON)' },
                  { id: 'tailwind3', label: 'Tailwind CSS v3' },
                  { id: 'tailwind4', label: 'Tailwind CSS v4 (@theme)' },
                  { id: 'css', label: 'CSS Variables (:root)' },
                  { id: 'scss', label: 'SCSS' },
                  { id: 'less', label: 'LESS' },
                  { id: 'svg', label: 'SVG Source' },
                ].map((fmt) => (
                  <button
                    key={fmt.id}
                    onClick={() => setExportFormat(fmt.id as any)}
                    style={exportFormat === fmt.id ? { backgroundColor: 'var(--primary)' } : undefined}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color,box-shadow,opacity] cursor-pointer ${
                      exportFormat === fmt.id
                        ? 'text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>

              {/* Code output area */}
              <div className="relative bg-slate-950 rounded-2xl border border-slate-800 p-4 font-mono text-xs text-emerald-400 overflow-hidden shadow-inner">
                <div className="absolute top-3 right-3 flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(exportCode, 'export-code', tr('Copied code', '已复制代码', 'コードをコピーしました'))}
                    className="h-8 text-xs bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700"
                  >
                    {copiedKey === 'export-code' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{tr('Copy', '复制代码', 'コピー')}</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const ext = exportFormat === 'tokens' ? 'json' : exportFormat.startsWith('tailwind') ? 'js' : exportFormat;
                      downloadFile(exportCode, `palette-tokens.${ext}`);
                    }}
                    className="h-8 text-xs bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{tr('Download', '下载文件', '保存')}</span>
                  </Button>
                </div>

                <pre className="overflow-x-auto max-h-96 pr-28 leading-relaxed pt-2">
                  {exportCode}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: CANVAS IMAGE COLOR EXTRACTOR */}
        {activeTab === 'extractor' && (
          <div className="flex flex-col gap-6">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-purple-500 shrink-0" />
                <span>{tr('Canvas Image Color Extractor', '纯前端 Canvas 图像智能吸色 (Image Extractor)', '画像からドミナントカラー抽出')}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tr('Upload or drop any local image to extract dominant colors offline via color quantization.', '支持上传或拖拽任意本地图片，纯浏览器离线进行色彩量化算法聚类，秒级提取主色调并生成全套色阶。', 'ローカル画像を読み込むと、ブラウザ内で代表色を抽出しスケールを生成します。')}
              </p>

              {/* Drag & Drop Area */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files?.[0]) {
                    handleImageFile(e.dataTransfer.files[0]);
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-[var(--primary)] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer bg-slate-50/50 dark:bg-slate-800/30 transition-[transform,background-color,border-color,color,box-shadow,opacity] hover:shadow-xs"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files?.[0]) handleImageFile(e.target.files[0]);
                  }}
                  className="hidden"
                />
                <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="text-center">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {tr('Click to choose or drag an image here', '点击选择图片或直接拖拽图片至此处', 'クリックして選択、または画像をドロップ')}
                  </span>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {tr('Supports PNG, JPG, WEBP, SVG (100% local, never uploaded)', '支持 PNG, JPG, WEBP, SVG（完全本地处理，绝不上传服务器）', 'PNG, JPG, WEBP, SVG 対応（完全ローカル処理）')}
                  </p>
                </div>
              </div>

              {/* Extracted Colors Grid */}
              {isExtracting ? (
                <div className="py-8 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-[var(--primary)]" />
                  <span>{tr('Extracting dominant colors...', '正在使用 Canvas 量化采样主色调...', '代表色を抽出中...')}</span>
                </div>
              ) : extractedColors.length > 0 ? (
                <div className="flex flex-col gap-3 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {tr(`Extracted colors (${extractedColors.length}): click to set as base`, `提取到的主色调 (${extractedColors.length} 种): 点击设为基准主色`, `抽出カラー (${extractedColors.length} 色): クリックでベース色に設定`)}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {tr('Updates the entire scale instantly', '点击即可应用并重新生成色阶', 'クリックで即座にスケールを再生成')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
                    {extractedColors.map((col, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          updateColor(col);
                          showToast(tr(`Applied extracted color: ${col}`, `已应用提取色彩: ${col}`, `抽出色を適用しました: ${col}`));
                        }}
                        className="group flex flex-col gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 cursor-pointer hover:border-[var(--primary)] hover:shadow-sm transition-[transform,background-color,border-color,color,box-shadow,opacity]"
                      >
                        <div
                          className="w-full h-12 rounded-lg shadow-2xs border border-black/5 group-hover:scale-105 transition-transform"
                          style={{ backgroundColor: col }}
                        />
                        <span className="font-mono text-center text-xs font-bold text-slate-800 dark:text-slate-200 uppercase">
                          {col}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Image thumbnail preview if available */}
                  {uploadedImagePreview && (
                    <div className="mt-2 p-3 rounded-xl bg-slate-100 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 flex items-center gap-3">
                      <img
                        src={uploadedImagePreview}
                        alt="Uploaded Preview"
                        className="w-16 h-12 rounded-lg object-cover border border-slate-300 dark:border-slate-600 shrink-0"
                      />
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {tr('Source image ready. Click any swatch above to drive the scale and live preview.', '采样源图片已就绪。点击任意提取出的主色调色块，即可即时驱动全站色阶推演与沙盒测试！', '抽出色をクリックして、スケールとプレビューに反映できます。')}
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        )}

        {/* TAB 6: PRESETS & LOCAL STORAGE */}
        {activeTab === 'presets' && (
          <div className="flex flex-col gap-6">
            {/* Local Custom Saved Palettes */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <Bookmark className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>{tr('Saved Palettes (Local Storage)', '本地自定义收藏夹 (LocalStorage 本地持久化)', '保存済みパレット (ローカル)')}</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {tr('Saved themes stay in your browser. Export or import JSON anytime.', '保存的配色方案仅存储在您的浏览器本地，支持随时一键导出与导入复用。', '保存した配色はブラウザ内のみに保存され、JSON で入出力できます。')}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportThemesJson}
                    disabled={savedThemes.length === 0}
                    leftIcon={<Share2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />}
                    className="text-xs whitespace-nowrap shrink-0"
                  >
                    {tr('Export JSON', '导出 JSON', 'JSON 書き出し')}
                  </Button>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer transition-colors">
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportThemesJson}
                      className="hidden"
                    />
                    <Upload className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                    <span>{tr('Import JSON', '导入 JSON', 'JSON 読み込み')}</span>
                  </label>
                </div>
              </div>

              {/* Save current palette input */}
              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap pt-1">
                <input
                  type="text"
                  value={newThemeName}
                  onChange={(e) => setNewThemeName(e.target.value)}
                  placeholder={tr('Theme name (e.g. Minimal Slate)', '输入主题名称 (如: 极简极客蓝)', 'テーマ名 (例: ミニマルブルー)')}
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30"
                />
                <Button
                  onClick={handleSaveTheme}
                  size="sm"
                  className="gap-1.5 text-xs whitespace-nowrap shrink-0"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{tr('Save Palette', '保存当前调色方案', 'パレットを保存')}</span>
                </Button>
              </div>

              {/* Saved themes list */}
              {savedThemes.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
                  {savedThemes.map((theme) => (
                    <div
                      key={theme.id}
                      onClick={() => {
                        updateColor(theme.baseHex);
                        setAlgorithm(theme.algorithm || 'oklch');
                        setStepCount(theme.stepCount || 10);
                        if (theme.tokenPrefix) setTokenPrefix(theme.tokenPrefix);
                        showToast(tr(`Loaded theme: ${theme.name}`, `已加载本地主题: ${theme.name}`, `テーマを読み込みました: ${theme.name}`));
                      }}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[var(--primary)]/60 bg-slate-50 dark:bg-slate-800/40 cursor-pointer transition-[transform,background-color,border-color,color,box-shadow,opacity] hover:shadow-xs flex flex-col gap-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate">
                          {theme.name}
                        </span>
                        <button
                          onClick={(e) => handleDeleteTheme(theme.id, e)}
                          className="text-slate-400 hover:text-rose-500 transition-colors p-1"
                          title={tr('Delete theme', '删除该主题', 'テーマを削除')}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <div
                          className="w-7 h-7 rounded-lg border border-black/10 shadow-2xs shrink-0"
                          style={{ backgroundColor: theme.baseHex }}
                        />
                        <div className="flex flex-col min-w-0 text-[10px] text-slate-400">
                          <span className="font-mono font-bold text-slate-600 dark:text-slate-300">
                            {theme.baseHex}
                          </span>
                          <span>
                            {theme.algorithm?.toUpperCase()} · {theme.stepCount || 10} {tr('steps', '级色阶', 'ステップ')}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-xs text-slate-400">
                  {tr('No saved palettes yet. Click Save Palette above to store your current scheme.', '暂无已保存的本地主题，点击上方按钮即可将当前调色板存入收藏夹！', '保存済みパレットはありません。上のボタンから現在の配色を保存できます。')}
                </div>
              )}
            </div>

            {/* Curated Built-in Design System Palettes */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-500 shrink-0" />
                <span>{tr('Curated Design System Palettes', '设计师甄选设计系统主题库 (点击即可即时应用)', '厳選デザインシステム配色')}</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                {curatedPalettes.map((p, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      updateColor(p.hex);
                      showToast(tr(`Applied palette: ${p.name}`, `已应用「${p.name}」配色方案`, `配色を適用しました: ${p.name}`));
                    }}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 hover:border-[var(--primary)]/50 cursor-pointer flex flex-col gap-2.5 transition-[transform,background-color,border-color,color,box-shadow,opacity] hover:shadow-xs"
                  >
                    <div className="font-semibold text-slate-800 dark:text-slate-200 text-xs truncate">
                      {p.name}
                    </div>
                    <div className="flex items-center gap-1 h-7 rounded-lg overflow-hidden border border-black/5">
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
        )}
      </div>
    </ToolLayout>
  );
};
