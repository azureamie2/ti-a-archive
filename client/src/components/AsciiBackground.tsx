import React, { useState, useEffect } from 'react';
import { Ascii } from 'ascii.rest/react';
import { desertNight } from 'ascii.rest/pieces';

export const AsciiBackground: React.FC = () => {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // desertNight is 200 cols x 100 rows (2:1 aspect ratio)
      // On narrow/mobile screens (vw / vh < 2), height needs to cover vh.
      // At native canvas width of vw, height at 2:1 is vw * 0.5.
      // Scaling by (vh / (vw * 0.5)) smoothly covers the full height.
      const naturalHeight = vw * 0.5;
      if (naturalHeight < vh) {
        const factor = (vh / naturalHeight) * 1.05;
        // Cap scaling so it never blows out on ultra-tall screens
        setScale(Math.min(factor, 3.8));
      } else {
        setScale(1.02);
      }
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden flex items-center justify-center bg-[#04060c]"
      aria-hidden="true"
    >
      {/* 
        Ultra-optimized ASCII art canvas:
        - Width is constrained to viewport width (e.g. ~390px on mobile, ~1200px on desktop)
        - Never exceeds mobile GPU canvas limits (300k pixels vs 13M pixels)
        - Scale is applied via hardware-accelerated CSS transform
        - 'motion: true' forces animation to run even on mobile with battery saver / reduced motion
      */}
      <div
        className="flex items-center justify-center shrink-0 w-full max-w-[1400px] will-change-transform"
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
          transition: 'transform 0.3s ease-out'
        }}
      >
        <Ascii
          piece={desertNight}
          options={{ motion: true, fps: 15 }}
          className="w-full h-auto object-contain select-none"
          style={{
            display: 'block',
            width: '100%',
            opacity: 0.92
          }}
        />
      </div>

      {/* Subtle edge fade so text remains effortless to read */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#04060c]/25 via-transparent to-[#04060c]/70 pointer-events-none" />
    </div>
  );
};
