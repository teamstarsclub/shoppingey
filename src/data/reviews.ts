/**
 * ============================================================================
 * SHOPPINGEY.COM — FULL CATALOG BARREL (SSR, Pre-Renderer & Test Entry)
 * ============================================================================
 * Client components & non-review routes should import lightweight metadata from
 * `./catalogMeta` and `./reviewsSummary.generated` instead of this full barrel
 * so per-category review chunks stay code-split from the initial bundle.
 * ============================================================================
 */

import {
  CATEGORIES,
  SITE_CONFIG,
  toReviewSummary,
  type Category,
  type CategorySlug,
  type CompanionRecommendation,
  type CriteriaScores,
  type DimensionsSummary,
  type EditorialBadge,
  type PriceTier,
  type ProductFaq,
  type ProductReview,
  type ProductSpec,
  type ReviewInlineLink,
  type ReviewSection,
  type ReviewSummary,
  type SameCategoryCrossLink,
  type SameCategoryCrossLinkOptions,
} from './catalogMeta';
import {
  buildSameCategoryCrossLinkMapFrom,
  getSameCategoryCrossLinksFrom,
} from '../utils/catalogCore';
import { STARTER_HOME_TECH_REVIEW } from './reviews/starterHomeTech';
import { HOME_TECH_EXTRA_REVIEWS } from './reviews/homeTech';
import { HOME_ELECTRONICS_REVIEWS } from './reviews/homeElectronics';
import { STARTER_HOME_KITCHEN_REVIEW } from './reviews/starterHomeKitchen';
import { HOME_KITCHEN_EXTRA_REVIEWS } from './reviews/homeKitchen';
import { STARTER_HOME_DECOR_REVIEW } from './reviews/starterHomeDecor';
import { HOME_DECOR_EXTRA_REVIEWS } from './reviews/homeDecor';
import { STARTER_TOOLS_REVIEW } from './reviews/starterTools';
import { TOOLS_EXTRA_REVIEWS } from './reviews/tools';
import { STARTER_GARDENING_REVIEW } from './reviews/starterGardeningGadgets';
import { GARDENING_GADGETS_EXTRA_REVIEWS } from './reviews/gardeningGadgets';

export {
  CATEGORIES,
  SITE_CONFIG,
  toReviewSummary,
  type Category,
  type CategorySlug,
  type CompanionRecommendation,
  type CriteriaScores,
  type DimensionsSummary,
  type EditorialBadge,
  type PriceTier,
  type ProductFaq,
  type ProductReview,
  type ProductSpec,
  type ReviewInlineLink,
  type ReviewSection,
  type ReviewSummary,
  type SameCategoryCrossLink,
  type SameCategoryCrossLinkOptions,
};

export const REVIEWS: ProductReview[] = [
  STARTER_HOME_TECH_REVIEW,
  STARTER_HOME_KITCHEN_REVIEW,
  STARTER_HOME_DECOR_REVIEW,
  STARTER_TOOLS_REVIEW,
  STARTER_GARDENING_REVIEW,
  ...HOME_TECH_EXTRA_REVIEWS,
  ...HOME_ELECTRONICS_REVIEWS,
  ...HOME_KITCHEN_EXTRA_REVIEWS,
  ...HOME_DECOR_EXTRA_REVIEWS,
  ...TOOLS_EXTRA_REVIEWS,
  ...GARDENING_GADGETS_EXTRA_REVIEWS,
];

export function getSameCategoryCrossLinks(
  review: ProductReview,
  allReviews: readonly ProductReview[] = REVIEWS,
  options: SameCategoryCrossLinkOptions = {}
): SameCategoryCrossLink[] {
  return getSameCategoryCrossLinksFrom(review, allReviews, options);
}

export function buildSameCategoryCrossLinkMap(
  allReviews: readonly ProductReview[] = REVIEWS,
  minLinks = 3
): Map<string, SameCategoryCrossLink[]> {
  return buildSameCategoryCrossLinkMapFrom(allReviews, minLinks);
}
