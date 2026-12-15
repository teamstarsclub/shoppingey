import { useEffect, useState, useCallback } from 'react';

export type AppRoute =
  | { type: 'home'; query?: string }
  | { type: 'category'; slug: string }
  | { type: 'guide'; slug: string }
  | { type: 'versus'; slug: string }
  | { type: 'review'; slug: string }
  | {
      type: 'legal';
      page:
        | 'about'
        | 'how-we-review'
        | 'affiliate-disclosure'
        | 'privacy-policy'
        | 'terms'
        | 'contact';
    }
  | { type: 'not-found'; path: string };

const LEGAL_PAGES = new Set([
  'about',
  'how-we-review',
  'affiliate-disclosure',
  'privacy-policy',
  'terms',
  'contact',
]);

/**
 * Returns the normalized Vite base path (always starts and ends with '/').
 * Supports root domains ('/') as well as GitHub Pages project subpaths ('/repo-name/').
 */
export function getBasePath(): string {
  const envBase =
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.BASE_URL === 'string'
      ? import.meta.env.BASE_URL
      : '/';

  if (!envBase || envBase === '/' || envBase === './') {
    return '/';
  }
  const withLeading = envBase.startsWith('/') ? envBase : `/${envBase}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

/**
 * Strips the configured deployment base path from a browser pathname so route
 * matching always sees clean app-relative paths (e.g., '/category/tools').
 */
export function stripBasePath(pathname: string, basePath = getBasePath()): string {
  if (basePath === '/') {
    return pathname.replace(/\/+$/, '') || '/';
  }
  const baseNoTrailing = basePath.slice(0, -1);
  if (pathname === baseNoTrailing || pathname === basePath) {
    return '/';
  }
  if (pathname.startsWith(basePath)) {
    const stripped = `/${pathname.slice(basePath.length)}`;
    return stripped.replace(/\/+$/, '') || '/';
  }
  return pathname.replace(/\/+$/, '') || '/';
}

/**
 * Prepends the deployment base path to an internal app route or asset path.
 */
export function withBasePath(path: string, basePath = getBasePath()): string {
  if (
    !path ||
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('mailto:') ||
    path.startsWith('#')
  ) {
    return path;
  }
  if (basePath === '/') {
    return path.startsWith('/') ? path : `/${path}`;
  }
  if (path === '/') {
    return basePath;
  }
  if (path.startsWith(basePath)) {
    return path;
  }
  const cleanRelative = path.startsWith('/') ? path.slice(1) : path;
  return `${basePath}${cleanRelative}`;
}

/**
 * Resolves static product image URLs cleanly across root and subpath deployments.
 */
export function resolveAssetUrl(assetPath: string, basePath = getBasePath()): string {
  return withBasePath(assetPath, basePath);
}

export interface ResponsiveImageVariants {
  fallbackSrc: string;
  webp480: string;
  webp800: string;
  webpSrcSet: string;
}

const CATALOG_RASTER_IMAGE_PATTERN = /^(.*\/src\/assets\/images\/.+)\.(jpe?g|png)$/i;

/**
 * Resolves pre-generated 480w and 800w WebP variants for local catalog images
 * while preserving the resolved fallback URL for legacy crawlers & OG tags.
 */
export function getResponsiveImageVariants(
  assetPath: string,
  basePath = getBasePath()
): ResponsiveImageVariants | null {
  const fallbackSrc = resolveAssetUrl(assetPath, basePath);
  const match = fallbackSrc.match(CATALOG_RASTER_IMAGE_PATTERN);
  if (!match) {
    return null;
  }
  const stem = match[1];
  const webp480 = `${stem}-480w.webp`;
  const webp800 = `${stem}-800w.webp`;
  return {
    fallbackSrc,
    webp480,
    webp800,
    webpSrcSet: `${webp480} 480w, ${webp800} 800w`,
  };
}

export function parsePathname(pathname: string, search = '', basePath = getBasePath()): AppRoute {
  const cleanPath = stripBasePath(pathname, basePath);

  if (cleanPath === '/') {
    const params = new URLSearchParams(search);
    const q = params.get('q')?.trim() || undefined;
    return { type: 'home', query: q };
  }

  const segments = cleanPath.slice(1).split('/');

  if (segments.length === 2 && segments[0] === 'category') {
    return { type: 'category', slug: decodeURIComponent(segments[1]) };
  }

  if (segments.length === 2 && segments[0] === 'guide') {
    return { type: 'guide', slug: decodeURIComponent(segments[1]) };
  }

  if (segments.length === 2 && segments[0] === 'vs') {
    return { type: 'versus', slug: decodeURIComponent(segments[1]) };
  }

  if (segments.length === 2 && segments[0] === 'review') {
    return { type: 'review', slug: decodeURIComponent(segments[1]) };
  }

  if (segments.length === 1 && LEGAL_PAGES.has(segments[0])) {
    return {
      type: 'legal',
      page: segments[0] as
        | 'about'
        | 'how-we-review'
        | 'affiliate-disclosure'
        | 'privacy-policy'
        | 'terms'
        | 'contact',
    };
  }

  return { type: 'not-found', path: cleanPath };
}

export interface ParsedPathParts {
  pathname: string;
  search: string;
  hash: string;
}

/**
 * Splits an internal URL or relative path into clean pathname, search (?...), and hash (#...).
 */
export function splitPathSearchHash(to: string): ParsedPathParts {
  const hashIdx = to.indexOf('#');
  const hash = hashIdx >= 0 ? to.slice(hashIdx) : '';
  const withoutHash = hashIdx >= 0 ? to.slice(0, hashIdx) : to;

  const searchIdx = withoutHash.indexOf('?');
  const search = searchIdx >= 0 ? withoutHash.slice(searchIdx) : '';
  const rawPathname = searchIdx >= 0 ? withoutHash.slice(0, searchIdx) : withoutHash;

  return {
    pathname: rawPathname || '/',
    search,
    hash,
  };
}

/**
 * Extracts a prefetchable { pathname, search } pair for internal app routes,
 * returning null for external links or in-page #hash jumps.
 */
export function extractPrefetchTarget(
  to: string
): { pathname: string; search: string } | null {
  if (
    !to ||
    to.startsWith('#') ||
    to.startsWith('http://') ||
    to.startsWith('https://') ||
    to.startsWith('mailto:') ||
    to.startsWith('tel:')
  ) {
    return null;
  }
  const { pathname, search } = splitPathSearchHash(to);
  return { pathname, search };
}

let activeHashScrollCancel: (() => void) | null = null;

/**
 * Smoothly scrolls to a target #id fragment, retrying briefly if a lazy-loaded
 * route chunk is still mounting into the DOM.
 */
export function scrollToTargetHash(hash: string, maxAttempts = 24): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (activeHashScrollCancel) {
    activeHashScrollCancel();
    activeHashScrollCancel = null;
  }

  const rawId = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!rawId) return;

  let targetId = rawId;
  try {
    targetId = decodeURIComponent(rawId);
  } catch {
    targetId = rawId;
  }

  let cancelled = false;
  let timerId: number | undefined;

  activeHashScrollCancel = () => {
    cancelled = true;
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
    }
  };

  let attempts = 0;
  const tryScroll = () => {
    if (cancelled) return;
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      activeHashScrollCancel = null;
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    attempts += 1;
    if (attempts < maxAttempts) {
      timerId = window.setTimeout(tryScroll, 50);
    } else {
      activeHashScrollCancel = null;
    }
  };

  window.requestAnimationFrame(tryScroll);
}

export function navigateTo(to: string): void {
  if (typeof window === 'undefined') return;
  const resolved = withBasePath(to);
  const targetParts = splitPathSearchHash(resolved);
  const current = window.location.pathname + window.location.search + window.location.hash;

  if (current === resolved) {
    if (targetParts.hash) {
      scrollToTargetHash(targetParts.hash);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    return;
  }

  const sameDocument =
    window.location.pathname + window.location.search ===
    targetParts.pathname + targetParts.search;

  window.history.pushState({}, '', resolved);
  window.dispatchEvent(new PopStateEvent('popstate'));

  if (targetParts.hash) {
    scrollToTargetHash(targetParts.hash);
  } else if (!sameDocument) {
    if (activeHashScrollCancel) {
      activeHashScrollCancel();
      activeHashScrollCancel = null;
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }
}

export function useRouter(initialPathname?: string) {
  const [locationState, setLocationState] = useState(() => ({
    pathname:
      initialPathname !== undefined
        ? initialPathname
        : typeof window !== 'undefined'
          ? window.location.pathname
          : '/',
    search:
      initialPathname !== undefined
        ? ''
        : typeof window !== 'undefined'
          ? window.location.search
          : '',
    hash:
      initialPathname !== undefined
        ? ''
        : typeof window !== 'undefined'
          ? window.location.hash
          : '',
  }));

  useEffect(() => {
    const handleLocationChange = () => {
      setLocationState({
        pathname: window.location.pathname,
        search: window.location.search,
        hash: window.location.hash,
      });
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  const navigate = useCallback((to: string) => {
    navigateTo(to);
  }, []);

  const appPathname = stripBasePath(locationState.pathname);
  const route = parsePathname(locationState.pathname, locationState.search);

  return {
    pathname: appPathname,
    search: locationState.search,
    hash: locationState.hash,
    route,
    navigate,
  };
}
