import React, { useState, useMemo } from 'react';
import { ToolLayout } from '../../components/common/ToolLayout';
import { TOOLS_LIST } from '../registry';
import { useApp } from '../../context/AppContext';
import { Network, Copy, Check, Table, Globe } from 'lucide-react';

const toolMeta =
  TOOLS_LIST.find((t) => t.id === 'ip-subnet-calculator' || t.id === 'cidr-calculator') || {
    id: 'ip-subnet-calculator',
    categoryId: 'devops',
    name: 'IP 地址与子网掩码计算',
    nameEn: 'IP & Subnet CIDR Calculator',
    description: '输入 IPv4 地址与 CIDR 前缀，即时计算网络地址、广播地址、掩码、可用主机数与范围',
    keywords: ['ip', 'subnet', 'cidr', 'mask', 'network', 'broadcast'],
    icon: Network,
    sampleInput: '192.168.10.45/24',
  };

export const SubnetTool: React.FC = () => {
  const { showToast } = useApp();
  const [cidrInput, setCidrInput] = useState(toolMeta.sampleInput || '192.168.1.100/24');

  // Calculate subnet attributes
  const subnetInfo = useMemo(() => {
    try {
      const parts = cidrInput.trim().split('/');
      if (parts.length !== 2) return null;

      const ipStr = parts[0];
      const prefix = parseInt(parts[1], 10);
      if (isNaN(prefix) || prefix < 0 || prefix > 32) return null;

      const ipOctets = ipStr.split('.').map(Number);
      if (ipOctets.length !== 4 || ipOctets.some((o) => isNaN(o) || o < 0 || o > 255)) {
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
        isPrivate: isPrivate ? '私有局域网地址 (RFC 1918)' : '公网 IP 地址 (Public IP)',
        binIp: intToBin(ipInt),
        binMask: intToBin(maskInt),
        binNetwork: intToBin(networkInt),
      };
    } catch {
      return null;
    }
  }, [cidrInput]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast(`已复制 ${label}`);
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
              <span>子网掩码: {subnetInfo.netmask}</span>
              <span>可用主机数: {subnetInfo.usableHosts}</span>
              <span>网段归属: {subnetInfo.isPrivate}</span>
            </>
          )}
        </div>
      }
    >
      <div className="flex flex-col h-full gap-4">
        {/* CIDR Input Bar */}
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Network className="w-4 h-4 text-emerald-500" />
              <span>CIDR IP 地址与掩码前缀输入</span>
            </span>
            <span className="text-slate-400">格式: IP/前缀长度 (如 10.0.0.1/16)</span>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="text"
              value={cidrInput}
              onChange={(e) => setCidrInput(e.target.value)}
              placeholder="例如: 192.168.1.100/24"
              className="flex-1 px-4 py-2.5 text-base font-mono font-bold tracking-wider rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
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
              <span className="text-xs text-slate-400">网络地址 (Network Address)</span>
              <div className="flex items-center justify-between">
                <span className="font-mono text-base font-bold text-slate-900 dark:text-white">
                  {subnetInfo.network}
                </span>
                <button
                  onClick={() => handleCopy(subnetInfo.network, '网络地址')}
                  className="p-1 text-slate-400 hover:text-emerald-500"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs text-slate-400">广播地址 (Broadcast Address)</span>
              <div className="flex items-center justify-between">
                <span className="font-mono text-base font-bold text-slate-900 dark:text-white">
                  {subnetInfo.broadcast}
                </span>
                <button
                  onClick={() => handleCopy(subnetInfo.broadcast, '广播地址')}
                  className="p-1 text-slate-400 hover:text-emerald-500"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs text-slate-400">子网掩码 (Subnet Mask)</span>
              <div className="flex items-center justify-between">
                <span className="font-mono text-base font-bold text-emerald-600 dark:text-emerald-400">
                  {subnetInfo.netmask}
                </span>
                <button
                  onClick={() => handleCopy(subnetInfo.netmask, '子网掩码')}
                  className="p-1 text-slate-400 hover:text-emerald-500"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs text-slate-400">首个可用主机 IP (First Host)</span>
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {subnetInfo.firstHost}
                </span>
                <button
                  onClick={() => handleCopy(subnetInfo.firstHost, '首个可用主机 IP')}
                  className="p-1 text-slate-400 hover:text-emerald-500"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs text-slate-400">末尾可用主机 IP (Last Host)</span>
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {subnetInfo.lastHost}
                </span>
                <button
                  onClick={() => handleCopy(subnetInfo.lastHost, '末尾可用主机 IP')}
                  className="p-1 text-slate-400 hover:text-emerald-500"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs text-slate-400">可用主机容量 (Usable Hosts)</span>
              <div className="flex items-center justify-between">
                <span className="font-mono text-base font-bold text-teal-600 dark:text-teal-400">
                  {subnetInfo.usableHosts}
                  <span className="text-xs font-normal text-slate-400 ml-1">
                    (总计 {subnetInfo.totalHosts})
                  </span>
                </span>
              </div>
            </div>

            {/* Binary Details Box */}
            <div className="md:col-span-2 lg:col-span-3 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <span className="font-semibold text-xs text-slate-700 dark:text-slate-200 block">
                底层 32 位二进制位运算展示 (Binary Breakdown)
              </span>

              <div className="space-y-2 font-mono text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2 rounded bg-slate-50 dark:bg-slate-800/50">
                  <span className="text-slate-400 sm:w-28">IP 地址:</span>
                  <span className="text-slate-800 dark:text-slate-200 select-all">
                    {subnetInfo.binIp}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2 rounded bg-slate-50 dark:bg-slate-800/50">
                  <span className="text-slate-400 sm:w-28">网络掩码:</span>
                  <span className="text-emerald-600 dark:text-emerald-400 select-all">
                    {subnetInfo.binMask}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2 rounded bg-slate-50 dark:bg-slate-800/50">
                  <span className="text-slate-400 sm:w-28">网络段 ID:</span>
                  <span className="text-purple-600 dark:text-purple-400 select-all">
                    {subnetInfo.binNetwork}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            请输入合法的 IPv4/CIDR 表达式 (例如 192.168.1.1/24)
          </div>
        )}
      </div>
    </ToolLayout>
  );
};
