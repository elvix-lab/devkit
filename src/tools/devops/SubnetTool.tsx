import React, { useState, useMemo } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { copyTextToClipboard } from '../../utils/clipboard';
import { Copy, Check, Table, Globe, Network } from 'lucide-react';

const toolMeta = TOOLS_LIST.find((t) => t.id === 'ip-subnet-calculator' || t.id === 'cidr-calculator')!;

export const SubnetTool: React.FC = () => {
  const { showToast, tr } = useApp();
  const [cidrInput, setCidrInput] = useState(toolMeta.sampleInput || '192.168.1.100/24');

  // Calculate subnet attributes
  const subnetInfo = useMemo(() => {
    try {
      const parts = cidrInput.trim().split('/');
      if (parts.length !== 2) return null;

      const ipStr = parts[0].trim();
      const prefixStr = parts[1].trim();
      if (!/^\d{1,2}$/.test(prefixStr)) return null;
      const prefix = Number(prefixStr);
      if (prefix < 0 || prefix > 32) return null;

      const rawOctets = ipStr.split('.');
      if (rawOctets.length !== 4 || rawOctets.some((o) => !/^\d{1,3}$/.test(o))) {
        return null;
      }
      const ipOctets = rawOctets.map(Number);
      if (ipOctets.some((o) => o < 0 || o > 255)) {
        return null;
      }

      // Convert IP to 32-bit unsigned int
      const ipInt =
        ((ipOctets[0] << 24) |
          (ipOctets[1] << 16) |
          (ipOctets[2] << 8) |
          ipOctets[3]) >>>
        0;

      // Netmask
      const maskInt = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
      const wildcardInt = ~maskInt >>> 0;
      const networkInt = (ipInt & maskInt) >>> 0;
      const broadcastInt = (networkInt | wildcardInt) >>> 0;

      const intToIp = (num: number) => {
        return [
          (num >>> 24) & 255,
          (num >>> 16) & 255,
          (num >>> 8) & 255,
          num & 255,
        ].join('.');
      };

      const intToBin = (num: number) => {
        return [
          ((num >>> 24) & 255).toString(2).padStart(8, '0'),
          ((num >>> 16) & 255).toString(2).padStart(8, '0'),
          ((num >>> 8) & 255).toString(2).padStart(8, '0'),
          (num & 255).toString(2).padStart(8, '0'),
        ].join('.');
      };

      const firstHostInt = prefix >= 31 ? networkInt : networkInt + 1;
      const lastHostInt = prefix >= 31 ? broadcastInt : broadcastInt - 1;
      const totalHosts = Math.pow(2, 32 - prefix);
      const usableHosts = prefix >= 31 ? totalHosts : Math.max(0, totalHosts - 2);

      // Determine IP class
      const firstOctet = ipOctets[0];
      let ipClass = 'Class A';
      if (firstOctet >= 128 && firstOctet <= 191) ipClass = 'Class B';
      else if (firstOctet >= 192 && firstOctet <= 223) ipClass = 'Class C';
      else if (firstOctet >= 224 && firstOctet <= 239) ipClass = 'Class D (Multicast)';
      else if (firstOctet >= 240) ipClass = 'Class E (Reserved)';

      // Private check
      const isPrivate =
        firstOctet === 10 ||
        (firstOctet === 172 && ipOctets[1] >= 16 && ipOctets[1] <= 31) ||
        (firstOctet === 192 && ipOctets[1] === 168);

      return {
        ip: ipStr,
        prefix,
        netmask: intToIp(maskInt),
        wildcard: intToIp(wildcardInt),
        network: intToIp(networkInt),
        broadcast: intToIp(broadcastInt),
        firstHost: intToIp(firstHostInt),
        lastHost: intToIp(lastHostInt),
        totalHosts: totalHosts.toLocaleString(),
        usableHosts: usableHosts.toLocaleString(),
        ipClass,
        isPrivate: isPrivate
          ? tr('Private Network (RFC 1918)', '私有局域网地址 (RFC 1918)', 'プライベート IP (RFC 1918)')
          : tr('Public IP', '公网 IP 地址 (Public IP)', 'パブリック IP'),
        binIp: intToBin(ipInt),
        binMask: intToBin(maskInt),
        binNetwork: intToBin(networkInt),
      };
    } catch {
      return null;
    }
  }, [cidrInput, tr]);

  const handleCopy = async (text: string, label: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) showToast(tr(`Copied ${label}`, `已复制 ${label}`, `${label}をコピーしました`));
  };

  return (
    <ToolLayout
      tool={toolMeta}
      onClear={() => setCidrInput('')}
      onLoadSample={() => setCidrInput(toolMeta.sampleInput || '192.168.1.100/24')}
      statusBar={
        <div className="flex items-center gap-4 flex-wrap">
          {subnetInfo && (
            <>
              <span>{tr('Mask:', '子网掩码:', 'サブネットマスク:')} {subnetInfo.netmask}</span>
              <span>{tr('Usable hosts:', '可用主机数:', '利用可能ホスト:')} {subnetInfo.usableHosts}</span>
              <span>{tr('Scope:', '网段归属:', '種別:')} {subnetInfo.isPrivate}</span>
            </>
          )}
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* CIDR Input Bar */}
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-xs flex-wrap gap-1">
            <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Network className="w-4 h-4 text-[var(--primary)]" />
              <span>{tr('IPv4 / CIDR Input', 'CIDR IP 地址与掩码前缀输入', 'IPv4 / CIDR 入力')}</span>
            </span>
            <span className="text-slate-400">{tr('Format: IP/prefix (e.g. 10.0.0.1/16)', '格式: IP/前缀长度 (如 10.0.0.1/16)', '形式: IP/プレフィックス (例: 10.0.0.1/16)')}</span>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="text"
              value={cidrInput}
              onChange={(e) => setCidrInput(e.target.value)}
              placeholder={tr('e.g. 192.168.1.100/24', '例如: 192.168.1.100/24', '例: 192.168.1.100/24')}
              className="flex-1 px-4 py-2.5 text-base font-mono font-bold tracking-wider rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] text-slate-900 dark:text-white"
            />
            {/* Quick prefix buttons */}
            <div className="hidden sm:flex items-center gap-1">
              {[8, 16, 24, 28].map((mask) => (
                <button
                  key={mask}
                  onClick={() => {
                    const ip = cidrInput.split('/')[0] || '192.168.1.1';
                    setCidrInput(`${ip}/${mask}`);
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
                >
                  /{mask}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Calculated Results Cards */}
        {subnetInfo ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs text-slate-400">{tr('Network Address', '网络地址 (Network Address)', 'ネットワークアドレス')}</span>
              <div className="flex items-center justify-between">
                <span className="font-mono text-base font-bold text-slate-900 dark:text-white">
                  {subnetInfo.network}
                </span>
                <button
                  onClick={() => handleCopy(subnetInfo.network, tr('network address', '网络地址', 'ネットワークアドレス'))}
                  className="p-1 text-slate-400 hover:text-[var(--primary)]"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs text-slate-400">{tr('Broadcast Address', '广播地址 (Broadcast Address)', 'ブロードキャストアドレス')}</span>
              <div className="flex items-center justify-between">
                <span className="font-mono text-base font-bold text-slate-900 dark:text-white">
                  {subnetInfo.broadcast}
                </span>
                <button
                  onClick={() => handleCopy(subnetInfo.broadcast, tr('broadcast address', '广播地址', 'ブロードキャストアドレス'))}
                  className="p-1 text-slate-400 hover:text-[var(--primary)]"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs text-slate-400">{tr('Subnet Mask', '子网掩码 (Subnet Mask)', 'サブネットマスク')}</span>
              <div className="flex items-center justify-between">
                <span className="font-mono text-base font-bold text-[var(--primary)]">
                  {subnetInfo.netmask}
                </span>
                <button
                  onClick={() => handleCopy(subnetInfo.netmask, tr('subnet mask', '子网掩码', 'サブネットマスク'))}
                  className="p-1 text-slate-400 hover:text-[var(--primary)]"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs text-slate-400">{tr('First Usable Host', '首个可用主机 IP (First Host)', '最初の利用可能ホスト')}</span>
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {subnetInfo.firstHost}
                </span>
                <button
                  onClick={() => handleCopy(subnetInfo.firstHost, tr('first usable host', '首个可用主机 IP', '最初のホスト IP'))}
                  className="p-1 text-slate-400 hover:text-[var(--primary)]"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs text-slate-400">{tr('Last Usable Host', '末尾可用主机 IP (Last Host)', '最後の利用可能ホスト')}</span>
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {subnetInfo.lastHost}
                </span>
                <button
                  onClick={() => handleCopy(subnetInfo.lastHost, tr('last usable host', '末尾可用主机 IP', '最後のホスト IP'))}
                  className="p-1 text-slate-400 hover:text-[var(--primary)]"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs text-slate-400">{tr('Usable Hosts', '可用主机容量 (Usable Hosts)', '利用可能ホスト数')}</span>
              <div className="flex items-center justify-between">
                <span className="font-mono text-base font-bold text-teal-600 dark:text-teal-400">
                  {subnetInfo.usableHosts}
                  <span className="text-xs font-normal text-slate-400 ml-1">
                    {tr(`(total ${subnetInfo.totalHosts})`, `(总计 ${subnetInfo.totalHosts})`, `(合計 ${subnetInfo.totalHosts})`)}
                  </span>
                </span>
              </div>
            </div>

            {/* Binary Details Box */}
            <div className="md:col-span-2 lg:col-span-3 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <span className="font-semibold text-xs text-slate-700 dark:text-slate-200 block">
                {tr('32-bit Binary Breakdown', '底层 32 位二进制位运算展示 (Binary Breakdown)', '32ビット2進数内訳')}
              </span>

              <div className="space-y-2 font-mono text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2 rounded bg-slate-50 dark:bg-slate-800/50">
                  <span className="text-slate-400 sm:w-28">{tr('IP Address:', 'IP 地址:', 'IP アドレス:')}</span>
                  <span className="text-slate-800 dark:text-slate-200 select-all">
                    {subnetInfo.binIp}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2 rounded bg-slate-50 dark:bg-slate-800/50">
                  <span className="text-slate-400 sm:w-28">{tr('Netmask:', '网络掩码:', 'ネットマスク:')}</span>
                  <span className="text-[var(--primary)] select-all">
                    {subnetInfo.binMask}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2 rounded bg-slate-50 dark:bg-slate-800/50">
                  <span className="text-slate-400 sm:w-28">{tr('Network ID:', '网络段 ID:', 'ネットワーク ID:')}</span>
                  <span className="text-purple-600 dark:text-purple-400 select-all">
                    {subnetInfo.binNetwork}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            {tr('Enter a valid IPv4/CIDR expression (e.g. 192.168.1.1/24)', '请输入合法的 IPv4/CIDR 表达式 (例如 192.168.1.1/24)', '有効な IPv4/CIDR 式を入力してください (例: 192.168.1.1/24)')}
          </div>
        )}
      </div>
    </ToolLayout>
  );
};
