import React, { useEffect, useState } from 'react';
import { ArrowRight, Scale } from 'lucide-react';
import {
  CATEGORIES,
  type CategorySlug,
  type ProductReview,
} from '../data/catalogMeta';
import {
  getCachedCategoryReviews,
  loadCategoryReviews,
} from '../data/categoryChunkLoaders';
import { REVIEW_SUMMARIES } from '../data/reviewsSummary.generated';
import {
  getCategoryBySlug,
  getReviewBySlugFrom,
  getVersusComparisonBySlug,
  resolveBestForLabel,
} from '../utils/catalogCore';
import { AmazonAffiliateButton } from '../components/AmazonAffiliateButton';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CompareToggleButton } from '../components/CompareTray';
import { Link } from '../components/Link';
import { ProductImage } from '../components/ProductImage';
import { SEOHead } from '../components/SEOHead';
import { StarRating } from '../components/StarRating';
import { NotFoundPage } from './NotFoundPage';
import { VersusPageView } from './VersusPageView';

export interface VersusPageClientProps {
  slug: string;
}

export const VersusPageClient: React.FC<VersusPageClientProps> = ({ slug }) => {
  const comparison = getVersusComparisonBySlug(slug);
  const categorySlug = comparison?.categorySlug;

  const [loadedChunk, setLoadedChunk] = useState<{
    categorySlug: CategorySlug;
    reviews: ProductReview[];
  } | null>(() => {
    if (!categorySlug) return null;
    const cached = getCachedCategoryReviews(categorySlug);
    return cached ? { categorySlug, reviews: cached } : null;
  });

  useEffect(() => {
    if (!categorySlug) return;
    const cached = getCachedCategoryReviews(categorySlug);
    if (cached) {
      setLoadedChunk({ categorySlug, reviews: cached });
      return;
    }

    let cancelled = false;
    loadCategoryReviews(categorySlug).then((reviews) => {
      if (!cancelled) {
        setLoadedChunk({ categorySlug, reviews });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [categorySlug]);

  if (!comparison) {
    return <NotFoundPage path={`/vs/${slug}`} />;
  }

  const cachedReviews = getCachedCategoryReviews(comparison.categorySlug);
  const categoryReviews =
    cachedReviews ??
    (loadedChunk?.categorySlug === comparison.categorySlug ? loadedChunk.reviews : undefined);

  const fullA = categoryReviews
    ? getReviewBySlugFrom(comparison.productASlug, categoryReviews)
    : undefined;
  const fullB = categoryReviews
    ? getReviewBySlugFrom(comparison.productBSlug, categoryReviews)
    : undefined;

  if (fullA && fullB) {
    return (
      <VersusPageView
        comparison={comparison}
        productA={fullA}
        productB={fullB}
      />
    );
  }

  // Instant summary-backed shell while the single category chunk downloads on cold navigation
  const summaryA = getReviewBySlugFrom(comparison.productASlug, REVIEW_SUMMARIES);
  const summaryB = getReviewBySlugFrom(comparison.productBSlug, REVIEW_SUMMARIES);
  if (!summaryA || !summaryB) {
    return <NotFoundPage path={`/vs/${slug}`} />;
  }

  const category = getCategoryBySlug(comparison.categorySlug, CATEGORIES);
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    ...(category ? [{ name: category.name, path: `/category/${category.slug}` }] : []),
    { name: comparison.shortTitle, path: `/vs/${comparison.slug}` },
  ];

  return (
    <>
      <SEOHead
        title={comparison.seoTitle}
        description={comparison.metaDescription}
        canonicalPath={`/vs/${comparison.slug}`}
        ogType="article"
        image={summaryA.image}
        imageAlt={`${comparison.h1} — side-by-side comparison on Shoppingey.com`}
      />
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Breadcrumbs items={breadcrumbs} className="mb-5" />
        <section className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-6 sm:p-8 mb-6">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
            <Scale className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{category?.name ?? 'Department'} Head-to-Head Comparison</span>
          </p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827] dark:text-[#F3F4F6]">
            {comparison.h1}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#4B5563] dark:text-[#9CA3AF] max-w-3xl">
            {comparison.verdictSummary}
          </p>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[summaryA, summaryB].map((item) => (
            <article
              key={item.slug}
              className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-5 sm:p-6 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B] mb-3">
                  {resolveBestForLabel(item)}
                </p>
                <div className="border border-[#E5E7EB] dark:border-[#283442] rounded-lg overflow-hidden bg-white dark:bg-[#18222D]">
                  <ProductImage
                    src={item.image}
                    alt={item.imageAlt}
                    priority={true}
                    sizes="(max-width: 768px) 92vw, 480px"
                  />
                </div>
                <h2 className="mt-4 text-lg font-bold text-[#111827] dark:text-[#F3F4F6]">
                  {item.productName}
                </h2>
                <div className="mt-2">
                  <StarRating rating={item.rating} scoreOutOf10={item.scoreOutOf10} size="sm" />
                </div>
                <p className="mt-3 text-sm text-[#374151] dark:text-[#D1D5DB]">{item.quickVerdict}</p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#E5E7EB] dark:border-[#283442] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <AmazonAffiliateButton asin={item.asin} productName={item.productName} align="left" />
                  <CompareToggleButton slug={item.slug} productName={item.productName} size="sm" />
                </div>
                <Link
                  to={`/review/${item.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] underline"
                >
                  <span>Read full review</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </section>
      </div>
    </>
  );
};
