import React from 'react';

export const FlutedBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-[#04060c]" aria-hidden="true">
      {/* Lightweight mobile-optimized aurora glow - pure GPU CSS, zero canvas, zero battery drain */}
      <div className="absolute -top-[15%] left-1/2 -translate-x-1/2 w-[340px] h-[340px] rounded-full bg-cyan-500/18 blur-[65px]" />
      <div className="absolute top-[40%] right-0 w-[300px] h-[300px] rounded-full bg-indigo-500/15 blur-[65px]" />
      <div className="absolute -bottom-[10%] left-0 w-[320px] h-[320px] rounded-full bg-emerald-500/15 blur-[65px]" />

      {/* Subtle grid pattern */}
      <div className="square-grid-overlay opacity-50" />

      {/* Fluted glass rib overlay */}
      <div className="fluted-glass-overlay opacity-75" />
    </div>
  );
};
