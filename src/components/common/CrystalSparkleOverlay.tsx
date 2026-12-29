import React, { useEffect, useState } from 'react';

interface Facet {
  id: number;
  moveX: number;
  moveY: number;
  size: number;
  delay: number;
  duration: number;
  rotation: number;
}

interface CrystalSparkleOverlayProps {
  active: boolean;
  onFinish?: () => void;
}

export const CrystalSparkleOverlay: React.FC<CrystalSparkleOverlayProps> = ({
  active,
  onFinish,
}) => {
  const [facets, setFacets] = useState<Facet[]>([]);

  useEffect(() => {
    if (!active) {
      setFacets([]);
      return;
    }

    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (onFinish) onFinish();
      return;
    }

    const count = 12;
    const generated: Facet[] = Array.from({ length: count }).map((_, i) => {
      const angle = (i / count) * 2 * Math.PI;
      const distance = 12 + (i % 3) * 8;
      return {
        id: i,
        moveX: Math.cos(angle) * distance,
        moveY: Math.sin(angle) * distance,
        size: 6 + (i % 3) * 3,
        delay: (i % 4) * 0.03,
        duration: 0.48 + (i % 3) * 0.06,
        rotation: (i % 2 === 0 ? 135 : -135),
      };
    });

    setFacets(generated);

    const timer = setTimeout(() => {
      if (onFinish) onFinish();
    }, 620);

    return () => clearTimeout(timer);
  }, [active, onFinish]);

  if (!active || facets.length === 0) return null;

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden select-none flex items-center justify-center">
      {/* Subtle Frost Refraction Ring */}
      <div className="w-24 h-24 rounded-full border border-cyan-400/45 bg-cyan-400/10 animate-[crystalRing_520ms_var(--ease-out)_forwards] will-change-transform" />

      {/* Minimal Geometric Facets */}
      {facets.map((f) => (
        <div
          key={f.id}
          className="absolute rounded-[2px] bg-cyan-400/80 dark:bg-cyan-300/85 will-change-transform"
          style={{
            width: `${f.size}px`,
            height: `${f.size}px`,
            ['--move-x' as string]: `${f.moveX}vw`,
            ['--move-y' as string]: `${f.moveY}vh`,
            ['--rot' as string]: `${f.rotation}deg`,
            animation: `facetBurst ${f.duration}s cubic-bezier(0.23, 1, 0.32, 1) ${f.delay}s forwards`,
          }}
        />
      ))}
    </div>
  );
};
