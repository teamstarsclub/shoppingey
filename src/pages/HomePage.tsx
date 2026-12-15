import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Lamp,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  Sprout,
  Tv,
  Utensils,
  Wrench,
} from 'lucide-react';
import {
  CATEGORIES,
  SITE_CONFIG,
  type Category,
  type CategorySlug,
  type PriceTier,
} from '../data/catalogMeta';
import { REVIEW_SUMMARIES } from '../data/reviewsSummary.generated';
import {
  buildHomePageJsonLdFrom,
  buildUpdatedFilterSearch,
  BUYING_SUBGUIDES,
  formatMonthYear,
  getCategoryBySlug,
  getCategoryReviewCountFrom,
  getCategoryTierCounts,
  getLatestReviewIsoDateFrom,
  getReviewsByCategoryFrom,
  HOME_META_DESCRIPTION,
  HOME_SEO_TITLE,
  parseCatalogFilterParams,
  resolveCatalogRobotsDirective,
  searchReviews,
  sortReviews,
  VERSUS_COMPARISONS,
  type SortOption,
  type TierFilter,
} from '../utils/catalogCore';
import { AdSlot } from '../components/AdSlot';
import { POPULAR_BUYER_QUERIES } from '../components/Header';
import { Link } from '../components/Link';
import { ResponsivePicture } from '../components/ResponsivePicture';
import { ReviewCard } from '../components/ReviewCard';
import { SchemaMarkup } from '../components/SchemaMarkup';
import { SEOHead } from '../components/SEOHead';

export interface HomePageProps {
  initialQuery?: string;
}

function CategoryIcon({ name }: { name: Category['iconName'] }) {
  const cls = 'w-4 h-4 text-[#D97706] dark:text-[#F59E0B] shrink-0';
  switch (name) {
    case 'cpu':
      return <Cpu className={cls} aria-hidden="true" />;
    case 'tv':
      return <Tv className={cls} aria-hidden="true" />;
    case 'utensils':
      return <Utensils className={cls} aria-hidden="true" />;
    case 'lamp':
      return <Lamp className={cls} aria-hidden="true" />;
    case 'wrench':
      return <Wrench className={cls} aria-hidden="true" />;
    case 'sprout':
      return <Sprout className={cls} aria-hidden="true" />;
  }
}

const INITIAL_BATCH_SIZE = 9;
const LOAD_BATCH_SIZE = 9;
const PRICE_TIERS: Array<'all' | PriceTier> = ['all', 'Budget-Friendly', 'Mid-Range', 'Premium'];

