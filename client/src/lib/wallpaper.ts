import { useState, useEffect, useCallback } from 'react';

export type WallpaperPreference = 'default' | 'starlight' | 'cosmos' | 'theme';

export interface WallpaperOption {
  id: Exclude<WallpaperPreference, 'default'>;
  src: string;
  positionClass: string;
  previewPositionClass: string;
  alt: string;
  caption: string;
}

export const PICKER_WALLPAPERS: WallpaperOption[] = [
  {
    id: 'starlight',
    src: '/images/miku/bg-starlight.webp',
    positionClass: 'object-[35%_center]',
    previewPositionClass: 'object-center',
    alt: 'Latar malam berbintang bertema Hatsune Miku untuk sesi praktikum SQL',
    caption: 'Ruang praktikum Basis Data dan terminal MariaDB'
  },
  {
    id: 'cosmos',
    src: '/images/miku/bg-cosmos.webp',
    positionClass: 'object-center',
    previewPositionClass: 'object-center',
    alt: 'Latar kosmos bertema Hatsune Miku untuk halaman peringkat dan materi',
    caption: 'Papan peringkat dan progres empat semester'
  },
  {
    id: 'theme',
    src: '/images/miku/banner-theme.webp',
    positionClass: 'object-[50%_15%]',
    previewPositionClass: 'object-[50%_12%]',
    alt: 'Ilustrasi tema Hatsune Miku untuk mode baca gelap dan terang',
    caption: 'Tema gelap dan terang nyaman untuk sesi belajar panjang'
  }
];

const STORAGE_KEY = 'studyhub_wallpaper';
const VALID_IDS = new Set<WallpaperPreference>(['default', 'starlight', 'cosmos', 'theme']);

function readInitialWallpaper(): WallpaperPreference {
  if (typeof window === 'undefined') return 'default';
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as WallpaperPreference | null;
    return saved && VALID_IDS.has(saved) ? saved : 'default';
  } catch {
    return 'default';
  }
}

export function useWallpaper() {
  const [wallpaper, setWallpaperState] = useState<WallpaperPreference>(readInitialWallpaper);

  useEffect(() => {
    try {
      if (wallpaper === 'default') {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, wallpaper);
      }
    } catch {
      // ignore storage quota errors
    }
  }, [wallpaper]);

  const selectWallpaper = useCallback((choice: WallpaperPreference) => {
    setWallpaperState(prev => (prev === choice ? 'default' : choice));
  }, []);

  const resetWallpaper = useCallback(() => {
    setWallpaperState('default');
  }, []);

  return { wallpaper, selectWallpaper, resetWallpaper };
}
