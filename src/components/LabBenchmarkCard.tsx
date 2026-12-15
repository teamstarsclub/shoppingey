import React from 'react';
import { ArrowRight, FlaskConical, Gauge } from 'lucide-react';
import type { Category, ProductReview } from '../data/catalogMeta';
import { buildLabBenchmarkSummary } from '../utils/catalogCore';
import { Link } from './Link';

export interface LabBenchmarkCardProps {
  review: ProductReview;
  sameCategoryReviews: readonly ProductReview[];
  category?: Category;
  className?: string;
}

/**
 * Structured 5-point Lab Test Benchmark table and verified hardware telemetry
 * comparing a reviewed product against its full Shoppingey department cohort.
 */
export const LabBenchmarkCard: React.FC<LabBenchmarkCardProps> = ({
  review,
  sameCategoryReviews,
  category,
  className = '',
}) => {
  const benchmark = buildLabBenchmarkSummary(review, sameCategoryReviews, category);
  const overallDeltaFormatted =
    benchmark.overallDelta > 0
      ? `+${benchmark.overallDelta.toFixed(1)}`
      : benchmark.overallDelta.toFixed(1);

  return (
    <section
      id="lab-benchmarks"
      data-testid="lab-benchmarks"
      aria-labelledby="lab-benchmarks-heading"
      className={`scroll-mt-32 bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg overflow-hidden ${className}`}
    >
      {/* Header */}
      <div className="px-6 py-5 border-b border-[#E5E7EB] dark:border-[#283442] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
            <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Hands-On Lab Test Benchmarks · Ranked #{benchmark.departmentRank} of{' '}
              {benchmark.departmentTotal} in {benchmark.departmentName}
            </span>
          </p>
          <h2
            id="lab-benchmarks-heading"
            className="text-lg sm:text-xl font-bold text-[#111827] dark:text-[#F3F4F6] mt-1"
          >
            {review.productName} vs. {benchmark.departmentName} Average
          </h2>
          <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] mt-1">
            <strong className="text-[#111827] dark:text-[#F3F4F6]">{benchmark.protocolTitle}:</strong>{' '}
            {benchmark.protocolFocus}
          </p>
        </div>

        <Link
          to="/how-we-review"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] underline whitespace-nowrap shrink-0"
        >
          <span>Full test methodology</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* 3-Metric Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB] dark:divide-[#283442] bg-[#FAFAFA] dark:bg-[#18222D] border-b border-[#E5E7EB] dark:border-[#283442]">
        <div className="px-6 py-3.5">
          <p className="text-[11px] font-semibold text-[#4B5563] dark:text-[#9CA3AF]">
            Overall Lab Score vs. Cohort
          </p>
          <p className="mt-0.5 text-base font-extrabold text-[#111827] dark:text-[#F3F4F6] tabular-nums">
            {benchmark.overallScore.toFixed(1)}/10{' '}
            <span className="text-xs font-normal text-[#4B5563] dark:text-[#9CA3AF]">
              (Dept. avg {benchmark.departmentAvgOverall.toFixed(1)})
            </span>
          </p>
        </div>

        <div className="px-6 py-3.5">
          <p className="text-[11px] font-semibold text-[#4B5563] dark:text-[#9CA3AF]">
            Department Score Variance
          </p>
          <p
            className={`mt-0.5 text-base font-extrabold tabular-nums ${
              benchmark.overallDelta > 0
                ? 'text-[#059669] dark:text-[#34D399]'
                : benchmark.overallDelta < 0
                  ? 'text-[#B45309] dark:text-[#F59E0B]'
                  : 'text-[#111827] dark:text-[#F3F4F6]'
            }`}
          >
            {overallDeltaFormatted} pts{' '}
            <span className="text-xs font-normal text-[#4B5563] dark:text-[#9CA3AF]">
              {benchmark.overallDelta >= 0 ? 'above cohort mean' : 'vs. cohort mean'}
            </span>
          </p>
        </div>

        <div className="px-6 py-3.5">
          <p className="text-[11px] font-semibold text-[#4B5563] dark:text-[#9CA3AF]">
            Department Leaderboard Standing
          </p>
          <p className="mt-0.5 text-base font-extrabold text-[#111827] dark:text-[#F3F4F6] tabular-nums">
            #{benchmark.departmentRank}{' '}
            <span className="text-xs font-normal text-[#4B5563] dark:text-[#9CA3AF]">
              of {benchmark.departmentTotal} tested models
            </span>
          </p>
        </div>
      </div>

      {/* 5-Criterion Benchmark Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left border-collapse">
          <thead>
            <tr className="bg-[#F9FAFB] dark:bg-[#18222D] border-b border-[#E5E7EB] dark:border-[#283442] text-[11px] font-bold uppercase tracking-wider text-[#4B5563] dark:text-[#9CA3AF]">
              <th scope="col" className="px-6 py-3">
                Test Criterion
              </th>
              <th scope="col" className="px-4 py-3">
                Measured Score
              </th>
              <th scope="col" className="px-4 py-3">
                Dept. Average
              </th>
              <th scope="col" className="px-4 py-3">
                Variance
              </th>
              <th scope="col" className="px-6 py-3 text-right">
                Standing ({benchmark.departmentTotal} tested)
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#283442] text-sm">
            {benchmark.criteriaBenchmarks.map((row, idx) => {
              const deltaText =
                row.delta > 0 ? `+${row.delta.toFixed(1)}` : row.delta.toFixed(1);
              return (
                <tr
                  key={row.key}
                  className={
                    idx % 2 === 0
                      ? 'bg-white dark:bg-[#131B24]'
                      : 'bg-[#F9FAFB]/60 dark:bg-[#18222D]/60'
                  }
                >
                  <th
                    scope="row"
                    className="px-6 py-3 font-semibold text-[#111827] dark:text-[#F3F4F6]"
                  >
                    {row.label}
                  </th>
                  <td className="px-4 py-3 font-mono font-bold text-[#111827] dark:text-[#F3F4F6] tabular-nums">
                    {row.productScore.toFixed(1)} / 10
                  </td>
                  <td className="px-4 py-3 font-mono text-[#4B5563] dark:text-[#9CA3AF] tabular-nums">
                    {row.departmentAvg.toFixed(1)} / 10
                  </td>
                  <td
                    className={`px-4 py-3 font-mono font-semibold tabular-nums ${
                      row.delta > 0
                        ? 'text-[#059669] dark:text-[#34D399]'
                        : row.delta < 0
                          ? 'text-[#B45309] dark:text-[#F59E0B]'
                          : 'text-[#4B5563] dark:text-[#9CA3AF]'
                    }`}
                  >
                    {deltaText}
                  </td>
                  <td className="px-6 py-3 text-right text-xs tabular-nums">
                    <span
                      className={
                        row.standing === 'Dept. Leader'
                          ? 'font-bold text-[#B45309] dark:text-[#F59E0B]'
                          : row.standing === 'Above Avg'
                            ? 'font-semibold text-[#059669] dark:text-[#34D399]'
                            : 'font-medium text-[#4B5563] dark:text-[#9CA3AF]'
                      }
                    >
                      {row.standing} · #{row.departmentRank}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Quantified Telemetry & Test Findings */}
      {benchmark.measuredObservations.length > 0 && (
        <div className="p-6 border-t border-[#E5E7EB] dark:border-[#283442] bg-[#FAFAFA] dark:bg-[#18222D]">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111827] dark:text-[#F3F4F6] mb-3">
            <Gauge className="w-3.5 h-3.5 text-[#D97706] dark:text-[#F59E0B]" aria-hidden="true" />
            <span>Verified Hardware Telemetry &amp; Lab Observations</span>
          </p>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {benchmark.measuredObservations.map((obs, idx) => (
              <div
                key={`${obs.source}-${idx}`}
                className="bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-md p-3"
              >
                <dt className="text-[11px] font-semibold text-[#B45309] dark:text-[#F59E0B]">
                  {obs.source}
                </dt>
                <dd className="mt-1 text-[#1F2937] dark:text-[#E5E7EB] leading-relaxed">
                  {obs.metric}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
};
