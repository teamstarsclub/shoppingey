import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  List,
  Ruler,
  ShieldCheck,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  CATEGORIES,
  type ProductReview,
  type ReviewSummary,
} from '../data/catalogMeta';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildProductReviewJsonLdFrom,
  buildReviewSeoTitle,
  buildReviewSocialMeta,
  formatDisplayDate,
  getAuthorFragmentId,
  getBuyingSubGuidesForReview,
  getCategoryBySlug,
  getCompanionReviewsFrom,
  getSameCategoryCrossLinksFrom,
  getVersusComparisonsForReview,
  resolveBestForLabel,
} from '../utils/catalogCore';
import { AdSlot } from '../components/AdSlot';
import { AmazonAffiliateButton } from '../components/AmazonAffiliateButton';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { BuyerFitCard } from '../components/BuyerFitCard';
import { CompareToggleButton } from '../components/CompareTray';
import { ComparisonTable } from '../components/ComparisonTable';
import { LabBenchmarkCard } from '../components/LabBenchmarkCard';
import { Link } from '../components/Link';
import { ProductImage } from '../components/ProductImage';
import { ResponsivePicture } from '../components/ResponsivePicture';
import { SchemaMarkup } from '../components/SchemaMarkup';
import { SEOHead } from '../components/SEOHead';
import { StarRating } from '../components/StarRating';

export interface ReviewPageViewProps {
  review: ProductReview;
  sameCategoryReviews: readonly ProductReview[];
  allCatalogSummaries: readonly (ProductReview | ReviewSummary)[];
}

type GalleryView = 'studio' | 'detail' | 'specs';

