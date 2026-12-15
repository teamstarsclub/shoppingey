import { lazy, Suspense } from 'react';
import { CompareTray } from './components/CompareTray';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SchemaMarkup } from './components/SchemaMarkup';
import { buildSitewideJsonLd } from './utils/catalogCore';
import { CompareProvider } from './utils/compare';
import { useRouter } from './utils/router';

export { preloadClientRoute } from './utils/routePrefetch';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const CategoryPage = lazy(() =>
  import('./pages/CategoryPage').then((m) => ({ default: m.CategoryPage }))
);
const GuidePage = lazy(() =>
  import('./pages/GuidePage').then((m) => ({ default: m.GuidePage }))
);
const VersusPageClient = lazy(() =>
  import('./pages/VersusPageClient').then((m) => ({ default: m.VersusPageClient }))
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
            {route.type === 'guide' && <GuidePage slug={route.slug} />}
            {route.type === 'versus' && <VersusPageClient slug={route.slug} />}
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
