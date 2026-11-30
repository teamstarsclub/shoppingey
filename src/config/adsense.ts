import type React from 'react';

export const ADSENSE_PUBLISHER_ID = 'pub-5379808297296166' as const;
export const ADSENSE_CLIENT_ID = `ca-${ADSENSE_PUBLISHER_ID}` as const;
export const ADS_TXT_CERT_AUTHORITY_ID = 'f08c47fec0942fa0' as const;
export const ADS_TXT_RECORD =
  `google.com, ${ADSENSE_PUBLISHER_ID}, DIRECT, ${ADS_TXT_CERT_AUTHORITY_ID}` as const;

export function generateAdsTxt(): string {
  return `${ADS_TXT_RECORD}\n`;
}

export type AdSlotNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type AdPlacementId =
  | 'homeLeaderboard'
  | 'homeTopAboveCategories'
  | 'homeMidBanner'
  | 'categoryTopBanner'
  | 'categoryInFeed'
  | 'categoryBottomBanner'
  | 'reviewPostHero'
  | 'reviewSidebarSticky'
  | 'reviewInArticle'
  | 'reviewPostVerdict';

export interface AdSlotConfig {
  slotNumber: AdSlotNumber;
  placement: AdPlacementId;
  slotId: string;
  adClient?: string;
  unitName?: string;
  locationDescription: string;
  isConfigured: boolean;
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal' | 'autorelaxed';
  layout?: 'in-article';
  layoutKey?: string;
  fullWidthResponsive: boolean;
  insStyle?: React.CSSProperties;
  shellClassName?: string;
  minHeightClass: string;
  label: string;
}

const PLACEHOLDER_SLOT_IDS = new Set([
  '5379801001',
  '5379801002',
  '5379801003',
  '5379802001',
  '5379802002',
  '5379802003',
  '5379803001',
  '5379803002',
  '5379803003',
  '5379803004',
]);

