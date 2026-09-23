import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';

interface DiamondDust {
  id: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
  driftX: number;
  driftRot: number;
  opacity: number;
  symbol: string;
}

const SNOW_SYMBOLS = ['❄', '❅', '✦', '✧', '✻', '✷'];

export const CrystalAuroraBackground: React.FC = () => {
  const { crystalGlass, themeMode } = useApp();

  // 14 颗钻石尘雪粒子，微风飘拂，零卡顿
  const dustParticles = useMemo<DiamondDust[]>(() => {
    return Array.from({ length: 14 }).map((_, i) => ({
      id: i,
      left: (i * 7.1) + Math.sin(i) * 3, // 均匀散布在视口宽度
      size: 10 + (i % 4) * 4, // 10px ~ 22px
      delay: -(i * 1.8), // 负 delay 确保初始就已布满屏幕，不突兀
      duration: 16 + (i % 5) * 4, // 16s ~ 32s 缓慢飘落
      driftX: ((i % 2 === 0 ? 1 : -1) * (20 + (i % 3) * 15)),
      driftRot: (i % 2 === 0 ? 360 : -360),
      opacity: 0.25 + (i % 4) * 0.15,
      symbol: SNOW_SYMBOLS[i % SNOW_SYMBOLS.length],
    }));
  }, []);

  if (!crystalGlass) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden transition-opacity duration-700 select-none"
    >
      {/* 
        GPU 硬件加速极光流体层 (Hardware Composited Aurora Mesh)
        采用 translate3d 配合 will-change: transform，避免重绘与帧率下跌
      */}

      {/* 极光 1: 柔和海蓝/天青光环 (Skylight Cyan) */}
      <div
        className={`absolute -top-[12%] left-[8%] w-[48vw] h-[48vw] max-w-[650px] max-h-[650px] rounded-full blur-[50px] sm:blur-[70px] will-change-transform animate-[crystalFloat1_18s_cubic-bezier(0.45,0.05,0.55,0.95)_infinite_alternate] ${
          themeMode === 'dark'
            ? 'bg-gradient-to-tr from-cyan-600/22 via-sky-500/25 to-transparent'
            : 'bg-gradient-to-tr from-sky-200/50 via-cyan-100/40 to-transparent'
        }`}
        style={{ transform: 'translate3d(0, 0, 0)' }}
      />

      {/* 极光 2: 冰晶紫罗兰光环 (Elsa Crystal Violet) */}
      <div
        className={`absolute top-[20%] -right-[8%] w-[45vw] h-[45vw] max-w-[600px] max-h-[600px] rounded-full blur-[55px] sm:blur-[75px] will-change-transform animate-[crystalFloat2_22s_cubic-bezier(0.45,0.05,0.55,0.95)_infinite_alternate] ${
          themeMode === 'dark'
            ? 'bg-gradient-to-br from-violet-600/22 via-purple-500/20 to-transparent'
            : 'bg-gradient-to-br from-purple-200/45 via-indigo-100/35 to-transparent'
        }`}
        style={{ transform: 'translate3d(0, 0, 0)' }}
      />

      {/* 极光 3: 晨露翡翠/薄荷绿光环 (Emerald Dew) */}
      <div
        className={`absolute -bottom-[12%] left-[22%] w-[50vw] h-[50vw] max-w-[700px] max-h-[700px] rounded-full blur-[60px] sm:blur-[80px] will-change-transform animate-[crystalFloat3_24s_cubic-bezier(0.45,0.05,0.55,0.95)_infinite_alternate] ${
          themeMode === 'dark'
            ? 'bg-gradient-to-tr from-emerald-600/20 via-teal-500/20 to-transparent'
            : 'bg-gradient-to-tr from-emerald-200/40 via-teal-100/35 to-transparent'
        }`}
        style={{ transform: 'translate3d(0, 0, 0)' }}
      />

      {/* 极光 4: 晨曦暖金玫瑰微光 (Ambient Rose Sheen) */}
      <div
        className={`absolute top-[40%] left-[2%] w-[36vw] h-[36vw] max-w-[500px] max-h-[500px] rounded-full blur-[50px] sm:blur-[65px] will-change-transform animate-[crystalFloat4_20s_cubic-bezier(0.45,0.05,0.55,0.95)_infinite_alternate] ${
          themeMode === 'dark'
            ? 'bg-gradient-to-tr from-indigo-500/18 via-blue-600/15 to-transparent'
            : 'bg-gradient-to-tr from-rose-100/40 via-amber-100/30 to-transparent'
        }`}
        style={{ transform: 'translate3d(0, 0, 0)' }}
      />

      {/* 冰雪奇缘钻石星尘 (Diamond Dust Snow Glints - GPU Accelerated) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {dustParticles.map((p) => (
          <div
            key={p.id}
            className={`absolute font-serif select-none will-change-transform ${
              themeMode === 'dark'
                ? 'text-cyan-200 drop-shadow-[0_0_6px_rgba(103,232,249,0.7)]'
                : 'text-cyan-600/70 drop-shadow-[0_0_4px_rgba(6,182,212,0.4)]'
            }`}
            style={{
              left: `${p.left}vw`,
              top: '-30px',
              fontSize: `${p.size}px`,
              opacity: p.opacity,
              ['--drift-x' as any]: `${p.driftX}px`,
              ['--drift-rot' as any]: `${p.driftRot}deg`,
              animation: `snowDrift ${p.duration}s linear ${p.delay}s infinite`,
            }}
          >
            {p.symbol}
          </div>
        ))}
      </div>

      {/* 微透镜折射环境光膜 (Subtle Caustic Specular Grid) */}
      <div
        className={`absolute inset-0 opacity-40 mix-blend-overlay ${
          themeMode === 'dark'
            ? 'bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.08),transparent_70%)]'
            : 'bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.65),transparent_70%)]'
        }`}
      />
    </div>
  );
};
