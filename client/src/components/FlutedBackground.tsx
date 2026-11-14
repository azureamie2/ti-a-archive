import React from 'react';

export const FlutedBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10" aria-hidden="true">
      {/* Organic Aurora Light Blobs */}
      <div className="absolute -top-[15%] left-[15%] w-[600px] h-[450px] rounded-full bg-cyan-500/20 dark:bg-cyan-500/20 light:bg-sky-400/10 blur-[90px] transform -translate-x-1/2" />
      <div className="absolute top-[20%] right-[10%] w-[550px] h-[400px] rounded-full bg-indigo-500/15 dark:bg-indigo-500/15 light:bg-indigo-400/8 blur-[100px]" />
      <div className="absolute top-[55%] left-[25%] w-[650px] h-[450px] rounded-full bg-emerald-500/15 dark:bg-emerald-500/15 light:bg-emerald-400/8 blur-[95px]" />
      <div className="absolute -bottom-[10%] right-[20%] w-[600px] h-[400px] rounded-full bg-cyan-500/15 dark:bg-cyan-500/15 light:bg-amber-400/8 blur-[90px]" />

      {/* Fluted Glass Vertical Rib Overlay */}
      <div className="fluted-glass-overlay" />
    </div>
  );
};
