import React, { useState } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import JSEncrypt from 'jsencrypt';
import { KeyRound, Lock, Unlock, Copy, Sparkles, RefreshCw, AlertCircle } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'rsa-crypto')!;

export const RsaTool: React.FC = () => {
  const { showToast } = useApp();
  const [keySize, setKeySize] = useState<number>(1024);
  const [publicKey, setPublicKey] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const [input, setInput] = useState(toolMeta.sampleInput || '');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleGenerateKeys = () => {
    setIsGenerating(true);
    setError(null);
    showToast(`正在本地生成 ${keySize} 位 RSA 密钥对，请稍候...`, 'info');

    // Async timeout to allow UI update
    setTimeout(() => {
      try {
        const crypt = new JSEncrypt({ default_key_size: String(keySize) });
        crypt.getKey(() => {
          const pub = crypt.getPublicKey();
          const priv = crypt.getPrivateKey();
          setPublicKey(pub);
          setPrivateKey(priv);
          setIsGenerating(false);
          showToast(`已生成 ${keySize} 位 RSA 公私钥对！`);
        });
      } catch (err: any) {
        setIsGenerating(false);
        setError(`密钥对生成失败: ${err.message}`);
      }
    }, 50);
  };

  const handleEncrypt = () => {
    if (!publicKey.trim()) {
      showToast('请先填写或生成 RSA 公钥 (Public Key)', 'warning');
      return;
    }
    if (!input.trim()) {
      showToast('请输入待加密的明文', 'warning');
      return;
    }
    try {
      const encrypt = new JSEncrypt();
      encrypt.setPublicKey(publicKey);
      const res = encrypt.encrypt(input);
      if (!res) {
        throw new Error('加密失败，请检查公钥格式或待加密明文长度是否超出 RSA 限制');
      }
      setOutput(res);
      setError(null);
      showToast('RSA 公钥加密成功！');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDecrypt = () => {
    if (!privateKey.trim()) {
      showToast('请先填写或生成 RSA 私钥 (Private Key)', 'warning');
      return;
    }
    if (!input.trim()) {
      showToast('请输入待解密的 Base64 密文', 'warning');
      return;
    }
    try {
      const decrypt = new JSEncrypt();
      decrypt.setPrivateKey(privateKey);
      const res = decrypt.decrypt(input);
      if (!res) {
        throw new Error('解密失败，私钥与密文不匹配或密文已被篡改');
      }
      setOutput(res);
      setError(null);
      showToast('RSA 私钥解密成功！');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleCopy = (text: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    showToast(`已复制 ${label}`);
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => {
        setInput('');
        setOutput('');
        setError(null);
      }}
      onLoadSample={() => {
        setInput(toolMeta.sampleInput || '');
      }}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>RSA 密钥长度: {keySize} bit</span>
          <span>公钥状态: {publicKey ? '已配置' : '未加载'}</span>
          <span>私钥状态: {privateKey ? '已配置' : '未加载'}</span>
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Key Generator Top Section */}
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-emerald-500" />
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                RSA 密钥对生成器 (纯浏览器本地安全生成)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-500">密钥长度:</span>
              <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                {[1024, 2048].map((size) => (
                  <button
                    key={size}
                    onClick={() => setKeySize(size)}
                    className={`px-2.5 py-1 rounded-md transition-colors ${
                      keySize === size
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-xs'
                        : 'text-slate-500'
                    }`}
                  >
                    {size} bit {size === 1024 ? '(快速)' : '(高强安全)'}
                  </button>
                ))}
              </div>

              <button
                onClick={handleGenerateKeys}
                disabled={isGenerating}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white font-semibold transition-opacity disabled:opacity-50"
                style={{ backgroundColor: 'var(--primary)' }}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                <span>{isGenerating ? '正在生成中...' : '一键生成新密钥对'}</span>
              </button>
            </div>
          </div>

          {/* Key pair PEM preview boxes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {/* Public key */}
            <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-slate-50/50 dark:bg-slate-800/30">
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/60">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  公钥 (Public Key - 用于加密与验签)
                </span>
                <button
                  onClick={() => handleCopy(publicKey, '公钥')}
                  disabled={!publicKey}
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                value={publicKey}
                onChange={(e) => setPublicKey(e.target.value)}
                placeholder="点击上方生成，或在此粘贴自定义 -----BEGIN PUBLIC KEY-----..."
                className="w-full h-24 p-2.5 font-mono text-[11px] leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200"
                spellCheck={false}
              />
            </div>

            {/* Private key */}
            <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-slate-50/50 dark:bg-slate-800/30">
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/60">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  私钥 (Private Key - 用于解密与签名)
                </span>
                <button
                  onClick={() => handleCopy(privateKey, '私钥')}
                  disabled={!privateKey}
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                value={privateKey}
                onChange={(e) => setPrivateKey(e.target.value)}
                placeholder="点击上方生成，或在此粘贴自定义 -----BEGIN RSA PRIVATE KEY-----..."
                className="w-full h-24 p-2.5 font-mono text-[11px] leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200"
                spellCheck={false}
              />
            </div>
          </div>
        </div>

        {/* Encrypt & Decrypt Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleEncrypt}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white shadow-xs"
            style={{ backgroundColor: 'var(--primary)' }}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>RSA 公钥加密 (Encrypt)</span>
          </button>
          <button
            onClick={handleDecrypt}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 transition-colors"
          >
            <Unlock className="w-3.5 h-3.5" />
            <span>RSA 私钥解密 (Decrypt)</span>
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Input & Output */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs font-semibold text-slate-700 dark:text-slate-200">
              输入内容 (待加密明文 或 待解密 Base64 密文)
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="在此输入明文字符串或 RSA 密文..."
              className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200 min-h-[160px]"
              spellCheck={false}
            />
          </div>

          <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">RSA 运算结果</span>
              <button
                onClick={() => handleCopy(output, '运算结果')}
                disabled={!output}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>复制</span>
              </button>
            </div>
            <textarea
              value={output}
              readOnly
              placeholder="RSA 计算结果将在此呈现..."
              className="flex-1 w-full p-4 font-mono text-xs leading-relaxed bg-slate-50/40 dark:bg-slate-900/60 resize-none focus:outline-none text-slate-800 dark:text-slate-200 select-all min-h-[160px]"
              spellCheck={false}
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
