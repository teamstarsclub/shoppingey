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
  buildProductReviewJsonLdFrom,
  buildReviewSeoTitle,
  buildReviewSocialMeta,
  buildSchemaGraphJsonLd,
  buildSitewideJsonLd,
  buildWebPageJsonLd,
  buildUpdatedFilterSearch,
  BUYING_SUBGUIDES,
  CATEGORY_BUYING_GUIDES,
  containsStaticDollarPrice,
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
  hasActiveCatalogFilters,
  HOME_META_DESCRIPTION,
  HOME_SEO_TITLE,
  parseCatalogFilterParams,
  resolveAmazonSearchQueryCore,
  resolveCatalogRobotsDirective,
  resolveSubGuideReviews,
  searchReviews,
  selectCategoryWinners,
  serializeJsonLd,
  sortReviews,
  suggestReviewsForMissingPath,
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
  type MissingPathRecoveryResult,
  type ResolvedCompanion,
  type ReviewSocialMeta,
  type SortOption,
  type TierFilter,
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
  buildReviewSeoTitle,
  buildReviewSocialMeta,
  buildSameCategoryCrossLinkMap,
  buildSchemaGraphJsonLd,
  buildSitewideJsonLd,
  buildWebPageJsonLd,
  BUYING_SUBGUIDES,
  CATEGORY_BUYING_GUIDES,
  containsStaticDollarPrice,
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
  getSameCategoryCrossLinks,
  hasActiveCatalogFilters,
  HOME_META_DESCRIPTION,
  HOME_SEO_TITLE,
  buildUpdatedFilterSearch,
  parseCatalogFilterParams,
  resolveCatalogRobotsDirective,
  resolveSubGuideReviews,
  searchReviews,
  selectCategoryWinners,
  serializeJsonLd,
  sortReviews,
  suggestReviewsForMissingPath,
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
  type MissingPathRecoveryResult,
  type ResolvedCompanion,
  type ReviewSocialMeta,
  type SameCategoryCrossLink,
  type SameCategoryCrossLinkOptions,
  type SortOption,
  type TierFilter,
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