function readEnvSlot(envKeys: string[]): string | undefined {
  try {
    const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
    for (const envKey of envKeys) {
      const raw = env?.[envKey]?.trim();
      if (raw && /^\d{6,16}$/.test(raw)) {
        return raw;
      }
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function isConfiguredAdSlotId(slotId: string | undefined | null): boolean {
  if (!slotId) return false;
  const trimmed = slotId.trim();
  return /^\d{6,16}$/.test(trimmed) && !PLACEHOLDER_SLOT_IDS.has(trimmed);
}

function buildSlot(
  slotNumber: AdSlotNumber,
  placement: AdPlacementId,
  envKey: string,
  defaultSlotId: string,
  config: Omit<AdSlotConfig, 'slotNumber' | 'placement' | 'slotId' | 'isConfigured'>
): AdSlotConfig {
  const envSlotId = readEnvSlot([`VITE_ADSENSE_SLOT_${slotNumber}`, envKey]);
  const slotId = envSlotId ?? defaultSlotId;
  const isConfigured = isConfiguredAdSlotId(slotId);
  return {
    ...config,
    slotNumber,
    placement,
    slotId,
    isConfigured,
  };
}

/**
 * Numbered 1-to-1 Google AdSense Slot Registry (Slots #1 – #10).
 * Each slot number corresponds strictly to a single dedicated placement so
 * pasting an AdSense ad unit code into Slot #N affects ONLY that numbered slot.
 */
export const ADSENSE_SLOTS: Record<AdPlacementId, AdSlotConfig> = {
  homeLeaderboard: buildSlot(
    1,
    'homeLeaderboard',
    'VITE_ADSENSE_SLOT_HOME_LEADERBOARD',
    '7534528283',
    {
      unitName: 'shoppingeynew_flex-ads_AdSense5_1x1_as',
      locationDescription: 'Homepage — Below "Browse by Category" section (LIVE)',
      format: 'auto',
      fullWidthResponsive: true,
      minHeightClass: 'min-h-[96px] sm:min-h-[104px]',
      label: 'Advertisement',
    }
  ),
  homeTopAboveCategories: buildSlot(
    2,
    'homeTopAboveCategories',
    'VITE_ADSENSE_SLOT_HOME_TOP_ABOVE_CATEGORIES',
    '9774690575',
    {
      adClient: ADSENSE_CLIENT_ID,
      unitName: 'shoppingeynew_flex-ads_AdSense5_728x90_as',
      locationDescription: 'Homepage — Above "Browse by Category" (LIVE 728x90)',
      fullWidthResponsive: false,
      insStyle: { display: 'inline-block', width: '728px', height: '90px' },
      shellClassName: 'hidden min-[820px]:block',
      minHeightClass: 'min-h-[90px]',
      label: 'Advertisement',
    }
  ),
  homeMidBanner: buildSlot(
    3,
    'homeMidBanner',
    'VITE_ADSENSE_SLOT_HOME_MID_BANNER',
    '7891625043',
    {
      adClient: ADSENSE_CLIENT_ID,
      locationDescription: 'Homepage — Below "Latest Featured Reviews" grid (LIVE autorelaxed)',
      format: 'autorelaxed',
      fullWidthResponsive: false,
      minHeightClass: 'min-h-[180px] sm:min-h-[240px]',
      label: 'Advertisement',
    }
  ),
  categoryTopBanner: buildSlot(
    4,
    'categoryTopBanner',
    'VITE_ADSENSE_SLOT_CATEGORY_TOP_BANNER',
    '3066560428',
    {
      adClient: ADSENSE_CLIENT_ID,
      unitName: 'shoppingeynew_header-ads_AdSense1_728x90_as',
      locationDescription: 'Category Page — Top banner below Price/Sort filters (LIVE 728x90)',
      fullWidthResponsive: false,
      insStyle: { display: 'inline-block', width: '728px', height: '90px' },
      shellClassName: 'hidden min-[820px]:block',
      minHeightClass: 'min-h-[90px]',
      label: 'Advertisement',
    }
  ),
  categoryInFeed: buildSlot(
    5,
    'categoryInFeed',
    'VITE_ADSENSE_SLOT_CATEGORY_IN_FEED',
    '3880291839',
    {
      adClient: ADSENSE_CLIENT_ID,
      locationDescription:
        'Category Page — Mid-grid in-feed unit after the 3rd product card (LIVE fluid in-feed)',
      format: 'fluid',
      layoutKey: '-fb+5w+4e-db+86',
      fullWidthResponsive: false,
      shellClassName: 'col-span-full',
      minHeightClass: 'min-h-[180px] sm:min-h-[220px]',
      label: 'Sponsored Recommendation',
    }
  ),
  categoryBottomBanner: buildSlot(
    6,
    'categoryBottomBanner',
    'VITE_ADSENSE_SLOT_CATEGORY_BOTTOM_BANNER',
    '5379802003',
    {
      locationDescription: 'Category Page — Bottom banner below product list',
      format: 'auto',
      fullWidthResponsive: true,
      minHeightClass: 'min-h-[110px] sm:min-h-[250px]',
      label: 'Advertisement',
    }
  ),
  reviewPostHero: buildSlot(
    7,
    'reviewPostHero',
    'VITE_ADSENSE_SLOT_REVIEW_POST_HERO',
    '8685169873',
    {
      adClient: ADSENSE_CLIENT_ID,
      unitName: 'shoppingeynew_sidebar_AdSense4_1x1_as',
      locationDescription:
        'Review Page — Post-Hero banner directly below Product Overview & Buy Box (LIVE auto)',
      format: 'auto',
      fullWidthResponsive: true,
      minHeightClass: 'min-h-[96px] sm:min-h-[104px]',
      label: 'Advertisement',
    }
  ),
  reviewSidebarSticky: buildSlot(
    8,
    'reviewSidebarSticky',
    'VITE_ADSENSE_SLOT_REVIEW_SIDEBAR_STICKY',
    '5379803002',
    {
      locationDescription: 'Review Page — Sticky Desktop Sidebar below Table of Contents',
      format: 'rectangle',
      fullWidthResponsive: false,
      minHeightClass: 'min-h-[250px]',
      label: 'Advertisement',
    }
  ),
  reviewInArticle: buildSlot(
    9,
    'reviewInArticle',
    'VITE_ADSENSE_SLOT_REVIEW_IN_ARTICLE',
    '5379803003',
    {
      locationDescription: 'Review Page — In-Article unit mid-review inside editorial body',
      format: 'fluid',
      layout: 'in-article',
      fullWidthResponsive: true,
      minHeightClass: 'min-h-[220px] sm:min-h-[260px]',
      label: 'Advertisement',
    }
  ),
  reviewPostVerdict: buildSlot(
    10,
    'reviewPostVerdict',
    'VITE_ADSENSE_SLOT_REVIEW_POST_VERDICT',
    '5379803004',
    {
      locationDescription: 'Review Page — Post-Verdict comparison unit below Final Verdict box',
      format: 'autorelaxed',
      fullWidthResponsive: true,
      minHeightClass: 'min-h-[180px] sm:min-h-[240px]',
      label: 'Sponsored Picks',
    }
  ),
};

export const AD_SLOT_BY_NUMBER: Record<AdSlotNumber, AdPlacementId> = {
  1: 'homeLeaderboard',
  2: 'homeTopAboveCategories',
  3: 'homeMidBanner',
  4: 'categoryTopBanner',
  5: 'categoryInFeed',
  6: 'categoryBottomBanner',
  7: 'reviewPostHero',
  8: 'reviewSidebarSticky',
  9: 'reviewInArticle',
  10: 'reviewPostVerdict',
};

export function getAdSlotByNumber(slotNumber: AdSlotNumber): AdSlotConfig {
  return ADSENSE_SLOTS[AD_SLOT_BY_NUMBER[slotNumber]];
}
