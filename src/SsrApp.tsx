import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SchemaMarkup } from './components/SchemaMarkup';
import { CategoryPage } from './pages/CategoryPage';
import { GuidePage } from './pages/GuidePage';
import { HomePage } from './pages/HomePage';
import { LegalPages } from './pages/LegalPages';
import { NotFoundPage } from './pages/NotFoundPage';
import { ReviewPage } from './pages/ReviewPage';
import { VersusPage } from './pages/VersusPage';
import { buildSitewideJsonLd } from './utils/catalogCore';
import { useRouter } from './utils/router';

const SITEWIDE_SCHEMAS = buildSitewideJsonLd();

export interface SsrAppProps {
  initialPathname?: string;
}

/**
 * Synchronous SSR-only application shell used exclusively by scripts/generate-seo.ts
 * so pre-rendering stays synchronous while client App.tsx remains code-split.
 */
export function SsrApp({ initialPathname }: SsrAppProps) {
  const { pathname, route } = useRouter(initialPathname);

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F4F6] dark:bg-[#0B1117] text-[#111827] dark:text-[#F3F4F6] transition-colors duration-150">
      <SchemaMarkup id="sitewide" schemas={SITEWIDE_SCHEMAS} />
      <Header activePath={pathname} />
      <main className="flex-1">
        {route.type === 'home' && <HomePage initialQuery={route.query} />}
        {route.type === 'category' && <CategoryPage slug={route.slug} />}
        {route.type === 'guide' && <GuidePage slug={route.slug} />}
        {route.type === 'versus' && <VersusPage slug={route.slug} />}
        {route.type === 'review' && <ReviewPage slug={route.slug} />}
        {route.type === 'legal' && <LegalPages page={route.page} />}
        {route.type === 'not-found' && <NotFoundPage path={route.path} />}
      </main>
      <Footer />
    </div>
  );
}
