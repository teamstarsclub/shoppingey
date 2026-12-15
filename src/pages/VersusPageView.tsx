import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  Compass,
  HelpCircle,
  Scale,
} from 'lucide-react';
import { CATEGORIES, type ProductReview } from '../data/catalogMeta';
import {
  buildBreadcrumbJsonLd,
  buildVersusFaqJsonLd,
  buildVersusPageJsonLd,
  formatDisplayDate,
  getBuyingSubGuidesByCategory,
  getCategoryBySlug,
  getLatestReviewIsoDateFrom,
  getVersusComparisonsByCategory,
  resolveBestForLabel,
  type VersusComparison,
} from '../utils/catalogCore';
import { AdSlot } from '../components/AdSlot';
import { AmazonAffiliateButton } from '../components/AmazonAffiliateButton';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CompareToggleButton } from '../components/CompareTray';
import { Link } from '../components/Link';
import { ProductImage } from '../components/ProductImage';
import { SchemaMarkup } from '../components/SchemaMarkup';
import { SEOHead } from '../components/SEOHead';
import { StarRating } from '../components/StarRating';

export interface VersusPageViewProps {
  comparison: VersusComparison;
  productA: ProductReview;
  productB: ProductReview;
}

interface ScoreRow {
  label: string;
  key: keyof ProductReview['criteriaScores'];
}

const SCORE_ROWS: readonly ScoreRow[] = [
  { label: 'Build Quality', key: 'buildQuality' },
  { label: 'Performance', key: 'performance' },
  { label: 'Value', key: 'value' },
  { label: 'Ease of Use', key: 'easeOfUse' },
  { label: 'Durability', key: 'durability' },
];

function shortModelLabel(productName: string): string {
  const words = productName.trim().split(/\s+/);
  return words.slice(0, 3).join(' ');
}

function edgeLabel(scoreA: number, scoreB: number, nameA: string, nameB: string): string {
  const diff = Number((scoreA - scoreB).toFixed(1));
  if (Math.abs(diff) < 0.05) {
    return 'Tie';
  }
  return diff > 0 ? nameA : nameB;
}

