import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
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
  buildReviewSeoTitle,
  formatDisplayDate,
  getAuthorFragmentId,
  getCategoryBySlug,
  getReviewBySlugFrom,
} from '../utils/catalogCore';
import { AmazonAffiliateButton } from '../components/AmazonAffiliateButton';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CompareToggleButton } from '../components/CompareTray';
import { Link } from '../components/Link';
import { ProductImage } from '../components/ProductImage';
import { SEOHead } from '../components/SEOHead';
import { StarRating } from '../components/StarRating';
import { NotFoundPage } from './NotFoundPage';
import { ReviewPageView } from './ReviewPageView';

export interface ReviewPageClientProps {
  slug: string;
}

export const ReviewPageClient: React.FC<ReviewPageClientProps> = ({ slug }) => {
  const summary = getReviewBySlugFrom(slug, REVIEW_SUMMARIES);
  const categorySlug = summary?.categorySlug;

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

  if (!summary) {
    return <NotFoundPage path={`/review/${slug}`} />;
  }

  const cachedReviews = getCachedCategoryReviews(summary.categorySlug);
  const categoryReviews =
    cachedReviews ??
    (loadedChunk?.categorySlug === summary.categorySlug ? loadedChunk.reviews : undefined);

  const fullReview = categoryReviews
    ? getReviewBySlugFrom(slug, categoryReviews)
    : undefined;

  if (fullReview && categoryReviews) {
    return (
      <ReviewPageView
        review={fullReview}
        sameCategoryReviews={categoryReviews}
        allCatalogSummaries={REVIEW_SUMMARIES}
      />
    );
  }

  // Instant summary-backed shell while the single category chunk (~45 KB gz) downloads on cold client navigation
  const category = getCategoryBySlug(summary.categorySlug, CATEGORIES);
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    ...(category ? [{ name: category.name, path: `/category/${category.slug}` }] : []),
    { name: summary.productName, path: `/review/${summary.slug}` },
  ];

  return (
    <>
      <SEOHead
        title={buildReviewSeoTitle(summary.productName, summary.reviewTitle)}
        description={summary.quickVerdict}
        canonicalPath={`/review/${summary.slug}`}
        ogType="article"
        image={summary.image}
        imageAlt={summary.imageAlt}
      />
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 sm:py-7 pb-12">
        <Breadcrumbs items={breadcrumbs} className="mb-4" />
        <section className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-5 sm:p-7 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 flex flex-col gap-3">
            <div className="border border-[#E5E7EB] dark:border-[#283442] rounded-lg overflow-hidden bg-white dark:bg-[#18222D]">
              <ProductImage src={summary.image} alt={summary.imageAlt} priority={true} />
            </div>
          </div>
          <div className="lg:col-span-7 flex flex-col">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827] dark:text-[#F3F4F6] leading-[1.2]">
              {summary.reviewTitle}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
              <span>
                By{' '}
                <Link
                  to={`/about#${getAuthorFragmentId(summary.author.name)}`}
                  className="font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] underline"
                >
                  {summary.author.name}
                </Link>
              </span>
              <span aria-hidden="true">·</span>
              <span>Updated {formatDisplayDate(summary.lastUpdated)}</span>
              <span aria-hidden="true">·</span>
              <span>Price Tier: {summary.priceTier}</span>
            </div>
            <div className="mt-3 pb-4 border-b border-[#F3F4F6] dark:border-[#283442]">
              <StarRating rating={summary.rating} scoreOutOf10={summary.scoreOutOf10} size="md" />
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-[#1F2937] dark:text-[#E5E7EB] font-medium">
              {summary.quickVerdict}
            </p>
            <ul className="mt-5 space-y-2 text-sm text-[#374151] dark:text-[#D1D5DB]">
              {summary.highlights.map((highlight, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-5 border-t border-[#E5E7EB] dark:border-[#283442] flex flex-wrap items-center justify-between gap-4">
              <AmazonAffiliateButton asin={summary.asin} productName={summary.productName} align="left" />
              <CompareToggleButton slug={summary.slug} productName={summary.productName} size="sm" />
            </div>
          </div>
        </section>
      </div>
    </>
  );
};
