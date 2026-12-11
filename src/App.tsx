import { lazy, Suspense } from 'react';
import { CompareTray } from './components/CompareTray';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SchemaMarkup } from './components/SchemaMarkup';
import { loadCategoryReviews } from './data/categoryChunkLoaders';
import { REVIEW_SUMMARIES } from './data/reviewsSummary.generated';
import { buildSitewideJsonLd, getReviewBySlugFrom } from './utils/catalogCore';
import { CompareProvider } from './utils/compare';
import { parsePathname, useRouter } from './utils/router';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const CategoryPage = lazy(() =>
  import('./pages/CategoryPage').then((m) => ({ default: m.CategoryPage }))
);
const ReviewPageClient = lazy(() =>
  import('./pages/ReviewPageClient').then((m) => ({ default: m.ReviewPageClient }))
);
const LegalPages = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.LegalPages }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const SITEWIDE_SCHEMAS = buildSitewideJsonLd();

export interface AppProps {
  initialPathname?: string;
}

/**
 * Preloads the exact route chunk (and single category data chunk for review routes)
 * before React mounts so pre-rendered HTML transitions seamlessly with zero flicker.
 */
export async function preloadClientRoute(pathname: string, search = ''): Promise<void> {
  const route = parsePathname(pathname, search);
  switch (route.type) {
    case 'home':
      await import('./pages/HomePage');
      break;
    case 'category':
      await import('./pages/CategoryPage');
      break;
    case 'review': {
      const summary = getReviewBySlugFrom(route.slug, REVIEW_SUMMARIES);
      await Promise.all([
        import('./pages/ReviewPageClient'),
        summary ? loadCategoryReviews(summary.categorySlug) : Promise.resolve(),
      ]);
      break;
    }
    case 'legal':
      await import('./pages/LegalPages');
      break;
    case 'not-found':
      await import('./pages/NotFoundPage');
      break;
  }
}

export default function App({ initialPathname }: AppProps) {
  const { pathname, route } = useRouter(initialPathname);

  return (
    <CompareProvider>
      <div className="min-h-screen flex flex-col bg-[#F3F4F6] dark:bg-[#0B1117] text-[#111827] dark:text-[#F3F4F6] transition-colors duration-150">
        {/* Sitewide Organization & WebSite SearchAction JSON-LD */}
        <SchemaMarkup id="sitewide" schemas={SITEWIDE_SCHEMAS} />

        <Header activePath={pathname} />

        <main className="flex-1">
          <Suspense fallback={null}>
            {route.type === 'home' && <HomePage initialQuery={route.query} />}
            {route.type === 'category' && <CategoryPage slug={route.slug} />}
            {route.type === 'review' && <ReviewPageClient slug={route.slug} />}
            {route.type === 'legal' && <LegalPages page={route.page} />}
            {route.type === 'not-found' && <NotFoundPage path={route.path} />}
          </Suspense>
        </main>

        <Footer />
        <CompareTray activePath={pathname} />
      </div>
    </CompareProvider>
  );
}
