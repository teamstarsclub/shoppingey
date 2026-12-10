import type { CategorySlug, ProductReview } from './catalogMeta';

const categoryPromiseCache = new Map<CategorySlug, Promise<ProductReview[]>>();
const resolvedCategoryCache = new Map<CategorySlug, ProductReview[]>();

export function getCachedCategoryReviews(
  categorySlug: CategorySlug
): ProductReview[] | undefined {
  return resolvedCategoryCache.get(categorySlug);
}

export function loadCategoryReviews(categorySlug: CategorySlug): Promise<ProductReview[]> {
  const cachedPromise = categoryPromiseCache.get(categorySlug);
  if (cachedPromise) {
    return cachedPromise;
  }

  let promise: Promise<ProductReview[]>;
  switch (categorySlug) {
    case 'home-tech':
      promise = Promise.all([
        import('./reviews/starterHomeTech'),
        import('./reviews/homeTech'),
      ]).then(([starter, extra]) => [
        starter.STARTER_HOME_TECH_REVIEW,
        ...extra.HOME_TECH_EXTRA_REVIEWS,
      ]);
      break;
    case 'home-electronics':
      promise = import('./reviews/homeElectronics').then(
        (mod) => mod.HOME_ELECTRONICS_REVIEWS
      );
      break;
    case 'home-kitchen':
      promise = Promise.all([
        import('./reviews/starterHomeKitchen'),
        import('./reviews/homeKitchen'),
      ]).then(([starter, extra]) => [
        starter.STARTER_HOME_KITCHEN_REVIEW,
        ...extra.HOME_KITCHEN_EXTRA_REVIEWS,
      ]);
      break;
    case 'home-decor':
      promise = Promise.all([
        import('./reviews/starterHomeDecor'),
        import('./reviews/homeDecor'),
      ]).then(([starter, extra]) => [
        starter.STARTER_HOME_DECOR_REVIEW,
        ...extra.HOME_DECOR_EXTRA_REVIEWS,
      ]);
      break;
    case 'tools':
      promise = Promise.all([
        import('./reviews/starterTools'),
        import('./reviews/tools'),
      ]).then(([starter, extra]) => [
        starter.STARTER_TOOLS_REVIEW,
        ...extra.TOOLS_EXTRA_REVIEWS,
      ]);
      break;
    case 'gardening-gadgets':
      promise = Promise.all([
        import('./reviews/starterGardeningGadgets'),
        import('./reviews/gardeningGadgets'),
      ]).then(([starter, extra]) => [
        starter.STARTER_GARDENING_REVIEW,
        ...extra.GARDENING_GADGETS_EXTRA_REVIEWS,
      ]);
      break;
  }

  const tracked = promise.then((reviews) => {
    resolvedCategoryCache.set(categorySlug, reviews);
    return reviews;
  });

  categoryPromiseCache.set(categorySlug, tracked);
  return tracked;
}
