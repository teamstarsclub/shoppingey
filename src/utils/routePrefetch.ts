import { loadCategoryReviews } from '../data/categoryChunkLoaders';
import { REVIEW_SUMMARIES } from '../data/reviewsSummary.generated';
import { getReviewBySlugFrom, getVersusComparisonBySlug } from './catalogCore';
import { extractPrefetchTarget, parsePathname, stripBasePath } from './router';

const prefetchedRouteKeys = new Set<string>();

/**
 * Preloads the exact code-split route chunk (and single category data chunk for review routes)
 * before React renders so transitions happen with zero loading flash.
 */
export async function preloadClientRoute(pathname: string, search = ''): Promise<void> {
  const route = parsePathname(pathname, search);
  switch (route.type) {
    case 'home':
      await import('../pages/HomePage');
      break;
    case 'category':
      await import('../pages/CategoryPage');
      break;
    case 'guide':
      await import('../pages/GuidePage');
      break;
    case 'versus': {
      const comparison = getVersusComparisonBySlug(route.slug);
      await Promise.all([
        import('../pages/VersusPageClient'),
        comparison ? loadCategoryReviews(comparison.categorySlug) : Promise.resolve(),
      ]);
      break;
    }
    case 'review': {
      const summary = getReviewBySlugFrom(route.slug, REVIEW_SUMMARIES);
      await Promise.all([
        import('../pages/ReviewPageClient'),
        summary ? loadCategoryReviews(summary.categorySlug) : Promise.resolve(),
      ]);
      break;
    }
    case 'legal':
      await import('../pages/LegalPages');
      break;
    case 'not-found':
      await import('../pages/NotFoundPage');
      break;
  }
}

function isSaveDataEnabled(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(conn?.saveData);
}

/**
 * Speculatively prefetches the target route JS chunk and review category data once on hover/focus/touch.
 */
export function prefetchClientRoute(to: string): void {
  if (typeof window === 'undefined' || isSaveDataEnabled()) {
    return;
  }
  const target = extractPrefetchTarget(to);
  if (!target) {
    return;
  }

  const normalizedKey = `${stripBasePath(target.pathname)}${target.search}`;
  if (prefetchedRouteKeys.has(normalizedKey)) {
    return;
  }
  prefetchedRouteKeys.add(normalizedKey);

  void preloadClientRoute(target.pathname, target.search).catch(() => {
    prefetchedRouteKeys.delete(normalizedKey);
  });
}

export function resetPrefetchCacheForTests(): void {
  prefetchedRouteKeys.clear();
}
