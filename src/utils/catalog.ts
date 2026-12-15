import {
  buildSameCategoryCrossLinkMap,
  CATEGORIES,
  getSameCategoryCrossLinks,
  REVIEWS,
  type Category,
  type CategorySlug,
  type ProductReview,
  type SameCategoryCrossLink,
  type SameCategoryCrossLinkOptions,
} from '../data/reviews';
import {
  AMAZON_SEARCH_QUERIES,
  buildAboutTeamJsonLd,
  buildBreadcrumbJsonLd,
  buildBuyerFitSummary,
  buildBuyingGuideCollectionJsonLd,
  buildBuyingGuideFaqJsonLd,
  buildCategoryCollectionJsonLd,
  buildCategoryFaqJsonLd,
  buildCategorySeoTitle,
  buildFaqJsonLd,
  buildHomePageJsonLdFrom,
  buildLabBenchmarkSummary,
  buildProductReviewJsonLdFrom,
  buildReviewSeoTitle,
  buildReviewSocialMeta,
  buildSchemaGraphJsonLd,
  buildSitewideJsonLd,
  buildVersusFaqJsonLd,
  buildVersusPageJsonLd,
  buildWebPageJsonLd,
  buildUpdatedFilterSearch,
  BUYING_SUBGUIDES,
  CATEGORY_BUYING_GUIDES,
  CATEGORY_TEST_PROTOCOLS,
  containsStaticDollarPrice,
  extractMeasuredObservationsFromReview,
  formatDisplayDate,
  formatMonthYear,
  getAmazonAffiliateUrlCore,
  getAuthorFragmentId,
  getBuyingSubGuideBySlug,
  getBuyingSubGuidesByCategory,
  getBuyingSubGuidesForReview,
  getCategoryBuyingGuide,
  getCategoryBySlug,
  getCategoryReviewCountFrom,
  getCategoryTierCounts,
  getCompanionReviewsFrom,
  getEditorialTeamProfiles,
  getLatestReviewIsoDateFrom,
  getReviewBySlugFrom,
  getReviewsByCategoryFrom,
  getVersusComparisonBySlug,
  getVersusComparisonsByCategory,
  getVersusComparisonsForReview,
  hasActiveCatalogFilters,
  HOME_META_DESCRIPTION,
  HOME_SEO_TITLE,
  parseCatalogFilterParams,
  resolveAmazonSearchQueryCore,
  resolveBestForLabel,
  resolveCatalogRobotsDirective,
  resolveSubGuideReviews,
  searchReviews,
  selectCategoryWinners,
  serializeJsonLd,
  sortReviews,
  suggestReviewsForMissingPath,
  VERSUS_COMPARISONS,
  type BenchmarkStanding,
  type BreadcrumbItem,
  type BuyerFitSummary,
  type BuyingSubGuide,
  type CatalogFilterState,
  type CatalogReviewLike,
  type CategoryBuyingGuide,
  type CategoryBuyingTip,
  type CategoryWinner,
  type CategoryWinnerSlot,
  type EditorialTeamProfile,
  type LabBenchmarkCriterion,
  type LabBenchmarkSummary,
  type LabMeasuredObservation,
  type MissingPathRecoveryResult,
  type ResolvedCompanion,
  type ReviewSocialMeta,
  type SortOption,
  type TierFilter,
  type VersusComparison,
} from './catalogCore';

