import { useState, useEffect, useCallback } from 'react';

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

function triggerThemeFrontierRipple(x: number, y: number, isToLight: boolean) {
  const ring = document.createElement('div');
  ring.style.position = 'fixed';
  ring.style.left = `${x}px`;
  ring.style.top = `${y}px`;
  ring.style.width = '8px';
  ring.style.height = '8px';
  ring.style.borderRadius = '50%';
  ring.style.transform = 'translate(-50%, -50%) scale(0)';
  ring.style.border = isToLight ? '3px solid rgba(14, 165, 233, 0.85)' : '3px solid rgba(99, 102, 241, 0.85)';
  ring.style.boxShadow = isToLight ? '0 0 35px 4px rgba(14, 165, 233, 0.6)' : '0 0 35px 4px rgba(99, 102, 241, 0.6)';
  ring.style.pointerEvents = 'none';
  ring.style.zIndex = '9999999';
  ring.style.transition = 'transform 0.72s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.72s ease-out';
  document.body.appendChild(ring);

  requestAnimationFrame(() => {
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    ) * 2.3;
    ring.style.transform = `translate(-50%, -50%) scale(${maxRadius / 4})`;
    ring.style.opacity = '0';
  });

  setTimeout(() => {
    ring.remove();
  }, 750);
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback((e?: React.MouseEvent | Point) => {
    const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';
    const isToLight = nextTheme === 'light';

    // Determine click coordinate origin (default: top-right area where button sits)
    let x = window.innerWidth - 80;
    let y = 35;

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

    triggerThemeFrontierRipple(x, y, isToLight);

    const doc = document as any;
    if (doc.startViewTransition) {
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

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
            duration: 700,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            pseudoElement: '::view-transition-new(root)'
          }
        );
      }).catch(() => {
        applyTheme(nextTheme);
        setTheme(nextTheme);
      });
    } else {
      applyTheme(nextTheme);
      setTheme(nextTheme);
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
        toggleTheme({ x: window.innerWidth - 80, y: 35 });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleTheme]);

  return {
    theme,
    isDark: theme === 'dark',
    toggleTheme
  };
}
