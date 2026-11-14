import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Ascii } from 'ascii.rest/react';
import { desertNight } from 'ascii.rest/pieces';

export const AsciiBackground: React.FC = () => {
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Blur when user scrolls down beyond the hero area
      setIsScrolled(window.scrollY > 60);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // When on other pages/tabs than homepage, keep it blurred as requested
  const isOtherTab = location.pathname !== '/';
  const shouldBlur = isScrolled || isOtherTab;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden flex items-center justify-center bg-[#04060c]"
      aria-hidden="true"
    >
      {/* 1. Animated ASCII Art Canvas (desertNight) */}
      <div
        className="w-full h-full flex items-center justify-center transition-all duration-700 ease-out"
        style={{
          filter: shouldBlur ? 'blur(16px) brightness(0.35)' : 'blur(0px) brightness(0.9)',
          opacity: shouldBlur ? 0.4 : 0.85,
          transform: shouldBlur ? 'scale(1.04)' : 'scale(1)'
        }}
      >
        <div className="flex items-center justify-center shrink-0" style={{ minWidth: 'max(100vw, 200vh)', minHeight: '100vh' }}>
          <Ascii
            piece={desertNight}
            className="w-full h-auto min-h-screen object-cover select-none"
            style={{
              minWidth: 'max(100vw, 200vh)',
              minHeight: '100vh',
              objectFit: 'cover'
            }}
          />
        </div>
      </div>

      {/* 2. Soft Edge Vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#04060c]/25 via-transparent to-[#04060c]/80 pointer-events-none" />
    </div>
  );
};
