import React, { useState, useEffect } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { getHtmlLang } from '../../i18n';
import CryptoJS from 'crypto-js';
import { copyTextToClipboard } from '../../utils/clipboard';
import {
  Copy,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Info,
} from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'jwt-debugger')!;

export const JwtTool: React.FC = () => {
  const { showToast, tr, locale } = useApp();
  const [token, setToken] = useState(toolMeta.sampleInput || '');
  const [secretKey, setSecretKey] = useState('your-256-bit-secret');
  const [isBase64Secret, setIsBase64Secret] = useState(false);

  const [headerObj, setHeaderObj] = useState<any>(null);
  const [payloadObj, setPayloadObj] = useState<any>(null);
  const [signatureRaw, setSignatureRaw] = useState('');
  const [parseError, setParseError] = useState<string | null>(null);
  const [signatureValid, setSignatureValid] = useState<boolean | null>(null);
  const [verifyNote, setVerifyNote] = useState<string | null>(null);

  const base64UrlDecode = (str: string) => {
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    const decoded = atob(base64);
    const bytes = new Uint8Array(decoded.length);
    for (let i = 0; i < decoded.length; i++) {
      bytes[i] = decoded.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  };

  useEffect(() => {
    if (!token.trim()) {
      setHeaderObj(null);
      setPayloadObj(null);
      setSignatureRaw('');
      setParseError(null);
      setSignatureValid(null);
      setVerifyNote(null);
      return;
    }

    const parts = token.trim().split('.');
    if (parts.length !== 3) {
      setHeaderObj(null);
      setPayloadObj(null);
      setSignatureRaw('');
      setParseError(tr(
        'JWT must consist of three dot-separated parts (Header.Payload.Signature)',
        'JWT 格式必须由两个点分割的三个部分构成 (Header.Payload.Signature)',
        'JWT はドットで区切られた3つのパート (Header.Payload.Signature) である必要があります'
      ));
      setSignatureValid(null);
      setVerifyNote(null);
      return;
    }

    try {
      const header = JSON.parse(base64UrlDecode(parts[0]));
      const payload = JSON.parse(base64UrlDecode(parts[1]));
      setHeaderObj(header);
      setPayloadObj(payload);
      setSignatureRaw(parts[2]);
      setParseError(null);

      // Verify HMAC signature for HS256 / HS384 / HS512
      const alg = String(header.alg || '').toUpperCase();
      if (alg === 'HS256' || alg === 'HS384' || alg === 'HS512') {
        if (!secretKey) {
          setSignatureValid(null);
          setVerifyNote(tr(
            'Enter a secret key to verify the signature',
            '请输入 Secret 密钥以校验签名',
            '署名を検証するには Secret キーを入力してください'
          ));
        } else {
          const message = `${parts[0]}.${parts[1]}`;
          const key = isBase64Secret ? CryptoJS.enc.Base64.parse(secretKey) : secretKey;
          const hash =
            alg === 'HS384'
              ? CryptoJS.HmacSHA384(message, key)
              : alg === 'HS512'
              ? CryptoJS.HmacSHA512(message, key)
              : CryptoJS.HmacSHA256(message, key);
          const hashBase64 = CryptoJS.enc.Base64.stringify(hash)
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=+$/, '');
          setSignatureValid(hashBase64 === parts[2]);
          setVerifyNote(null);
        }
      } else if (alg === 'NONE') {
        setSignatureValid(null);
        setVerifyNote(tr(
          'This token uses no signature algorithm (alg: none)',
          '当前 Token 使用无签名算法 (alg: none)',
          'このトークンは署名なし (alg: none) を使用しています'
        ));
      } else {
        setSignatureValid(null);
        const algLabel = header.alg || tr('unknown', '未知', '不明');
        setVerifyNote(tr(
          `Symmetric verification supports HS256/HS384/HS512 only. Asymmetric algorithm (${algLabel}) is decoded only.`,
          `当前对称密钥验签仅支持 HS256/HS384/HS512，非对称算法 (${algLabel}) 暂仅支持结构解码`,
          `対称鍵の署名検証は HS256/HS384/HS512 のみ対応しています。非対称アルゴリズム (${algLabel}) はデコードのみです。`
        ));
      }
    } catch (err: any) {
      setHeaderObj(null);
      setPayloadObj(null);
      setSignatureRaw('');
      setParseError(tr(`Decode failed: ${err.message}`, `解码失败: ${err.message}`, `デコード失敗: ${err.message}`));
      setSignatureValid(null);
      setVerifyNote(null);
    }
  }, [token, secretKey, isBase64Secret, tr]);

  const formatTimestamp = (ts: unknown) => {
    if (typeof ts !== 'number' || !Number.isFinite(ts)) return null;
    const ms = ts * 1000;
    if (!Number.isFinite(ms) || Math.abs(ms) > 8.64e15) return null;
    const date = new Date(ms);
    if (Number.isNaN(date.getTime())) return null;
    const now = Date.now();
    const isExpired = date.getTime() < now;
    const diffSec = Math.abs(Math.round((date.getTime() - now) / 1000));
    const hours = Math.floor(diffSec / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);

    return {
      formatted: date.toLocaleString(getHtmlLang(locale), { hour12: false }),
      isExpired,
      relative: isExpired
        ? tr(
            `Expired ~${hours > 0 ? `${hours}h ` : ''}${mins}m ago`,
            `已过期约 ${hours > 0 ? `${hours}小时` : ''}${mins}分钟前`,
            `約${hours > 0 ? `${hours}時間` : ''}${mins}分前に期限切れ`
          )
        : tr(
            `Expires in ~${hours > 0 ? `${hours}h ` : ''}${mins}m`,
            `将在约 ${hours > 0 ? `${hours}小时` : ''}${mins}分钟后到期`,
            `約${hours > 0 ? `${hours}時間` : ''}${mins}分後に期限切れ`
          ),
    };
  };

  const expInfo = formatTimestamp(payloadObj?.exp);
  const iatInfo = formatTimestamp(payloadObj?.iat);

  const handleCopy = async (data: any) => {
    const ok = await copyTextToClipboard(
      typeof data === 'string' ? data : JSON.stringify(data, null, 2)
    );
    if (ok) showToast(tr('Copied to clipboard', '已复制到剪贴板', 'クリップボードにコピーしました'));
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => {
        setToken('');
        setSecretKey('');
      }}
      onLoadSample={() => {
        setToken(toolMeta.sampleInput || '');
        setSecretKey('your-256-bit-secret');
      }}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          <span>{tr('Algorithm (alg):', '算法 (alg):', 'アルゴリズム (alg):')} {headerObj?.alg || tr('Unknown', '未知', '不明')}</span>
          <span>{tr('Type (typ):', '类型 (typ):', 'タイプ (typ):')} {headerObj?.typ || 'JWT'}</span>
          {expInfo && (
            <span
              className={
                expInfo.isExpired
                  ? 'text-rose-600 dark:text-rose-400 font-medium'
                  : 'text-emerald-600 dark:text-emerald-400 font-medium'
              }
            >
              {tr('Expires (exp):', '过期时间 (exp):', '有効期限 (exp):')} {expInfo.formatted} ({expInfo.relative})
            </span>
          )}
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* Token Input with color-coded syntax representation */}
        <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {tr('Encoded Token', 'JWT 编码原始串 (Encoded Token)', 'エンコード済みトークン')}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-rose-500 font-medium">Header</span>
              <span className="text-slate-300">·</span>
              <span className="text-purple-500 font-medium">Payload</span>
              <span className="text-slate-300">·</span>
              <span className="text-cyan-500 font-medium">Signature</span>
            </div>
          </div>
          <div className="p-4">
            <textarea
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder={tr('Paste a JWT token starting with eyJhbGciOi...', '在此粘贴形如 eyJhbGciOi... 的 JWT Token 字符串...', 'eyJhbGciOi... で始まる JWT トークンを貼り付け...')}
              className="w-full h-24 p-3 font-mono text-xs leading-relaxed bg-slate-50/60 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-cyan-500 text-slate-800 dark:text-slate-200"
              spellCheck={false}
            />
          </div>
        </div>

        {/* Error notice if any */}
        {parseError && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{parseError}</span>
          </div>
        )}

        {/* Breakdown Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
          {/* Left: Decoded Header & Decoded Payload */}
          <div className="flex flex-col gap-4">
            {/* Header Box */}
            <div className="flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-rose-200 dark:border-rose-900/50 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-rose-200 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-950/30 text-xs">
                <span className="font-semibold text-rose-700 dark:text-rose-400">
                  HEADER: ALGORITHM & TOKEN TYPE
                </span>
                <button
                  onClick={() => handleCopy(headerObj)}
                  disabled={!headerObj}
                  className="p-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              <pre className="p-4 font-mono text-xs leading-relaxed overflow-x-auto text-slate-800 dark:text-slate-200">
                {headerObj ? JSON.stringify(headerObj, null, 2) : tr('// Waiting for a valid JWT...', '// 等待输入有效的 JWT...', '// 有効な JWT を待機中...')}
              </pre>
            </div>

            {/* Payload Box */}
            <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-purple-200 dark:border-purple-900/50 shadow-sm overflow-hidden min-h-[220px]">
              <div className="flex items-center justify-between px-4 py-2 border-b border-purple-200 dark:border-purple-900/50 bg-purple-50/50 dark:bg-purple-950/30 text-xs">
                <span className="font-semibold text-purple-700 dark:text-purple-400">
                  PAYLOAD: DATA CLAIMS
                </span>
                <button
                  onClick={() => handleCopy(payloadObj)}
                  disabled={!payloadObj}
                  className="p-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              <pre className="p-4 font-mono text-xs leading-relaxed overflow-x-auto text-slate-800 dark:text-slate-200 flex-1">
                {payloadObj ? JSON.stringify(payloadObj, null, 2) : tr('// Waiting for a valid JWT...', '// 等待输入有效的 JWT...', '// 有効な JWT を待機中...')}
              </pre>
            </div>
          </div>

          {/* Right: Claims Analysis & Signature Verification */}
          <div className="flex flex-col gap-4">
            {/* Claims Expiry Status Card */}
            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <Clock className="w-4 h-4" style={{ color: 'var(--primary)' }} />
                <span>{tr('Timestamp Claims Check', '标准时间戳 Claims 校验分析', 'タイムスタンプクレーム検証')}</span>
              </div>

              {expInfo ? (
                <div
                  className={`p-3 rounded-lg border text-xs flex items-center justify-between ${
                    expInfo.isExpired
                      ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300'
                      : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  <div>
                    <div className="font-semibold">
                      {expInfo.isExpired
                        ? tr('Token Expired', 'Token 已失效 (Expired)', 'トークン期限切れ (Expired)')
                        : tr('Token Active', 'Token 在有效期内 (Active)', 'トークン有効 (Active)')}
                    </div>
                    <div className="text-[11px] mt-0.5 opacity-90">
                      {tr('Expires:', '过期时间:', '有効期限:')} {expInfo.formatted} ({expInfo.relative})
                    </div>
                  </div>
                  {expInfo.isExpired ? (
                    <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                  )}
                </div>
              ) : (
                <div className="text-xs text-slate-400">
                  {tr('No exp claim found in token payload', '当前 Token Payload 中未声明 exp (过期时间) 字段', 'Payload に exp (有効期限) クレームがありません')}
                </div>
              )}

              {iatInfo && (
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {tr('Issued at (iat):', '签发时间 (iat):', '発行日時 (iat):')} {iatInfo.formatted}
                </div>
              )}
            </div>

            {/* Signature Verification Box */}
            <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-cyan-200 dark:border-cyan-900/50 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-cyan-200 dark:border-cyan-900/50 bg-cyan-50/50 dark:bg-cyan-950/30 text-xs">
                <span className="font-semibold text-cyan-700 dark:text-cyan-400">
                  VERIFY SIGNATURE ({headerObj?.alg || 'HMAC'})
                </span>
                {signatureValid !== null && (
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      signatureValid ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {signatureValid ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> {tr('Signature Verified', '签名正确通过', '署名一致')}
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" /> {tr('Invalid Signature', '签名不匹配', '署名不一致')}
                      </>
                    )}
                  </span>
                )}
              </div>

              <div className="p-4 space-y-3 text-xs">
                {verifyNote && (
                  <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-300 text-[11px] flex items-start gap-2">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{verifyNote}</span>
                  </div>
                )}

                <div>
                  <label className="block text-slate-500 dark:text-slate-400 mb-1">
                    {tr('Secret Key:', '用于验签的密钥 (Secret Key):', '署名検証用 Secret キー:')}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={secretKey}
                      onChange={(e) => setSecretKey(e.target.value)}
                      placeholder={tr('Enter secret used to sign the token...', '在此输入生成签名时使用的 secret 密钥...', '署名時に使用した secret キーを入力...')}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                    />
                    <label className="flex items-center gap-1 text-slate-500 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isBase64Secret}
                        onChange={(e) => setIsBase64Secret(e.target.checked)}
                        className="rounded border-slate-300"
                      />
                      <span>Base64</span>
                    </label>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg text-slate-600 dark:text-slate-300 font-mono text-[11px] break-all leading-relaxed">
                  {String(headerObj?.alg || 'HS256').toUpperCase() === 'HS512'
                    ? 'HMACSHA512('
                    : String(headerObj?.alg || 'HS256').toUpperCase() === 'HS384'
                    ? 'HMACSHA384('
                    : 'HMACSHA256('}
                  <br />
                  &nbsp;&nbsp;base64UrlEncode(header) + &quot;.&quot; +
                  <br />
                  &nbsp;&nbsp;base64UrlEncode(payload),
                  <br />
                  &nbsp;&nbsp;{secretKey ? `"${secretKey}"` : 'secret'}
                  <br />
                  )
                </div>

                {signatureRaw && (
                  <div>
                    <span className="text-slate-400 text-[11px] block mb-1">
                      {tr('Raw signature from token:', 'Token 中的原始签名字符串:', 'トークン内の署名文字列:')}
                    </span>
                    <div className="font-mono text-[11px] text-cyan-600 dark:text-cyan-400 break-all p-2 bg-slate-100 dark:bg-slate-800 rounded">
                      {signatureRaw}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
