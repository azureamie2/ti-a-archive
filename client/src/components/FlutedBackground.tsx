import React from 'react';

export const FlutedBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10" aria-hidden="true">
      {/* 1. Organic Aurora Clouds (Visible in both dark & light modes) */}
      <div className="absolute -top-[10%] left-[10%] w-[680px] h-[520px] rounded-full bg-cyan-500/25 dark:bg-cyan-500/25 light:bg-sky-400/35 blur-[100px] transform -translate-x-1/2" />
      <div className="absolute top-[15%] right-[5%] w-[620px] h-[480px] rounded-full bg-indigo-500/20 dark:bg-indigo-500/20 light:bg-indigo-400/25 blur-[110px]" />
      <div className="absolute top-[45%] left-[20%] w-[700px] h-[500px] rounded-full bg-emerald-500/20 dark:bg-emerald-500/20 light:bg-emerald-400/25 blur-[105px]" />
      <div className="absolute -bottom-[5%] right-[15%] w-[650px] h-[460px] rounded-full bg-cyan-500/20 dark:bg-cyan-500/20 light:bg-amber-300/30 blur-[100px]" />

      {/* 2. Square Matrix Grid Pattern (Fernwood & Modern Tech Style) */}
      <div className="square-grid-overlay" />

      {/* 3. Fluted Glass Vertical Rib Overlay (Northline & Tidewell Style) */}
      <div className="fluted-glass-overlay" />
    </div>
  );
};
