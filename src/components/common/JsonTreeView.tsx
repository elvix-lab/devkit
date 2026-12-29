import React, { useState, useMemo } from 'react';
import {
  ChevronRight,
  ChevronDown,
  Copy,
  Check,
  Search,
  Maximize2,
  Minimize2,
  FolderOpen,
} from 'lucide-react';
import { copyTextToClipboard } from '../../utils/clipboard';

interface JsonTreeViewProps {
  data: any;
  initialExpandDepth?: number;
  onCopyPath?: (path: string) => void;
}

interface TreeNodeProps {
  name?: string | number;
  value: any;
  depth: number;
  path: string;
  isLastItem: boolean;
  expandAll: boolean | null;
  collapsedPaths: Set<string>;
  toggleCollapse: (path: string) => void;
  searchFilter: string;
  onCopyText: (text: string, label: string) => void;
}

const TreeNode: React.FC<TreeNodeProps> = ({
  name,
  value,
  depth,
  path,
  isLastItem,
  expandAll,
  collapsedPaths,
  toggleCollapse,
  searchFilter,
  onCopyText,
}) => {
  const isObject = value !== null && typeof value === 'object' && !Array.isArray(value);
  const isArray = Array.isArray(value);
  const isContainer = isObject || isArray;

  // Determine if collapsed
  const isCollapsed = collapsedPaths.has(path);

  const keys = useMemo(() => {
    if (isArray) return value.map((_: any, idx: number) => idx);
    if (isObject) return Object.keys(value);
    return [];
  }, [isArray, isObject, value]);

  const childCount = keys.length;

  const renderValueToken = (val: any) => {
    if (val === null) {
      return <span className="text-rose-500 dark:text-rose-400 italic font-mono">null</span>;
    }
    if (typeof val === 'boolean') {
      return (
        <span className="text-amber-600 dark:text-amber-400 font-bold font-mono">
          {val ? 'true' : 'false'}
        </span>
      );
    }
    if (typeof val === 'number') {
      return (
        <span className="text-sky-600 dark:text-sky-400 font-mono font-medium">{val}</span>
      );
    }
    if (typeof val === 'string') {
      return (
        <span className="text-emerald-600 dark:text-emerald-400 font-mono break-all">
          &quot;{val}&quot;
        </span>
      );
    }
    return <span className="text-slate-600 dark:text-slate-400 font-mono">{String(val)}</span>;
  };

  const matchesSearch = useMemo(() => {
    if (!searchFilter.trim()) return false;
    const q = searchFilter.toLowerCase();
    if (name !== undefined && String(name).toLowerCase().includes(q)) return true;
    if (!isContainer && String(value).toLowerCase().includes(q)) return true;
    return false;
  }, [searchFilter, name, isContainer, value]);

  return (
    <div
      className={`relative group font-mono text-[11px] sm:text-xs leading-relaxed ${
        matchesSearch ? 'bg-amber-500/10 rounded px-1 -mx-1' : ''
      }`}
    >
      <div className="flex items-start gap-1.5 py-0.5 hover:bg-slate-100/70 dark:hover:bg-slate-800/50 rounded px-1 -mx-1 transition-colors">
        {/* Toggle Arrow or spacing */}
        {isContainer ? (
          <button
            onClick={() => toggleCollapse(path)}
            className="w-4 h-4 mt-0.5 flex items-center justify-center rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-transform shrink-0"
            title={isCollapsed ? '点击展开' : '点击收起'}
          >
            {isCollapsed ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        ) : (
          <span className="w-4 shrink-0" />
        )}

        {/* Key / Property Name */}
        {name !== undefined && (
          <span className="flex items-center gap-1 shrink-0">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {isArray ? (
                <span className="text-slate-400 dark:text-slate-500">[{name}]</span>
              ) : (
                <span className="text-indigo-600 dark:text-indigo-300">&quot;{name}&quot;</span>
              )}
            </span>
            <span className="text-slate-400 select-none">:</span>
          </span>
        )}

        {/* Value or Container Summary */}
        {isContainer ? (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-slate-600 dark:text-slate-300 font-semibold select-none">
              {isArray ? '[' : '{'}
            </span>

            {isCollapsed && (
              <button
                onClick={() => toggleCollapse(path)}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800/90 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 text-[10px] font-mono border border-slate-200/80 dark:border-slate-700/80 cursor-pointer select-none transition-colors whitespace-nowrap shrink-0 leading-none"
                title="点击展开节点"
              >
                <span>...</span>
                <span>
                  {childCount} {isArray ? 'items' : 'keys'}
                </span>
              </button>
            )}

            {isCollapsed && (
              <span className="text-slate-600 dark:text-slate-300 font-semibold select-none">
                {isArray ? ']' : '}'}
                {!isLastItem && <span className="text-slate-400">,</span>}
              </span>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-1 flex-1 min-w-0">
            {renderValueToken(value)}
            {!isLastItem && <span className="text-slate-400 select-none">,</span>}
          </div>
        )}

        {/* Quick action: Copy value or path on hover */}
        <div className="opacity-0 group-hover:opacity-100 transition-opacity ml-auto flex items-center gap-1 shrink-0">
          <button
            onClick={() => onCopyText(path, 'JSON 路径')}
            title={`复制路径: ${path}`}
            className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700"
          >
            <span className="text-[9px] font-mono px-1">path</span>
          </button>
          <button
            onClick={() =>
              onCopyText(
                typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value),
                '节点数据'
              )
            }
            title="复制此节点数据"
            className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700"
          >
            <Copy className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Children Nodes with Tree Connecting Line */}
      {isContainer && !isCollapsed && (
        <div className="relative ml-2.5 pl-3 sm:ml-3 sm:pl-3.5 border-l-2 border-slate-200 dark:border-slate-800 hover:border-[var(--primary)]/60 transition-colors">
          {keys.map((k: any, idx: number) => {
            const childValue = isArray ? value[k] : value[k];
            const childPath = path ? `${path}.${k}` : String(k);
            const isLast = idx === keys.length - 1;

            return (
              <TreeNode
                key={childPath}
                name={k}
                value={childValue}
                depth={depth + 1}
                path={childPath}
                isLastItem={isLast}
                expandAll={expandAll}
                collapsedPaths={collapsedPaths}
                toggleCollapse={toggleCollapse}
                searchFilter={searchFilter}
                onCopyText={onCopyText}
              />
            );
          })}

          {/* Closing Bracket */}
          <div className="text-slate-600 dark:text-slate-300 font-semibold py-0.5 select-none">
            {isArray ? ']' : '}'}
            {!isLastItem && <span className="text-slate-400">,</span>}
          </div>
        </div>
      )}
    </div>
  );
};

export const JsonTreeView: React.FC<JsonTreeViewProps> = ({
  data,
  initialExpandDepth = 2,
  onCopyPath,
}) => {
  const [searchFilter, setSearchFilter] = useState('');
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  // Set of collapsed paths
  const [collapsedPaths, setCollapsedPaths] = useState<Set<string>>(() => {
    const set = new Set<string>();
    // Pre-collapse nodes deeper than initialExpandDepth
    const collectDeepPaths = (obj: any, currentDepth: number, currentPath: string) => {
      if (obj !== null && typeof obj === 'object') {
        if (currentDepth >= initialExpandDepth) {
          set.add(currentPath);
        }
        const entries = Array.isArray(obj) ? obj.map((v, i) => [i, v]) : Object.entries(obj);
        for (const [k, val] of entries) {
          const nextPath = currentPath ? `${currentPath}.${k}` : String(k);
          collectDeepPaths(val, currentDepth + 1, nextPath);
        }
      }
    };
    collectDeepPaths(data, 0, '$');
    return set;
  });

  const toggleCollapse = (path: string) => {
    setCollapsedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  const handleExpandAll = () => {
    setCollapsedPaths(new Set());
  };

  const handleCollapseAll = () => {
    const set = new Set<string>();
    const collectAllContainerPaths = (obj: any, currentPath: string) => {
      if (obj !== null && typeof obj === 'object') {
        set.add(currentPath);
        const entries = Array.isArray(obj) ? obj.map((v, i) => [i, v]) : Object.entries(obj);
        for (const [k, val] of entries) {
          const nextPath = currentPath ? `${currentPath}.${k}` : String(k);
          collectAllContainerPaths(val, nextPath);
        }
      }
    };
    collectAllContainerPaths(data, '$');
    setCollapsedPaths(set);
  };

  const handleExpandToDepth = (targetDepth: number) => {
    const set = new Set<string>();
    const collectPaths = (obj: any, currentDepth: number, currentPath: string) => {
      if (obj !== null && typeof obj === 'object') {
        if (currentDepth >= targetDepth) {
          set.add(currentPath);
        }
        const entries = Array.isArray(obj) ? obj.map((v, i) => [i, v]) : Object.entries(obj);
        for (const [k, val] of entries) {
          const nextPath = currentPath ? `${currentPath}.${k}` : String(k);
          collectPaths(val, currentDepth + 1, nextPath);
        }
      }
    };
    collectPaths(data, 0, '$');
    setCollapsedPaths(set);
  };

  const handleCopyText = async (text: string, label: string) => {
    const ok = await copyTextToClipboard(text);
    if (!ok) return;
    if (onCopyPath && label === 'JSON 路径') {
      onCopyPath(text);
    }
    setCopiedLabel(label);
    setTimeout(() => setCopiedLabel(null), 1800);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50 dark:bg-slate-900/60 rounded-lg overflow-hidden border border-slate-200/80 dark:border-slate-800/80">
      {/* Tree Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={handleExpandAll}
            className="flex items-center gap-1 px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-medium text-[11px]"
            title="展开所有层级"
          >
            <Maximize2 className="w-3 h-3" />
            <span>全部展开</span>
          </button>
          <button
            onClick={handleCollapseAll}
            className="flex items-center gap-1 px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-medium text-[11px]"
            title="收起所有层级"
          >
            <Minimize2 className="w-3 h-3" />
            <span>全部收起</span>
          </button>

          <div className="h-3.5 w-[1px] bg-slate-200 dark:bg-slate-700 mx-0.5" />

          <button
            onClick={() => handleExpandToDepth(1)}
            className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 font-mono"
            title="只展开第 1 层"
          >
            1层
          </button>
          <button
            onClick={() => handleExpandToDepth(2)}
            className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 font-mono"
            title="展开至第 2 层"
          >
            2层
          </button>
          <button
            onClick={() => handleExpandToDepth(3)}
            className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 font-mono"
            title="展开至第 3 层"
          >
            3层
          </button>
        </div>

        {/* Search inside tree */}
        <div className="flex items-center gap-2">
          {copiedLabel && (
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 animate-fade-in font-medium">
              <Check className="w-3 h-3" /> 已复制{copiedLabel}
            </span>
          )}
          <div className="relative">
            <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="搜索树节点..."
              className="pl-6 pr-2 py-0.5 text-[11px] rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[var(--primary)] w-28 sm:w-36"
            />
          </div>
        </div>
      </div>

      {/* Tree Content Canvas */}
      <div className="flex-1 overflow-auto p-3 sm:p-4 select-text">
        <TreeNode
          name={undefined}
          value={data}
          depth={0}
          path="$"
          isLastItem={true}
          expandAll={null}
          collapsedPaths={collapsedPaths}
          toggleCollapse={toggleCollapse}
          searchFilter={searchFilter}
          onCopyText={handleCopyText}
        />
      </div>
    </div>
  );
};
