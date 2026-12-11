import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ArrowRight, Moon, Search, ShieldCheck, Sun, TrendingUp, X } from 'lucide-react';
import { CATEGORIES, type CategorySlug } from '../data/catalogMeta';
import { REVIEW_SUMMARIES } from '../data/reviewsSummary.generated';
import { getCategoryBySlug, searchReviews, sortReviews } from '../utils/catalogCore';
import { navigateTo, resolveAssetUrl } from '../utils/router';
import { useTheme } from '../utils/theme';
import { Link } from './Link';
import { ResponsivePicture } from './ResponsivePicture';
import { StarRating } from './StarRating';

export interface HeaderProps {
  activePath: string;
}

export const POPULAR_BUYER_QUERIES: readonly string[] = [
  'Air Fryer',
  'Brushless Drill',
  'Blackout Curtains',
  'Thermal Camera',
  'Video Doorbell',
  'Garden Cart',
];

const DROPDOWN_RESULT_LIMIT = 10;

export const Header: React.FC<HeaderProps> = ({ activePath }) => {
  const { isDark, toggleTheme } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug | 'all'>('all');
  const [query, setQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const trimmedQuery = query.trim();
  const isShowingShowcase = trimmedQuery.length === 0 && selectedCategory === 'all';

  const flagshipPerDepartment = useMemo(
    () =>
      CATEGORIES.map(
        (cat) =>
          sortReviews(
            REVIEW_SUMMARIES.filter((r) => r.categorySlug === cat.slug),
            'rating'
          )[0]
      ).filter(Boolean),
    []
  );

  const instantResults = useMemo(() => {
    if (isShowingShowcase) {
      return flagshipPerDepartment;
    }
    return sortReviews(searchReviews(REVIEW_SUMMARIES, query, selectedCategory), 'rating');
  }, [isShowingShowcase, flagshipPerDepartment, query, selectedCategory]);

  const visibleResults = instantResults.slice(0, DROPDOWN_RESULT_LIMIT);

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [query, selectedCategory]);

  useEffect(() => {
    if (!isDropdownOpen) {
      setHighlightedIndex(-1);
    }
  }, [isDropdownOpen]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
        return;
      }

      const activeTag = (document.activeElement?.tagName ?? '').toLowerCase();
      const isEditingField =
        activeTag === 'input' ||
        activeTag === 'textarea' ||
        activeTag === 'select' ||
        (document.activeElement as HTMLElement | null)?.isContentEditable;

      const isCmdOrCtrlK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
      const isSlashShortcut = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey;

      if (isCmdOrCtrlK || (isSlashShortcut && !isEditingField)) {
        event.preventDefault();
        searchInputRef.current?.focus();
        setIsDropdownOpen(true);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, []);

  const handleSelectResult = (slug: string) => {
    setIsDropdownOpen(false);
    setHighlightedIndex(-1);
    setQuery('');
    navigateTo(`/review/${slug}`);
  };

  const handleViewAllSearchResults = () => {
    if (!trimmedQuery) return;
    setIsDropdownOpen(false);
    setHighlightedIndex(-1);
    navigateTo(`/?q=${encodeURIComponent(trimmedQuery)}`);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (highlightedIndex >= 0 && visibleResults[highlightedIndex]) {
      handleSelectResult(visibleResults[highlightedIndex].slug);
      return;
    }
    if (trimmedQuery && instantResults.length === 1) {
      handleSelectResult(instantResults[0].slug);
      return;
    }
    if (trimmedQuery && instantResults.length > 1) {
      handleViewAllSearchResults();
      return;
    }
    if (!trimmedQuery && selectedCategory !== 'all') {
      setIsDropdownOpen(false);
      navigateTo(`/category/${selectedCategory}`);
      return;
    }
    setIsDropdownOpen(true);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!isDropdownOpen) {
        setIsDropdownOpen(true);
        if (visibleResults.length > 0) {
          setHighlightedIndex(0);
        }
        return;
      }
      if (visibleResults.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % visibleResults.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (visibleResults.length > 0) {
        setHighlightedIndex((prev) =>
          prev <= 0 ? visibleResults.length - 1 : prev - 1
        );
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setIsDropdownOpen(false);
      setHighlightedIndex(-1);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 shadow-sm">
        {/* Top Storefront Bar (#131921) */}
        <div className="bg-[#131921] text-white">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap md:flex-nowrap items-center justify-between gap-3 md:gap-6">
            {/* Brand Wordmark */}
            <Link
              to="/"
              className="flex items-center gap-2 shrink-0 whitespace-nowrap group"
              aria-label="Shoppingey.com Home"
            >
              <img
                src={resolveAssetUrl('/favicon.svg')}
                alt=""
                width={32}
                height={32}
                aria-hidden="true"
                className="w-8 h-8 rounded-md shrink-0"
              />
              <span className="text-[19px] font-bold tracking-tight text-white">
                Shoppingey<span className="text-[#F59E0B]">.com</span>
              </span>
            </Link>

            {/* Amazon-Style Search Bar with Category Dropdown & Live Instant Results */}
            <div
              ref={searchContainerRef}
              className="relative order-3 md:order-2 w-full md:flex-1 md:max-w-[640px]"
            >
              <form
                onSubmit={handleSubmit}
                role="search"
                aria-label="Search Shoppingey product reviews"
                className="flex items-stretch h-10 rounded-md overflow-hidden bg-white dark:bg-[#18222D] dark:border dark:border-[#2D3B4B] ring-2 ring-transparent focus-within:ring-[#F59E0B] transition-shadow"
              >
                <label htmlFor="header-category-select" className="sr-only">
                  Filter search by department
                </label>
                <select
                  id="header-category-select"
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value as CategorySlug | 'all');
                    setIsDropdownOpen(true);
                  }}
                  className="bg-[#F3F4F6] dark:bg-[#232F3E] text-[#111827] dark:text-[#F3F4F6] text-xs sm:text-[13px] font-medium px-2.5 sm:px-3 border-r border-[#E5E7EB] dark:border-[#374151] max-w-[125px] sm:max-w-[160px] truncate cursor-pointer hover:bg-[#E5E7EB] dark:hover:bg-[#2E3C4E] transition-colors focus:outline-none"
                >
                  <option value="all">All Categories</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>

                <label htmlFor="header-search-input" className="sr-only">
                  Search product reviews
                </label>
                <input
                  ref={searchInputRef}
                  id="header-search-input"
                  type="text"
                  enterKeyHint="search"
                  role="combobox"
                  aria-expanded={isDropdownOpen}
                  aria-controls="header-search-listbox"
                  aria-autocomplete="list"
                  aria-activedescendant={
                    highlightedIndex >= 0 && visibleResults[highlightedIndex]
                      ? `search-option-${visibleResults[highlightedIndex].slug}`
                      : undefined
                  }
                  value={query}
                  onFocus={() => setIsDropdownOpen(true)}
                  onClick={() => setIsDropdownOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setIsDropdownOpen(true);
                  }}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Search tested Amazon products (e.g. air fryer, drill, doorbell)..."
                  autoComplete="off"
                  className="flex-1 min-w-0 px-3 text-sm bg-transparent text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#6B7280] dark:placeholder:text-[#9CA3AF] focus:outline-none"
                />

                {!query && (
                  <kbd
                    aria-hidden="true"
                    className="hidden lg:inline-flex items-center self-center mr-2 px-1.5 py-0.5 text-[11px] font-mono font-semibold text-[#6B7280] dark:text-[#9CA3AF] bg-[#F3F4F6] dark:bg-[#232F3E] border border-[#E5E7EB] dark:border-[#374151] rounded"
                  >
                    /
                  </kbd>
                )}

                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search query"
                    className="px-2 text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="submit"
                  aria-label="Submit search"
                  className="px-3.5 bg-[#F59E0B] hover:bg-[#D97706] text-[#131921] font-semibold flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                >
                  <Search className="w-4 h-4 stroke-[2.4]" />
                </button>
              </form>

              {/* Live Instant Search Dropdown */}
              {isDropdownOpen && (
                <div
                  role="region"
                  aria-label="Instant review search results"
                  className="absolute left-0 right-0 top-[calc(100%+6px)] bg-white dark:bg-[#131B24] text-[#111827] dark:text-[#F3F4F6] rounded-lg border border-[#E5E7EB] dark:border-[#283442] shadow-xl overflow-hidden z-50"
                >
                  <div className="px-3.5 py-2 bg-[#F9FAFB] dark:bg-[#18222D] border-b border-[#E5E7EB] dark:border-[#283442] flex items-center justify-between text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                    <span>
                      {trimmedQuery
                        ? `${instantResults.length} matching review${instantResults.length === 1 ? '' : 's'} for "${trimmedQuery}"`
                        : selectedCategory === 'all'
                          ? `Top Rated Pick Per Department (${REVIEW_SUMMARIES.length} total reviews)`
                          : `${getCategoryBySlug(selectedCategory)?.name ?? ''} (${instantResults.length} reviews)`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsDropdownOpen(false)}
                      className="text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white font-medium cursor-pointer"
                    >
                      Close
                    </button>
                  </div>

                  {/* Quick Popular Buyer Intent Queries when empty */}
                  {!trimmedQuery && (
                    <div className="px-3.5 py-2.5 border-b border-[#F3F4F6] dark:border-[#1E2936] bg-white dark:bg-[#131B24]">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF] mb-2 flex items-center gap-1.5">
                        <TrendingUp className="w-3 h-3 text-[#D97706] dark:text-[#F59E0B]" aria-hidden="true" />
                        <span>Popular Searches</span>
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {POPULAR_BUYER_QUERIES.map((popularQuery) => (
                          <button
                            key={popularQuery}
                            type="button"
                            onClick={() => {
                              setQuery(popularQuery);
                              searchInputRef.current?.focus();
                            }}
                            className="px-2.5 py-1 text-xs font-medium text-[#111827] dark:text-[#E5E7EB] bg-[#F3F4F6] dark:bg-[#18222D] hover:bg-[#FEF3C7] dark:hover:bg-[#F59E0B]/20 hover:text-[#92400E] dark:hover:text-[#FDE68A] border border-[#E5E7EB] dark:border-[#283442] rounded-md transition-colors cursor-pointer"
                          >
                            {popularQuery}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {instantResults.length === 0 ? (
                    <div className="px-4 py-6 text-center space-y-3">
                      <div>
                        <p className="text-sm font-medium text-[#111827] dark:text-[#F3F4F6]">
                          No tested reviews matched &ldquo;{trimmedQuery}&rdquo;
                        </p>
                        <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] mt-1">
                          Try one of our popular buyer-intent searches below:
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-1.5">
                        {POPULAR_BUYER_QUERIES.slice(0, 4).map((fallbackQuery) => (
                          <button
                            key={fallbackQuery}
                            type="button"
                            onClick={() => {
                              setSelectedCategory('all');
                              setQuery(fallbackQuery);
                            }}
                            className="px-2.5 py-1 text-xs font-medium text-[#111827] dark:text-[#E5E7EB] bg-[#F3F4F6] dark:bg-[#18222D] hover:bg-[#E5E7EB] dark:hover:bg-[#232F3E] border border-[#E5E7EB] dark:border-[#283442] rounded-md transition-colors cursor-pointer"
                          >
                            {fallbackQuery}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <>
                      <ul
                        id="header-search-listbox"
                        role="listbox"
                        aria-label="Matching product reviews"
                        className="divide-y divide-[#F3F4F6] dark:divide-[#1E2936] max-h-[340px] overflow-y-auto"
                      >
                        {visibleResults.map((review, idx) => {
                          const cat = getCategoryBySlug(review.categorySlug);
                          const isHighlighted = idx === highlightedIndex;
                          return (
                            <li
                              key={review.slug}
                              id={`search-option-${review.slug}`}
                              role="option"
                              aria-selected={isHighlighted}
                            >
                              <button
                                type="button"
                                onMouseEnter={() => setHighlightedIndex(idx)}
                                onClick={() => handleSelectResult(review.slug)}
                                className={`w-full px-3.5 py-2.5 flex items-center gap-3 text-left transition-colors cursor-pointer ${
                                  isHighlighted
                                    ? 'bg-[#FFFBEB] dark:bg-[#1E2936]'
                                    : 'hover:bg-[#F9FAFB] dark:hover:bg-[#18222D]'
                                }`}
                              >
                                <ResponsivePicture
                                  src={review.image}
                                  alt={review.productName}
                                  width={56}
                                  height={42}
                                  sizes="56px"
                                  className="w-14 h-11 object-contain bg-white border border-[#E5E7EB] dark:border-[#283442] rounded p-0.5 shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-semibold text-[#111827] dark:text-[#F3F4F6] truncate">
                                    {review.productName}
                                  </p>
                                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                                    <span>{cat?.name}</span>
                                    <span aria-hidden="true">·</span>
                                    <StarRating rating={review.rating} size="sm" />
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono font-semibold text-[#111827] dark:text-[#F3F4F6] tabular-nums">
                                      {review.scoreOutOf10.toFixed(1)}/10
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span>{review.priceTier}</span>
                                  </div>
                                </div>
                                <ArrowRight className="w-4 h-4 text-[#9CA3AF] shrink-0" aria-hidden="true" />
                              </button>
                            </li>
                          );
                        })}
                      </ul>

                      {trimmedQuery && instantResults.length > 1 && (
                        <div className="px-3.5 py-2 bg-[#F9FAFB] dark:bg-[#18222D] border-t border-[#E5E7EB] dark:border-[#283442] flex items-center justify-between gap-2">
                          <span className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                            Use ↑↓ keys to pick or Enter for full grid
                          </span>
                          <button
                            type="button"
                            onClick={handleViewAllSearchResults}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309] dark:text-[#F59E0B] hover:underline cursor-pointer"
                          >
                            <span>View all {instantResults.length} matches</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Right Quick Navigation Links & Global Theme Toggle */}
            <div className="order-2 md:order-3 flex items-center gap-3 sm:gap-5 shrink-0">
              <nav
                aria-label="Primary site links"
                className="flex items-center gap-3 sm:gap-5 text-[13px] font-medium text-[#E5E7EB]"
              >
                <Link
                  to="/#featured-reviews"
                  onClick={(e) => {
                    if (activePath !== '/') {
                      e.preventDefault();
                      navigateTo('/');
                      setTimeout(() => {
                        document.getElementById('featured-reviews')?.scrollIntoView({ behavior: 'smooth' });
                      }, 80);
                    }
                  }}
                  className="hover:text-[#F59E0B] transition-colors whitespace-nowrap shrink-0"
                >
                  Reviews
                </Link>
                <Link
                  to="/how-we-review"
                  className={`hover:text-[#F59E0B] transition-colors whitespace-nowrap shrink-0 ${
                    activePath === '/how-we-review' ? 'text-[#F59E0B]' : ''
                  }`}
                >
                  How We Review
                </Link>
                <Link
                  to="/about"
                  className={`hover:text-[#F59E0B] transition-colors whitespace-nowrap shrink-0 ${
                    activePath === '/about' ? 'text-[#F59E0B]' : ''
                  }`}
                >
                  About
                </Link>
              </nav>

              <button
                type="button"
                onClick={toggleTheme}
                aria-pressed={isDark}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                data-testid="theme-toggle"
                className="inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-md bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-[#F3F4F6] hover:text-[#F59E0B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isDark ? (
                  <Sun className="w-4 h-4 text-[#F59E0B] shrink-0" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4 text-[#F59E0B] shrink-0" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Secondary Department Nav Bar (#232F3E) */}
        <nav
          aria-label="Product departments"
          className="bg-[#232F3E] text-[#F3F4F6] border-t border-white/10"
        >
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar py-1.5">
            <span className="hidden lg:inline-block text-xs font-semibold text-[#9CA3AF] pr-2 whitespace-nowrap shrink-0">
              Departments:
            </span>
            {CATEGORIES.map((category) => {
              const target = `/category/${category.slug}`;
              const isActive = activePath === target;
              return (
                <Link
                  key={category.slug}
                  to={target}
                  className={`px-3 py-1.5 text-[13px] font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-white/15 text-[#F59E0B]'
                      : 'text-[#E5E7EB] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {category.name}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Clean Independent Affiliate Disclosure Banner (omitted on /review/* where ReviewPage places it right above the Buy Box) */}
      {!activePath.startsWith('/review/') && (
        <div className="bg-white dark:bg-[#131B24] border-b border-[#E5E7EB] dark:border-[#283442]">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-2 flex items-center justify-center gap-2 text-center">
            <ShieldCheck className="w-3.5 h-3.5 text-[#D97706] dark:text-[#F59E0B] shrink-0 hidden sm:inline" aria-hidden="true" />
            <p className="text-[12px] leading-snug text-[#4B5563] dark:text-[#9CA3AF]">
              <strong className="font-semibold text-[#111827] dark:text-[#F3F4F6]">Independent Review Site</strong> — Shoppingey.com is not Amazon. As an Amazon Associate, I earn from qualifying purchases at no extra cost to you.{' '}
              <Link
                to="/affiliate-disclosure"
                className="underline text-[#111827] dark:text-[#F3F4F6] hover:text-[#D97706] dark:hover:text-[#F59E0B] whitespace-nowrap"
              >
                Read disclosure
              </Link>
            </p>
          </div>
        </div>
      )}
    </>
  );
};
