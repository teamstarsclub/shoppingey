import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { ProductReview, ReviewSummary } from '../data/catalogMeta';
import { getCategoryBySlug, resolveBestForLabel } from '../utils/catalogCore';
import { AmazonAffiliateButton } from './AmazonAffiliateButton';
import { CompareToggleButton } from './CompareTray';
import { Link } from './Link';
import { ProductImage } from './ProductImage';
import { StarRating } from './StarRating';

export interface ReviewCardProps {
  review: ProductReview | ReviewSummary;
}

/**
 * Storefront-grade Product Review Card used on Homepage & grids.
 * Keeps metadata crisp and scannable with uniform 4:3 imagery and aligned CTAs.
 */
export const ReviewCard: React.FC<ReviewCardProps> = ({ review }) => {
  const category = getCategoryBySlug(review.categorySlug);

  return (
    <article className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Studio Image Container */}
      <Link
        to={`/review/${review.slug}`}
        className="block border-b border-[#F3F4F6] dark:border-[#283442] group"
        aria-label={`Read full review of ${review.productName}`}
      >
        <ProductImage
          src={review.image}
          alt={review.imageAlt}
          className="group-hover:scale-[1.03]"
        />
      </Link>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col">
        {/* Quiet Editorial Metadata Line (No pill clutter) */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
          <span className="font-semibold text-[#B45309] dark:text-[#F59E0B]">{review.editorialBadge}</span>
          <span aria-hidden="true">·</span>
          {category && (
            <Link
              to={`/category/${category.slug}`}
              className="hover:text-[#111827] dark:hover:text-white hover:underline transition-colors"
            >
              {category.name}
            </Link>
          )}
          <span aria-hidden="true">·</span>
          <span>{review.priceTier}</span>
        </div>

        {/* Product Title */}
        <h3 className="mt-2 text-[17px] font-bold leading-snug text-[#111827] dark:text-[#F3F4F6]">
          <Link
            to={`/review/${review.slug}`}
            className="hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors"
          >
            {review.productName}
          </Link>
        </h3>

        {/* Rating & Lab Score */}
        <div className="mt-2">
          <StarRating rating={review.rating} scoreOutOf10={review.scoreOutOf10} />
        </div>

        {/* Plain-text Use-Case Highlight */}
        <p className="mt-2 text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
          {resolveBestForLabel(review)}
        </p>

        {/* 3 Quick Scannable Highlights */}
        <ul className="mt-3.5 space-y-1.5 text-[13px] leading-snug text-[#374151] dark:text-[#D1D5DB] flex-1">
          {review.highlights.slice(0, 3).map((item, index) => (
            <li key={index} className="flex items-start gap-2">
              <Check className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {/* Actions Footer */}
        <div className="mt-5 pt-4 border-t border-[#F3F4F6] dark:border-[#283442] flex flex-col gap-3">
          <div className="flex items-stretch gap-2">
            <Link
              to={`/review/${review.slug}`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-[13px] font-semibold text-[#111827] dark:text-[#F3F4F6] bg-[#F3F4F6] dark:bg-[#1F2937] hover:bg-[#E5E7EB] dark:hover:bg-[#283442] rounded-md transition-colors whitespace-nowrap"
            >
              <span>Read Full Review</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <CompareToggleButton slug={review.slug} productName={review.productName} />
          </div>

          <AmazonAffiliateButton asin={review.asin} productName={review.productName} align="center" />
        </div>
      </div>
    </article>
  );
};
