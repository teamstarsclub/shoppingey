import React from 'react';
import { ArrowLeft, ArrowRight, CheckSquare, Compass, HelpCircle, ChevronDown } from 'lucide-react';
import { CATEGORIES } from '../data/catalogMeta';
import { REVIEW_SUMMARIES } from '../data/reviewsSummary.generated';
import {
  buildBreadcrumbJsonLd,
  buildBuyingGuideCollectionJsonLd,
  buildBuyingGuideFaqJsonLd,
  formatDisplayDate,
  getBuyingSubGuideBySlug,
  getBuyingSubGuidesByCategory,
  getCategoryBySlug,
  getLatestReviewIsoDateFrom,
  getVersusComparisonsByCategory,
  resolveSubGuideReviews,
  selectCategoryWinners,
  sortReviews,
} from '../utils/catalogCore';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CategoryWinnersGrid } from '../components/CategoryWinnersGrid';
import { ComparisonTable } from '../components/ComparisonTable';
import { Link } from '../components/Link';
import { ReviewCard } from '../components/ReviewCard';
import { SchemaMarkup } from '../components/SchemaMarkup';
import { SEOHead } from '../components/SEOHead';
import { NotFoundPage } from './NotFoundPage';

export interface GuidePageProps {
  slug: string;
}