export const VersusPageView: React.FC<VersusPageViewProps> = ({
  comparison,
  productA,
  productB,
}) => {
  const category = getCategoryBySlug(comparison.categorySlug, CATEGORIES);
  const lastModified = getLatestReviewIsoDateFrom([productA, productB]);
  const leadProduct = productB.scoreOutOf10 > productA.scoreOutOf10 ? productB : productA;

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    ...(category ? [{ name: category.name, path: `/category/${category.slug}` }] : []),
    { name: comparison.shortTitle, path: `/vs/${comparison.slug}` },
  ];

  const faqSchema = buildVersusFaqJsonLd(comparison);
  const schemas = [
    buildVersusPageJsonLd(comparison, category, productA, productB),
    ...(faqSchema ? [faqSchema] : []),
    buildBreadcrumbJsonLd(breadcrumbs),
  ];

  const shortA = shortModelLabel(productA.productName);
  const shortB = shortModelLabel(productB.productName);
  const bestForA = resolveBestForLabel(productA);
  const bestForB = resolveBestForLabel(productB);

  const siblingVersus = getVersusComparisonsByCategory(comparison.categorySlug).filter(
    (item) => item.slug !== comparison.slug
  );
  const relatedGuides = getBuyingSubGuidesByCategory(comparison.categorySlug).filter((guide) =>
    guide.reviewSlugs.includes(productA.slug) || guide.reviewSlugs.includes(productB.slug)
  );

  // Align specs across both products cleanly without losing unique rows
  const specRows: Array<{ label: string; valueA: string; valueB: string }> = [];
  const seenLabels = new Set<string>();
  const mapB = new Map(productB.specs.map((s) => [s.label.toLowerCase(), s.value]));
  for (const spec of productA.specs) {
    const key = spec.label.toLowerCase();
    seenLabels.add(key);
    specRows.push({
      label: spec.label,
      valueA: spec.value,
      valueB: mapB.get(key) ?? '—',
    });
  }
  for (const spec of productB.specs) {
    const key = spec.label.toLowerCase();
    if (!seenLabels.has(key)) {
      seenLabels.add(key);
      specRows.push({
        label: spec.label,
        valueA: '—',
        valueB: spec.value,
      });
    }
  }

  return (
    <>
      <SEOHead
        title={comparison.seoTitle}
        description={comparison.metaDescription}
        canonicalPath={`/vs/${comparison.slug}`}
        ogType="article"
        image={leadProduct.image}
        imageAlt={`${comparison.h1} — side-by-side comparison on Shoppingey.com`}
        publishedTime={`${lastModified}T08:00:00Z`}
        modifiedTime={`${lastModified}T08:00:00Z`}
        section={category?.name ?? comparison.categorySlug}
        tags={[
          comparison.shortTitle,
          productA.productName,
          productB.productName,
          category?.name ?? comparison.categorySlug,
          'Head-to-Head Comparison',
        ]}
      />
      <SchemaMarkup id={`vs-${comparison.slug}`} schemas={schemas} />

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Breadcrumbs items={breadcrumbs} className="mb-5" />

        {/* Editorial Hero Intro */}
        <section className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-6 sm:p-8 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
              <Scale className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{category?.name ?? 'Department'} Head-to-Head Comparison</span>
            </p>
            <span className="text-xs text-[#4B5563] dark:text-[#9CA3AF]">
              Updated <time dateTime={lastModified}>{formatDisplayDate(lastModified)}</time>
            </span>
          </div>

          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827] dark:text-[#F3F4F6]">
            {comparison.h1}
          </h1>

          <p className="mt-3 text-[15px] leading-relaxed text-[#4B5563] dark:text-[#9CA3AF] max-w-3xl">
            {comparison.verdictSummary}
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
              href="#versus-verdict"
              className="text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors"
            >
              Quick Verdict
            </a>
            <a
              href="#score-duel"
              className="text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors"
            >
              Lab Score Duel
            </a>
            <a
              href="#spec-comparison"
              className="text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors"
            >
              Specs &amp; Dimensions
            </a>
            <a
              href="#versus-decision"
              className="text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors"
            >
              Which Should You Buy?
            </a>
            <a
              href="#versus-faqs"
              className="text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors"
            >
              FAQs
            </a>
          </div>
        </section>

        {/* Split Hero Contenders */}
        <section aria-label="Matched contenders" className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {[
            { item: productA, bestFor: bestForA, label: 'Option A' },
            { item: productB, bestFor: bestForB, label: 'Option B' },
          ].map(({ item, bestFor, label }) => {
            const isLead = item.slug === leadProduct.slug && productA.scoreOutOf10 !== productB.scoreOutOf10;
            return (
              <article
                key={item.slug}
                className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-5 sm:p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                      {label} · {bestFor}
                    </span>
                    <span className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                      {isLead ? `${item.editorialBadge} · Score Leader` : item.editorialBadge}
                    </span>
                  </div>

                  <Link
                    to={`/review/${item.slug}`}
                    className="block border border-[#E5E7EB] dark:border-[#283442] rounded-lg overflow-hidden bg-white dark:bg-[#18222D]"
                  >
                    <ProductImage
                      src={item.image}
                      alt={item.imageAlt}
                      priority={true}
                      sizes="(max-width: 768px) 92vw, 480px"
                    />
                  </Link>

                  <h2 className="mt-4 text-lg sm:text-xl font-bold text-[#111827] dark:text-[#F3F4F6] leading-snug">
                    <Link
                      to={`/review/${item.slug}`}
                      className="hover:text-[#B45309] dark:hover:text-[#F59E0B] transition-colors"
                    >
                      {item.productName}
                    </Link>
                  </h2>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F3F4F6] dark:border-[#283442]">
                    <StarRating rating={item.rating} scoreOutOf10={item.scoreOutOf10} size="sm" />
                    <span className="text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                      Price Tier: <strong className="text-[#111827] dark:text-[#F3F4F6]">{item.priceTier}</strong>
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#374151] dark:text-[#D1D5DB]">
                    {item.quickVerdict}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E5E7EB] dark:border-[#283442] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <AmazonAffiliateButton asin={item.asin} productName={item.productName} align="left" />
                    <CompareToggleButton slug={item.slug} productName={item.productName} size="sm" />
                  </div>
                  <Link
                    to={`/review/${item.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] underline whitespace-nowrap"
                  >
                    <span>Read full review</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </section>

        {/* Quick Verdict Callout */}
        <section
          id="versus-verdict"
          aria-labelledby="versus-verdict-heading"
          className="scroll-mt-28 bg-[#FFFBEB]/60 dark:bg-[#18222D] border border-[#FCD34D] dark:border-[#3A4A5C] rounded-lg p-5 sm:p-6 mb-6"
        >
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
            <Award className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bottom-Line Verdict</span>
          </p>
          <h2
            id="versus-verdict-heading"
            className="mt-1 text-lg font-bold text-[#111827] dark:text-[#F3F4F6]"
          >
            Which One Wins in Real Testing?
          </h2>
          <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#1F2937] dark:text-[#E5E7EB]">
            {comparison.winnerReason}
          </p>
        </section>

        {/* Top Banner Ad */}
        <AdSlot slotNumber={4} routeKey={`vs-${comparison.slug}-top`} className="mb-6" />

        {/* 5-Criterion Lab Score Duel Table */}
        <section
          id="score-duel"
          aria-labelledby="score-duel-heading"
          className="scroll-mt-28 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg overflow-hidden mb-6"
        >
          <div className="px-5 sm:px-6 py-4 border-b border-[#E5E7EB] dark:border-[#283442]">
            <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
              5-Point Lab Benchmarks
            </p>
            <h2
              id="score-duel-heading"
              className="text-lg sm:text-xl font-bold text-[#111827] dark:text-[#F3F4F6] mt-0.5"
            >
              Score Breakdown: {shortA} vs. {shortB}
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left border-collapse">
              <thead>
                <tr className="bg-[#F9FAFB] dark:bg-[#18222D] border-b border-[#E5E7EB] dark:border-[#283442] text-[11px] font-bold uppercase tracking-wider text-[#4B5563] dark:text-[#9CA3AF]">
                  <th scope="col" className="px-5 py-3 w-[34%]">Test Criterion</th>
                  <th scope="col" className="px-4 py-3 w-[22%]">{shortA}</th>
                  <th scope="col" className="px-4 py-3 w-[22%]">{shortB}</th>
                  <th scope="col" className="px-5 py-3 w-[22%]">Edge</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#283442] text-sm">
                {SCORE_ROWS.map((row) => {
                  const valA = productA.criteriaScores[row.key];
                  const valB = productB.criteriaScores[row.key];
                  const winner = edgeLabel(valA, valB, shortA, shortB);
                  return (
                    <tr key={row.key} className="bg-white dark:bg-[#131B24]">
                      <th scope="row" className="px-5 py-3.5 font-semibold text-[#111827] dark:text-[#F3F4F6]">
                        {row.label}
                      </th>
                      <td className="px-4 py-3.5 font-mono tabular-nums text-[#1F2937] dark:text-[#E5E7EB]">
                        <span className={valA > valB ? 'font-bold text-[#059669] dark:text-[#34D399]' : ''}>
                          {valA.toFixed(1)} / 5.0
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono tabular-nums text-[#1F2937] dark:text-[#E5E7EB]">
                        <span className={valB > valA ? 'font-bold text-[#059669] dark:text-[#34D399]' : ''}>
                          {valB.toFixed(1)} / 5.0
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                        {winner}
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-[#F9FAFB] dark:bg-[#18222D] font-bold">
                  <th scope="row" className="px-5 py-3.5 text-[#111827] dark:text-[#F3F4F6]">
                    Overall Shoppingey Score
                  </th>
                  <td className="px-4 py-3.5 font-mono tabular-nums text-[#111827] dark:text-[#F3F4F6]">
                    {productA.scoreOutOf10.toFixed(1)} / 10
                  </td>
                  <td className="px-4 py-3.5 font-mono tabular-nums text-[#111827] dark:text-[#F3F4F6]">
                    {productB.scoreOutOf10.toFixed(1)} / 10
                  </td>
                  <td className="px-5 py-3.5 text-xs font-bold text-[#B45309] dark:text-[#F59E0B]">
                    {edgeLabel(productA.scoreOutOf10, productB.scoreOutOf10, shortA, shortB)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Side-by-Side Specs & Physical Dimensions */}
        <section
          id="spec-comparison"
          aria-labelledby="spec-comparison-heading"
          className="scroll-mt-28 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg overflow-hidden mb-6"
        >
          <div className="px-5 sm:px-6 py-4 border-b border-[#E5E7EB] dark:border-[#283442]">
            <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
              Measured Specifications
            </p>
            <h2
              id="spec-comparison-heading"
              className="text-lg sm:text-xl font-bold text-[#111827] dark:text-[#F3F4F6] mt-0.5"
            >
              Dimensions &amp; Technical Specs Side by Side
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left border-collapse">
              <thead>
                <tr className="bg-[#F9FAFB] dark:bg-[#18222D] border-b border-[#E5E7EB] dark:border-[#283442] text-[11px] font-bold uppercase tracking-wider text-[#4B5563] dark:text-[#9CA3AF]">
                  <th scope="col" className="px-5 py-3 w-[30%]">Specification</th>
                  <th scope="col" className="px-4 py-3 w-[35%]">{shortA}</th>
                  <th scope="col" className="px-5 py-3 w-[35%]">{shortB}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#283442] text-sm">
                <tr className="bg-white dark:bg-[#131B24]">
                  <th scope="row" className="px-5 py-3 font-semibold text-[#111827] dark:text-[#F3F4F6]">
                    Price Tier &amp; Use Case
                  </th>
                  <td className="px-4 py-3 text-[#374151] dark:text-[#D1D5DB]">
                    {productA.priceTier} · {bestForA}
                  </td>
                  <td className="px-5 py-3 text-[#374151] dark:text-[#D1D5DB]">
                    {productB.priceTier} · {bestForB}
                  </td>
                </tr>
                <tr className="bg-white dark:bg-[#131B24]">
                  <th scope="row" className="px-5 py-3 font-semibold text-[#111827] dark:text-[#F3F4F6]">
                    Footprint (W × H × D)
                  </th>
                  <td className="px-4 py-3 text-[#374151] dark:text-[#D1D5DB]">
                    {productA.dimensionsSummary.width} × {productA.dimensionsSummary.height} × {productA.dimensionsSummary.depth}
                  </td>
                  <td className="px-5 py-3 text-[#374151] dark:text-[#D1D5DB]">
                    {productB.dimensionsSummary.width} × {productB.dimensionsSummary.height} × {productB.dimensionsSummary.depth}
                  </td>
                </tr>
                <tr className="bg-white dark:bg-[#131B24]">
                  <th scope="row" className="px-5 py-3 font-semibold text-[#111827] dark:text-[#F3F4F6]">
                    Weight
                  </th>
                  <td className="px-4 py-3 text-[#374151] dark:text-[#D1D5DB]">
                    {productA.dimensionsSummary.weight}
                  </td>
                  <td className="px-5 py-3 text-[#374151] dark:text-[#D1D5DB]">
                    {productB.dimensionsSummary.weight}
                  </td>
                </tr>
                {specRows.map((row) => (
                  <tr key={row.label} className="bg-white dark:bg-[#131B24]">
                    <th scope="row" className="px-5 py-3 font-semibold text-[#111827] dark:text-[#F3F4F6]">
                      {row.label}
                    </th>
                    <td className="px-4 py-3 text-[#374151] dark:text-[#D1D5DB]">{row.valueA}</td>
                    <td className="px-5 py-3 text-[#374151] dark:text-[#D1D5DB]">{row.valueB}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Choose A vs. Choose B Decision Split */}
        <section
          id="versus-decision"
          aria-labelledby="versus-decision-heading"
          className="scroll-mt-28 mb-6"
        >
          <div className="mb-3">
            <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
              Buyer Decision Guide
            </p>
            <h2
              id="versus-decision-heading"
              className="text-lg sm:text-xl font-bold text-[#111827] dark:text-[#F3F4F6] mt-0.5"
            >
              Which Model Fits Your Home Better?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                item: productA,
                shortName: shortA,
                bestFor: bestForA,
                reasons: comparison.chooseAIf,
              },
              {
                item: productB,
                shortName: shortB,
                bestFor: bestForB,
                reasons: comparison.chooseBIf,
              },
            ].map(({ item, shortName, bestFor, reasons }) => (
              <div
                key={item.slug}
                className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-5 sm:p-6 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                    {bestFor}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[#111827] dark:text-[#F3F4F6]">
                    Choose {shortName} If…
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-sm text-[#374151] dark:text-[#D1D5DB]">
                    {reasons.map((reason) => (
                      <li key={reason} className="flex items-start gap-2.5">
                        <Check
                          className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E5E7EB] dark:border-[#283442] flex flex-wrap items-center justify-between gap-3">
                  <AmazonAffiliateButton asin={item.asin} productName={item.productName} align="left" />
                  <Link
                    to={`/review/${item.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] underline"
                  >
                    <span>Full {shortName} review</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Display Ad */}
        <AdSlot slotNumber={6} routeKey={`vs-${comparison.slug}-bottom`} className="my-6" />

        {/* Versus FAQs matching FAQPage JSON-LD */}
        <section
          id="versus-faqs"
          aria-labelledby="versus-faqs-heading"
          className="scroll-mt-28 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-6 sm:p-8"
        >
          <div className="mb-4">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Head-to-Head FAQs</span>
            </p>
            <h2
              id="versus-faqs-heading"
              className="text-lg sm:text-xl font-bold text-[#111827] dark:text-[#F3F4F6] mt-0.5"
            >
              Frequently Asked Questions: {shortA} vs. {shortB}
            </h2>
          </div>

          <div className="divide-y divide-[#E5E7EB] dark:divide-[#283442] border-t border-b border-[#E5E7EB] dark:border-[#283442]">
            {comparison.faqs.map((faq, idx) => (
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

        {/* Companion Guides, Sibling Matchup & Department Hub */}
        <section
          aria-labelledby="versus-related-heading"
          className="mt-10 pt-8 border-t border-[#E5E7EB] dark:border-[#283442]"
        >
          <h2
            id="versus-related-heading"
            className="text-lg font-bold text-[#111827] dark:text-[#F3F4F6] mb-4 flex items-center gap-2"
          >
            <Compass className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B]" aria-hidden="true" />
            <span>Related Buying Guides &amp; Comparisons</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {relatedGuides.map((guide) => (
              <Link
                key={guide.slug}
                to={`/guide/${guide.slug}`}
                className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-5 hover:border-[#D1D5DB] dark:hover:border-[#3A4A5C] hover:shadow-sm transition-all flex items-center justify-between gap-4 group"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                    Buying Guide · {guide.reviewSlugs.length} Tested Picks
                  </p>
                  <p className="mt-1 text-base font-bold text-[#111827] dark:text-[#F3F4F6] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] transition-colors">
                    {guide.h1}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#111827] dark:group-hover:text-[#F3F4F6] shrink-0" aria-hidden="true" />
              </Link>
            ))}

            {siblingVersus.map((sibling) => (
              <Link
                key={sibling.slug}
                to={`/vs/${sibling.slug}`}
                className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-5 hover:border-[#D1D5DB] dark:hover:border-[#3A4A5C] hover:shadow-sm transition-all flex items-center justify-between gap-4 group"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                    Sibling Head-to-Head
                  </p>
                  <p className="mt-1 text-base font-bold text-[#111827] dark:text-[#F3F4F6] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] transition-colors">
                    {sibling.shortTitle}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#111827] dark:group-hover:text-[#F3F4F6] shrink-0" aria-hidden="true" />
              </Link>
            ))}

            {category && (
              <Link
                to={`/category/${category.slug}`}
                className="bg-[#FAFAFA] dark:bg-[#18222D] border border-[#E5E7EB] dark:border-[#283442] rounded-lg p-5 hover:border-[#D1D5DB] dark:hover:border-[#3A4A5C] hover:shadow-sm transition-all flex items-center justify-between gap-4 group"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                    Department Hub
                  </p>
                  <p className="mt-1 text-base font-bold text-[#111827] dark:text-[#F3F4F6] group-hover:text-[#B45309] dark:group-hover:text-[#F59E0B] transition-colors">
                    Browse All {category.name} Reviews
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#111827] dark:group-hover:text-[#F3F4F6] shrink-0" aria-hidden="true" />
              </Link>
            )}
          </div>
        </section>
      </div>
    </>
  );
};
