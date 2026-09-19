import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, Shield, Zap, Check } from 'lucide-react';

export const AppLoader: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(() => {
    // Only show the boot sequence on initial session entrance
    return !sessionStorage.getItem('devkit_booted');
  });
  const [bootStep, setBootStep] = useState(0);

  const steps = [
    { text: '初始化客户端沙箱环境...', icon: Terminal },
    { text: '加载 WebAssembly & 纯 JS 离线算法引擎...', icon: Zap },
    { text: '验证本地安全隔离 (Zero-Backend)...', icon: Shield },
    { text: 'DevKit 开发者瑞士军刀就绪！', icon: Check },
  ];

  useEffect(() => {
    if (!isLoading) return;

    const timer1 = setTimeout(() => setBootStep(1), 180);
    const timer2 = setTimeout(() => setBootStep(2), 380);
    const timer3 = setTimeout(() => setBootStep(3), 580);
    const timerEnd = setTimeout(() => {
      setIsLoading(false);
      sessionStorage.setItem('devkit_booted', 'true');
    }, 850);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timerEnd);
    };
  }, [isLoading]);

  return (
    <>
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            className="fixed inset-0 z-[999999] flex flex-col items-center justify-center bg-slate-950 text-slate-100 font-sans select-none"
          >
            <div className="flex flex-col items-center max-w-sm px-6 text-center space-y-6">
              {/* Animated Glowing Logo Mark */}
              <motion.div
                animate={{
                  scale: [1, 1.05, 1],
                  filter: [
                    'drop-shadow(0 0 16px rgba(16, 185, 129, 0.4))',
                    'drop-shadow(0 0 32px rgba(16, 185, 129, 0.8))',
                    'drop-shadow(0 0 16px rgba(16, 185, 129, 0.4))',
                  ],
                }}
                transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                className="w-16 h-16 rounded-2xl flex items-center justify-center bg-slate-900 border border-slate-800 shadow-2xl p-1"
              >
                <img src="/icon.svg" alt="DevKit" className="w-full h-full object-contain" />
              </motion.div>

              {/* Title & Version */}
              <div className="space-y-1">
                <div className="flex items-center justify-center gap-2">
                  <span className="text-xl font-bold tracking-tight text-white">DevKit</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold uppercase tracking-wider">
                    v1.0
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  纯前端零后端 · 现代极速开发者瑞士军刀
                </p>
              </div>

              {/* Terminal Boot Log */}
              <div className="w-full p-3 rounded-xl bg-slate-900/80 border border-slate-800/80 text-left font-mono text-[11px] space-y-1.5 shadow-inner">
                {steps.slice(0, bootStep + 1).map((s, idx) => {
                  const Icon = s.icon;
                  const isLatest = idx === bootStep;
                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex items-center gap-2 ${
                        isLatest ? 'text-emerald-400 font-semibold' : 'text-slate-400'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{s.text}</span>
                    </motion.div>
                  );
                })}
              </div>

              {/* Shimmer Loading Bar */}
              <div className="w-48 h-1 bg-slate-800 rounded-full overflow-hidden relative">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400"
                  initial={{ width: '15%' }}
                  animate={{ width: `${((bootStep + 1) / steps.length) * 100}%` }}
                  transition={{ duration: 0.2 }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {children}
    </>
  );
};
