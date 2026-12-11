import React, { useEffect } from 'react';
import { ArrowRight, Award, Check, Scale, X } from 'lucide-react';
import { getCategoryBySlug } from '../utils/catalogCore';
import {
  MAX_COMPARE_ITEMS,
  resolveCompareWinnerSlug,
  useCompare,
} from '../utils/compare';
import { AmazonAffiliateButton } from './AmazonAffiliateButton';
import { Link } from './Link';
import { ResponsivePicture } from './ResponsivePicture';
import { StarRating } from './StarRating';

export interface CompareToggleButtonProps {
  slug: string;
  productName: string;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Compact editorial "Compare" shortlist toggle for cards, category rows, and review hero boxes.
 */
export const CompareToggleButton: React.FC<CompareToggleButtonProps> = ({
  slug,
  productName,
  size = 'sm',
  className = '',
}) => {
  const { isSelected, canAddMore, toggleCompare } = useCompare();
  const selected = isSelected(slug);
  const disabled = !selected && !canAddMore;

  return (
    <button
      type="button"
      onClick={() => toggleCompare(slug)}
      disabled={disabled}
      aria-pressed={selected}
      aria-label={
        selected
          ? `Remove ${productName} from side-by-side comparison`
          : disabled
            ? `Comparison list full (${MAX_COMPARE_ITEMS} products max)`
            : `Add ${productName} to side-by-side comparison`
      }
      title={
        disabled
          ? `Maximum ${MAX_COMPARE_ITEMS} products can be compared at once`
          : selected
            ? 'Remove from comparison'
            : 'Add to comparison'
      }
      data-compare-toggle={slug}
      className={`inline-flex items-center justify-center gap-1.5 border rounded-md font-semibold transition-colors whitespace-nowrap ${
        size === 'md' ? 'px-3.5 py-2 text-xs' : 'px-3 py-2 text-[12px]'
      } ${
        selected
          ? 'bg-[#131921] text-[#F59E0B] border-[#131921] dark:bg-[#F59E0B] dark:text-[#131921] dark:border-[#F59E0B] cursor-pointer'
          : disabled
            ? 'bg-[#F9FAFB] dark:bg-[#18222D] text-[#9CA3AF] dark:text-[#6B7280] border-[#E5E7EB] dark:border-[#283442] cursor-not-allowed'
            : 'bg-white dark:bg-[#18222D] text-[#374151] dark:text-[#D1D5DB] border-[#E5E7EB] dark:border-[#283442] hover:border-[#F59E0B] hover:text-[#111827] dark:hover:text-[#F3F4F6] cursor-pointer'
      } ${className}`}
    >
      {selected ? (
        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Scale className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{selected ? 'Comparing' : 'Compare'}</span>
    </button>
  );
};

export interface CompareTrayProps {
  activePath: string;
}

/**
 * Floating shortlist tray (visible only when >= 1 product is pinned) and accessible
 * side-by-side comparison matrix dialog with lab scores, specs, pros/cons, and Amazon CTAs.
 */
export const CompareTray: React.FC<CompareTrayProps> = ({ activePath }) => {
  const {
    selectedItems,
    isModalOpen,
    setIsModalOpen,
    removeCompare,
    clearCompare,
  } = useCompare();

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsModalOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen, setIsModalOpen]);

  if (selectedItems.length === 0) {
    return null;
  }

  const winnerSlug = resolveCompareWinnerSlug(selectedItems);
  const offsetAboveReviewStickyBar = activePath.startsWith('/review/')
    ? 'bottom-[68px] md:bottom-0'
    : 'bottom-0';

  return (
    <>
      {/* Sticky Bottom Shortlist Bar */}
      <aside
        aria-label="Product comparison shortlist"
        data-testid="compare-tray"
        className={`fixed left-0 right-0 ${offsetAboveReviewStickyBar} z-40 bg-[#131921] text-white border-t border-white/15 shadow-[0_-6px_24px_rgba(19,25,33,0.28)]`}
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar min-w-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F59E0B] whitespace-nowrap shrink-0">
              <Scale className="w-4 h-4" aria-hidden="true" />
              <span>
                Compare ({selectedItems.length}/{MAX_COMPARE_ITEMS})
              </span>
            </span>

            <div className="flex items-center gap-2">
              {selectedItems.map((item) => (
                <div
                  key={item.slug}
                  className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded px-2 py-1 max-w-[190px] shrink-0"
                >
                  <ResponsivePicture
                    src={item.image}
                    alt=""
                    width={28}
                    height={21}
                    sizes="28px"
                    className="w-7 h-5 object-contain bg-white rounded shrink-0"
                  />
                  <span className="text-xs font-medium text-[#F3F4F6] truncate">
                    {item.productName}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeCompare(item.slug)}
                    aria-label={`Remove ${item.productName} from comparison`}
                    className="text-[#D1D5DB] hover:text-[#F59E0B] transition-colors shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={clearCompare}
              className="text-xs font-medium text-[#D1D5DB] hover:text-white transition-colors px-2 py-1.5 cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={selectedItems.length < 2}
              onClick={() => setIsModalOpen(true)}
              data-testid="open-compare-modal"
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-md transition-colors whitespace-nowrap ${
                selectedItems.length >= 2
                  ? 'bg-[#F59E0B] hover:bg-[#D97706] text-[#131921] cursor-pointer'
                  : 'bg-white/10 text-[#9CA3AF] cursor-not-allowed'
              }`}
            >
              <span>
                {selectedItems.length < 2
                  ? 'Pick 1 more to compare'
                  : `Compare Side-by-Side (${selectedItems.length})`}
              </span>
              {selectedItems.length >= 2 && <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Side-by-Side Comparison Dialog */}
      {isModalOpen && selectedItems.length >= 2 && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsModalOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="compare-modal-title"
            data-testid="compare-modal"
            className="w-full max-w-[1160px] max-h-[90vh] bg-white dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-xl shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-5 sm:px-6 py-4 bg-[#F9FAFB] dark:bg-[#18222D] border-b border-[#E5E7EB] dark:border-[#283442] flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#B45309] dark:text-[#F59E0B] flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Side-by-Side Buyer Comparison</span>
                </p>
                <h2
                  id="compare-modal-title"
                  className="text-lg sm:text-xl font-bold text-[#111827] dark:text-[#F3F4F6] mt-0.5"
                >
                  Comparing {selectedItems.length} Tested Amazon Picks
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close comparison dialog"
                className="p-2 rounded-md text-[#4B5563] dark:text-[#9CA3AF] hover:bg-[#E5E7EB] dark:hover:bg-[#283442] hover:text-[#111827] dark:hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-auto flex-1">
              <table className="w-full min-w-[680px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E7EB] dark:border-[#283442] bg-white dark:bg-[#131B24]">
                    <th
                      scope="col"
                      className="w-[150px] px-4 py-4 text-xs font-bold uppercase tracking-wider text-[#4B5563] dark:text-[#9CA3AF] align-bottom"
                    >
                      Metric
                    </th>
                    {selectedItems.map((item) => {
                      const isWinner = item.slug === winnerSlug;
                      const cat = getCategoryBySlug(item.categorySlug);
                      return (
                        <th
                          key={item.slug}
                          scope="col"
                          className={`px-4 py-4 align-top font-normal border-l border-[#E5E7EB] dark:border-[#283442] ${
                            isWinner ? 'bg-[#FFFBEB]/60 dark:bg-[#F59E0B]/10' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-2">
                            {isWinner ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B45309] dark:text-[#F59E0B]">
                                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                                Highest Lab Score
                              </span>
                            ) : (
                              <span className="text-[11px] font-semibold text-[#4B5563] dark:text-[#9CA3AF]">
                                {item.editorialBadge}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => removeCompare(item.slug)}
                              aria-label={`Remove ${item.productName} from comparison`}
                              className="text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <Link
                            to={`/review/${item.slug}`}
                            onClick={() => setIsModalOpen(false)}
                            className="block w-full aspect-[4/3] max-h-[140px] bg-white dark:bg-[#F3F4F6] border border-[#E5E7EB] dark:border-[#283442] rounded-md p-2 mb-2.5 overflow-hidden"
                          >
                            <ResponsivePicture
                              src={item.image}
                              alt={item.imageAlt}
                              width={220}
                              height={165}
                              sizes="220px"
                              className="w-full h-full object-contain mix-blend-multiply"
                            />
                          </Link>

                          <Link
                            to={`/review/${item.slug}`}
                            onClick={() => setIsModalOpen(false)}
                            className="block text-sm font-bold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] leading-snug line-clamp-2"
                          >
                            {item.productName}
                          </Link>
                          <p className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF] mt-1">
                            {cat?.name} · {item.priceTier}
                          </p>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#283442] text-xs">
                  <tr>
                    <th scope="row" className="px-4 py-3 font-bold text-[#111827] dark:text-[#F3F4F6] bg-[#F9FAFB] dark:bg-[#18222D]">
                      Lab Score
                    </th>
                    {selectedItems.map((item) => (
                      <td
                        key={item.slug}
                        className={`px-4 py-3 border-l border-[#E5E7EB] dark:border-[#283442] ${
                          item.slug === winnerSlug ? 'bg-[#FFFBEB]/40 dark:bg-[#F59E0B]/5' : ''
                        }`}
                      >
                        <p className="text-base font-extrabold text-[#111827] dark:text-[#F3F4F6] tabular-nums">
                          {item.scoreOutOf10.toFixed(1)}
                          <span className="text-xs font-normal text-[#4B5563] dark:text-[#9CA3AF]"> / 10</span>
                        </p>
                        <div className="mt-1">
                          <StarRating rating={item.rating} size="sm" />
                        </div>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <th scope="row" className="px-4 py-3 font-bold text-[#111827] dark:text-[#F3F4F6] bg-[#F9FAFB] dark:bg-[#18222D]">
                      Editor Verdict
                    </th>
                    {selectedItems.map((item) => (
                      <td
                        key={item.slug}
                        className="px-4 py-3 border-l border-[#E5E7EB] dark:border-[#283442] text-[#374151] dark:text-[#D1D5DB] leading-relaxed align-top"
                      >
                        {item.quickVerdict}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <th scope="row" className="px-4 py-3 font-bold text-[#111827] dark:text-[#F3F4F6] bg-[#F9FAFB] dark:bg-[#18222D]">
                      Key Specs
                    </th>
                    {selectedItems.map((item) => (
                      <td
                        key={item.slug}
                        className="px-4 py-3 border-l border-[#E5E7EB] dark:border-[#283442] align-top"
                      >
                        <dl className="space-y-1.5">
                          {item.specs.slice(0, 3).map((spec) => (
                            <div key={spec.label}>
                              <dt className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF]">{spec.label}</dt>
                              <dd className="font-semibold text-[#111827] dark:text-[#F3F4F6]">{spec.value}</dd>
                            </div>
                          ))}
                        </dl>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <th scope="row" className="px-4 py-3 font-bold text-[#065F46] dark:text-[#34D399] bg-[#F9FAFB] dark:bg-[#18222D]">
                      Standout Pro
                    </th>
                    {selectedItems.map((item) => (
                      <td
                        key={item.slug}
                        className="px-4 py-3 border-l border-[#E5E7EB] dark:border-[#283442] text-[#374151] dark:text-[#D1D5DB] align-top"
                      >
                        {item.pros[0] && (
                          <div className="flex items-start gap-1.5">
                            <Check className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{item.pros[0]}</span>
                          </div>
                        )}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <th scope="row" className="px-4 py-3 font-bold text-[#991B1B] dark:text-[#F87171] bg-[#F9FAFB] dark:bg-[#18222D]">
                      Worth Knowing
                    </th>
                    {selectedItems.map((item) => (
                      <td
                        key={item.slug}
                        className="px-4 py-3 border-l border-[#E5E7EB] dark:border-[#283442] text-[#374151] dark:text-[#D1D5DB] align-top"
                      >
                        {item.cons[0] && (
                          <div className="flex items-start gap-1.5">
                            <X className="w-3.5 h-3.5 text-[#DC2626] dark:text-[#F87171] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{item.cons[0]}</span>
                          </div>
                        )}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <th scope="row" className="px-4 py-3 font-bold text-[#111827] dark:text-[#F3F4F6] bg-[#F9FAFB] dark:bg-[#18222D]">
                      Check Amazon
                    </th>
                    {selectedItems.map((item) => (
                      <td
                        key={item.slug}
                        className="px-4 py-3 border-l border-[#E5E7EB] dark:border-[#283442] align-middle"
                      >
                        <div className="space-y-2">
                          <AmazonAffiliateButton
                            asin={item.asin}
                            productName={item.productName}
                            showHelperText={false}
                            compact={true}
                            align="left"
                          />
                          <Link
                            to={`/review/${item.slug}`}
                            onClick={() => setIsModalOpen(false)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#111827] dark:text-[#F3F4F6] hover:text-[#B45309] dark:hover:text-[#F59E0B] underline"
                          >
                            <span>Read full review</span>
                            <ArrowRight className="w-3 h-3" aria-hidden="true" />
                          </Link>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
