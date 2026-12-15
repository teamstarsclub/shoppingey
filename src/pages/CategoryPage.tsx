import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowRight, Check, ChevronDown, HelpCircle, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, type PriceTier } from '../data/catalogMeta';
import { REVIEW_SUMMARIES } from '../data/reviewsSummary.generated';
import {
  buildBreadcrumbJsonLd,
  buildCategoryCollectionJsonLd,
  buildCategoryFaqJsonLd,
  buildCategorySeoTitle,
  buildUpdatedFilterSearch,
  formatDisplayDate,
  getBuyingSubGuidesByCategory,
  getCategoryBuyingGuide,
  getCategoryBySlug,
  getCategoryReviewCountFrom,
  getCategoryTierCounts,
  getReviewsByCategoryFrom,
  getVersusComparisonsByCategory,
  parseCatalogFilterParams,
  resolveBestForLabel,
  resolveCatalogRobotsDirective,
  selectCategoryWinners,
  sortReviews,
  type SortOption,
  type TierFilter,
} from '../utils/catalogCore';
import { AdSlot } from '../components/AdSlot';
import { AmazonAffiliateButton } from '../components/AmazonAffiliateButton';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CategoryWinnersGrid } from '../components/CategoryWinnersGrid';
import { CompareToggleButton } from '../components/CompareTray';
import { ComparisonTable } from '../components/ComparisonTable';
import { Link } from '../components/Link';
import { ProductImage } from '../components/ProductImage';
import { ResponsivePicture } from '../components/ResponsivePicture';
import { SchemaMarkup } from '../components/SchemaMarkup';
import { SEOHead } from '../components/SEOHead';
import { StarRating } from '../components/StarRating';
import { NotFoundPage } from './NotFoundPage';

export interface CategoryPageProps {
  slug: string;
}

const PRICE_TIERS: Array<'all' | PriceTier> = ['all', 'Budget-Friendly', 'Mid-Range', 'Premium'];