export const GuidePage: React.FC<GuidePageProps> = ({ slug }) => {
  const guide = getBuyingSubGuideBySlug(slug);

  if (!guide) {
    return <NotFoundPage path={`/guide/${slug}`} />;
  }

  const category = getCategoryBySlug(guide.categorySlug, CATEGORIES);
  const resolvedReviews = sortReviews(
    resolveSubGuideReviews(guide, REVIEW_SUMMARIES),
    'rating'
  );
  const guideWinners = selectCategoryWinners(resolvedReviews);
  const lastModified = getLatestReviewIsoDateFrom(resolvedReviews);
  const leadWinner = guideWinners[0]?.review ?? resolvedReviews[0];
  const siblingGuides = getBuyingSubGuidesByCategory(guide.categorySlug).filter(
    (item) => item.slug !== guide.slug
  );
  const matchingVersus = getVersusComparisonsByCategory(guide.categorySlug).filter(
    (item) =>
      guide.reviewSlugs.includes(item.productASlug) ||
      guide.reviewSlugs.includes(item.productBSlug)
  );
  const faqSchema = buildBuyingGuideFaqJsonLd(guide);

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    ...(category ? [{ name: category.name, path: `/category/${category.slug}` }] : []),
    { name: guide.shortLabel, path: `/guide/${guide.slug}` },
  ];

  const schemas = [
    buildBuyingGuideCollectionJsonLd(guide, category, resolvedReviews),
    ...(faqSchema ? [faqSchema] : []),
    buildBreadcrumbJsonLd(breadcrumbs),
  ];

  return (
    <>
      <SEOHead
        title={guide.seoTitle}
        description={guide.metaDescription}
        canonicalPath={`/guide/${guide.slug}`}
        ogType="article"
        image={leadWinner?.image ?? category?.featuredImage}
        imageAlt={`${guide.h1} — top tested picks on Shoppingey.com`}
        publishedTime={`${lastModified}T08:00:00Z`}
        modifiedTime={`${lastModified}T08:00:00Z`}
        section={category?.name ?? guide.categorySlug}
        tags={[
          guide.shortLabel,
          category?.name ?? guide.categorySlug,
          'Buying Guide',
          'Amazon Product Reviews',
        ]}
      />
      <SchemaMarkup id={`guide-${guide.slug}`} schemas={schemas} />

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Breadcrumbs items={breadcrumbs} className="mb-5" />

        {/* Sub-Guide Hero Header */}
        <section className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-6 sm:p-8 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
              {category?.name ?? 'Department'} Buying Guide · {resolvedReviews.length} Tested Picks
            </p>
            <span className="text-xs text-[#4B5563] dark:text-[#9CA3AF]">
              Updated <time dateTime={lastModified}>{formatDisplayDate(lastModified)}</time>
            </span>
          </div>

          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827] dark:text-[#F3F4F6]">
            {guide.h1}
          </h1>

          <p
            id="guide-intro"
            className="mt-3 text-[15px] leading-relaxed text-[#4B5563] dark:text-[#9CA3AF] max-w-3xl"
          >
            {guide.intro}
          </p>

          <div className="mt-5 pt-4 border-t border-[#E5E7EB] dark:border-[#283442] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold">
            {category && (
              <Link
                to={`/category/${category.slug}`}
                className="inline-flex items-center gap-1.5 text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>All {category.name} reviews</span>
              </Link>
            )}
            <a
              href="#guide-comparison"
              className="text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors"
            >
              Side-by-Side Comparison
            </a>
            <a
              href="#guide-checklist"
              className="text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors"
            >
              Buying Checklist
            </a>
            <a
              href="#guide-faqs"
              className="text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors"
            >
              Buyer FAQs
            </a>
          </div>
        </section>

        {/* Top-3 Winner Showcase (Best Overall, Best Value, Premium Pick) */}
        <CategoryWinnersGrid
          categoryName={guide.shortLabel}
          winners={guideWinners}
          className="mb-8"
        />

        {/* Responsive Top Banner Ad */}
        <AdSlot slotNumber={4} routeKey={`guide-${guide.slug}-top`} className="mb-6" />

        {/* Side-by-Side Comparison Table across all picks in this buying guide */}
        {resolvedReviews.length >= 2 && (
          <ComparisonTable
            sectionId="guide-comparison"
            title={`Compare All ${resolvedReviews.length} Tested ${guide.shortLabel}`}
            subtitle="Shoppingey 5-point lab scores, price tiers, awards, and key specs compared side by side."
            items={resolvedReviews}
            maxItems={resolvedReviews.length}
            className="scroll-mt-28 mb-8"
          />
        )}

        {/* Complete Shortlist Grid */}
        <section
          id="all-department-reviews"
          aria-labelledby="guide-picks-heading"
          className="scroll-mt-28"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
            <div>
              <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                Verified Hands-On Reviews
              </p>
              <h2
                id="guide-picks-heading"
                className="text-xl font-bold text-[#111827] dark:text-[#F3F4F6] mt-0.5"
              >
                Every Tested Model in This Guide ({resolvedReviews.length})
              </h2>
            </div>
            <Link
              to="/how-we-review"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] underline whitespace-nowrap"
            >
              <span>How we test &amp; score</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resolvedReviews.map((review) => (
              <ReviewCard key={review.slug} review={review} />
            ))}
          </div>
        </section>

        {/* Bottom Display Ad */}
        <AdSlot slotNumber={6} routeKey={`guide-${guide.slug}-bottom`} className="mt-8" />

        {/* Actionable Buying Checklist */}
        <section
          id="guide-checklist"
          aria-labelledby="guide-checklist-heading"
          className="scroll-mt-28 mt-10 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#E5E7EB] dark:border-[#283442]">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                <CheckSquare className="w-3.5 h-3.5" aria-hidden="true" />
                <span>What to Check Before Buying</span>
              </p>
              <h2
                id="guide-checklist-heading"
                className="text-lg sm:text-xl font-bold text-[#111827] dark:text-[#F3F4F6] mt-0.5"
              >
                Key Buying Criteria for {guide.shortLabel}
              </h2>
            </div>
            {category && (
              <Link
                to={`/category/${category.slug}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] underline whitespace-nowrap shrink-0"
              >
                <span>Explore full {category.name} department</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>

          <ol className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            {guide.checklistTips.map((tip, idx) => (
              <li
                key={tip.title}
                className="p-4 rounded-lg bg-[#F9FAFB] dark:bg-[#18222D] border border-[#E5E7EB] dark:border-[#283442]"
              >
                <span className="font-mono text-xs font-bold text-[#B45309] dark:text-[#F59E0B] tabular-nums">
                  0{idx + 1}.
                </span>
                <h3 className="mt-1 text-sm font-bold text-[#111827] dark:text-[#F3F4F6] leading-snug">
                  {tip.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                  {tip.detail}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Sub-Guide Buyer FAQs (matching FAQPage JSON-LD) */}
        <section
          id="guide-faqs"
          aria-labelledby="guide-faqs-heading"
          className="scroll-mt-28 mt-6 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-6 sm:p-8"
        >
          <div className="mb-4">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Buying Guide FAQ</span>
            </p>
            <h2
              id="guide-faqs-heading"
              className="text-lg sm:text-xl font-bold text-[#111827] dark:text-[#F3F4F6] mt-0.5"
            >
              Common Questions About {guide.shortLabel}
            </h2>
          </div>

          <div className="divide-y divide-[#E5E7EB] dark:divide-[#283442] border-t border-b border-[#E5E7EB] dark:border-[#283442]">
            {guide.faqs.map((faq, idx) => (
              <details key={faq.question} className="group py-4" open={idx === 0}>
                <summary className="flex items-center justify-between gap-4 cursor-pointer text-[15px] font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors">
                  <span>{faq.question}</span>
                  <ChevronDown
                    className="w-4 h-4 text-[#6B7280] dark:text-[#9CA3AF] shrink-0 faq-chevron transition-transform duration-200"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4B5563] dark:text-[#9CA3AF] pr-6">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Sibling Sub-Guide & Parent Department Cross-Links */}
        {(siblingGuides.length > 0 || category) && (
          <section
            aria-labelledby="related-guides-heading"
            className="mt-10 pt-8 border-t border-[#E5E7EB] dark:border-[#283442]"
          >
            <h2
              id="related-guides-heading"
              className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6] mb-4 flex items-center gap-2"
            >
              <Compass className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B]" aria-hidden="true" />
              <span>Continue Exploring {category?.name ?? 'Shoppingey'}</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {siblingGuides.map((sibling) => (
                <Link
                  key={sibling.slug}
                  to={`/guide/${sibling.slug}`}
                  className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-5 hover:border-[#D1D5DB] dark:hover:border-[#3A4A5C] hover:shadow-sm transition-all flex items-center justify-between gap-4 group"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                      Companion Buying Guide · {sibling.reviewSlugs.length} Tested Picks
                    </p>
                    <p className="mt-1 text-base font-bold text-[#111827] dark:text-[#F3F4F6] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] transition-colors">
                      {sibling.h1}
                    </p>
                    <p className="mt-1 text-xs text-[#4B5563] dark:text-[#9CA3AF] line-clamp-2">
                      {sibling.metaDescription}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#111827] dark:group-hover:text-[#F3F4F6] shrink-0" aria-hidden="true" />
                </Link>
              ))}

              {matchingVersus.map((vsItem) => (
                <Link
                  key={vsItem.slug}
                  data-testid="guide-versus-links"
                  to={`/vs/${vsItem.slug}`}
                  className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-5 hover:border-[#F59E0B] dark:hover:border-[#F59E0B] hover:shadow-sm transition-all flex items-center justify-between gap-4 group"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                      Head-to-Head Comparison
                    </p>
                    <p className="mt-1 text-base font-bold text-[#111827] dark:text-[#F3F4F6] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] transition-colors">
                      {vsItem.h1}
                    </p>
                    <p className="mt-1 text-xs text-[#4B5563] dark:text-[#9CA3AF] line-clamp-2">
                      {vsItem.metaDescription}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] shrink-0" aria-hidden="true" />
                </Link>
              ))}

              {category && (
                <Link
                  to={`/category/${category.slug}`}
                  className="bg-[#FAFAFA] dark:bg-[#18222D] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-5 hover:border-[#D1D5DB] dark:hover:border-[#3A4A5C] hover:shadow-sm transition-all flex items-center justify-between gap-4 group"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                      Full Department Hub
                    </p>
                    <p className="mt-1 text-base font-bold text-[#111827] dark:text-[#F3F4F6] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] transition-colors">
                      Browse All {category.name} Reviews
                    </p>
                    <p className="mt-1 text-xs text-[#4B5563] dark:text-[#9CA3AF] line-clamp-2">
                      {category.metaDescription}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#111827] dark:group-hover:text-[#F3F4F6] shrink-0" aria-hidden="true" />
                </Link>
              )}
            </div>
          </section>
        )}
      </div>
    </>
  );
};
