import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { PICKER_WALLPAPERS, type WallpaperPreference } from '../lib/wallpaper';

interface BackdropConfig {
  src: string;
  positionClass: string;
}

const SUBJECT_BACKDROPS: Record<string, BackdropConfig> = {
  alpro: { src: '/images/miku/bg-retro-desk.webp', positionClass: 'object-center' },
  basdat: { src: '/images/miku/bg-starlight.webp', positionClass: 'object-[35%_center]' },
  psi: { src: '/images/miku/bg-cosmos.webp', positionClass: 'object-center' },
  arsikom: { src: '/images/miku/bg-retro-desk.webp', positionClass: 'object-center' },
  ketkom: { src: '/images/miku/bg-starlight.webp', positionClass: 'object-[35%_center]' },
  bindo: { src: '/images/miku/bg-cosmos.webp', positionClass: 'object-center' },
  pancasila: { src: '/images/miku/bg-home.webp', positionClass: 'object-[50%_20%]' },
  matdas: { src: '/images/miku/bg-starlight.webp', positionClass: 'object-[35%_center]' }
};

const FALLBACK_POOL: BackdropConfig[] = [
  { src: '/images/miku/bg-retro-desk.webp', positionClass: 'object-center' },
  { src: '/images/miku/bg-starlight.webp', positionClass: 'object-[35%_center]' },
  { src: '/images/miku/bg-cosmos.webp', positionClass: 'object-center' }
];

function hashSlug(slug: string): number {
  let h = 0;
  for (let i = 0; i < slug.length; i++) {
    h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function resolveBackdropForPath(
  pathname: string,
  preference: WallpaperPreference = 'default'
): BackdropConfig {
  if (preference !== 'default') {
    const picked = PICKER_WALLPAPERS.find(item => item.id === preference);
    if (picked) {
      return { src: picked.src, positionClass: picked.positionClass };
    }
  }

  if (pathname === '/' || pathname === '') {
    return { src: '/images/miku/bg-home.webp', positionClass: 'object-[50%_18%]' };
  }
  if (pathname.startsWith('/tools/php')) {
    return { src: '/images/miku/bg-retro-desk.webp', positionClass: 'object-center' };
  }
  if (pathname.startsWith('/tools/sql')) {
    return { src: '/images/miku/bg-starlight.webp', positionClass: 'object-[35%_center]' };
  }
  if (pathname.startsWith('/admin')) {
    return { src: '/images/miku/bg-chibi-ok.webp', positionClass: 'object-center' };
  }
  if (pathname.startsWith('/leaderboard')) {
    return { src: '/images/miku/bg-cosmos.webp', positionClass: 'object-center' };
  }
  if (pathname.startsWith('/subject/')) {
    const slug = pathname.slice('/subject/'.length).split('/')[0];
    if (SUBJECT_BACKDROPS[slug]) {
      return SUBJECT_BACKDROPS[slug];
    }
    return FALLBACK_POOL[hashSlug(slug) % FALLBACK_POOL.length];
  }
  return { src: '/images/miku/bg-cosmos.webp', positionClass: 'object-center' };
}

interface MikuPageBackdropProps {
  wallpaper?: WallpaperPreference;
}

export const MikuPageBackdrop: React.FC<MikuPageBackdropProps> = ({ wallpaper = 'default' }) => {
  const { pathname } = useLocation();
  const target = resolveBackdropForPath(pathname, wallpaper);

  const [active, setActive] = useState<BackdropConfig>(target);
  const [previous, setPrevious] = useState<BackdropConfig | null>(null);

  useEffect(() => {
    if (target.src === active.src && target.positionClass === active.positionClass) return;

    let cancelled = false;
    const preloader = new Image();

    const commitSwap = () => {
      if (cancelled) return;
      setPrevious(active);
      setActive(target);
    };

    preloader.onload = commitSwap;
    preloader.onerror = commitSwap;
    preloader.src = target.src;

    if (preloader.complete) {
      commitSwap();
    }

    return () => {
      cancelled = true;
    };
  }, [target.src, target.positionClass, active]);

  useEffect(() => {
    if (!previous) return;
    const timer = window.setTimeout(() => setPrevious(null), 550);
    return () => window.clearTimeout(timer);
  }, [previous]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden bg-miku-bg"
    >
      {previous && (
        <img
          src={previous.src}
          alt=""
          width={1600}
          height={900}
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover ${previous.positionClass}`}
        />
      )}
      <img
        key={active.src}
        src={active.src}
        alt=""
        width={1600}
        height={900}
        decoding="async"
        className={`absolute inset-0 w-full h-full object-cover ${active.positionClass} ${
          previous ? 'miku-wallpaper-enter' : ''
        }`}
      />
      <div
        className="absolute inset-0 transition-colors duration-200"
        style={{ backgroundColor: 'var(--miku-backdrop-scrim)' }}
      />
    </div>
  );
};
