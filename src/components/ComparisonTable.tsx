import React from 'react';
import { ArrowRight, Scale } from 'lucide-react';
import type { ProductReview, ReviewSummary } from '../data/catalogMeta';
import { resolveAssetUrl } from '../utils/router';
import { AmazonAffiliateButton } from './AmazonAffiliateButton';
import { Link } from './Link';
import { StarRating } from './StarRating';

export interface ComparisonTableProps {
  title: string;
  subtitle?: string;
  items: Array<ProductReview | ReviewSummary>;
  currentSlug?: string;
  maxItems?: number;
  sectionId?: string;
  className?: string;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({
  title,
  subtitle,
  items,
  currentSlug,
  maxItems = 5,
  sectionId = 'comparison-table',
  className = '',
}) => {
  const visibleItems = items.slice(0, maxItems);
  if (visibleItems.length < 2) {
    return null;
  }

  return (
    <section
      id={sectionId}
      aria-labelledby={`${sectionId}-heading`}
      className={`bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg overflow-hidden ${className}`}
    >
      <div className="px-5 sm:px-6 py-4 border-b border-[#E5E7EB] dark:border-[#283442] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
            <Scale className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Side-by-Side Comparison</span>
          </p>
          <h2
            id={`${sectionId}-heading`}
            className="text-lg sm:text-xl font-bold text-[#111827] dark:text-[#F3F4F6] mt-0.5"
          >
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#9CA3AF] mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
        <span className="text-xs font-mono font-semibold text-[#4B5563] dark:text-[#9CA3AF] shrink-0 tabular-nums">
          {visibleItems.length} Models Compared
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left border-collapse">
          <thead>
            <tr className="bg-[#F9FAFB] dark:bg-[#18222D] border-b border-[#E5E7EB] dark:border-[#283442] text-[11px] font-bold uppercase tracking-wider text-[#4B5563] dark:text-[#9CA3AF]">
              <th scope="col" className="px-4 sm:px-5 py-3 w-[32%]">
                Product
              </th>
              <th scope="col" className="px-4 py-3 w-[16%]">
                Award &amp; Tier
              </th>
              <th scope="col" className="px-4 py-3 w-[15%]">
                Lab Score
              </th>
              <th scope="col" className="px-4 py-3 w-[22%]">
                Key Spec &amp; Highlight
              </th>
              <th scope="col" className="px-4 sm:px-5 py-3 w-[15%]">
                Check Price
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#283442] text-sm">
            {visibleItems.map((item) => {
              const isCurrent = Boolean(currentSlug && item.slug === currentSlug);
              const primarySpec = item.specs[0];
              return (
                <tr
                  key={item.slug}
                  className={
                    isCurrent
                      ? 'bg-[#FFFBEB]/65 dark:bg-[#F59E0B]/10'
                      : 'bg-white dark:bg-[#131B24] hover:bg-[#F9FAFB] dark:hover:bg-[#18222D] transition-colors'
                  }
                >
                  <th scope="row" className="px-4 sm:px-5 py-3.5 font-normal align-middle">
                    <div className="flex items-center gap-3">
                      <Link
                        to={`/review/${item.slug}`}
                        className="w-16 h-12 rounded bg-[#F8F9FA] dark:bg-[#F3F4F6] border border-[#E5E7EB] dark:border-[#283442] p-1 flex items-center justify-center shrink-0 overflow-hidden"
                        aria-label={`View ${item.productName}`}
                      >
                        <img
                          src={resolveAssetUrl(item.image)}
                          alt={item.productName}
                          width={64}
                          height={48}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain mix-blend-multiply"
                        />
                      </Link>
                      <div className="min-w-0">
                        {isCurrent && (
                          <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#B45309] dark:text-[#F59E0B] mb-0.5">
                            Currently Viewing
                          </span>
                        )}
                        <Link
                          to={`/review/${item.slug}`}
                          className="block font-bold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] leading-snug transition-colors line-clamp-2"
                        >
                          {item.productName}
                        </Link>
                      </div>
                    </div>
                  </th>

                  <td className="px-4 py-3.5 align-middle">
                    <span className="block text-xs font-bold text-[#B45309] dark:text-[#F59E0B]">
                      {item.editorialBadge}
                    </span>
                    <span className="block text-xs text-[#4B5563] dark:text-[#9CA3AF] mt-0.5">
                      {item.priceTier}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 align-middle">
                    <div className="font-mono font-extrabold text-[#111827] dark:text-[#F3F4F6] tabular-nums">
                      {item.scoreOutOf10.toFixed(1)}
                      <span className="text-xs font-normal text-[#4B5563] dark:text-[#9CA3AF]">
                        {' '}
                        / 10
                      </span>
                    </div>
                    <div className="mt-1">
                      <StarRating rating={item.rating} size="sm" />
                    </div>
                  </td>

                  <td className="px-4 py-3.5 align-middle text-xs text-[#374151] dark:text-[#D1D5DB]">
                    {primarySpec && (
                      <p className="font-semibold text-[#111827] dark:text-[#F3F4F6]">
                        {primarySpec.label}:{' '}
                        <span className="font-normal text-[#4B5563] dark:text-[#9CA3AF]">
                          {primarySpec.value}
                        </span>
                      </p>
                    )}
                    {item.highlights[0] && (
                      <p className="mt-1 text-[#4B5563] dark:text-[#9CA3AF] line-clamp-2">
                        {item.highlights[0]}
                      </p>
                    )}
                  </td>

                  <td className="px-4 sm:px-5 py-3.5 align-middle">
                    <div className="flex flex-col items-start gap-1.5">
                      <AmazonAffiliateButton
                        asin={item.asin}
                        productName={item.productName}
                        showHelperText={false}
                        compact={true}
                        align="left"
                      />
                      {!isCurrent && (
                        <Link
                          to={`/review/${item.slug}`}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors"
                        >
                          <span>Full review</span>
                          <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
