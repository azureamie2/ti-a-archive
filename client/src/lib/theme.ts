import { useState, useEffect, useCallback } from 'react';
import type { InkPoint } from '../components/InkBleedCanvas';

export type Theme = 'dark' | 'light';

export interface Point {
  x: number;
  y: number;
}

export function getInitialTheme(): Theme {
  const saved = localStorage.getItem('studyhub_theme');
  if (saved === 'light' || saved === 'dark') {
    return saved;
  }
  return 'dark'; // Midnight Dark default
}

export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
    root.classList.remove('light');
  } else {
    root.classList.add('light');
    root.classList.remove('dark');
  }
  localStorage.setItem('studyhub_theme', theme);
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [inkOrigin, setInkOrigin] = useState<InkPoint | null>(null);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const flipTheme = useCallback(() => {
    const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    setTheme(nextTheme);
  }, [theme]);

  const toggleTheme = useCallback((e?: React.MouseEvent | Point) => {
    const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';
    const isToLight = nextTheme === 'light';

    // Determine click coordinate origin
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;

    if (e) {
      if ('clientX' in e) {
        x = e.clientX;
        y = e.clientY;
      } else if ('x' in e) {
        x = e.x;
        y = e.y;
      }
    }

    document.documentElement.style.setProperty('--ink-x', `${x}px`);
    document.documentElement.style.setProperty('--ink-y', `${y}px`);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      applyTheme(nextTheme);
      setTheme(nextTheme);
      return;
    }

    // Trigger organic WebGL2 ink-bleed canvas
    setInkOrigin({ x, y, isToLight });
  }, [theme]);

  // Keyboard shortcut 'T' to toggle theme
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target;
      if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) {
        return;
      }

      if (e.key.toLowerCase() === 't') {
        e.preventDefault();
        toggleTheme({ x: window.innerWidth - 60, y: 35 });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleTheme]);

  return {
    theme,
    isDark: theme === 'dark',
    toggleTheme,
    flipTheme,
    inkOrigin,
    clearInkOrigin: () => setInkOrigin(null)
  };
}
