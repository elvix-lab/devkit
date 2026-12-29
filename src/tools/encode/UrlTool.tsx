import React, { useState, useEffect, useRef } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import { Copy, Plus, Trash2 } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'url-encoder')!;

interface QueryParam {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

export const UrlTool: React.FC = () => {
  const { showToast } = useApp();
  const [urlInput, setUrlInput] = useState(toolMeta.sampleInput || '');
  const [encodeMode, setEncodeMode] = useState<'component' | 'full'>('component');
  const [urlParts, setUrlParts] = useState<{
    protocol: string;
    host: string;
    pathname: string;
    hash: string;
  }>({ protocol: '', host: '', pathname: '', hash: '' });
  const [params, setParams] = useState<QueryParam[]>([]);
  const skipNextParseRef = useRef(false);

  const parseUrl = (urlString: string) => {
    const raw = urlString.trim();
    if (!raw) {
      setUrlParts({ protocol: '', host: '', pathname: '', hash: '' });
      setParams([]);
      return;
    }
    try {
      let valid = raw;
      if (!valid.startsWith('http://') && !valid.startsWith('https://') && !valid.startsWith('//')) {
        valid = 'https://' + valid;
      }
      const u = new URL(valid);
      setUrlParts({
        protocol: u.protocol,
        host: u.host,
        pathname: u.pathname,
        hash: u.hash,
      });

      const parsedParams: QueryParam[] = [];
      u.searchParams.forEach((value, key) => {
        parsedParams.push({
          id: `${key}-${parsedParams.length}`,
          key,
          value,
          enabled: true,
        });
      });
      setParams(parsedParams);
    } catch {
      // Ignore incomplete URL while typing
    }
  };

  useEffect(() => {
    if (skipNextParseRef.current) {
      skipNextParseRef.current = false;
      return;
    }
    parseUrl(urlInput);
  }, [urlInput]);

  const handleEncode = () => {
    try {
      const res =
        encodeMode === 'component'
          ? encodeURIComponent(urlInput)
          : encodeURI(urlInput);
      setUrlInput(res);
      showToast('已完成 URL 编码');
    } catch {
      showToast('URL 编码异常', 'error');
    }
  };

  const handleDecode = () => {
    try {
      const res = decodeURIComponent(urlInput);
      setUrlInput(res);
      parseUrl(res);
      showToast('已完成 URL 解码');
    } catch {
      showToast('URL 解码异常，可能包含非法转义字符', 'error');
    }
  };

  // Rebuild URL from table
  const updateUrlFromParams = (newParams: QueryParam[]) => {
    setParams(newParams);
    try {
      const hashIdx = urlInput.indexOf('#');
      const withoutHash = hashIdx !== -1 ? urlInput.slice(0, hashIdx) : urlInput;
      const hashPart = hashIdx !== -1 ? urlInput.slice(hashIdx) : '';
      const base = withoutHash.split('?')[0];

      const searchParams = new URLSearchParams();
      newParams.forEach((p) => {
        if (p.enabled && p.key) {
          searchParams.append(p.key, p.value);
        }
      });
      const queryString = searchParams.toString();
      const finalUrl = `${base}${queryString ? `?${queryString}` : ''}${hashPart}`;
      skipNextParseRef.current = true;
      setUrlInput(finalUrl);
    } catch {
      // ignored
    }
  };

  const handleParamChange = (id: string, field: 'key' | 'value' | 'enabled', val: any) => {
    const updated = params.map((p) => (p.id === id ? { ...p, [field]: val } : p));
    updateUrlFromParams(updated);
  };

  const handleDeleteParam = (id: string) => {
    const updated = params.filter((p) => p.id !== id);
    updateUrlFromParams(updated);
  };

  const handleAddParam = () => {
    const newParam: QueryParam = {
      id: Math.random().toString(36).slice(2, 11),
      key: '',
      value: '',
      enabled: true,
    };
    updateUrlFromParams([...params, newParam]);
  };

  const handleCopy = async (text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) showToast('已复制到剪贴板');
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => {
        setUrlInput('');
        setParams([]);
        setUrlParts({ protocol: '', host: '', pathname: '', hash: '' });
      }}
      onLoadSample={() => {
        const sample = toolMeta.sampleInput || '';
        setUrlInput(sample);
        parseUrl(sample);
      }}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>总字符数: {urlInput.length}</span>
          <span>Query 参数数量: {params.length} 个</span>
          <span>协议: {urlParts.protocol || 'https:'}</span>
          <span>Host: {urlParts.host || '未指定'}</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Main URL bar & Encode/Decode buttons */}
        <div className="flex flex-col gap-2 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              完整的目标 URL / 待编解码字符串
            </span>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <button
                  onClick={() => setEncodeMode('component')}
                  className={`px-2 py-1 rounded-md transition-colors ${
                    encodeMode === 'component'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  encodeURIComponent (严格)
                </button>
                <button
                  onClick={() => setEncodeMode('full')}
                  className={`px-2 py-1 rounded-md transition-colors ${
                    encodeMode === 'full'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  encodeURI (保留协议及路径)
                </button>
              </div>

              <button
                onClick={handleEncode}
                className="px-3 py-1.5 font-medium rounded-lg text-white"
                style={{ backgroundColor: 'var(--primary)' }}
              >
                URL 编码
              </button>
              <button
                onClick={handleDecode}
                className="px-3 py-1.5 font-medium rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100"
              >
                URL 解码
              </button>
              <button
                onClick={() => handleCopy(urlInput)}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                title="复制 URL"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>

          <textarea
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
            }}
            placeholder="在此输入完整的 URL 链接，如 https://api.example.com/search?q=devtools&lang=zh..."
            className="w-full min-h-[96px] h-24 p-3 font-mono text-xs leading-relaxed bg-slate-50/60 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-700/80 focus:outline-none focus:ring-1 focus:ring-cyan-500 text-slate-800 dark:text-slate-200"
            spellCheck={false}
          />
        </div>

        {/* URL Component breakdown pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <span className="text-slate-400 block mb-0.5">Protocol</span>
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 truncate block">
              {urlParts.protocol || '-'}
            </span>
          </div>
          <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <span className="text-slate-400 block mb-0.5">Host / Domain</span>
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 truncate block">
              {urlParts.host || '-'}
            </span>
          </div>
          <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <span className="text-slate-400 block mb-0.5">Pathname</span>
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 truncate block">
              {urlParts.pathname || '/'}
            </span>
          </div>
          <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <span className="text-slate-400 block mb-0.5">Hash / Anchor</span>
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 truncate block">
              {urlParts.hash || '-'}
            </span>
          </div>
        </div>

        {/* Query Params Interactive Table */}
        <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[300px]">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                Query 查询参数解析表 ({params.length})
              </span>
              <span className="text-slate-400">修改参数将实时重新构建上方 URL</span>
            </div>
            <button
              onClick={handleAddParam}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-white shadow-xs"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>添加参数</span>
            </button>
          </div>

          <div className="flex-1 overflow-x-auto">
            {params.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                当前 URL 不包含 Query 查询参数，点击右上角「添加参数」可在线构建。
              </div>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/20 text-slate-500 font-medium">
                    <th className="p-3 w-12 text-center">启用</th>
                    <th className="p-3 w-1/3">Key (参数键)</th>
                    <th className="p-3">Value (参数值)</th>
                    <th className="p-3 w-16 text-center">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
                  {params.map((param) => (
                    <tr key={param.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="p-2 text-center">
                        <input
                          type="checkbox"
                          checked={param.enabled}
                          onChange={(e) =>
                            handleParamChange(param.id, 'enabled', e.target.checked)
                          }
                          className="rounded border-slate-300"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={param.key}
                          onChange={(e) =>
                            handleParamChange(param.id, 'key', e.target.value)
                          }
                          placeholder="键名..."
                          className="w-full px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-cyan-500 text-slate-800 dark:text-slate-100 focus:outline-none"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={param.value}
                          onChange={(e) =>
                            handleParamChange(param.id, 'value', e.target.value)
                          }
                          placeholder="参数值..."
                          className="w-full px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-cyan-500 text-slate-800 dark:text-slate-100 focus:outline-none"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <button
                          onClick={() => handleDeleteParam(param.id)}
                          className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                          title="删除该参数"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
