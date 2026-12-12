import React from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { CATEGORIES } from '../data/catalogMeta';
import { REVIEW_SUMMARIES } from '../data/reviewsSummary.generated';
import { suggestReviewsForMissingPath } from '../utils/catalogCore';
import { Link } from '../components/Link';
import { ReviewCard } from '../components/ReviewCard';
import { SEOHead } from '../components/SEOHead';

export interface NotFoundPageProps {
  path: string;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ path }) => {
  const { extractedQuery, suggestions } = suggestReviewsForMissingPath(path, REVIEW_SUMMARIES, 3);
  const searchRecoveryPath = extractedQuery
    ? `/?q=${encodeURIComponent(extractedQuery)}`
    : null;

  return (
    <>
      <SEOHead
        title="Page Not Found | Shoppingey.com"
        description="The requested Shoppingey.com page could not be found. Browse our six independent Amazon product review departments or search tested reviews."
        canonicalPath={path}
        robots="noindex, nofollow"
      />
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-[760px] mx-auto text-center bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-7 sm:p-11">
          <p className="font-mono text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
            404 · Page Not Found
          </p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-[#F3F4F6]">
            We couldn’t find that page
          </h1>
          <p className="mt-2.5 text-sm text-[#4B5563] dark:text-[#9CA3AF] leading-relaxed">
            The review or department URL{' '}
            <code className="font-mono text-xs break-all bg-[#F3F4F6] dark:bg-[#1F2937] px-1.5 py-0.5 rounded">
              {path}
            </code>{' '}
            may have moved.{' '}
            {suggestions.length > 0
              ? 'Explore our closest tested reviews below, or jump back to a department.'
              : 'Jump back to our storefront or choose a department below.'}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-[#131921] bg-[#F59E0B] hover:bg-[#D97706] rounded-md transition-colors"
            >
              <span>Return to Shoppingey.com Home</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>

            {searchRecoveryPath && (
              <Link
                to={searchRecoveryPath}
                data-testid="not-found-search-recovery"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#111827] dark:text-[#F3F4F6] bg-[#F3F4F6] dark:bg-[#1F2937] hover:bg-[#E5E7EB] dark:hover:bg-[#283442] rounded-md transition-colors"
              >
                <Search className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B]" aria-hidden="true" />
                <span>Search catalog for “{extractedQuery}”</span>
              </Link>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-[#F3F4F6] dark:border-[#283442] flex flex-wrap items-center justify-center gap-2.5 text-xs font-medium">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                to={`/category/${cat.slug}`}
                className="px-3 py-1.5 bg-[#F3F4F6] dark:bg-[#1F2937] hover:bg-[#E5E7EB] dark:hover:bg-[#283442] text-[#111827] dark:text-[#F3F4F6] rounded transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>

        {suggestions.length > 0 && (
          <section
            aria-labelledby="not-found-suggestions-heading"
            data-testid="not-found-suggestions"
            className="mt-10 sm:mt-12"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
              <div>
                <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                  Smart URL Recovery
                </p>
                <h2
                  id="not-found-suggestions-heading"
                  className="text-xl sm:text-2xl font-extrabold text-[#111827] dark:text-[#F3F4F6] mt-0.5"
                >
                  Closest Tested Reviews We Found
                </h2>
              </div>
              {searchRecoveryPath && (
                <Link
                  to={searchRecoveryPath}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors whitespace-nowrap"
                >
                  <span>See all matches for “{extractedQuery}”</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {suggestions.map((review) => (
                <ReviewCard key={review.slug} review={review} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
};

