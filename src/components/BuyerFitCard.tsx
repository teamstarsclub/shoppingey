import React from 'react';
import { ArrowDown, CheckCircle2, XCircle } from 'lucide-react';
import type { ProductReview } from '../data/catalogMeta';
import { buildBuyerFitSummary } from '../utils/catalogCore';

export interface BuyerFitCardProps {
  review: ProductReview;
  hasAlternativesTable?: boolean;
  className?: string;
}

/**
 * High-intent Buy It If / Consider Alternatives If decision box placed after
 * Pros & Cons so undecided shoppers can self-qualify or jump to alternatives
 * instead of bouncing back to search results.
 */
export const BuyerFitCard: React.FC<BuyerFitCardProps> = ({
  review,
  hasAlternativesTable = true,
  className = '',
}) => {
  const fit = buildBuyerFitSummary(review);

  return (
    <section
      id="buyer-fit"
      aria-labelledby="buyer-fit-heading"
      className={`scroll-mt-32 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg overflow-hidden ${className}`}
    >
      <div className="px-6 py-4 border-b border-[#F3F4F6] dark:border-[#283442] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
            Quick Decision Check · Standout {fit.strongestMetricLabel} ({fit.strongestMetricScore.toFixed(1)}/10)
          </p>
          <h2 id="buyer-fit-heading" className="text-lg sm:text-xl font-bold text-[#111827] dark:text-[#F3F4F6] mt-0.5">
            Should You Buy the {review.productName}?
          </h2>
        </div>
        {hasAlternativesTable && (
          <a
            href="#head-to-head-comparison"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Compare alternatives</span>
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E5E7EB] dark:divide-[#283442]">
        <div className="p-6 bg-[#ECFDF5]/40 dark:bg-[#059669]/5">
          <h3 className="text-sm font-bold text-[#065F46] dark:text-[#34D399] mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0" aria-hidden="true" />
            <span>Buy It If</span>
          </h3>
          <ul className="space-y-2.5 text-sm leading-relaxed text-[#1F2937] dark:text-[#D1D5DB]">
            {fit.buyIfPoints.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-mono text-xs font-semibold text-[#059669] dark:text-[#34D399] mt-0.5 shrink-0">
                  ✓
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-6 bg-[#FEF2F2]/35 dark:bg-[#DC2626]/5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#991B1B] dark:text-[#F87171] mb-3 flex items-center gap-2">
              <XCircle className="w-4 h-4 text-[#DC2626] dark:text-[#F87171] shrink-0" aria-hidden="true" />
              <span>Skip It If</span>
            </h3>
            <ul className="space-y-2.5 text-sm leading-relaxed text-[#1F2937] dark:text-[#D1D5DB]">
              {fit.skipIfPoints.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-mono text-xs font-semibold text-[#DC2626] dark:text-[#F87171] mt-0.5 shrink-0">
                    —
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {hasAlternativesTable && (
            <div className="mt-4 pt-3 border-t border-[#E5E7EB]/70 dark:border-[#283442]">
              <a
                href="#head-to-head-comparison"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309] dark:text-[#F59E0B] hover:underline"
              >
                <span>See 3 closest alternatives in our head-to-head table</span>
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
