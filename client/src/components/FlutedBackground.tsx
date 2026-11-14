import React, { useState, useEffect } from 'react';

export const FlutedBackground: React.FC = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 bg-[#030712]" aria-hidden="true">
      {/* 1. Organic Aurora Light Clouds (Desktop: 4 full blooms; Mobile: 2 GPU-accelerated glows) */}
      {!isMobile ? (
        <>
          <div className="absolute -top-[10%] left-[12%] w-[680px] h-[520px] rounded-full bg-cyan-500/20 blur-[100px] transform -translate-x-1/2" />
          <div className="absolute top-[18%] right-[8%] w-[620px] h-[480px] rounded-full bg-indigo-500/15 blur-[110px]" />
          <div className="absolute top-[48%] left-[22%] w-[700px] h-[500px] rounded-full bg-emerald-500/15 blur-[105px]" />
          <div className="absolute -bottom-[5%] right-[15%] w-[650px] h-[460px] rounded-full bg-cyan-500/15 blur-[100px]" />
        </>
      ) : (
        <>
          {/* Ultra-lightweight for mobile phones: zero lag, 60fps scrolling */}
          <div className="absolute -top-[15%] left-1/2 -translate-x-1/2 w-[340px] h-[340px] rounded-full bg-cyan-500/15 blur-[60px]" />
          <div className="absolute top-[45%] right-0 w-[300px] h-[300px] rounded-full bg-indigo-500/12 blur-[65px]" />
        </>
      )}

      {/* 2. Square Matrix Grid Pattern (Fernwood & Modern Tech Style) */}
      <div className="square-grid-overlay opacity-60" />

      {/* 3. Fluted Glass Vertical Rib Overlay (Northline & Tidewell Style) */}
      <div className="fluted-glass-overlay opacity-80" />
    </div>
  );
};
