import React from 'react';
import { ArrowRight, Award, Check, ShieldCheck, Sparkles } from 'lucide-react';
import type { CategoryWinner, CategoryWinnerSlot } from '../utils/catalogCore';
import { AmazonAffiliateButton } from './AmazonAffiliateButton';
import { CompareToggleButton } from './CompareTray';
import { Link } from './Link';
import { ProductImage } from './ProductImage';
import { StarRating } from './StarRating';

export interface CategoryWinnersGridProps {
  categoryName: string;
  winners: CategoryWinner[];
  className?: string;
}

function WinnerSlotIcon({ slot }: { slot: CategoryWinnerSlot }) {
  const cls = 'w-4 h-4 text-[#B45309] dark:text-[#F59E0B] shrink-0';
  switch (slot) {
    case 'overall':
      return <Award className={cls} aria-hidden="true" />;
    case 'value':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'premium':
      return <ShieldCheck className={cls} aria-hidden="true" />;
  }
}

/**
 * Above-the-fold Top-3 Winner Showcase (Best Overall, Best Value, Premium Pick)
 * for Category Hubs so commercial-intent shoppers can compare top winners immediately.
 */
export const CategoryWinnersGrid: React.FC<CategoryWinnersGridProps> = ({
  categoryName,
  winners,
  className = '',
}) => {
  if (winners.length === 0) {
    return null;
  }

  return (
    <section
      id="category-winners"
      aria-labelledby="category-winners-heading"
      className={className}
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
        <div>
          <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
            Editor Shortlist · Top Tested Winners
          </p>
          <h2
            id="category-winners-heading"
            className="text-lg sm:text-xl font-bold text-[#111827] dark:text-[#F3F4F6] mt-0.5"
          >
            Our Top {categoryName} Picks at a Glance
          </h2>
        </div>
        <a
          href="#all-department-reviews"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors whitespace-nowrap"
        >
          <span>Jump to full catalog</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {winners.map((winner, idx) => {
          const { review } = winner;
          const isOverall = winner.slot === 'overall';
          const topHighlight = review.highlights[0];

          return (
            <div
              key={`${winner.slot}-${review.slug}`}
              data-winner-slot={winner.slot}
              className={`bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg overflow-hidden flex flex-col transition-shadow hover:shadow-md ${
                isOverall ? 'border-t-2 border-t-[#F59E0B]' : ''
              }`}
            >
              {/* Clean Editorial Winner Header */}
              <div className="px-4 py-3 bg-[#FAFAFA] dark:bg-[#18222D] border-b border-[#E5E7EB] dark:border-[#283442] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <WinnerSlotIcon slot={winner.slot} />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-[#F59E0B]">
                      {winner.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF] mt-0.5 truncate">
                    {winner.subtitle}
                  </p>
                </div>
                <span className="font-mono text-xs font-bold text-[#111827] dark:text-[#F3F4F6] shrink-0 tabular-nums">
                  {review.scoreOutOf10.toFixed(1)}/10
                </span>
              </div>

              {/* 4:3 Studio Photo (First card carries high-priority LCP) */}
              <Link
                to={`/review/${review.slug}`}
                aria-label={`Read full review of ${review.productName}`}
                className="block border-b border-[#F3F4F6] dark:border-[#283442] group"
              >
                <ProductImage
                  src={review.image}
                  alt={review.imageAlt}
                  priority={idx === 0}
                  sizes="(max-width: 768px) 92vw, 410px"
                  className="group-hover:scale-[1.03]"
                />
              </Link>

              {/* Details & Aligned Conversion Footer */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col">
                <p className="text-[11px] font-medium text-[#4B5563] dark:text-[#9CA3AF]">
                  {review.priceTier} · {review.editorialBadge}
                </p>

                <h3 className="mt-1 text-base font-bold text-[#111827] dark:text-[#F3F4F6] leading-snug">
                  <Link
                    to={`/review/${review.slug}`}
                    className="hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors"
                  >
                    {review.productName}
                  </Link>
                </h3>

                <div className="mt-2">
                  <StarRating rating={review.rating} scoreOutOf10={review.scoreOutOf10} size="sm" />
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-[#374151] dark:text-[#D1D5DB] line-clamp-2">
                  {review.quickVerdict}
                </p>

                {topHighlight && (
                  <p className="mt-2.5 text-[11px] leading-snug text-[#4B5563] dark:text-[#9CA3AF] flex items-start gap-1.5 flex-1">
                    <Check className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="line-clamp-2">{topHighlight}</span>
                  </p>
                )}

                <div className="mt-4 pt-3.5 border-t border-[#F3F4F6] dark:border-[#283442] flex flex-col gap-2.5">
                  <div className="flex items-stretch gap-2">
                    <Link
                      to={`/review/${review.slug}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] bg-[#F3F4F6] dark:bg-[#1F2937] hover:bg-[#E5E7EB] dark:hover:bg-[#283442] rounded-md transition-colors whitespace-nowrap"
                    >
                      <span>Read Full Review</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>

                    <CompareToggleButton
                      slug={review.slug}
                      productName={review.productName}
                      size="sm"
                    />
                  </div>

                  <AmazonAffiliateButton
                    asin={review.asin}
                    productName={review.productName}
                    showHelperText={false}
                    compact={true}
                    align="center"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
