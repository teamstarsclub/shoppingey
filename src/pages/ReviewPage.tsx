import React from 'react';
import { REVIEWS } from '../data/reviews';
import { getReviewBySlugFrom } from '../utils/catalogCore';
import { NotFoundPage } from './NotFoundPage';
import { ReviewPageView } from './ReviewPageView';

export interface ReviewPageProps {
  slug: string;
}

export const ReviewPage: React.FC<ReviewPageProps> = ({ slug }) => {
  const review = getReviewBySlugFrom(slug, REVIEWS);
  if (!review) {
    return <NotFoundPage path={`/review/${slug}`} />;
  }

  return (
    <ReviewPageView
      review={review}
      sameCategoryReviews={REVIEWS}
      allCatalogSummaries={REVIEWS}
    />
  );
};