export const HomePage: React.FC<HomePageProps> = ({ initialQuery }) => {
  const initialFilterState =
    typeof window !== 'undefined'
      ? parseCatalogFilterParams(window.location.search, CATEGORIES)
      : { tier: 'all' as TierFilter, sort: 'rating' as SortOption, dept: 'all' as 'all' | CategorySlug };

  const [selectedDepartment, setSelectedDepartment] = useState<'all' | CategorySlug>(
    initialFilterState.dept
  );
  const [tierFilter, setTierFilter] = useState<TierFilter>(initialFilterState.tier);
  const [sortBy, setSortBy] = useState<SortOption>(initialFilterState.sort);
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_BATCH_SIZE);
  const loadMoreSentinelRef = useRef<HTMLDivElement | null>(null);
  const prevQueryRef = useRef<string | undefined>(initialQuery);

  useEffect(() => {
    if (prevQueryRef.current !== initialQuery) {
      prevQueryRef.current = initialQuery;
      const synced =
        typeof window !== 'undefined'
          ? parseCatalogFilterParams(window.location.search, CATEGORIES)
          : { tier: 'all' as TierFilter, sort: 'rating' as SortOption, dept: 'all' as 'all' | CategorySlug };
      setSelectedDepartment(synced.dept);
      setTierFilter(synced.tier);
      setSortBy(synced.sort);
    }
  }, [initialQuery]);

  const updateUrlFilters = useCallback(
    (updates: Partial<{ tier: TierFilter; sort: SortOption; dept: 'all' | CategorySlug }>) => {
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

  const handleDepartmentChange = (dept: 'all' | CategorySlug) => {
    setSelectedDepartment(dept);
    updateUrlFilters({ dept });
  };

  const handleTierChange = (tier: TierFilter) => {
    setTierFilter(tier);
    updateUrlFilters({ tier });
  };

  const handleSortChange = (sort: SortOption) => {
    setSortBy(sort);
    updateUrlFilters({ sort });
  };

  const filteredByContext = initialQuery
    ? searchReviews(REVIEW_SUMMARIES, initialQuery, 'all')
    : selectedDepartment === 'all'
      ? REVIEW_SUMMARIES
      : getReviewsByCategoryFrom(selectedDepartment, REVIEW_SUMMARIES);

  const tierCounts = getCategoryTierCounts(filteredByContext);
  const filteredByTier = filteredByContext.filter(
    (rev) => tierFilter === 'all' || rev.priceTier === tierFilter
  );

  const orderedReviews = sortReviews(filteredByTier, sortBy);
  const totalReviewsCount = orderedReviews.length;
  const clampedVisibleCount = Math.min(visibleCount, totalReviewsCount);
  const visibleReviews = orderedReviews.slice(0, clampedVisibleCount);
  const hasMoreReviews = clampedVisibleCount < totalReviewsCount;

  useEffect(() => {
    setVisibleCount(INITIAL_BATCH_SIZE);
  }, [selectedDepartment, tierFilter, sortBy, initialQuery]);

  const loadNextBatch = useCallback(() => {
    setVisibleCount((prev) =>
      prev >= totalReviewsCount ? prev : Math.min(prev + LOAD_BATCH_SIZE, totalReviewsCount)
    );
  }, [totalReviewsCount]);

  useEffect(() => {
    if (!hasMoreReviews || typeof window === 'undefined') {
      return;
    }

    const sentinel = loadMoreSentinelRef.current;
    if (!sentinel) {
      return;
    }

    const THRESHOLD_PX = 450;

    const isSentinelNearViewport = () => {
      const rect = sentinel.getBoundingClientRect();
      return rect.top <= window.innerHeight + THRESHOLD_PX;
    };

    const rafId = window.requestAnimationFrame(() => {
      if (isSentinelNearViewport()) {
        loadNextBatch();
      }
    });

    const handleScroll = () => {
      if (isSentinelNearViewport()) {
        loadNextBatch();
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            loadNextBatch();
          }
        },
        { rootMargin: `${THRESHOLD_PX}px 0px` }
      );
      observer.observe(sentinel);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      observer?.disconnect();
    };
  }, [hasMoreReviews, clampedVisibleCount, loadNextBatch]);

  const selectedCategoryObj =
    selectedDepartment === 'all'
      ? undefined
      : CATEGORIES.find((c) => c.slug === selectedDepartment);

  const browseCategoriesSection = (
    <section aria-labelledby="browse-categories-heading">
      <div className="flex items-end justify-between gap-4 mb-5">
        <div>
          <h2
            id="browse-categories-heading"
            className="text-xl sm:text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F3F4F6]"
          >
            Browse by Category
          </h2>
          <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] mt-1">
            Explore hands-on buying guides across all six Shoppingey.com departments.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CATEGORIES.map((category, idx) => {
          const count = getCategoryReviewCountFrom(category.slug, REVIEW_SUMMARIES);
          const isAboveFold = !initialQuery && idx < 3;
          return (
            <Link
              key={category.slug}
              to={`/category/${category.slug}`}
              className="group bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#D1D5DB] dark:hover:border-[#3A4A5C]"
            >
              <div className="aspect-[4/3] w-full bg-[#F8F9FA] dark:bg-[#F3F4F6] border-b border-[#F3F4F6] dark:border-[#283442] flex items-center justify-center p-3 overflow-hidden">
                <ResponsivePicture
                  src={category.featuredImage}
                  alt={`${category.name} featured product`}
                  width={400}
                  height={300}
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 420px"
                  loading={isAboveFold ? 'eager' : 'lazy'}
                  decoding={isAboveFold ? 'sync' : 'async'}
                  fetchPriority={!initialQuery && idx === 0 ? 'high' : 'auto'}
                  className="w-full h-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[15px] font-bold text-[#111827] dark:text-[#F3F4F6] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] transition-colors">
                    <CategoryIcon name={category.iconName} />
                    <span>{category.name}</span>
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF] flex-1">
                  {category.shortDescription}
                </p>
                <div className="mt-3 pt-2.5 border-t border-[#F3F4F6] dark:border-[#283442] flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#4B5563] dark:text-[#9CA3AF] tabular-nums">
                    {count} {count === 1 ? 'Review' : 'Reviews'}
                  </span>
                  <span className="text-[#111827] dark:text-[#F3F4F6] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] inline-flex items-center gap-1 transition-colors">
                    Explore
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );

  const featuredReviewsSection = (
    <section id="featured-reviews" aria-labelledby="featured-reviews-heading" className="scroll-mt-24">
      {!initialQuery ? (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
          <div>
            <h2
              id="featured-reviews-heading"
              className="text-xl sm:text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F3F4F6]"
            >
              {selectedCategoryObj
                ? `${selectedCategoryObj.name} — Top Tested Reviews`
                : 'Latest Featured Reviews'}
            </h2>
            <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] mt-1">
              {selectedCategoryObj
                ? `All ${filteredByContext.length} lab-tested ${selectedCategoryObj.name} picks${
                    tierFilter !== 'all' ? ` (${orderedReviews.length} in ${tierFilter})` : ''
                  }, sorted to match your buying priorities.`
                : `Our highest-rated Amazon picks across all ${CATEGORIES.length} departments (${REVIEW_SUMMARIES.length} full reviews).`}
            </p>
          </div>
          {selectedCategoryObj && (
            <Link
              to={`/category/${selectedCategoryObj.slug}`}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#B45309] dark:text-[#F59E0B] hover:underline whitespace-nowrap"
            >
              <span>Open {selectedCategoryObj.name} Hub</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      ) : (
        <h2 id="featured-reviews-heading" className="sr-only">
          Matching Tested Product Reviews
        </h2>
      )}

      {/* Department Filter Strip (Clean Marketplace Tabs) */}
      {!initialQuery && (
        <div
          role="tablist"
          aria-label="Filter featured reviews by department"
          className="mb-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedDepartment === 'all'}
            onClick={() => handleDepartmentChange('all')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md border whitespace-nowrap transition-colors cursor-pointer ${
              selectedDepartment === 'all'
                ? 'bg-[#131921] text-white border-[#131921] dark:bg-[#F59E0B] dark:text-[#131921] dark:border-[#F59E0B]'
                : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#D1D5DB] hover:text-[#111827] dark:bg-[#131B24] dark:text-[#D1D5DB] dark:border-[#283442] dark:hover:border-[#3A4A5C] dark:hover:text-[#F3F4F6]'
            }`}
          >
            All Departments ({REVIEW_SUMMARIES.length})
          </button>
          {CATEGORIES.map((category) => {
            const count = getCategoryReviewCountFrom(category.slug, REVIEW_SUMMARIES);
            const isSelected = selectedDepartment === category.slug;
            return (
              <button
                key={category.slug}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleDepartmentChange(category.slug)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md border whitespace-nowrap transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#131921] text-white border-[#131921] dark:bg-[#F59E0B] dark:text-[#131921] dark:border-[#F59E0B]'
                    : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#D1D5DB] hover:text-[#111827] dark:bg-[#131B24] dark:text-[#D1D5DB] dark:border-[#283442] dark:hover:border-[#3A4A5C] dark:hover:text-[#F3F4F6]'
                }`}
              >
                {category.name} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Price Tier Filter & Sort Controls */}
      {filteredByContext.length > 0 && (
        <div
          aria-label="Filter by price tier and sort reviews"
          className="mb-6 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3"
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
              Showing {visibleReviews.length} of {orderedReviews.length}
            </span>
            <div className="flex items-center gap-2">
              <label htmlFor="home-sort-select" className="text-xs font-semibold text-[#4B5563] dark:text-[#9CA3AF]">
                Sort by:
              </label>
              <select
                id="home-sort-select"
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
        </div>
      )}

      {visibleReviews.length === 0 ? (
        <div className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-8 sm:p-10 text-center space-y-4">
          {filteredByContext.length > 0 ? (
            <>
              <div>
                <p className="text-base font-semibold text-[#111827] dark:text-[#F3F4F6]">
                  No {tierFilter} picks matched this selection
                </p>
                <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] mt-1">
                  Reset the Price Tier filter to view all {filteredByContext.length} tested picks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleTierChange('all')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#131921] hover:bg-[#232F3E] dark:bg-[#F59E0B] dark:text-[#131921] dark:hover:bg-[#D97706] rounded-md transition-colors cursor-pointer"
              >
                Reset Price Tier Filter
              </button>
            </>
          ) : (
            <>
              <div>
                <p className="text-base font-semibold text-[#111827] dark:text-[#F3F4F6]">
                  No reviews found matching &ldquo;{initialQuery}&rdquo;
                </p>
                <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] mt-1">
                  Try one of our popular buyer-intent searches below or browse all six departments.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {POPULAR_BUYER_QUERIES.map((popular) => (
                  <Link
                    key={popular}
                    to={`/?q=${encodeURIComponent(popular)}`}
                    className="px-3 py-1.5 text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] bg-[#F3F4F6] dark:bg-[#18222D] hover:bg-[#FEF3C7] dark:hover:bg-[#F59E0B]/20 hover:text-[#92400E] dark:hover:text-[#FDE68A] border border-[#E5E7EB] dark:border-[#283442] rounded-md transition-colors"
                  >
                    {popular}
                  </Link>
                ))}
              </div>
              <div>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#131921] hover:bg-[#232F3E] dark:bg-[#F59E0B] dark:text-[#131921] dark:hover:bg-[#D97706] rounded-md transition-colors"
                >
                  View All Featured Reviews
                </Link>
              </div>
            </>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleReviews.map((review) => (
              <ReviewCard key={review.slug} review={review} />
            ))}
          </div>

          {hasMoreReviews ? (
            <div
              ref={loadMoreSentinelRef}
              aria-live="polite"
              className="mt-8 flex items-center justify-center py-2 text-xs font-medium text-[#4B5563] dark:text-[#9CA3AF] tabular-nums"
            >
              Showing {visibleReviews.length} of {orderedReviews.length} tested reviews — scroll down to load more
            </div>
          ) : (
            orderedReviews.length > INITIAL_BATCH_SIZE && (
              <div className="mt-8 flex items-center justify-center py-2 text-xs text-[#4B5563] dark:text-[#9CA3AF] tabular-nums">
                Showing all {orderedReviews.length} tested reviews
              </div>
            )
          )}
        </>
      )}
    </section>
  );

  return (
    <>
      <SEOHead
        title={
          initialQuery
            ? `Search: ${initialQuery} | Shoppingey.com`
            : HOME_SEO_TITLE
        }
        description={HOME_META_DESCRIPTION}
        canonicalPath="/"
        ogType="website"
        image={REVIEW_SUMMARIES[1]?.image ?? REVIEW_SUMMARIES[0].image}
        imageAlt="Shoppingey.com independent Amazon product reviews and buying guides"
        robots={resolveCatalogRobotsDirective({
          query: initialQuery,
          tier: tierFilter,
          sort: sortBy,
          dept: selectedDepartment,
        })}
      />
      <SchemaMarkup
        id={initialQuery ? 'home-search' : 'home'}
        schemas={initialQuery ? [] : buildHomePageJsonLdFrom(REVIEW_SUMMARIES)}
      />

      {initialQuery ? (
        /* Compact Search-First Header when landing via /?q=... */
        <section className="bg-white dark:bg-[#131B24] border-b border-[#E5E7EB] dark:border-[#283442]">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#B45309] dark:text-[#F59E0B]">
                Catalog Search · {REVIEW_SUMMARIES.length} Lab-Tested Reviews
              </p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827] dark:text-[#F3F4F6]">
                Search Results for &ldquo;{initialQuery}&rdquo;
              </h1>
              <p className="mt-1.5 text-sm text-[#4B5563] dark:text-[#9CA3AF]">
                Found {filteredByContext.length} tested review{filteredByContext.length === 1 ? '' : 's'} matching your query.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-semibold shrink-0">
              <a
                href="#browse-categories-heading"
                className="text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6] transition-colors whitespace-nowrap"
              >
                Browse departments
              </a>
              <Link
                to="/"
                className="text-[#B45309] dark:text-[#F59E0B] hover:underline whitespace-nowrap"
              >
                Clear search filter
              </Link>
            </div>
          </div>
        </section>
      ) : (
        /* Compact Trust Hero Strip */
        <section className="bg-white dark:bg-[#131B24] border-b border-[#E5E7EB] dark:border-[#283442]">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 md:py-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-[#B45309] dark:text-[#F59E0B]">
                Independent Product Testing · Updated{' '}
                <time dateTime={getLatestReviewIsoDateFrom(REVIEW_SUMMARIES)}>
                  {formatMonthYear(getLatestReviewIsoDateFrom(REVIEW_SUMMARIES))}
                </time>
              </p>
              <h1 className="mt-2 text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight text-[#111827] dark:text-[#F3F4F6] leading-[1.18]">
                Honest Amazon Product Reviews — Tested, Compared &amp; Organized by Department
              </h1>
              <p className="mt-3 text-[15px] leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                We buy, bench-test, and live with everyday home, kitchen, workshop, and garden
                products so you skip sponsored hype and pick gear that lasts.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <a
                  href="#featured-reviews"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#131921] hover:bg-[#232F3E] dark:bg-[#F59E0B] dark:text-[#131921] dark:hover:bg-[#D97706] rounded-md transition-colors"
                >
                  <span>Browse Top-Rated Picks</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <Link
                  to="/how-we-review"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#111827] dark:text-[#F3F4F6] bg-[#F3F4F6] dark:bg-[#18222D] hover:bg-[#E5E7EB] dark:hover:bg-[#232F3E] border border-[#E5E7EB] dark:border-[#283442] rounded-md transition-colors"
                >
                  <span>Our 5-Point Testing Process</span>
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-6 lg:gap-8 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#F3F4F6] dark:border-[#283442] text-sm">
              <div>
                <p className="text-xl font-extrabold text-[#111827] dark:text-[#F3F4F6] tabular-nums">
                  {REVIEW_SUMMARIES.length}
                </p>
                <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF]">Tested Reviews</p>
              </div>
              <div className="h-8 w-px bg-[#E5E7EB] dark:bg-[#283442] hidden sm:block" aria-hidden="true" />
              <div>
                <p className="text-xl font-extrabold text-[#111827] dark:text-[#F3F4F6] tabular-nums">
                  {CATEGORIES.length}
                </p>
                <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF]">Core Departments</p>
              </div>
              <div className="h-8 w-px bg-[#E5E7EB] dark:bg-[#283442] hidden sm:block" aria-hidden="true" />
              <div>
                <p className="text-xl font-extrabold text-[#111827] dark:text-[#F3F4F6] tabular-nums">100%</p>
                <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF]">Editorial Independence</p>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-10 space-y-14">
        {initialQuery ? (
          <>
            {/* Search Results First Above the Fold */}
            {featuredReviewsSection}

            <AdSlot
              slotNumber={2}
              routeKey={`home-top-q-${initialQuery}`}
            />

            {browseCategoriesSection}

            <AdSlot
              slotNumber={1}
              routeKey={`home-q-${initialQuery}`}
            />

            <AdSlot
              slotNumber={3}
              routeKey={`q-${initialQuery}`}
            />
          </>
        ) : (
          <>
            {/* Ad Slot #2: Above-the-fold Top Leaderboard above Browse by Category */}
            <AdSlot
              slotNumber={2}
              routeKey="home-top-above-categories"
            />

            {/* Section 1: Browse by Category — 6-Card Visual Grid */}
            {browseCategoriesSection}

            {/* Ad Slot #1 (LIVE 7534528283): Below Browse by Category */}
            <AdSlot
              slotNumber={1}
              routeKey="home-browse-categories"
            />

            {/* Section 2: Latest Featured Reviews Product Grid */}
            {featuredReviewsSection}

            {/* Ad Slot #3: Mid-Content Display Ad below Latest Featured Reviews */}
            <AdSlot
              slotNumber={3}
              routeKey={`${selectedDepartment}-${tierFilter}-${sortBy}`}
            />

            {/* Section 2b: Buying Guides & Head-to-Head Matchups Directory (Depth-1 Crawlability) */}
            <section
              id="guides-and-matchups"
              aria-labelledby="guides-and-matchups-heading"
              className="scroll-mt-24 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-6 sm:p-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-[#E5E7EB] dark:border-[#283442]">
                <div>
                  <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                    Curated Research &amp; Side-by-Side Comparisons
                  </p>
                  <h2
                    id="guides-and-matchups-heading"
                    className="text-xl sm:text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F3F4F6] mt-0.5"
                  >
                    Focused Buying Guides &amp; Head-to-Head Matchups
                  </h2>
                </div>
                <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] tabular-nums">
                  {BUYING_SUBGUIDES.length} Buying Guides · {VERSUS_COMPARISONS.length} Head-to-Head Duels
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column: 12 Focused Buying Guides */}
                <div data-testid="home-buying-guides">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#4B5563] dark:text-[#9CA3AF] mb-3">
                    Buying Sub-Guides ({BUYING_SUBGUIDES.length})
                  </h3>
                  <ul className="divide-y divide-[#F3F4F6] dark:divide-[#283442] border-t border-b border-[#F3F4F6] dark:border-[#283442]">
                    {BUYING_SUBGUIDES.map((guide) => {
                      const cat = getCategoryBySlug(guide.categorySlug, CATEGORIES);
                      return (
                        <li key={guide.slug}>
                          <Link
                            to={`/guide/${guide.slug}`}
                            className="py-2.5 flex items-center justify-between gap-3 group"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#111827] dark:text-[#F3F4F6] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] transition-colors truncate">
                                {guide.shortLabel}
                              </p>
                              <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                                {cat?.name} · {guide.reviewSlugs.length} Tested Picks
                              </p>
                            </div>
                            <ArrowRight
                              className="w-3.5 h-3.5 text-[#9CA3AF] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] shrink-0 transition-colors"
                              aria-hidden="true"
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Right Column: 12 Head-to-Head Versus Matchups */}
                <div data-testid="home-versus-guides">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#4B5563] dark:text-[#9CA3AF] mb-3">
                    Head-to-Head Matchups ({VERSUS_COMPARISONS.length})
                  </h3>
                  <ul className="divide-y divide-[#F3F4F6] dark:divide-[#283442] border-t border-b border-[#F3F4F6] dark:border-[#283442]">
                    {VERSUS_COMPARISONS.map((vsItem) => {
                      const cat = getCategoryBySlug(vsItem.categorySlug, CATEGORIES);
                      return (
                        <li key={vsItem.slug}>
                          <Link
                            to={`/vs/${vsItem.slug}`}
                            className="py-2.5 flex items-center justify-between gap-3 group"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#111827] dark:text-[#F3F4F6] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] transition-colors truncate">
                                {vsItem.shortTitle}
                              </p>
                              <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                                {cat?.name} · Lab Score Duel
                              </p>
                            </div>
                            <ArrowRight
                              className="w-3.5 h-3.5 text-[#9CA3AF] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] shrink-0 transition-colors"
                              aria-hidden="true"
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </section>
          </>
        )}

        {/* Section 3: Why Trust Shoppingey.com (E-E-A-T 3-Column Trust Section) */}
        <section
          aria-labelledby="why-trust-heading"
          className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-6 sm:p-8 lg:p-10"
        >
          <div className="max-w-2xl mb-8">
            <h2
              id="why-trust-heading"
              className="text-xl sm:text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F3F4F6]"
            >
              Why Trust {SITE_CONFIG.name}
            </h2>
            <p className="text-sm text-[#4B5563] dark:text-[#9CA3AF] mt-1.5 leading-relaxed">
              We built Shoppingey.com to deliver clear, unvarnished product verdicts with zero
              sponsored placements and zero inflated star ratings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2.5">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#FEF3C7] dark:bg-[#F59E0B]/15 text-[#B45309] dark:text-[#F59E0B]">
                <Scale className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-[#111827] dark:text-[#F3F4F6]">Independent Research</h3>
              <p className="text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                Brands cannot buy a recommendation or preview our scores before publication. Every
                review includes genuine drawbacks alongside strengths so you know when to skip a
                product too.
              </p>
              <Link
                to="/about"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] pt-1"
              >
                <span>About our editorial team</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="space-y-2.5">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#FEF3C7] dark:bg-[#F59E0B]/15 text-[#B45309] dark:text-[#F59E0B]">
                <FlaskConical className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-[#111827] dark:text-[#F3F4F6]">Transparent Testing Criteria</h3>
              <p className="text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                Every reviewed item is graded on our consistent 5-point rubric—Build Quality,
                Performance, Value, Ease of Use, and Long-Term Durability—using measurable home
                and workshop benchmarks.
              </p>
              <Link
                to="/how-we-review"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] pt-1"
              >
                <span>See our 5-point testing process</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="space-y-2.5">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#FEF3C7] dark:bg-[#F59E0B]/15 text-[#B45309] dark:text-[#F59E0B]">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-[#111827] dark:text-[#F3F4F6]">Reader-Supported Disclosure</h3>
              <p className="text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                Shoppingey.com is reader-supported. When you click through our Amazon links and make
                a qualifying purchase, we may earn a small affiliate commission at no extra cost to
                you.
              </p>
              <Link
                to="/affiliate-disclosure"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] pt-1"
              >
                <span>Read full FTC &amp; Associates disclosure</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-[#F3F4F6] dark:border-[#283442] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#34D399]" aria-hidden="true" />
              Zero static hardcoded prices—always check live Amazon availability
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#34D399]" aria-hidden="true" />
              Regularly audited for discontinued models and updated firmware
            </span>
          </div>
        </section>
      </div>
    </>
  );
};
