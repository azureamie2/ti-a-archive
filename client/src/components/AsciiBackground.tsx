import React from 'react';
import { Ascii } from 'ascii.rest/react';
import * as desertNight from 'ascii.rest/pieces/desert-night';

export const AsciiBackground: React.FC = () => {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden flex items-center justify-center bg-[#04060c]"
      aria-hidden="true"
    >
      {/* Animated ASCII Art Canvas (desertNight) - Always sharp and visible across all scrolls & tabs on Desktop */}
      <div className="w-full h-full flex items-center justify-center">
        <div
          className="flex items-center justify-center shrink-0"
          style={{ minWidth: 'max(100vw, 200vh)', minHeight: '100vh' }}
        >
          <Ascii
            piece={desertNight}
            options={{ motion: true, fps: 15 }}
            className="w-full h-auto min-h-screen object-cover select-none"
            style={{
              minWidth: 'max(100vw, 200vh)',
              minHeight: '100vh',
              objectFit: 'cover',
              opacity: 0.95
            }}
          />
        </div>
      </div>

      {/* Subtle Bottom & Top Fade for seamless reading */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#04060c]/20 via-transparent to-[#04060c]/60 pointer-events-none" />
    </div>
  );
};
