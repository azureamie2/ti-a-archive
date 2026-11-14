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

    const doc = document as any;
    if (doc.startViewTransition) {
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      ) * 1.1;

      const transition = doc.startViewTransition(() => {
        applyTheme(nextTheme);
        setTheme(nextTheme);
      });

      transition.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`
            ]
          },
          {
            duration: 600,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            pseudoElement: '::view-transition-new(root)',
            fill: 'forwards'
          }
        );
      }).catch(() => {
        applyTheme(nextTheme);
        setTheme(nextTheme);
      });
    } else {
      // Fallback: use canvas organic ink droplet
      setInkOrigin({ x, y, isToLight });
      setTimeout(() => {
        applyTheme(nextTheme);
        setTheme(nextTheme);
      }, 200);
    }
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
    inkOrigin,
    clearInkOrigin: () => setInkOrigin(null)
  };
}
