import React from 'react';
import { REVIEWS } from '../data/reviews';
import { getReviewBySlugFrom, getVersusComparisonBySlug } from '../utils/catalogCore';
import { NotFoundPage } from './NotFoundPage';
import { VersusPageView } from './VersusPageView';

export interface VersusPageProps {
  slug: string;
}

export const VersusPage: React.FC<VersusPageProps> = ({ slug }) => {
  const comparison = getVersusComparisonBySlug(slug);
  if (!comparison) {
    return <NotFoundPage path={`/vs/${slug}`} />;
  }

  const productA = getReviewBySlugFrom(comparison.productASlug, REVIEWS);
  const productB = getReviewBySlugFrom(comparison.productBSlug, REVIEWS);
  if (!productA || !productB) {
    return <NotFoundPage path={`/vs/${slug}`} />;
  }

  return (
    <VersusPageView
      comparison={comparison}
      productA={productA}
      productB={productB}
    />
  );
};
