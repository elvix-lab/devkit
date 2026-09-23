import React, { useEffect, useState } from 'react';

interface Particle {
  id: number;
  startX: number;
  startY: number;
  moveX: number;
  moveY: number;
  size: number;
  delay: number;
  duration: number;
  symbol: string;
  color: string;
  rotation: number;
}

interface CrystalSparkleOverlayProps {
  active: boolean;
  onFinish?: () => void;
}

const SYMBOLS = ['✦', '✧', '✨', '❄️', '💎', '★', '❅', '✵'];
const COLORS = [
  'text-cyan-300 drop-shadow-[0_0_8px_rgba(103,232,249,0.9)]',
  'text-sky-200 drop-shadow-[0_0_8px_rgba(186,230,253,0.9)]',
  'text-emerald-300 drop-shadow-[0_0_8px_rgba(110,231,183,0.9)]',
  'text-amber-200 drop-shadow-[0_0_8px_rgba(253,230,138,0.9)]',
  'text-violet-300 drop-shadow-[0_0_8px_rgba(196,181,253,0.9)]',
  'text-white drop-shadow-[0_0_10px_rgba(255,255,255,1)]',
];

export const CrystalSparkleOverlay: React.FC<CrystalSparkleOverlayProps> = ({
  active,
  onFinish,
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!active) {
      setParticles([]);
      return;
    }

    // 采用放射状径向扩散粒子模型 (如艾莎水晶鞋着地瞬间冰晶迸发)
    const count = 38;
    const centerX = 50;
    const centerY = 45;

    const generated: Particle[] = Array.from({ length: count }).map((_, i) => {
      const angle = (i / count) * 2 * Math.PI + (Math.random() - 0.5) * 0.4;
      const distance = 15 + Math.random() * 36; // 扩散距离
      return {
        id: i,
        startX: centerX + (Math.random() - 0.5) * 6,
        startY: centerY + (Math.random() - 0.5) * 6,
        moveX: Math.cos(angle) * distance,
        moveY: Math.sin(angle) * distance,
        size: Math.floor(Math.random() * 18) + 14,
        delay: Math.random() * 0.18,
        duration: 0.75 + Math.random() * 0.45,
        symbol: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.floor(Math.random() * 360),
      };
    });

    setParticles(generated);

    const timer = setTimeout(() => {
      if (onFinish) onFinish();
    }, 1250);

    return () => clearTimeout(timer);
  }, [active, onFinish]);

  if (!active || particles.length === 0) return null;

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden select-none">
      {/* 冰晶冲击光环 (Hardware accelerated ring shockwave) */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-cyan-400/30 blur-md animate-[crystalPing_0.9s_cubic-bezier(0.16,1,0.3,1)_forwards]" />
        <div className="w-[100vw] h-[100vw] max-w-[1200px] max-h-[1200px] rounded-full border border-cyan-300/40 bg-gradient-to-r from-cyan-400/10 via-sky-300/15 to-violet-400/10 blur-[2px] animate-[crystalPulse_1.1s_cubic-bezier(0.16,1,0.3,1)_forwards] will-change-transform" />
      </div>

      {/* 晶莹闪烁粒子 */}
      {particles.map((p) => (
        <div
          key={p.id}
          className={`absolute ${p.color} font-serif will-change-transform`}
          style={{
            left: `${p.startX}vw`,
            top: `${p.startY}vh`,
            fontSize: `${p.size}px`,
            ['--move-x' as any]: `${p.moveX}vw`,
            ['--move-y' as any]: `${p.moveY}vh`,
            ['--rot' as any]: `${p.rotation}deg`,
            animation: `sparkleBurst ${p.duration}s cubic-bezier(0.16, 1, 0.3, 1) ${p.delay}s forwards`,
          }}
        >
          {p.symbol}
        </div>
      ))}
    </div>
  );
};
