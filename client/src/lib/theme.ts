export type Theme = 'dark';

export function getInitialTheme(): Theme {
  return 'dark';
}

export function applyTheme(_theme?: string) {
  const root = document.documentElement;
  root.classList.add('dark');
  root.classList.remove('light');
  localStorage.setItem('studyhub_theme', 'dark');
}

export function useTheme() {
  return {
    theme: 'dark' as const,
    isDark: true,
    toggleTheme: () => {}
  };
}