export const CategoryPage: React.FC<CategoryPageProps> = ({ slug }) => {
  const category = getCategoryBySlug(slug, CATEGORIES);
  const initialFilterState =
    typeof window !== 'undefined'
      ? parseCatalogFilterParams(window.location.search, CATEGORIES)
      : { tier: 'all' as TierFilter, sort: 'rating' as SortOption, dept: 'all' as const };
  const [sortBy, setSortBy] = useState<SortOption>(initialFilterState.sort);
  const [tierFilter, setTierFilter] = useState<TierFilter>(initialFilterState.tier);
  const prevSlugRef = useRef(slug);

  useEffect(() => {
    if (prevSlugRef.current !== slug) {
      prevSlugRef.current = slug;
      const synced =
        typeof window !== 'undefined'
          ? parseCatalogFilterParams(window.location.search, CATEGORIES)
          : { tier: 'all' as TierFilter, sort: 'rating' as SortOption, dept: 'all' as const };
      setSortBy(synced.sort);
      setTierFilter(synced.tier);
    }
  }, [slug]);

  const syncFilterToUrl = useCallback(
    (updates: Partial<{ tier: TierFilter; sort: SortOption }>) => {
      if (typeof window === 'undefined') return;
      const nextSearch = buildUpdatedFilterSearch(window.location.search, updates);
      const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`;
      const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (nextUrl !== currentUrl) {
        window.history.replaceState({}, '', nextUrl);
      }
    },
    []
  );

  const handleTierChange = (tier: TierFilter) => {
    setTierFilter(tier);
    syncFilterToUrl({ tier });
  };

  const handleSortChange = (sort: SortOption) => {
    setSortBy(sort);
    syncFilterToUrl({ sort });
  };

  if (!category) {
    return <NotFoundPage path={`/category/${slug}`} />;
  }

  const allCategoryReviews = getReviewsByCategoryFrom(category.slug, REVIEW_SUMMARIES);
  const categorySubGuides = getBuyingSubGuidesByCategory(category.slug);
  const categoryVersus = getVersusComparisonsByCategory(category.slug);
  const categoryWinners = selectCategoryWinners(allCategoryReviews);
  const buyingGuide = getCategoryBuyingGuide(category.slug);
  const categoryFaqSchema = buildCategoryFaqJsonLd(category);
  const tierCounts = getCategoryTierCounts(allCategoryReviews);
  const filteredReviews = allCategoryReviews.filter(
    (rev) => tierFilter === 'all' || rev.priceTier === tierFilter
  );
  const displayedReviews = sortReviews(filteredReviews, sortBy);
  const otherCategories = CATEGORIES.filter((c) => c.slug !== category.slug);

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: category.name, path: `/category/${category.slug}` },
  ];

  const schemas = [
    buildCategoryCollectionJsonLd(category, allCategoryReviews),
    buildBreadcrumbJsonLd(breadcrumbs),
    ...(categoryFaqSchema ? [categoryFaqSchema] : []),
  ];

  return (
    <>
      <SEOHead
        title={buildCategorySeoTitle(category.name)}
        description={category.metaDescription}
        canonicalPath={`/category/${category.slug}`}
        ogType="website"
        image={category.featuredImage}
        imageAlt={`Top tested ${category.name} Amazon picks on Shoppingey.com`}
        robots={resolveCatalogRobotsDirective({ tier: tierFilter, sort: sortBy })}
      />
      <SchemaMarkup id={`category-${category.slug}`} schemas={schemas} />

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Breadcrumb Navigation */}
        <Breadcrumbs items={breadcrumbs} className="mb-5" />

        {/* Category Hero Header */}
        <section className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-6 sm:p-8 mb-6">
          <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
            Department Buying Guide · {allCategoryReviews.length}{' '}
            {allCategoryReviews.length === 1 ? 'Tested Review' : 'Tested Reviews'}
          </p>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827] dark:text-[#F3F4F6]">
            Best {category.name} Reviews on Amazon (2026)
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#4B5563] dark:text-[#9CA3AF] max-w-3xl">
            {category.seoIntro}
          </p>
        </section>

        {/* Focused Niche Buying Sub-Guides in This Department */}
        {categorySubGuides.length > 0 && (
          <section
            data-testid="category-subguides"
            aria-labelledby="category-subguides-heading"
            className="mb-8"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2
                id="category-subguides-heading"
                className="text-sm font-bold uppercase tracking-wider text-[#4B5563] dark:text-[#9CA3AF]"
              >
                Focused {category.name} Buying Guides
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categorySubGuides.map((subGuide) => (
                <Link
                  key={subGuide.slug}
                  to={`/guide/${subGuide.slug}`}
                  className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-5 hover:border-[#F59E0B] dark:hover:border-[#F59E0B] hover:shadow-sm transition-all flex items-center justify-between gap-4 group"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                      Buying Guide · {subGuide.reviewSlugs.length} Tested Picks
                    </p>
                    <h3 className="mt-1 text-base font-bold text-[#111827] dark:text-[#F3F4F6] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] transition-colors">
                      {subGuide.h1}
                    </h3>
                    <p className="mt-1 text-xs text-[#4B5563] dark:text-[#9CA3AF] line-clamp-2">
                      {subGuide.metaDescription}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] shrink-0" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Head-to-Head Matchup Comparisons in This Department */}
        {categoryVersus.length > 0 && (
          <section
            data-testid="category-versus"
            aria-labelledby="category-versus-heading"
            className="mb-8"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2
                id="category-versus-heading"
                className="text-sm font-bold uppercase tracking-wider text-[#4B5563] dark:text-[#9CA3AF]"
              >
                Head-to-Head {category.name} Comparisons
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categoryVersus.map((vsItem) => (
                <Link
                  key={vsItem.slug}
                  to={`/vs/${vsItem.slug}`}
                  className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-5 hover:border-[#F59E0B] dark:hover:border-[#F59E0B] hover:shadow-sm transition-all flex items-center justify-between gap-4 group"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                      Head-to-Head Duel
                    </p>
                    <h3 className="mt-1 text-base font-bold text-[#111827] dark:text-[#F3F4F6] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] transition-colors">
                      {vsItem.h1}
                    </h3>
                    <p className="mt-1 text-xs text-[#4B5563] dark:text-[#9CA3AF] line-clamp-2">
                      {vsItem.metaDescription}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] shrink-0" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Above-the-Fold Top-3 Winner Showcase (Best Overall, Best Value, Premium Pick) */}
        <CategoryWinnersGrid
          categoryName={category.name}
          winners={categoryWinners}
          className="mb-8"
        />

        {/* Scalable Filter & Sort Toolbar */}
        <section
          id="all-department-reviews"
          aria-label="Filter and sort reviews"
          className="scroll-mt-28 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg px-4 py-3 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] dark:text-[#9CA3AF] mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              Price Tier:
            </span>
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F3F4F6] dark:bg-[#0B1117] rounded-md">
              {PRICE_TIERS.map((tier) => {
                const active = tierFilter === tier;
                const count = tierCounts[tier];
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => handleTierChange(tier)}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                      active
                        ? 'bg-white dark:bg-[#1F2937] text-[#111827] dark:text-[#F3F4F6] shadow-xs font-semibold'
                        : 'text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6]'
                    }`}
                  >
                    {tier === 'all' ? `All Tiers (${count})` : `${tier} (${count})`}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-3">
            <span className="text-xs text-[#4B5563] dark:text-[#9CA3AF] tabular-nums">
              Showing {displayedReviews.length} of {allCategoryReviews.length}
            </span>
            <div className="flex items-center gap-2">
              <label htmlFor="category-sort-select" className="text-xs font-semibold text-[#4B5563] dark:text-[#9CA3AF]">
                Sort by:
              </label>
              <select
                id="category-sort-select"
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value as SortOption)}
                className="text-xs font-medium text-[#111827] dark:text-[#F3F4F6] bg-[#F9FAFB] dark:bg-[#18222D] border border-[#E5E7EB] dark:border-[#283442] rounded-md px-2.5 py-1.5 cursor-pointer hover:border-[#D1D5DB] dark:hover:border-[#3A4A5C]"
              >
                <option value="rating">Highest Rated</option>
                <option value="newest">Newest Updated</option>
                <option value="price-asc">Price Tier: Budget to Premium</option>
                <option value="price-desc">Price Tier: Premium to Budget</option>
              </select>
            </div>
          </div>
        </section>

        {/* Ad Slot #4: High-Intent Category Top Responsive Banner */}
        <AdSlot
          slotNumber={4}
          routeKey={`${category.slug}-${tierFilter}`}
          className="mb-6"
        />

        {/* Quick Side-by-Side Comparison Table (Top 5) */}
        {displayedReviews.length >= 2 && (
          <ComparisonTable
            sectionId="category-comparison"
            title={`Quick Comparison: Top ${Math.min(5, displayedReviews.length)} ${category.name} Picks`}
            subtitle={`Compare Shoppingey lab scores, awards, price tiers, and top specs side-by-side before diving into full reviews.`}
            items={displayedReviews}
            maxItems={5}
            className="mb-6"
          />
        )}

        {/* Product Review Listing Cards */}
        {displayedReviews.length === 0 ? (
          <div className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-10 text-center">
            <p className="text-base font-semibold text-[#111827] dark:text-[#F3F4F6]">
              No {tierFilter} reviews published in {category.name} yet.
            </p>
            <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] mt-1">
              Reset the Price Tier filter to view our tested flagship pick in this department.
            </p>
            <button
              type="button"
              onClick={() => handleTierChange('all')}
              className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#131921] hover:bg-[#232F3E] dark:bg-[#F59E0B] dark:text-[#131921] dark:hover:bg-[#D97706] rounded-md transition-colors cursor-pointer"
            >
              Show All {category.name} Reviews
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {displayedReviews.map((review, idx) => (
              <React.Fragment key={review.slug}>
                <article
                  className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12"
                >
                {/* Product Image Column */}
                <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#F3F4F6] dark:border-[#283442] flex flex-col justify-between bg-white dark:bg-[#131B24] p-4">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold text-[#B45309] dark:text-[#F59E0B]">{review.editorialBadge}</span>
                    <span className="font-mono font-semibold text-[#111827] dark:text-[#F3F4F6] tabular-nums">
                      Score {review.scoreOutOf10.toFixed(1)}/10
                    </span>
                  </div>
                  <Link
                    to={`/review/${review.slug}`}
                    aria-label={`Read full review of ${review.productName}`}
                    className="block group"
                  >
                    <ProductImage
                      src={review.image}
                      alt={review.imageAlt}
                      priority={false}
                      className="group-hover:scale-[1.03]"
                    />
                  </Link>
                  <p className="mt-2 text-[11px] text-[#4B5563] dark:text-[#9CA3AF] text-center">
                    Updated <time dateTime={review.lastUpdated}>{formatDisplayDate(review.lastUpdated)}</time> · By {review.author.name}
                  </p>
                </div>

                {/* Details, Specs Preview & Pros/Cons Snapshot */}
                <div className="lg:col-span-5 p-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#F3F4F6] dark:border-[#283442]">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                      <span>{category.name}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#111827] dark:text-[#F3F4F6]">{review.priceTier}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#B45309] dark:text-[#F59E0B]">{resolveBestForLabel(review)}</span>
                    </div>

                    <h2 className="mt-1.5 text-xl font-bold text-[#111827] dark:text-[#F3F4F6] leading-snug">
                      <Link
                        to={`/review/${review.slug}`}
                        className="hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors"
                      >
                        {review.productName}
                      </Link>
                    </h2>

                    <div className="mt-2">
                      <StarRating
                        rating={review.rating}
                        scoreOutOf10={review.scoreOutOf10}
                        size="md"
                      />
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#374151] dark:text-[#D1D5DB]">
                      {review.quickVerdict}
                    </p>

                    {/* Key Specs Preview */}
                    <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 pt-3 border-t border-[#F3F4F6] dark:border-[#283442] text-xs">
                      {review.specs.slice(0, 4).map((spec) => (
                        <div key={spec.label}>
                          <dt className="text-[#4B5563] dark:text-[#9CA3AF]">{spec.label}</dt>
                          <dd className="font-semibold text-[#111827] dark:text-[#F3F4F6] mt-0.5">{spec.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  {/* Mini Pros / Cons Snapshot */}
                  <div className="mt-5 pt-4 border-t border-[#F3F4F6] dark:border-[#283442] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="font-bold text-[#065F46] dark:text-[#34D399] mb-1.5">What We Liked</p>
                      <ul className="space-y-1 text-[#374151] dark:text-[#D1D5DB]">
                        {review.pros.slice(0, 2).map((pro, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <Check className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{pro}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="font-bold text-[#991B1B] dark:text-[#F87171] mb-1.5">Worth Knowing</p>
                      <ul className="space-y-1 text-[#374151] dark:text-[#D1D5DB]">
                        {review.cons.slice(0, 2).map((con, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <X className="w-3.5 h-3.5 text-[#DC2626] dark:text-[#F87171] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{con}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Right Conversion Box */}
                <div className="lg:col-span-3 p-6 bg-[#FAFAFA] dark:bg-[#18222D] flex flex-col justify-center gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#4B5563] dark:text-[#9CA3AF]">Shoppingey Verdict</p>
                    <p className="text-2xl font-extrabold text-[#111827] dark:text-[#F3F4F6] tabular-nums">
                      {review.scoreOutOf10.toFixed(1)}
                      <span className="text-sm font-normal text-[#4B5563] dark:text-[#9CA3AF]"> / 10</span>
                    </p>
                    <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                      Price Tier: <strong className="text-[#111827] dark:text-[#F3F4F6]">{review.priceTier}</strong>
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Link
                      to={`/review/${review.slug}`}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#131921] hover:bg-[#232F3E] dark:bg-[#F59E0B] dark:text-[#131921] dark:hover:bg-[#D97706] rounded-md transition-colors whitespace-nowrap"
                    >
                      <span>Read Full Review</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>

                    <CompareToggleButton
                      slug={review.slug}
                      productName={review.productName}
                      size="md"
                      className="w-full"
                    />
                  </div>

                  <AmazonAffiliateButton asin={review.asin} productName={review.productName} align="left" />
                </div>
              </article>
                {(idx === 2 || (displayedReviews.length <= 3 && idx === displayedReviews.length - 1)) && (
                  <AdSlot
                    slotNumber={5}
                    routeKey={`${category.slug}-${tierFilter}-${sortBy}`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Ad Slot #6: Category Bottom Display Ad below product listings */}
        <AdSlot
          slotNumber={6}
          routeKey={`${category.slug}-bottom-${tierFilter}`}
          className="mt-8"
        />

        {/* Department Buying Guide & Buyer FAQs (matching FAQPage JSON-LD) */}
        {buyingGuide && (
          <section
            id="category-buying-guide"
            aria-labelledby="category-buying-guide-heading"
            className="mt-10 space-y-6"
          >
            <div className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#E5E7EB] dark:border-[#283442]">
                <div>
                  <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                    {category.name} Buying Guide
                  </p>
                  <h2
                    id="category-buying-guide-heading"
                    className="text-lg sm:text-xl font-bold text-[#111827] dark:text-[#F3F4F6] mt-0.5"
                  >
                    {buyingGuide.heading}
                  </h2>
                </div>
                <Link
                  to="/how-we-review"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] underline whitespace-nowrap shrink-0"
                >
                  <span>Our 5-point testing rubric</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF] max-w-3xl">
                {buyingGuide.intro}
              </p>

              <ol className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                {buyingGuide.tips.map((tip, idx) => (
                  <li
                    key={tip.title}
                    className="p-4 rounded-lg bg-[#F9FAFB] dark:bg-[#18222D] border border-[#E5E7EB] dark:border-[#283442]"
                  >
                    <span className="font-mono text-xs font-bold text-[#B45309] dark:text-[#F59E0B] tabular-nums">
                      0{idx + 1}.
                    </span>
                    <h3 className="mt-1 text-sm font-bold text-[#111827] dark:text-[#F3F4F6] leading-snug">
                      {tip.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                      {tip.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            <div
              id="category-faqs"
              className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-6 sm:p-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                    <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Department FAQ</span>
                  </p>
                  <h2 className="text-lg sm:text-xl font-bold text-[#111827] dark:text-[#F3F4F6] mt-0.5">
                    {category.name} Buying Questions Answered
                  </h2>
                </div>
                <a
                  href="#category-winners"
                  className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B] hover:underline whitespace-nowrap"
                >
                  Jump to Top 3 Winners
                </a>
              </div>

              <div className="divide-y divide-[#E5E7EB] dark:divide-[#283442] border-t border-b border-[#E5E7EB] dark:border-[#283442]">
                {buyingGuide.faqs.map((faq, idx) => (
                  <details key={faq.question} className="group py-4" open={idx === 0}>
                    <summary className="flex items-center justify-between gap-4 cursor-pointer text-[15px] font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors">
                      <span>{faq.question}</span>
                      <ChevronDown
                        className="w-4 h-4 text-[#6B7280] dark:text-[#9CA3AF] shrink-0 faq-chevron transition-transform duration-200"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF] pr-6">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* More Categories to Explore (Internal Crawlability Strip) */}
        <section
          aria-labelledby="more-categories-heading"
          className="mt-12 pt-8 border-t border-[#E5E7EB] dark:border-[#283442]"
        >
          <h2
            id="more-categories-heading"
            className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6] mb-4"
          >
            More Categories to Explore
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {otherCategories.map((other) => {
              const count = getCategoryReviewCountFrom(other.slug, REVIEW_SUMMARIES);
              return (
                <Link
                  key={other.slug}
                  to={`/category/${other.slug}`}
                  className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-4 flex items-center gap-3.5 hover:border-[#D1D5DB] dark:hover:border-[#3A4A5C] hover:shadow-sm transition-all group"
                >
                  <ResponsivePicture
                    src={other.featuredImage}
                    alt={other.name}
                    width={64}
                    height={48}
                    sizes="64px"
                    className="w-16 h-12 object-contain bg-white dark:bg-[#F3F4F6] border border-[#F3F4F6] dark:border-[#283442] rounded p-0.5 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#111827] dark:text-[#F3F4F6] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] transition-colors truncate">
                      {other.name}
                    </p>
                    <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] mt-0.5 tabular-nums">
                      {count} {count === 1 ? 'Review' : 'Reviews'}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#111827] dark:group-hover:text-[#F3F4F6] shrink-0" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
};
