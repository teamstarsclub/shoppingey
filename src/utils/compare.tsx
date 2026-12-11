import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReviewSummary } from '../data/catalogMeta';
import { REVIEW_SUMMARIES } from '../data/reviewsSummary.generated';

export const MAX_COMPARE_ITEMS = 4;
export const COMPARE_STORAGE_KEY = 'shoppingey-compare-slugs';

export interface CompareContextValue {
  selectedSlugs: string[];
  selectedItems: ReviewSummary[];
  isModalOpen: boolean;
  canAddMore: boolean;
  setIsModalOpen: (open: boolean) => void;
  isSelected: (slug: string) => boolean;
  toggleCompare: (slug: string) => void;
  removeCompare: (slug: string) => void;
  clearCompare: () => void;
}

const VALID_SLUG_SET = new Set(REVIEW_SUMMARIES.map((r) => r.slug));
const SUMMARY_BY_SLUG = new Map(REVIEW_SUMMARIES.map((r) => [r.slug, r]));

export function sanitizeCompareSlugs(rawSlugs: readonly unknown[]): string[] {
  const unique: string[] = [];
  const seen = new Set<string>();
  for (const item of rawSlugs) {
    if (typeof item !== 'string') continue;
    if (!VALID_SLUG_SET.has(item) || seen.has(item)) continue;
    seen.add(item);
    unique.push(item);
    if (unique.length >= MAX_COMPARE_ITEMS) break;
  }
  return unique;
}

export function resolveCompareWinnerSlug(items: readonly ReviewSummary[]): string | null {
  if (items.length < 2) return null;
  let winner = items[0];
  for (const item of items.slice(1)) {
    if (
      item.scoreOutOf10 > winner.scoreOutOf10 ||
      (item.scoreOutOf10 === winner.scoreOutOf10 && item.rating > winner.rating)
    ) {
      winner = item;
    }
  }
  return winner.slug;
}

const DEFAULT_COMPARE_CONTEXT: CompareContextValue = {
  selectedSlugs: [],
  selectedItems: [],
  isModalOpen: false,
  canAddMore: true,
  setIsModalOpen: () => {},
  isSelected: () => false,
  toggleCompare: () => {},
  removeCompare: () => {},
  clearCompare: () => {},
};

const CompareContext = createContext<CompareContextValue>(DEFAULT_COMPARE_CONTEXT);

function readStoredCompareSlugs(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(COMPARE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? sanitizeCompareSlugs(parsed) : [];
  } catch {
    return [];
  }
}

export const CompareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(readStoredCompareSlugs);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if (selectedSlugs.length === 0) {
        window.sessionStorage.removeItem(COMPARE_STORAGE_KEY);
      } else {
        window.sessionStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(selectedSlugs));
      }
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }, [selectedSlugs]);

  useEffect(() => {
    if (selectedSlugs.length < 2 && isModalOpen) {
      setIsModalOpen(false);
    }
  }, [selectedSlugs.length, isModalOpen]);

  const selectedItems = useMemo(
    () =>
      selectedSlugs
        .map((slug) => SUMMARY_BY_SLUG.get(slug))
        .filter((item): item is ReviewSummary => Boolean(item)),
    [selectedSlugs]
  );

  const isSelected = useCallback(
    (slug: string) => selectedSlugs.includes(slug),
    [selectedSlugs]
  );

  const toggleCompare = useCallback((slug: string) => {
    if (!VALID_SLUG_SET.has(slug)) return;
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.filter((item) => item !== slug);
      }
      if (prev.length >= MAX_COMPARE_ITEMS) {
        return prev;
      }
      return [...prev, slug];
    });
  }, []);

  const removeCompare = useCallback((slug: string) => {
    setSelectedSlugs((prev) => prev.filter((item) => item !== slug));
  }, []);

  const clearCompare = useCallback(() => {
    setSelectedSlugs([]);
    setIsModalOpen(false);
  }, []);

  const value = useMemo<CompareContextValue>(
    () => ({
      selectedSlugs,
      selectedItems,
      isModalOpen,
      canAddMore: selectedSlugs.length < MAX_COMPARE_ITEMS,
      setIsModalOpen,
      isSelected,
      toggleCompare,
      removeCompare,
      clearCompare,
    }),
    [
      selectedSlugs,
      selectedItems,
      isModalOpen,
      isSelected,
      toggleCompare,
      removeCompare,
      clearCompare,
    ]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
};

export function useCompare(): CompareContextValue {
  return useContext(CompareContext);
}
