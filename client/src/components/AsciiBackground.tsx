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
      if (window.scrollY > 80) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // When on other pages/tabs than homepage, keep it blurred as requested
  const isOtherTab = location.pathname !== '/';
  const shouldBlur = isScrolled || isOtherTab;

  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden flex items-center justify-center bg-[#04060c]" aria-hidden="true">
      {/* 1. Animated ASCII Art Canvas (desertNight) */}
      <div
        className="w-full h-full min-w-[100vw] min-h-[100vh] flex items-center justify-center transition-all duration-700 ease-out"
        style={{
          filter: shouldBlur ? 'blur(14px) brightness(0.35)' : 'blur(0px) brightness(0.75)',
          opacity: shouldBlur ? 0.35 : 0.7,
          transform: shouldBlur ? 'scale(1.05)' : 'scale(1.01)'
        }}
      >
        <Ascii
          piece={desertNight}
          className="w-full h-auto min-h-full object-cover max-w-none select-none"
        />
      </div>

      {/* 2. Subtle Vignette & Gradient Fade */}
      <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#04060c]/40 to-[#04060c]/90 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#04060c]/30 via-transparent to-[#04060c]/85 pointer-events-none" />
    </div>
  );
};