export {
  AMAZON_SEARCH_QUERIES,
  buildAboutTeamJsonLd,
  buildBreadcrumbJsonLd,
  buildBuyerFitSummary,
  buildBuyingGuideCollectionJsonLd,
  buildBuyingGuideFaqJsonLd,
  buildCategoryCollectionJsonLd,
  buildCategoryFaqJsonLd,
  buildCategorySeoTitle,
  buildFaqJsonLd,
  buildLabBenchmarkSummary,
  buildReviewSeoTitle,
  buildReviewSocialMeta,
  buildSameCategoryCrossLinkMap,
  buildSchemaGraphJsonLd,
  buildSitewideJsonLd,
  buildVersusFaqJsonLd,
  buildVersusPageJsonLd,
  buildWebPageJsonLd,
  BUYING_SUBGUIDES,
  CATEGORY_BUYING_GUIDES,
  CATEGORY_TEST_PROTOCOLS,
  containsStaticDollarPrice,
  extractMeasuredObservationsFromReview,
  formatDisplayDate,
  formatMonthYear,
  getAuthorFragmentId,
  getBuyingSubGuideBySlug,
  getBuyingSubGuidesByCategory,
  getBuyingSubGuidesForReview,
  getCategoryBuyingGuide,
  getCategoryBySlug,
  getCategoryTierCounts,
  getEditorialTeamProfiles,
  getLatestReviewIsoDateFrom,
  getSameCategoryCrossLinks,
  getVersusComparisonBySlug,
  getVersusComparisonsByCategory,
  getVersusComparisonsForReview,
  hasActiveCatalogFilters,
  HOME_META_DESCRIPTION,
  HOME_SEO_TITLE,
  buildUpdatedFilterSearch,
  parseCatalogFilterParams,
  resolveBestForLabel,
  resolveCatalogRobotsDirective,
  resolveSubGuideReviews,
  searchReviews,
  selectCategoryWinners,
  serializeJsonLd,
  sortReviews,
  suggestReviewsForMissingPath,
  VERSUS_COMPARISONS,
  type BenchmarkStanding,
  type BreadcrumbItem,
  type BuyerFitSummary,
  type BuyingSubGuide,
  type CatalogFilterState,
  type CatalogReviewLike,
  type CategoryBuyingGuide,
  type CategoryBuyingTip,
  type CategoryWinner,
  type CategoryWinnerSlot,
  type EditorialTeamProfile,
  type LabBenchmarkCriterion,
  type LabBenchmarkSummary,
  type LabMeasuredObservation,
  type MissingPathRecoveryResult,
  type ResolvedCompanion,
  type ReviewSocialMeta,
  type SameCategoryCrossLink,
  type SameCategoryCrossLinkOptions,
  type SortOption,
  type TierFilter,
  type VersusComparison,
};

export function resolveAmazonSearchQuery(asin: string, productName?: string): string {
  return resolveAmazonSearchQueryCore(asin, productName, REVIEWS);
}

export function getAmazonAffiliateUrl(asin: string, productName?: string): string {
  return getAmazonAffiliateUrlCore(asin, productName, REVIEWS);
}

export function getReviewBySlug(
  slug: string,
  reviews: readonly ProductReview[] = REVIEWS
): ProductReview | undefined {
  return getReviewBySlugFrom(slug, reviews);
}

export function getReviewsByCategory(
  categorySlug: CategorySlug | string,
  reviews: readonly ProductReview[] = REVIEWS
): ProductReview[] {
  return getReviewsByCategoryFrom(categorySlug, reviews);
}

export function getCategoryReviewCount(
  categorySlug: CategorySlug,
  reviews: readonly CatalogReviewLike[] = REVIEWS
): number {
  return getCategoryReviewCountFrom(categorySlug, reviews);
}

export function getCompanionReviews(
  review: ProductReview,
  reviews: readonly ProductReview[] = REVIEWS,
  categories: readonly Category[] = CATEGORIES
): ResolvedCompanion<ProductReview>[] {
  return getCompanionReviewsFrom(review, reviews, categories);
}

export function getLatestReviewIsoDate(
  reviews: readonly CatalogReviewLike[] = REVIEWS
): string {
  return getLatestReviewIsoDateFrom(reviews);
}

export function buildHomePageJsonLd(): Record<string, unknown>[] {
  return buildHomePageJsonLdFrom(REVIEWS);
}

export function buildProductReviewJsonLd(
  review: ProductReview,
  category?: Category
): Record<string, unknown> {
  return buildProductReviewJsonLdFrom(review, category, REVIEWS, REVIEWS);
}
