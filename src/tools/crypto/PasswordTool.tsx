import React, { useState, useEffect } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import {
  RefreshCw,
  Copy,
  Check,
  ShieldAlert,
  ShieldCheck,
  KeyRound,
  Fingerprint,
} from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'password-generator')!;

export const PasswordTool: React.FC = () => {
  const { showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'password' | 'uuid'>('password');

  // Password Generator State
  const [length, setLength] = useState<number>(16);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [batchCount, setBatchCount] = useState<number>(5);
  const [passwords, setPasswords] = useState<string[]>([]);

  // UUID & NanoID Generator State
  const [uuidCount, setUuidCount] = useState<number>(10);
  const [uuidUppercase, setUuidUppercase] = useState(false);
  const [uuidHyphens, setUuidHyphens] = useState(true);
  const [idType, setIdType] = useState<'uuid' | 'nanoid'>('uuid');
  const [nanoidLength, setNanoidLength] = useState<number>(21);
  const [uuids, setUuids] = useState<string[]>([]);

  // Generate random passwords
  const generatePasswords = () => {
    let pool = '';
    if (useUpper) pool += excludeAmbiguous ? 'ABCDEFGHJKLMNPQRSTUVWXYZ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (useLower) pool += excludeAmbiguous ? 'abcdefghijkmnopqrstuvwxyz' : 'abcdefghijklmnopqrstuvwxyz';
    if (useNumbers) pool += excludeAmbiguous ? '23456789' : '0123456789';
    if (useSymbols) pool += '!@#$%^&*()_+-=[]{}|;:,.<>?';

    if (!pool) {
      showToast('请至少选择一种字符类型', 'warning');
      return;
    }

    const list: string[] = [];
    const array = new Uint32Array(length);

    for (let b = 0; b < batchCount; b++) {
      crypto.getRandomValues(array);
      let pwd = '';
      for (let i = 0; i < length; i++) {
        pwd += pool[array[i] % pool.length];
      }
      list.push(pwd);
    }
    setPasswords(list);
  };

  // Generate UUID / NanoID
  const generateIdentifiers = () => {
    const list: string[] = [];
    if (idType === 'uuid') {
      for (let i = 0; i < uuidCount; i++) {
        let u: string = crypto.randomUUID();
        if (!uuidHyphens) u = u.replace(/-/g, '');
        if (uuidUppercase) u = u.toUpperCase();
        list.push(u);
      }
    } else {
      const alphabet = 'useandom-26T1983_40ST7WY5cgBackhirFjkpvxzMQGEHAUVINZ_';
      const arr = new Uint8Array(nanoidLength);
      for (let i = 0; i < uuidCount; i++) {
        crypto.getRandomValues(arr);
        let nano = '';
        for (let j = 0; j < nanoidLength; j++) {
          nano += alphabet[arr[j] % alphabet.length];
        }
        list.push(nano);
      }
    }
    setUuids(list);
  };

  useEffect(() => {
    generatePasswords();
  }, [length, useUpper, useLower, useNumbers, useSymbols, excludeAmbiguous, batchCount]);

  useEffect(() => {
    generateIdentifiers();
  }, [idType, uuidCount, uuidUppercase, uuidHyphens, nanoidLength]);

  // Evaluate Password Strength
  const evaluateStrength = (pwd: string) => {
    if (!pwd) return { score: 0, label: '无', color: 'bg-slate-300', entropy: 0 };
    let poolSize = 0;
    if (/[a-z]/.test(pwd)) poolSize += 26;
    if (/[A-Z]/.test(pwd)) poolSize += 26;
    if (/[0-9]/.test(pwd)) poolSize += 10;
    if (/[^a-zA-Z0-9]/.test(pwd)) poolSize += 32;

    const entropy = Math.round(pwd.length * Math.log2(poolSize || 1));
    let score = 1;
    let label = '较弱 (Weak)';
    let color = 'bg-rose-500';

    if (entropy > 80) {
      score = 4;
      label = '极度安全 (Fort Knox)';
      color = 'bg-emerald-500';
    } else if (entropy > 60) {
      score = 3;
      label = '强 (Strong)';
      color = 'bg-teal-500';
    } else if (entropy > 40) {
      score = 2;
      label = '中等 (Moderate)';
      color = 'bg-amber-500';
    }

    return { score, label, color, entropy };
  };

  const currentStrength = passwords[0] ? evaluateStrength(passwords[0]) : null;

  const handleCopy = async (text: string, note = '已复制到剪贴板') => {
    const ok = await copyTextToClipboard(text);
    showToast(ok ? note : '复制失败，请检查剪贴板权限', ok ? 'success' : 'error');
  };

  const handleCopyAll = async (list: string[]) => {
    const ok = await copyTextToClipboard(list.join('\n'));
    showToast(ok ? `已批量复制 ${list.length} 条记录` : '复制失败，请检查剪贴板权限', ok ? 'success' : 'error');
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => {
        setPasswords([]);
        setUuids([]);
      }}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          {activeTab === 'password' && currentStrength && (
            <>
              <span>密码强度: {currentStrength.label}</span>
              <span>信息熵: ~{currentStrength.entropy} bits</span>
              <span>生成数量: {passwords.length} 条</span>
            </>
          )}
          {activeTab === 'uuid' && (
            <>
              <span>类型: {idType.toUpperCase()}</span>
              <span>生成数量: {uuids.length} 条</span>
            </>
          )}
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Tab switch */}
        <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex-wrap gap-2">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
            <button
              onClick={() => setActiveTab('password')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                activeTab === 'password'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>随机强密码生成器</span>
            </button>
            <button
              onClick={() => setActiveTab('uuid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-[transform,background-color,border-color,color,box-shadow,opacity] ${
                activeTab === 'uuid'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Fingerprint className="w-3.5 h-3.5" />
              <span>UUID & NanoID 批量生成</span>
            </button>
          </div>

          <button
            onClick={activeTab === 'password' ? generatePasswords : generateIdentifiers}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white shadow-xs"
            style={{ backgroundColor: 'var(--primary)' }}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>重新生成一批</span>
          </button>
        </div>

        {/* PASSWORD TAB */}
        {activeTab === 'password' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1">
            {/* Options Column */}
            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
              <div>
                <div className="flex items-center justify-between font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  <span>密码长度: {length} 位</span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={64}
                  value={length}
                  onChange={(e) => setLength(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <div className="flex items-center justify-between font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  <span>单次生成条数: {batchCount} 条</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={20}
                  value={batchCount}
                  onChange={(e) => setBatchCount(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="font-semibold text-slate-700 dark:text-slate-200 block">
                  字符类型配置:
                </span>
                <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useUpper}
                    onChange={(e) => setUseUpper(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>大写字母 (A-Z)</span>
                </label>
                <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useLower}
                    onChange={(e) => setUseLower(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>小写字母 (a-z)</span>
                </label>
                <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useNumbers}
                    onChange={(e) => setUseNumbers(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>阿拉伯数字 (0-9)</span>
                </label>
                <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useSymbols}
                    onChange={(e) => setUseSymbols(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>特殊符号 (!@#$%^&*...)</span>
                </label>
                <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={excludeAmbiguous}
                    onChange={(e) => setExcludeAmbiguous(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>排除易混淆字符 (1, l, I, 0, O)</span>
                </label>
              </div>

              {/* Entropy Bar */}
              {currentStrength && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="flex justify-between text-slate-500">
                    <span>强度评分:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {currentStrength.label}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex gap-1">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`flex-1 h-full rounded-full transition-colors ${
                          step <= currentStrength.score
                            ? currentStrength.color
                            : 'bg-slate-200 dark:bg-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Generated Passwords List */}
            <div className="lg:col-span-2 flex flex-col min-h-[240px] bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  生成结果列表 ({passwords.length})
                </span>
                <button
                  onClick={() => handleCopyAll(passwords)}
                  className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>复制全部密码</span>
                </button>
              </div>

              <div className="flex-1 p-3 overflow-y-auto space-y-2">
                {passwords.map((pwd, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-lg bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 hover:border-[var(--primary)] transition-colors"
                  >
                    <span className="font-mono text-sm tracking-wider text-slate-800 dark:text-slate-100 select-all break-all">
                      {pwd}
                    </span>
                    <button
                      onClick={() => handleCopy(pwd, '该密码已复制')}
                      className="p-1.5 rounded-md text-slate-400 hover:text-[var(--primary)] hover:bg-[rgba(var(--primary-rgb),0.08)] transition-colors shrink-0 ml-2 cursor-pointer"
                      title="复制此密码"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* UUID & NANOID TAB */}
        {activeTab === 'uuid' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1">
            {/* Options */}
            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-200 block mb-2">
                  ID 格式类型:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setIdType('uuid')}
                    className={`p-2 rounded-lg border text-center font-medium transition-colors cursor-pointer ${
                      idType === 'uuid'
                        ? 'border-[var(--primary)] bg-[rgba(var(--primary-rgb),0.1)] text-[var(--primary)]'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    UUID v4 (标准)
                  </button>
                  <button
                    onClick={() => setIdType('nanoid')}
                    className={`p-2 rounded-lg border text-center font-medium transition-colors cursor-pointer ${
                      idType === 'nanoid'
                        ? 'border-[var(--primary)] bg-[rgba(var(--primary-rgb),0.1)] text-[var(--primary)]'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    NanoID (紧凑)
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  <span>批量生成数量: {uuidCount} 条</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={50}
                  value={uuidCount}
                  onChange={(e) => setUuidCount(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              {idType === 'uuid' ? (
                <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={uuidHyphens}
                      onChange={(e) => setUuidHyphens(e.target.checked)}
                      className="rounded border-slate-300"
                    />
                    <span>包含连字符 &quot;-&quot;</span>
                  </label>
                  <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={uuidUppercase}
                      onChange={(e) => setUuidUppercase(e.target.checked)}
                      className="rounded border-slate-300"
                    />
                    <span>转换为全大写 (UPPERCASE)</span>
                  </label>
                </div>
              ) : (
                <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    <span>NanoID 长度: {nanoidLength} 字符</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={40}
                    value={nanoidLength}
                    onChange={(e) => setNanoidLength(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              )}
            </div>

            {/* List */}
            <div className="lg:col-span-2 flex flex-col min-h-[240px] bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  生成标识符列表 ({uuids.length})
                </span>
                <button
                  onClick={() => handleCopyAll(uuids)}
                  className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>复制全部</span>
                </button>
              </div>

              <div className="flex-1 p-3 overflow-y-auto space-y-1.5">
                {uuids.map((id, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 hover:border-[var(--primary)] transition-colors font-mono text-xs text-slate-800 dark:text-slate-100"
                  >
                    <span className="select-all truncate">{id}</span>
                    <button
                      onClick={() => handleCopy(id)}
                      className="p-1 text-slate-400 hover:text-[var(--primary)] shrink-0 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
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