const TOC_ITEMS = [
  { id: 'verdict-scores', label: 'Verdict & Lab Scores' },
  { id: 'lab-benchmarks', label: 'Lab Test Benchmarks' },
  { id: 'pros-cons', label: 'Pros & Cons' },
  { id: 'buyer-fit', label: 'Buy or Skip Check' },
  { id: 'review-body', label: 'Key Features & Performance' },
  { id: 'specifications', label: 'Technical Specifications' },
  { id: 'head-to-head-comparison', label: 'Head-to-Head Comparison' },
  { id: 'companions', label: 'Companion Products' },
  { id: 'final-verdict', label: 'Final Verdict' },
  { id: 'faqs', label: 'Buyer FAQs' },
  { id: 'more-in-category', label: 'More in This Department' },
];

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SE';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function CriteriaMeter({ label, score }: { label: string; score: number }) {
  const pct = Math.min(100, Math.max(0, score * 10));
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="font-medium text-[#374151] dark:text-[#D1D5DB]">{label}</span>
        <span className="font-mono font-semibold text-[#111827] dark:text-[#F3F4F6] tabular-nums">
          {score.toFixed(1)} / 10
        </span>
      </div>
      <div className="h-2 w-full bg-[#E5E7EB] dark:bg-[#283442] rounded-full overflow-hidden">
        <div
          className="h-full bg-[#F59E0B] rounded-full"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function DimensionsBlueprint({ review }: { review: ProductReview }) {
  const { dimensionsSummary } = review;
  return (
    <div className="w-full aspect-[4/3] bg-[#F9FAFB] dark:bg-[#18222D] border border-[#E5E7EB] dark:border-[#283442] rounded-md p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-[#283442]">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111827] dark:text-[#F3F4F6]">
            <Ruler className="w-4 h-4 text-[#D97706] dark:text-[#F59E0B]" aria-hidden="true" />
            Measured Dimensions &amp; Key Anatomy
          </span>
          <span className="font-mono text-[11px] text-[#4B5563] dark:text-[#9CA3AF]">ASIN: {review.asin}</span>
        </div>

        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          <div className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded p-2.5">
            <dt className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF]">Width</dt>
            <dd className="text-sm font-mono font-semibold text-[#111827] dark:text-[#F3F4F6] tabular-nums mt-0.5">
              {dimensionsSummary.width}
            </dd>
          </div>
          <div className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded p-2.5">
            <dt className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF]">Height</dt>
            <dd className="text-sm font-mono font-semibold text-[#111827] dark:text-[#F3F4F6] tabular-nums mt-0.5">
              {dimensionsSummary.height}
            </dd>
          </div>
          <div className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded p-2.5">
            <dt className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF]">Depth</dt>
            <dd className="text-sm font-mono font-semibold text-[#111827] dark:text-[#F3F4F6] tabular-nums mt-0.5">
              {dimensionsSummary.depth}
            </dd>
          </div>
          <div className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded p-2.5">
            <dt className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF]">Weight</dt>
            <dd className="text-sm font-mono font-semibold text-[#111827] dark:text-[#F3F4F6] tabular-nums mt-0.5">
              {dimensionsSummary.weight}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-4 pt-3 border-t border-[#E5E7EB] dark:border-[#283442]">
        <p className="text-[11px] font-semibold text-[#4B5563] dark:text-[#9CA3AF] mb-2">Hardware Callouts Verified in Lab</p>
        <ul className="space-y-1.5 text-xs text-[#111827] dark:text-[#E5E7EB]">
          {dimensionsSummary.callouts.map((callout, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="font-mono text-[11px] font-semibold text-[#B45309] dark:text-[#F59E0B] tabular-nums">
                0{idx + 1}.
              </span>
              <span>{callout}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export const ReviewPageView: React.FC<ReviewPageViewProps> = ({
  review,
  sameCategoryReviews,
  allCatalogSummaries,
}) => {
  const [galleryView, setGalleryView] = useState<GalleryView>('studio');
  const [showMobileStickyBar, setShowMobileStickyBar] = useState(false);
  const [activeTocId, setActiveTocId] = useState<string>(TOC_ITEMS[0].id);
  const [readingProgress, setReadingProgress] = useState<number>(0);
  const buyBoxRef = useRef<HTMLDivElement>(null);
  const articleRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setGalleryView('studio');
    setShowMobileStickyBar(false);
    setActiveTocId(TOC_ITEMS[0].id);
    setReadingProgress(0);
  }, [review.slug]);

  useEffect(() => {
    const handleScroll = () => {
      if (buyBoxRef.current) {
        const rect = buyBoxRef.current.getBoundingClientRect();
        setShowMobileStickyBar(rect.bottom < 80);
      }

      if (articleRef.current) {
        const artRect = articleRef.current.getBoundingClientRect();
        const totalScrollable = Math.max(1, artRect.height - window.innerHeight * 0.55);
        const passed = Math.min(totalScrollable, Math.max(0, -artRect.top + 140));
        setReadingProgress(Math.round((passed / totalScrollable) * 100));
      }

      let currentId = TOC_ITEMS[0].id;
      for (const item of TOC_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 170) {
          currentId = item.id;
        }
      }
      setActiveTocId(currentId);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [review.slug]);

  const category = getCategoryBySlug(review.categorySlug, CATEGORIES);
  const matchingSubGuides = getBuyingSubGuidesForReview(review.slug);
  const matchingVersus = getVersusComparisonsForReview(review.slug);
  const bestForLabel = resolveBestForLabel(review);
  const authorProfilePath = `/about#${getAuthorFragmentId(review.author.name)}`;
  const companions = getCompanionReviewsFrom(review, allCatalogSummaries, CATEGORIES);
  const sameCategoryCrossLinks = getSameCategoryCrossLinksFrom(review, sameCategoryReviews, {
    minLinks: 3,
  });

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    ...(category
      ? [{ name: category.name, path: `/category/${category.slug}` }]
      : []),
    { name: review.productName, path: `/review/${review.slug}` },
  ];

  const socialMeta = buildReviewSocialMeta(review, category);

  const schemas = [
    buildProductReviewJsonLdFrom(review, category, sameCategoryReviews, allCatalogSummaries),
    buildFaqJsonLd(review),
    buildBreadcrumbJsonLd(breadcrumbs),
  ];

  return (
    <>
      <SEOHead
        title={buildReviewSeoTitle(review.productName, review.reviewTitle)}
        description={review.metaDescription}
        canonicalPath={`/review/${review.slug}`}
        ogType="article"
        socialTitle={socialMeta.socialTitle}
        socialDescription={socialMeta.socialDescription}
        image={socialMeta.imageUrl}
        imageAlt={socialMeta.imageAlt}
        imageType={socialMeta.imageType}
        imageWidth={socialMeta.imageWidth}
        imageHeight={socialMeta.imageHeight}
        publishedTime={socialMeta.publishedTime}
        modifiedTime={socialMeta.modifiedTime}
        authorName={socialMeta.authorName}
        section={socialMeta.section}
        tags={socialMeta.tags}
        twitterLabels={socialMeta.twitterLabels}
      />
      <SchemaMarkup id={`review-${review.slug}`} schemas={schemas} />

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 sm:py-7 pb-20 md:pb-8">
        {/* Breadcrumb Navigation */}
        <Breadcrumbs items={breadcrumbs} className="mb-4" />

        {/* Top Review Affiliate Disclosure Notice */}
        <div className="mb-5 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-md px-4 py-2.5 flex items-center gap-2.5 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
          <ShieldCheck className="w-4 h-4 text-[#D97706] dark:text-[#F59E0B] shrink-0" aria-hidden="true" />
          <p>
            <strong className="text-[#111827] dark:text-[#F3F4F6]">Disclosure:</strong> Shoppingey.com independently
            tests and reviews products. Links to Amazon below are affiliate links—if you buy through
            them, we may earn a commission at no added cost to you.
          </p>
        </div>

        {/* Amazon-Style 2-Column Buy Box Hero */}
        <section
          ref={buyBoxRef}
          aria-label="Product summary and Amazon buy box"
          className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-5 sm:p-7 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left Column: Product Gallery & Thumbnail Switcher */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F3F4F6] dark:border-[#283442]">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] dark:text-[#F59E0B]">
                <Award className="w-4 h-4" aria-hidden="true" />
                <span>{review.editorialBadge}</span>
              </span>
              <span className="text-xs font-bold text-[#111827] dark:text-[#FDE68A] bg-[#FEF3C7] dark:bg-[#F59E0B]/20 px-2.5 py-1 rounded tabular-nums">
                Shoppingey Score: {review.scoreOutOf10.toFixed(1)}/10
              </span>
            </div>

            {/* Active Gallery Frame */}
            <div className="border border-[#E5E7EB] dark:border-[#283442] rounded-lg overflow-hidden bg-white dark:bg-[#18222D]">
              {galleryView === 'specs' ? (
                <DimensionsBlueprint review={review} />
              ) : (
                <ProductImage
                  src={review.image}
                  alt={
                    galleryView === 'detail'
                      ? `${review.productName} hardware close-up detail`
                      : review.imageAlt
                  }
                  priority={true}
                  zoomed={galleryView === 'detail'}
                  zoomOrigin={review.detailZoomOrigin}
                />
              )}
            </div>

            {/* Interactive Thumbnail Switcher */}
            <div
              role="group"
              aria-label="Product gallery views"
              className="grid grid-cols-3 gap-2.5"
            >
              <button
                type="button"
                onClick={() => setGalleryView('studio')}
                aria-pressed={galleryView === 'studio'}
                className={`p-2 rounded-md border text-left transition-all flex items-center gap-2 cursor-pointer ${
                  galleryView === 'studio'
                    ? 'border-[#F59E0B] bg-[#FFFBEB] dark:bg-[#F59E0B]/15 ring-1 ring-[#F59E0B]'
                    : 'border-[#E5E7EB] dark:border-[#283442] bg-white dark:bg-[#18222D] hover:border-[#D1D5DB] dark:hover:border-[#3A4A5C]'
                }`}
              >
                <ResponsivePicture
                  src={review.image}
                  alt=""
                  width={48}
                  height={36}
                  sizes="48px"
                  priority={true}
                  className="w-10 h-8 object-contain shrink-0 bg-white dark:bg-[#F3F4F6] rounded"
                />
                <span className="text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] leading-tight">
                  Studio View
                </span>
              </button>

              <button
                type="button"
                onClick={() => setGalleryView('detail')}
                aria-pressed={galleryView === 'detail'}
                className={`p-2 rounded-md border text-left transition-all flex items-center gap-2 cursor-pointer ${
                  galleryView === 'detail'
                    ? 'border-[#F59E0B] bg-[#FFFBEB] dark:bg-[#F59E0B]/15 ring-1 ring-[#F59E0B]'
                    : 'border-[#E5E7EB] dark:border-[#283442] bg-white dark:bg-[#18222D] hover:border-[#D1D5DB] dark:hover:border-[#3A4A5C]'
                }`}
              >
                <span className="w-8 h-8 rounded bg-[#F3F4F6] dark:bg-[#1F2937] flex items-center justify-center shrink-0 text-[#374151] dark:text-[#D1D5DB]">
                  <ZoomIn className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] leading-tight">
                  Detail Zoom
                </span>
              </button>

              <button
                type="button"
                onClick={() => setGalleryView('specs')}
                aria-pressed={galleryView === 'specs'}
                className={`p-2 rounded-md border text-left transition-all flex items-center gap-2 cursor-pointer ${
                  galleryView === 'specs'
                    ? 'border-[#F59E0B] bg-[#FFFBEB] dark:bg-[#F59E0B]/15 ring-1 ring-[#F59E0B]'
                    : 'border-[#E5E7EB] dark:border-[#283442] bg-white dark:bg-[#18222D] hover:border-[#D1D5DB] dark:hover:border-[#3A4A5C]'
                }`}
              >
                <span className="w-8 h-8 rounded bg-[#F3F4F6] dark:bg-[#1F2937] flex items-center justify-center shrink-0 text-[#374151] dark:text-[#D1D5DB]">
                  <Ruler className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] leading-tight">
                  Dimensions
                </span>
              </button>
            </div>
          </div>

          {/* Right Column: Title, Meta, Key Highlights, Quick Verdict & Above-the-Fold Affiliate CTA */}
          <div className="lg:col-span-7 flex flex-col">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827] dark:text-[#F3F4F6] leading-[1.2]">
              {review.reviewTitle}
            </h1>

            {/* Clean Editorial Metadata Line */}
            <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
              <span>
                By{' '}
                <Link
                  to={authorProfilePath}
                  className="font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] underline"
                >
                  {review.author.name}
                </Link>
                , {review.author.role}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Updated <time dateTime={review.lastUpdated}>{formatDisplayDate(review.lastUpdated)}</time>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Price Tier: <strong className="font-semibold text-[#111827] dark:text-[#F3F4F6]">{review.priceTier}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#B45309] dark:text-[#F59E0B]">
                {bestForLabel}
              </span>
            </div>

            {/* Star Rating Row */}
            <div className="mt-3 pb-4 border-b border-[#F3F4F6] dark:border-[#283442]">
              <StarRating rating={review.rating} scoreOutOf10={review.scoreOutOf10} size="md" />
            </div>

            {/* Quick Verdict */}
            <p className="mt-4 text-[15px] leading-relaxed text-[#1F2937] dark:text-[#E5E7EB] font-medium">
              {review.quickVerdict}
            </p>

            {/* Key Highlights */}
            <div className="mt-5">
              <h2 className="text-xs font-bold tracking-wide text-[#4B5563] dark:text-[#9CA3AF] mb-2.5">
                Key Highlights
              </h2>
              <ul className="space-y-2 text-sm text-[#374151] dark:text-[#D1D5DB]">
                {review.highlights.map((highlight, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check
                      className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Above-the-Fold Affiliate CTA Box */}
            <div className="mt-6 pt-5 border-t border-[#E5E7EB] dark:border-[#283442] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <AmazonAffiliateButton asin={review.asin} productName={review.productName} align="left" />
              <div className="text-xs text-[#4B5563] dark:text-[#9CA3AF] space-y-2 sm:text-right">
                <div className="space-y-1">
                  <p>
                    Category:{' '}
                    {category && (
                      <Link
                        to={`/category/${category.slug}`}
                        className="font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] underline"
                      >
                        {category.name}
                      </Link>
                    )}
                  </p>
                  <p className="font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                    Ref ASIN: {review.asin}
                  </p>
                </div>
                <CompareToggleButton
                  slug={review.slug}
                  productName={review.productName}
                  size="sm"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Ad Slot #7: High-Viewability Post-Hero Responsive Banner */}
        <AdSlot slotNumber={7} routeKey={review.slug} className="mt-6" />

        {/* Mobile Collapsible Table of Contents */}
        <details className="lg:hidden mt-6 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg overflow-hidden">
          <summary className="px-4 py-3 flex items-center justify-between text-sm font-bold text-[#111827] dark:text-[#F3F4F6] cursor-pointer">
            <span className="inline-flex items-center gap-2">
              <List className="w-4 h-4 text-[#D97706] dark:text-[#F59E0B]" aria-hidden="true" />
              Table of Contents
            </span>
            <ChevronDown className="w-4 h-4 text-[#4B5563] dark:text-[#9CA3AF] faq-chevron transition-transform" />
          </summary>
          <nav aria-label="Article sections" className="px-4 pb-4 pt-1 border-t border-[#F3F4F6] dark:border-[#283442]">
            <ol className="space-y-2 text-sm">
              {TOC_ITEMS.map((item, idx) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="flex items-center gap-2 text-[#374151] dark:text-[#D1D5DB] hover:text-[#B45309] dark:hover:text-[#F59E0B] py-0.5"
                  >
                    <span className="font-mono text-xs text-[#9CA3AF] dark:text-[#6B7280] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </details>

        {/* Main Review Grid: Sticky Desktop Sidebar TOC + Editorial Article */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sticky Desktop Table of Contents Sidebar with Active Scroll-Spy */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-[118px] space-y-5">
            <nav
              aria-label="Table of contents"
              className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg overflow-hidden"
            >
              <div className="h-1 w-full bg-[#F3F4F6] dark:bg-[#1F2937]" aria-hidden="true">
                <div
                  className="h-full bg-[#F59E0B] transition-[width] duration-150"
                  style={{ width: `${readingProgress}%` }}
                />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-xs font-bold tracking-wide text-[#4B5563] dark:text-[#9CA3AF] flex items-center gap-1.5">
                    <List className="w-3.5 h-3.5 text-[#D97706] dark:text-[#F59E0B]" aria-hidden="true" />
                    On This Page
                  </h2>
                  <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
                    {readingProgress}%
                  </span>
                </div>
                <ol className="space-y-1 text-[13px]">
                  {TOC_ITEMS.map((item, idx) => {
                    const isActive = activeTocId === item.id;
                    return (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          aria-current={isActive ? 'location' : undefined}
                          className={`flex items-center gap-2 py-1.5 rounded-r transition-colors ${
                            isActive
                              ? 'border-l-2 border-[#F59E0B] pl-2.5 bg-[#FFFBEB] dark:bg-[#F59E0B]/10 text-[#B45309] dark:text-[#F59E0B] font-semibold'
                              : 'border-l-2 border-transparent pl-2.5 text-[#374151] dark:text-[#D1D5DB] hover:text-[#B45309] dark:hover:text-[#F59E0B]'
                          }`}
                        >
                          <span
                            className={`font-mono text-[11px] tabular-nums ${
                              isActive
                                ? 'text-[#B45309] dark:text-[#F59E0B]'
                                : 'text-[#9CA3AF] dark:text-[#6B7280]'
                            }`}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="truncate">{item.label}</span>
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </nav>

            {/* Compact Sidebar Quick CTA */}
            <div className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-5 space-y-3">
              <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">{review.editorialBadge}</p>
              <p className="text-sm font-bold text-[#111827] dark:text-[#F3F4F6] leading-snug">
                {review.productName}
              </p>
              <StarRating rating={review.rating} scoreOutOf10={review.scoreOutOf10} />
              <div className="pt-2">
                <AmazonAffiliateButton asin={review.asin} productName={review.productName} align="left" />
              </div>
            </div>
            {/* Ad Slot #8: Sticky Sidebar Ad */}
            <AdSlot slotNumber={8} routeKey={review.slug} />
          </aside>

          {/* Editorial Review Main Column */}
          <article ref={articleRef} className="lg:col-span-9 space-y-8 min-w-0">
            {/* 1. Verdict & 5-Point Lab Score Breakdown */}
            <section
              id="verdict-scores"
              className="scroll-mt-32 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-6 sm:p-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#F3F4F6] dark:border-[#283442]">
                <div>
                  <h2 className="text-xl font-bold text-[#111827] dark:text-[#F3F4F6]">
                    Shoppingey Lab Verdict &amp; Score Breakdown
                  </h2>
                  <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] mt-1">
                    Scored across our standardized 5-point independent evaluation rubric.{' '}
                    <Link to="/how-we-review" className="underline text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B]">
                      How we test
                    </Link>
                  </p>
                </div>
                <div className="shrink-0 bg-[#131921] dark:bg-[#0B1117] dark:border dark:border-[#283442] text-white rounded-lg px-4 py-2.5 text-center">
                  <span className="block text-[11px] text-[#D1D5DB]">Overall Score</span>
                  <span className="text-2xl font-extrabold text-[#F59E0B] tabular-nums">
                    {review.scoreOutOf10.toFixed(1)}
                    <span className="text-xs font-normal text-[#9CA3AF]">/10</span>
                  </span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <CriteriaMeter label="Build Quality" score={review.criteriaScores.buildQuality} />
                <CriteriaMeter label="Performance" score={review.criteriaScores.performance} />
                <CriteriaMeter label="Value" score={review.criteriaScores.value} />
                <CriteriaMeter label="Ease of Use" score={review.criteriaScores.easeOfUse} />
                <CriteriaMeter label="Durability" score={review.criteriaScores.durability} />
              </div>
            </section>

            {/* 1b. Hands-On Lab Test Benchmarks & Telemetry */}
            <LabBenchmarkCard
              review={review}
              sameCategoryReviews={sameCategoryReviews}
              category={category}
            />

            {/* 2. Pros & Cons Split Card */}
            <section
              id="pros-cons"
              aria-labelledby="pros-cons-heading"
              className="scroll-mt-32 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-[#F3F4F6] dark:border-[#283442]">
                <h2 id="pros-cons-heading" className="text-xl font-bold text-[#111827] dark:text-[#F3F4F6]">
                  Pros &amp; Cons
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E5E7EB] dark:divide-[#283442]">
                <div className="p-6">
                  <h3 className="text-sm font-bold text-[#065F46] dark:text-[#34D399] mb-3.5 flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#D1FAE5] dark:bg-[#059669]/20 text-[#059669] dark:text-[#34D399]">
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                    </span>
                    What We Liked
                  </h3>
                  <ul className="space-y-2.5 text-sm leading-relaxed text-[#1F2937] dark:text-[#D1D5DB]">
                    {review.pros.map((pro, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check
                          className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{pro}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6">
                  <h3 className="text-sm font-bold text-[#991B1B] dark:text-[#F87171] mb-3.5 flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#FEE2E2] dark:bg-[#DC2626]/20 text-[#DC2626] dark:text-[#F87171]">
                      <X className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                    </span>
                    Room for Improvement
                  </h3>
                  <ul className="space-y-2.5 text-sm leading-relaxed text-[#1F2937] dark:text-[#D1D5DB]">
                    {review.cons.map((con, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <X
                          className="w-4 h-4 text-[#DC2626] dark:text-[#F87171] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{con}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* 2b. Buy It If / Skip It If Decision Summary */}
            <BuyerFitCard
              review={review}
              hasAlternativesTable={Boolean(category && sameCategoryCrossLinks.length > 0)}
            />

            {/* 3. Detailed Editorial Review Sections */}
            <section
              id="review-body"
              className="scroll-mt-32 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-6 sm:p-8 space-y-8"
            >
              {review.sections.map((section, sectionIdx) => (
                <React.Fragment key={section.id}>
                  <div className="space-y-3.5">
                    <h2 className="text-xl font-bold text-[#111827] dark:text-[#F3F4F6] tracking-tight">
                      {section.heading}
                    </h2>
                    {section.paragraphs.map((paragraph, idx) => (
                      <p
                        key={idx}
                        className="text-[15.5px] leading-[1.72] text-[#374151] dark:text-[#D1D5DB] max-w-[72ch]"
                      >
                        {paragraph}
                      </p>
                    ))}
                    {section.inlineLink && (
                      <p className="text-[15.5px] leading-[1.72] text-[#374151] dark:text-[#D1D5DB] max-w-[72ch]">
                        {section.inlineLink.beforeText}
                        <Link
                          to={`/review/${section.inlineLink.targetSlug}`}
                          className="font-semibold text-[#B45309] dark:text-[#F59E0B] underline decoration-[#F59E0B] underline-offset-2 hover:text-[#92400E] dark:hover:text-[#FDE68A]"
                        >
                          {section.inlineLink.linkText}
                        </Link>
                        {section.inlineLink.afterText}
                      </p>
                    )}
                  </div>
                  {sectionIdx === 1 && (
                    <AdSlot slotNumber={9} routeKey={review.slug} className="my-2" />
                  )}
                </React.Fragment>
              ))}
            </section>

            {/* 4. Zebra-Striped Technical Specifications Table */}
            <section
              id="specifications"
              aria-labelledby="specs-heading"
              className="scroll-mt-32 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-[#F3F4F6] dark:border-[#283442]">
                <h2 id="specs-heading" className="text-xl font-bold text-[#111827] dark:text-[#F3F4F6]">
                  Technical Specifications
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#283442] text-sm">
                    {review.specs.map((spec, idx) => (
                      <tr
                        key={spec.label}
                        className={
                          idx % 2 === 0
                            ? 'bg-white dark:bg-[#131B24]'
                            : 'bg-[#F9FAFB] dark:bg-[#18222D]'
                        }
                      >
                        <th
                          scope="row"
                          className="px-6 py-3.5 font-semibold text-[#111827] dark:text-[#F3F4F6] w-[38%] sm:w-[34%] align-top"
                        >
                          {spec.label}
                        </th>
                        <td className="px-6 py-3.5 text-[#374151] dark:text-[#D1D5DB] tabular-nums">
                          {spec.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 4b. Head-to-Head Comparison Against Top Department Alternatives */}
            {category && sameCategoryCrossLinks.length > 0 && (
              <ComparisonTable
                sectionId="head-to-head-comparison"
                title={`How the ${review.productName} Compares`}
                subtitle={`Side-by-side comparison against the closest tested alternatives in ${category.name}.`}
                items={[review, ...sameCategoryCrossLinks.slice(0, 3).map((item) => item.review)]}
                currentSlug={review.slug}
                maxItems={4}
                className="scroll-mt-32"
              />
            )}

            {/* 5. Companion & Similar Products We Reviewed */}
            {companions.length > 0 && (
              <section
                id="companions"
                aria-labelledby="companions-heading"
                className="scroll-mt-32 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-6 sm:p-8"
              >
                <div className="mb-5">
                  <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                    Frequently Paired &amp; Tested Together
                  </p>
                  <h2
                    id="companions-heading"
                    className="text-xl font-bold text-[#111827] dark:text-[#F3F4F6] mt-0.5"
                  >
                    Companion &amp; Similar Products We Reviewed
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {companions.map(({ review: compReview, category: compCategory, reason }) => (
                    <div
                      key={compReview.slug}
                      className="border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-4 flex flex-col gap-3 bg-[#FAFAFA] dark:bg-[#18222D] hover:border-[#D1D5DB] dark:hover:border-[#3A4A5C] transition-colors"
                    >
                      <Link
                        to={`/review/${compReview.slug}`}
                        className="w-full aspect-[4/3] bg-white dark:bg-[#F3F4F6] border border-[#E5E7EB] dark:border-[#283442] rounded p-2 flex items-center justify-center overflow-hidden"
                        aria-label={`Read review of ${compReview.productName}`}
                      >
                        <ResponsivePicture
                          src={compReview.image}
                          alt={compReview.productName}
                          width={240}
                          height={180}
                          sizes="(max-width: 768px) 90vw, 240px"
                          className="w-full h-full object-contain"
                        />
                      </Link>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <p className="text-[11px] font-semibold text-[#4B5563] dark:text-[#9CA3AF]">
                            {compCategory?.name} · {compReview.priceTier}
                          </p>
                          <h3 className="mt-0.5 text-sm font-bold text-[#111827] dark:text-[#F3F4F6] leading-snug">
                            <Link
                              to={`/review/${compReview.slug}`}
                              className="hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors"
                            >
                              {compReview.productName}
                            </Link>
                          </h3>
                          <div className="mt-1.5">
                            <StarRating rating={compReview.rating} size="sm" />
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF]">
                            {reason}
                          </p>
                        </div>

                        <Link
                          to={`/review/${compReview.slug}`}
                          className="mt-3 pt-2 border-t border-[#E5E7EB] dark:border-[#283442] inline-flex items-center gap-1 text-xs font-bold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors"
                        >
                          <span>Read Review</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 6. Final Verdict Box with Second Amazon Affiliate CTA */}
            <section
              id="final-verdict"
              aria-labelledby="final-verdict-heading"
              className="scroll-mt-32 bg-[#131921] dark:border dark:border-[#283442] text-white rounded-lg p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2.5 max-w-2xl">
                <p className="text-xs font-semibold text-[#F59E0B]">
                  Final Verdict · {review.editorialBadge}
                </p>
                <h2
                  id="final-verdict-heading"
                  className="text-xl sm:text-2xl font-bold text-white"
                >
                  Is the {review.productName} Worth Buying?
                </h2>
                <p className="text-sm leading-relaxed text-[#D1D5DB]">
                  {review.quickVerdict}
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#E5E7EB]">
                  <span className="font-semibold text-[#F59E0B] tabular-nums">
                    Shoppingey Score: {review.scoreOutOf10.toFixed(1)} / 10
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Star Rating: {review.rating.toFixed(1)} / 5</span>
                  <span aria-hidden="true">·</span>
                  <span>Price Tier: {review.priceTier}</span>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 shrink-0 self-start md:self-center">
                <AmazonAffiliateButton asin={review.asin} productName={review.productName} align="center" />
              </div>
            </section>

            {/* Ad Slot #10: Post-Verdict Comparison Slot */}
            <AdSlot slotNumber={10} routeKey={review.slug} />

            {/* 7. Buyer FAQ Accordion */}
            <section
              id="faqs"
              aria-labelledby="faqs-heading"
              className="scroll-mt-32 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-6 sm:p-8"
            >
              <h2 id="faqs-heading" className="text-xl font-bold text-[#111827] dark:text-[#F3F4F6] mb-4">
                Frequently Asked Buyer Questions
              </h2>
              <div className="divide-y divide-[#E5E7EB] dark:divide-[#283442] border-t border-b border-[#E5E7EB] dark:border-[#283442]">
                {review.faqs.map((faq, idx) => (
                  <details key={idx} className="group py-4" open={idx === 0}>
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

            {/* 7b. E-E-A-T Reviewer Attribution & Testing Transparency */}
            <section
              id="reviewed-by"
              aria-labelledby="reviewed-by-heading"
              className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
            >
              <div className="flex items-start gap-4">
                <div
                  aria-hidden="true"
                  className="w-11 h-11 rounded-lg bg-[#131921] dark:bg-[#F59E0B] text-[#F59E0B] dark:text-[#131921] font-extrabold text-sm flex items-center justify-center shrink-0"
                >
                  {getInitials(review.author.name)}
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                    Tested &amp; Verified Editorial Assessment
                  </p>
                  <h2 id="reviewed-by-heading" className="text-base font-bold text-[#111827] dark:text-[#F3F4F6]">
                    {review.author.name}{' '}
                    <span className="font-normal text-sm text-[#4B5563] dark:text-[#9CA3AF]">
                      — {review.author.role}
                    </span>
                  </h2>
                  <p className="text-xs leading-relaxed text-[#4B5563] dark:text-[#9CA3AF] max-w-2xl">
                    Evaluated on our standardized 5-point Shoppingey testing rubric with zero brand sponsorship. Specs and scorecards last verified on{' '}
                    <time dateTime={review.lastUpdated} className="font-semibold text-[#111827] dark:text-[#F3F4F6]">
                      {formatDisplayDate(review.lastUpdated)}
                    </time>
                    .
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-2 shrink-0 text-xs font-semibold">
                <Link
                  to="/how-we-review"
                  className="text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] underline whitespace-nowrap"
                >
                  Read 5-point testing process
                </Link>
                <Link
                  to={authorProfilePath}
                  className="text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6] underline whitespace-nowrap"
                >
                  View {review.author.name}&rsquo;s profile
                </Link>
              </div>
            </section>

            {/* 8. Full-Department Internal Linking Silo */}
            {category && sameCategoryCrossLinks.length > 0 && (
              <section
                id="more-in-category"
                aria-labelledby="more-in-category-heading"
                className="scroll-mt-32 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-6 sm:p-8"
              >
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
                  <div>
                    <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                      Complete {category.name} Department Guide
                    </p>
                    <h2
                      id="more-in-category-heading"
                      className="text-xl font-bold text-[#111827] dark:text-[#F3F4F6] mt-0.5"
                    >
                      More Tested Picks in {category.name}
                    </h2>
                  </div>
                  <Link
                    to={`/category/${category.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors whitespace-nowrap"
                  >
                    <span>View all {sameCategoryCrossLinks.length + 1} {category.name} reviews</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>

                {(matchingSubGuides.length > 0 || matchingVersus.length > 0) && (
                  <div className="mb-5 space-y-2.5">
                    {matchingSubGuides.length > 0 && (
                      <div
                        data-testid="review-subguide-links"
                        className="p-3.5 rounded-md bg-[#FAFAFA] dark:bg-[#18222D] border border-[#E5E7EB] dark:border-[#283442] flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <span className="font-semibold text-[#4B5563] dark:text-[#9CA3AF]">
                          Included in our buying guide:
                        </span>
                        <div className="flex flex-wrap items-center gap-3">
                          {matchingSubGuides.map((subGuide) => (
                            <Link
                              key={subGuide.slug}
                              to={`/guide/${subGuide.slug}`}
                              className="inline-flex items-center gap-1 font-bold text-[#B45309] dark:text-[#F59E0B] hover:underline"
                            >
                              <span>{subGuide.h1}</span>
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {matchingVersus.length > 0 && (
                      <div
                        data-testid="review-versus-links"
                        className="p-3.5 rounded-md bg-[#FFFBEB]/60 dark:bg-[#18222D] border border-[#FCD34D] dark:border-[#3A4A5C] flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <span className="font-semibold text-[#4B5563] dark:text-[#9CA3AF]">
                          Head-to-head matchup:
                        </span>
                        <div className="flex flex-wrap items-center gap-3">
                          {matchingVersus.map((vsItem) => (
                            <Link
                              key={vsItem.slug}
                              to={`/vs/${vsItem.slug}`}
                              className="inline-flex items-center gap-1 font-bold text-[#B45309] dark:text-[#F59E0B] hover:underline"
                            >
                              <span>{vsItem.h1}</span>
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {sameCategoryCrossLinks.map(({ review: sibling, reason }) => (
                    <Link
                      key={sibling.slug}
                      to={`/review/${sibling.slug}`}
                      className="group border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-3.5 bg-[#FAFAFA] dark:bg-[#18222D] hover:bg-white dark:hover:bg-[#1F2937] hover:border-[#D1D5DB] dark:hover:border-[#3A4A5C] hover:shadow-sm transition-all flex flex-col"
                    >
                      <div className="aspect-[4/3] w-full bg-white dark:bg-[#F3F4F6] border border-[#F3F4F6] dark:border-[#283442] rounded p-2 flex items-center justify-center overflow-hidden">
                        <ResponsivePicture
                          src={sibling.image}
                          alt={sibling.productName}
                          width={240}
                          height={180}
                          sizes="(max-width: 640px) 90vw, 280px"
                          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <p className="mt-2.5 text-[11px] font-semibold text-[#B45309] dark:text-[#F59E0B]">
                        {sibling.editorialBadge}
                      </p>
                      <h3 className="mt-0.5 text-[13px] font-bold text-[#111827] dark:text-[#F3F4F6] leading-snug group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] transition-colors line-clamp-2">
                        {sibling.productName}
                      </h3>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#4B5563] dark:text-[#9CA3AF] line-clamp-2 flex-1">
                        {reason}
                      </p>
                      <div className="mt-2 pt-2 border-t border-[#E5E7EB] dark:border-[#283442] flex items-center justify-between text-[11px] text-[#4B5563] dark:text-[#9CA3AF]">
                        <span className="font-semibold text-[#111827] dark:text-[#F3F4F6] tabular-nums">
                          {sibling.scoreOutOf10.toFixed(1)}/10
                        </span>
                        <span>{sibling.priceTier}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </article>
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div
        aria-hidden={!showMobileStickyBar}
        className={`md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-[#131B24] border-t border-[#E5E7EB] dark:border-[#283442] shadow-[0_-4px_16px_rgba(19,25,33,0.1)] px-3.5 py-2 flex items-center justify-between gap-3 transition-transform duration-200 ${
          showMobileStickyBar ? 'translate-y-0' : 'translate-y-full pointer-events-none'
        }`}
      >
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-[#111827] dark:text-[#F3F4F6] truncate">{review.productName}</p>
          <p className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF] tabular-nums">
            Score {review.scoreOutOf10.toFixed(1)}/10 · {review.priceTier}
          </p>
        </div>
        <AmazonAffiliateButton
          asin={review.asin}
          productName={review.productName}
          showHelperText={false}
          compact={true}
          align="center"
        />
      </div>
    </>
  );
};
