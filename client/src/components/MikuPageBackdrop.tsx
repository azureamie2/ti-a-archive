import React from 'react';
import { useLocation } from 'react-router-dom';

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

export function resolveBackdropForPath(pathname: string): BackdropConfig {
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
  if (pathname.startsWith('/subject/')) {
    const slug = pathname.slice('/subject/'.length).split('/')[0];
    if (SUBJECT_BACKDROPS[slug]) {
      return SUBJECT_BACKDROPS[slug];
    }
    return FALLBACK_POOL[hashSlug(slug) % FALLBACK_POOL.length];
  }
  return { src: '/images/miku/bg-cosmos.webp', positionClass: 'object-center' };
}

/**
 * Lightweight fixed wallpaper layer that swaps Hatsune Miku artwork per route
 * behind a flat WCAG-verified scrim (zero backdrop-blur or canvas loops).
 */
export const MikuPageBackdrop: React.FC = () => {
  const { pathname } = useLocation();
  const backdrop = resolveBackdropForPath(pathname);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden bg-miku-bg"
    >
      <img
        key={backdrop.src}
        src={backdrop.src}
        alt=""
        width={1600}
        height={900}
        decoding="async"
        className={`w-full h-full object-cover ${backdrop.positionClass}`}
      />
      <div
        className="absolute inset-0 transition-colors duration-150"
        style={{ backgroundColor: 'var(--miku-backdrop-scrim)' }}
      />
    </div>
  );
};
