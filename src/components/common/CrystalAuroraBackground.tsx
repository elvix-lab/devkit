import React from 'react';
import { useApp } from '../../context/AppContext';

export const CrystalAuroraBackground: React.FC = () => {
  const { crystalGlass, themeMode } = useApp();

  if (!crystalGlass) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
    >
      {/* Ambient Ice Aurora Orbs (GPU-composited translate3d, bounded blur <= 48px) */}
      <div
        className={`absolute -top-[10%] left-[6%] w-[44vw] h-[44vw] max-w-[580px] max-h-[580px] rounded-full blur-[44px] will-change-transform animate-[crystalFloat1_22s_cubic-bezier(0.45,0.05,0.55,0.95)_infinite_alternate] ${
          themeMode === 'dark'
            ? 'bg-gradient-to-tr from-cyan-600/18 via-sky-500/18 to-transparent'
            : 'bg-gradient-to-tr from-sky-200/45 via-cyan-100/35 to-transparent'
        }`}
      />

      <div
        className={`absolute top-[18%] -right-[6%] w-[40vw] h-[40vw] max-w-[540px] max-h-[540px] rounded-full blur-[48px] will-change-transform animate-[crystalFloat2_26s_cubic-bezier(0.45,0.05,0.55,0.95)_infinite_alternate] ${
          themeMode === 'dark'
            ? 'bg-gradient-to-br from-violet-600/16 via-indigo-500/14 to-transparent'
            : 'bg-gradient-to-br from-indigo-200/35 via-sky-100/30 to-transparent'
        }`}
      />

      <div
        className={`absolute -bottom-[10%] left-[24%] w-[46vw] h-[46vw] max-w-[600px] max-h-[600px] rounded-full blur-[48px] will-change-transform animate-[crystalFloat3_28s_cubic-bezier(0.45,0.05,0.55,0.95)_infinite_alternate] ${
          themeMode === 'dark'
            ? 'bg-gradient-to-tr from-teal-600/14 via-cyan-500/14 to-transparent'
            : 'bg-gradient-to-tr from-cyan-100/40 via-emerald-100/25 to-transparent'
        }`}
      />

      {/* Top Specular Frost Wash */}
      <div
        className={`absolute inset-0 ${
          themeMode === 'dark'
            ? 'bg-[radial-gradient(ellipse_at_top,_rgba(56,189,248,0.08),transparent_65%)]'
            : 'bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.7),transparent_65%)]'
        }`}
      />
    </div>
  );
};
