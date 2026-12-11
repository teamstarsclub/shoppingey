import {
  CATEGORIES,
  SITE_CONFIG,
  type Category,
  type CategorySlug,
  type CriteriaScores,
  type PriceTier,
  type ProductFaq,
  type ProductReview,
  type ReviewSummary,
  type SameCategoryCrossLink,
  type SameCategoryCrossLinkOptions,
} from '../data/catalogMeta';

export type SortOption = 'rating' | 'newest' | 'price-asc' | 'price-desc';
export type CatalogReviewLike = ProductReview | ReviewSummary;

const PRICE_TIER_RANK: Record<PriceTier, number> = {
  'Budget-Friendly': 1,
  'Mid-Range': 2,
  Premium: 3,
};

export const AMAZON_SEARCH_QUERIES: Record<string, string> = {
  // 1. Home & Tech
  B081C4JN51: '2K Smart Wi-Fi Video Doorbell',
  B07G95FFN3: '6-Outlet Smart Wi-Fi Surge Power Strip',
  B09TL9DT6P: 'AXE5400 Tri-Band Wi-Fi 6E Mesh System',
  B09XXS48P8: 'Smart Wi-Fi Learning Thermostat',
  B07HXFKMYR: 'Fingerprint Wi-Fi Smart Deadbolt Lock',
  B09M7KP4TX: 'H13 True HEPA Smart Wi-Fi Air Purifier',
  B0D4M8K2QP: 'Matter Thread Smart Dimmer Switch 4-Pack',
  B0D9F4P7MX: 'Smart Wi-Fi Water Leak Detector Kit',
  B0E1N4V8QR: 'LiDAR Self-Emptying Robot Vacuum and Mop',
  B0E2P7K3WX: 'Matter Smart Wi-Fi Plug Energy Monitoring 4-Pack',
  B0E3C9M5NT: '2K Pan-Tilt Indoor Smart Security Pet Camera',
  B0G1A4K7MP: 'Smart Wi-Fi Garage Door Opener Controller',
  B0G2F9M3QW: 'Solar Outdoor 2K Floodlight Security Camera',
  B0H1A2K8MP: 'Smart Motion Sensor Light Switch Neutral Wire',
  B0H2F5N9QW: 'Smart Key Lock Box Fingerprint Keypad Outdoor',
  B0H3L7V4VR: '16ft Matter Smart RGBIC LED Light Strip',

  // 2. Home Electronics
  B09SL7KP4M: '3.1.2 Dolby Atmos Soundbar Wireless Subwoofer',
  B0C3M8VN2X: '1080p Auto-Focus Portable LED Smart Projector',
  B0B7X4KR9P: '100W 6-Port GaN USB-C Desktop Charging Station',
  B0D1Q6WN8H: '4K HDR Dolby Vision Streaming Media Player',
  B09T5JKL2Z: 'Hybrid ANC Over-Ear Bluetooth Headphones',
  B0C8V2MR4Y: '11-in-1 Dual 4K USB-C Docking Station',
  B0D7N3R9VK: '16 Inch 2.5K IPS Portable USB-C Monitor',
  B0D6K3N8VR: 'Qi2 3-in-1 Foldable Magnetic Wireless Charging Stand',
  B0E4L6R2YP: '4K UHD Laser Home Theater Projector',
  B0E5B8W4KV: 'Powered Active Bluetooth Optical Bookshelf Speakers',
  B0E6T1D7MZ: '40Gbps USB4 NVMe SSD Enclosure Hub',
  B0G3P2L8VR: '1500VA Pure Sine Wave UPS Battery Backup',
  B0G4M6N9KT: 'Dual Monitor Gas Spring Desk Mount Arm',
  B0H4T8R2KT: 'Belt Drive Bluetooth Turntable Audio Technica AT3600L',
  B0H5M3P6NP: 'USB C Dynamic Condenser Podcast Microphone Boom Arm',
  B0H6D9W1XT: '10.1 Inch WiFi Digital Picture Frame IPS Touch',

  // 3. Home & Kitchen
  B089TQWJKK: '8-Quart Dual-Basket Air Fryer',
  B07T1CH2HH: 'Variable Temperature Gooseneck Electric Kettle',
  B0B1JPPG2L: 'Compact Espresso Machine with Milk Frother',
  B0855B5Z6F: '1400W Countertop Blender',
  B07H8WTFHW: 'Bluetooth Smart Wireless Meat Thermometer',
  B08V4K9RM2: 'Stainless Steel Vacuum Food Sealer Machine',
  B0D2P6L8WX: 'Conical Burr Electric Coffee Grinder',
  B0C9L5T2WQ: '6-Quart Enameled Cast Iron Dutch Oven',
  B0E7K3N9PL: 'Convection Air Fry Countertop Toaster Oven',
  B0E8S5J2VR: '1100W Waterproof Sous Vide Immersion Circulator',
  B0E9M2F6HT: '8-Inch Hammered AUS-10 Japanese Chef Knife',
  B0G5C8R4NP: '12-Cup Programmable Thermal Carafe Coffee Maker',
  B0G6H1W5XT: '1800W Portable Countertop Induction Cooktop Burner',
  B0H7K4J9YM: '6 Quart Bowl Lift Stand Mixer Stainless Bowl',
  B0H8R2Q5BN: '5.5 Cup Fuzzy Logic Induction Rice Cooker',
  B0H9W6L3PL: 'Electric Panini Press Sandwich Waffle Grill Removable Plates',

  // 4. Home Decor
  B0844YGLR8: 'Cordless Rechargeable Brass LED Table Lamp',
  B0BRDV9LZL: 'Solid Walnut Floating Wall Shelves Set of 3',
  B0CKZDD9V9: 'Brushed Brass Arched Full-Length Mirror',
  B0BQ3RFH9Y: 'Low-Pile Washable Geometric Area Rug',
  B0CZ5DBL4Y: 'Matte Ceramic Ultrasonic Essential Oil Diffuser',
  B0B8K4VN2M: 'Brushed Brass Linen Arc Floor Lamp',
  B0D5Q9M4YT: 'Belgian Linen Waffle Blanket Throw',
  B0D3H7W5JP: '12-Inch Solid Oak Silent Wall Clock',
  B0F1A8Q4LM: 'Cordless Brass LED Picture Light',
  B0F2V5X9CW: 'Matte Ceramic Fluted Vase Set 3-Piece',
  B0F3R7H1KP: 'Smart Motorized Rechargeable Linen Roller Shade',
  B0G7W3J6YM: 'Acoustic Wood Slat Wall Panels 4-Pack',
  B0G8L5Q2BN: 'Modern Brass Glass Hurricane Candle Lantern Set',
  B0H0C7V2CR: 'Braided Jute Cotton Entryway Runner Rug 2.5x8',
  B0H1E4N8HN: 'Alabaster Marble Wall Sconce Brushed Brass Plug In',
  B0H2G9P5KP: 'Solid Oak Wood Picture Frame Set 11x14 Matted',

  // 5. Tools
  B00ET5VMTU: '20V Brushless Cordless Drill Driver Kit',
  B076C3TB8P: '165ft Digital Laser Distance Measure',
  B0BGWRWRX2: 'Precision Electric Screwdriver Kit',
  B071J55SQB: '5-in-1 Digital Wall Stud and Wire Finder',
  B08JPTWJW4: '2000-Lumen Folding Magnetic LED Work Light',
  B09P4XRM7L: '360 Green-Beam Cross-Line Laser Level',
  B0D8R4H6ZN: 'True-RMS 600A AC DC Digital Clamp Multimeter',
  B0C7M2R9KL: '20V Brushless 5-Inch Cordless Orbital Sander',
  B0F4D9B3NX: '20V Brushless Cordless Impact Driver Kit',
  B0F5W2G8JQ: '3/8-Inch Drive Digital Torque Wrench',
  B0F6V4C6RY: '20V Cordless Wet Dry HEPA Shop Vacuum',
  B0G9S7K8PL: '20V Brushless Cordless Compact Reciprocating Saw',
  B0G0T4V9CR: 'Cordless Portable Digital Tire Inflator 150 PSI',
  B0H3J1M6TW: '20V Brushless 6.5 Inch Cordless Circular Saw',
  B0H4N6R3KV: 'Variable Temperature Digital LCD Heat Gun Kit',
  B0H5P8T9MZ: 'Flex Head Ratcheting Wrench Set Metric Roll Bag',

  // 6. Gardening Gadgets
  B0758VJFS8: 'Smart Wi-Fi Dual-Zone Hose Watering Timer',
  B0H1BLGRX1: '4-in-1 Digital Soil pH Moisture Meter',
  B08T1JZB4B: '21V Brushless Cordless Electric Pruning Shears',
  B0GVJFHJ5M: 'Die-Cast Aluminum Solar Pathway Lights',
  B0CTRV8ZBZ: '12-Pod Smart LED Hydroponic Herb Garden',
  B09W6KLM3P: '100ft Retractable Garden Hose Reel Wall Mount',
  B0D9W2K7BM: 'Dual-Chamber Tumbling Composter',
  B0D1Y8C4NZ: '2-Gallon Battery Powered Garden Sprayer',
  B0F7G6P1TW: 'Solar Powered Patio Drip Irrigation Kit',
  B0F8H8N5KS: '20V Cordless 2-in-1 Hedge Grass Shear',
  B0F9F1L9VM: 'Wireless Outdoor Weather Station Rain Gauge',
  B0G1Y3D5HN: 'Electric Leaf Mulcher and Yard Shredder',
  B0G2R8N4KP: '50-Gallon Collapsible Rain Barrel with Brass Spigot',
  B0H6Q2W7YP: '20V Cordless String Trimmer Lawn Edger Auto Feed',
  B0H7S4Y8ZN: 'Seedling Heat Mat with Digital Thermostat Controller',
  B0H8U6Z1RX: 'Rechargeable Solar Outdoor Mosquito Zapper Lantern',

  // New R20 Expansion Across All 6 Departments
  B0M1P4K7NW: '6L Smart Wi-Fi Dual Bowl Automatic Pet Feeder Camera',
  B0M2J8V4PR: '27000mAh 140W PD 3.1 USB-C Laptop Power Bank',
  B0M3C6P9KT: '8 Quart 10 in 1 Stainless Electric Pressure Cooker',
  B0M4T2N8WR: '6ft Lifelike Faux Olive Tree Seagrass Basket Planter',
  B0M5W8R4LP: '20V Brushless Variable Speed Cordless Jigsaw Kit',
  B0M6P9D2KT: '20V Cordless Rotating Paver Deck Weed Sweeper Brush',

  // R17-R19 Expansion Across All 6 Departments
  B0J1C4M8KT: 'Smart Motorized Curtain Drapery Track Opener 2-Pack',
  B0K1M4H7NR: 'Smart Wi-Fi Ultrasonic Cool Mist Humidifier 6L',
  B0L1A5Q8KT: 'Pro Smart Wi-Fi Indoor Air Quality Monitor CO2 PM2.5',
  B0J2D7P4RN: 'Hi-Res Balanced DAC Desktop Headphone Amplifier',
  B0K2B8S5VP: '60W Waterproof Portable Bluetooth Stereo Speaker',
  B0L2K7M4WP: '75% Wireless Gasket-Mount Aluminum Mechanical Keyboard',
  B0J3J8W2QV: 'Slow Masticating Vertical Juicer 4.3-Inch Hopper',
  B0K3N6F9WQ: 'Stainless Countertop Nugget Ice Maker',
  B0L3S9G2VN: 'Rechargeable 0.1g Precision Digital Kitchen Coffee Scale',
  B0J4R5N9TP: 'Hand-Woven Natural Rattan Brass Drum Pendant Chandelier',
  B0K4P7L3MX: 'Boucle Textured Living Room Pouf Ottoman',
  B0L4T6M9JP: 'Honed Travertine Pleated Linen Drum Table Lamp',
  B0J5T9K3MW: '20V Brushless Cordless Oscillating Multi-Tool Kit',
  B0K5G9T2KW: '20V Brushless 18-Gauge Cordless Brad Nailer',
  B0L5G4C7RW: '20V Brushless 4.5-Inch Paddle-Switch Cordless Angle Grinder',
  B0J6V2X7HP: '20V Brushless Cordless Garden Tiller Soil Cultivator',
  B0K6W3B8RV: '20V Brushless 580 CFM Cordless Leaf Blower',
  B0L6C8P3HN: '20V 8-Inch Brushless Cordless Mini Pruning Chainsaw Auto-Oiler',

  // New R21 Expansion Across All 6 Departments
  B0N1B4S7KM: 'Smart Wi-Fi ITO Glass Body Composition Bathroom Scale',
  B0N2M6L4WP: 'Asymmetric Aluminum Monitor Light Bar Wireless Dial',
  B0N3F8P2KR: '12 Cup Brushless Die Cast Food Processor Dicing Kit',
  B0N4C9M3PL: 'Height Adjustable Walnut Brass Jar Candle Warmer Lamp',
  B0N5R7T3KM: '20V Brushless Compact Cordless Palm Wood Router Kit',
  B0N6J4R9MP: '20V 600 PSI Brushless Cordless Portable Power Cleaner',

  // New R22 Expansion Across All 6 Departments
  B0P1W4N7KT: 'Clamp On Smart Wi-Fi Automatic Water Main Shutoff Valve',
  B0P2H8V3KR: '4K Wireless HDMI Transmitter and Receiver Extender Kit',
  B0P3C5L9MT: 'Electric Countertop Kitchen Food Waste Composter Odorless',
  B0P4D6K8LN: 'Memory Trained Pinch Pleat Linen 100% Blackout Curtains',
  B0P5T9R2IR: '256x192 Handheld Infrared Thermal Imaging Camera Home',
  B0P6G3M8WD: '800lb Steel Mesh Dump Garden Cart 10 Inch Flat Free Tires',
};

export function resolveAmazonSearchQueryCore(
  asin: string,
  productName?: string,
  fallbackCatalog: readonly CatalogReviewLike[] = []
): string {
  const cleanAsin = asin.trim();
  const mapped = AMAZON_SEARCH_QUERIES[cleanAsin];
  if (mapped) return mapped;

  const fallbackName =
    productName ?? fallbackCatalog.find((r) => r.asin === cleanAsin)?.productName;
  if (fallbackName) {
    const words = fallbackName.replace(/[()&,+]/g, ' ').trim().split(/\s+/);
    return (words.length > 2 ? words.slice(1) : words).join(' ');
  }
  return cleanAsin;
}

export function getAmazonAffiliateUrlCore(
  asin: string,
  productName?: string,
  fallbackCatalog: readonly CatalogReviewLike[] = []
): string {
  const query = resolveAmazonSearchQueryCore(asin, productName, fallbackCatalog);
  const params = new URLSearchParams({
    k: query,
    tag: SITE_CONFIG.affiliateTag,
  });
  return `https://www.amazon.com/s?${params.toString()}`;
}

export function getCategoryBySlug(
  slug: string,
  categories: readonly Category[] = CATEGORIES
): Category | undefined {
  const exact = categories.find((cat) => cat.slug === slug);
  if (exact) return exact;
  const compact = slug.toLowerCase().replace(/[^a-z0-9]/g, '');
  return categories.find((cat) => cat.slug.replace(/[^a-z0-9]/g, '') === compact);
}

export function getReviewBySlugFrom<T extends CatalogReviewLike>(
  slug: string,
  reviews: readonly T[]
): T | undefined {
  return reviews.find((rev) => rev.slug === slug);
}

export function getReviewsByCategoryFrom<T extends CatalogReviewLike>(
  categorySlug: CategorySlug | string,
  reviews: readonly T[]
): T[] {
  return reviews.filter((rev) => rev.categorySlug === categorySlug);
}

export function getCategoryReviewCountFrom(
  categorySlug: CategorySlug,
  reviews: readonly CatalogReviewLike[]
): number {
  return reviews.filter((rev) => rev.categorySlug === categorySlug).length;
}

export function searchReviews<T extends CatalogReviewLike>(
  reviews: readonly T[],
  query: string,
  categoryFilter: CategorySlug | 'all' = 'all'
): T[] {
  const normalizedQuery = query.trim().toLowerCase();

  return reviews.filter((review) => {
    if (categoryFilter !== 'all' && review.categorySlug !== categoryFilter) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const category = getCategoryBySlug(review.categorySlug);
    const haystackParts = [
      review.productName,
      review.reviewTitle,
      review.quickVerdict,
      review.editorialBadge,
      review.priceTier,
      review.asin,
      category?.name ?? '',
      ...review.highlights,
      ...review.pros,
      ...review.specs.map((s) => `${s.label} ${s.value}`),
    ];
    if ('searchTokens' in review && review.searchTokens) {
      haystackParts.push(review.searchTokens);
    }

    const haystack = haystackParts.join(' ').toLowerCase();

    return normalizedQuery
      .split(/\s+/)
      .every((token) => haystack.includes(token));
  });
}

export function sortReviews<T extends CatalogReviewLike>(
  reviews: readonly T[],
  sortBy: SortOption
): T[] {
  const copy = [...reviews];
  switch (sortBy) {
    case 'rating':
      return copy.sort((a, b) => b.scoreOutOf10 - a.scoreOutOf10 || b.rating - a.rating);
    case 'newest':
      return copy.sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated));
    case 'price-asc':
      return copy.sort(
        (a, b) =>
          PRICE_TIER_RANK[a.priceTier] - PRICE_TIER_RANK[b.priceTier] ||
          b.scoreOutOf10 - a.scoreOutOf10
      );
    case 'price-desc':
      return copy.sort(
        (a, b) =>
          PRICE_TIER_RANK[b.priceTier] - PRICE_TIER_RANK[a.priceTier] ||
          b.scoreOutOf10 - a.scoreOutOf10
      );
    default:
      return copy;
  }
}

export type CategoryWinnerSlot = 'overall' | 'value' | 'premium';

export interface CategoryWinner<T extends CatalogReviewLike = CatalogReviewLike> {
  slot: CategoryWinnerSlot;
  label: string;
  subtitle: string;
  review: T;
}

/**
 * Selects 3 distinct category winners (Best Overall, Best Value, Premium Pick)
 * deterministically using lab scores, editorial badges, and price tiers.
 */
export function selectCategoryWinners<T extends CatalogReviewLike>(
  reviews: readonly T[]
): CategoryWinner<T>[] {
  if (reviews.length < 3) return [];

  const premiumCount = reviews.filter((r) => r.priceTier === 'Premium').length;
  const byQualityDesc = (a: T, b: T) =>
    b.scoreOutOf10 - a.scoreOutOf10 ||
    b.rating - a.rating ||
    b.lastUpdated.localeCompare(a.lastUpdated);

  const overallCandidates = [...reviews].sort((a, b) => {
    const aReserve = premiumCount === 1 && a.priceTier === 'Premium' ? 1 : 0;
    const bReserve = premiumCount === 1 && b.priceTier === 'Premium' ? 1 : 0;
    if (aReserve !== bReserve) return aReserve - bReserve;
    const aTop = a.editorialBadge === 'Shoppingey Top Pick' ? 1 : 0;
    const bTop = b.editorialBadge === 'Shoppingey Top Pick' ? 1 : 0;
    if (aTop !== bTop) return bTop - aTop;
    return byQualityDesc(a, b);
  });
  const bestOverall = overallCandidates[0];

  const valueCandidates = reviews
    .filter((r) => r.slug !== bestOverall.slug)
    .sort((a, b) => {
      const rankValue = (item: T) =>
        item.priceTier === 'Budget-Friendly' && item.editorialBadge === 'Best Value'
          ? 3
          : item.priceTier === 'Budget-Friendly'
            ? 2
            : item.editorialBadge === 'Best Value'
              ? 1
              : 0;
      const diff = rankValue(b) - rankValue(a);
      return diff !== 0 ? diff : byQualityDesc(a, b);
    });
  const bestValue = valueCandidates[0];

  const premiumCandidates = reviews
    .filter((r) => r.slug !== bestOverall.slug && r.slug !== bestValue.slug)
    .sort((a, b) => {
      const aPrem = a.priceTier === 'Premium' ? 1 : 0;
      const bPrem = b.priceTier === 'Premium' ? 1 : 0;
      if (aPrem !== bPrem) return bPrem - aPrem;
      return byQualityDesc(a, b);
    });
  const premiumPick = premiumCandidates[0];

  return [
    {
      slot: 'overall',
      label: 'Best Overall',
      subtitle: 'Top lab benchmark across all criteria',
      review: bestOverall,
    },
    {
      slot: 'value',
      label: 'Best Value',
      subtitle: 'Standout quality for the price tier',
      review: bestValue,
    },
    {
      slot: 'premium',
      label: 'Premium Pick',
      subtitle: 'Upgraded build & flagship performance',
      review: premiumPick,
    },
  ];
}

export function getCategoryTierCounts(
  reviews: readonly CatalogReviewLike[]
): Record<'all' | PriceTier, number> {
  return {
    all: reviews.length,
    'Budget-Friendly': reviews.filter((r) => r.priceTier === 'Budget-Friendly').length,
    'Mid-Range': reviews.filter((r) => r.priceTier === 'Mid-Range').length,
    Premium: reviews.filter((r) => r.priceTier === 'Premium').length,
  };
}

export type TierFilter = 'all' | PriceTier;

const VALID_PRICE_TIERS: ReadonlySet<PriceTier> = new Set([
  'Budget-Friendly',
  'Mid-Range',
  'Premium',
]);

const VALID_SORT_OPTIONS: ReadonlySet<SortOption> = new Set([
  'rating',
  'newest',
  'price-asc',
  'price-desc',
]);

export interface CatalogFilterState {
  tier: TierFilter;
  sort: SortOption;
  dept: 'all' | CategorySlug;
}

export function parseCatalogFilterParams(
  search: string,
  validDepartments: readonly Category[] = CATEGORIES
): CatalogFilterState {
  const params = new URLSearchParams(search);
  const rawTier = params.get('tier');
  const rawSort = params.get('sort');
  const rawDept = params.get('dept');

  const tier: TierFilter =
    rawTier && VALID_PRICE_TIERS.has(rawTier as PriceTier) ? (rawTier as PriceTier) : 'all';
  const sort: SortOption =
    rawSort && VALID_SORT_OPTIONS.has(rawSort as SortOption) ? (rawSort as SortOption) : 'rating';
  const dept: 'all' | CategorySlug =
    rawDept && validDepartments.some((c) => c.slug === rawDept)
      ? (rawDept as CategorySlug)
      : 'all';

  return { tier, sort, dept };
}

export function buildUpdatedFilterSearch(
  currentSearch: string,
  updates: Partial<CatalogFilterState>
): string {
  const params = new URLSearchParams(currentSearch);
  if (updates.tier !== undefined) {
    if (updates.tier === 'all') params.delete('tier');
    else params.set('tier', updates.tier);
  }
  if (updates.sort !== undefined) {
    if (updates.sort === 'rating') params.delete('sort');
    else params.set('sort', updates.sort);
  }
  if (updates.dept !== undefined) {
    if (updates.dept === 'all') params.delete('dept');
    else params.set('dept', updates.dept);
  }
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export interface BuyerFitSummary {
  strongestMetricLabel: string;
  strongestMetricScore: number;
  buyIfPoints: string[];
  skipIfPoints: string[];
}

const CRITERIA_LABELS: ReadonlyArray<{ key: keyof CriteriaScores; label: string }> = [
  { key: 'performance', label: 'Performance' },
  { key: 'buildQuality', label: 'Build Quality' },
  { key: 'value', label: 'Value' },
  { key: 'easeOfUse', label: 'Ease of Use' },
  { key: 'durability', label: 'Durability' },
];

/**
 * Derives a concise, factual Buy If / Skip If decision matrix directly from a
 * review's measured criteria scores, highlights, pros, and cons.
 */
export function buildBuyerFitSummary(review: ProductReview): BuyerFitSummary {
  const rankedCriteria = [...CRITERIA_LABELS].sort(
    (a, b) => review.criteriaScores[b.key] - review.criteriaScores[a.key]
  );
  const topCriterion = rankedCriteria[0];

  const buyIfPoints: string[] = [];
  if (review.pros[0]) {
    buyIfPoints.push(review.pros[0]);
  }
  if (review.pros[1]) {
    buyIfPoints.push(review.pros[1]);
  }
  buyIfPoints.push(
    `You prioritize ${topCriterion.label.toLowerCase()} (${review.criteriaScores[topCriterion.key].toFixed(1)}/10) in the ${review.priceTier} tier.`
  );

  const skipIfPoints: string[] = [];
  if (review.cons[0]) {
    skipIfPoints.push(review.cons[0]);
  }
  if (review.cons[1]) {
    skipIfPoints.push(review.cons[1]);
  } else {
    const lowestCriterion = rankedCriteria[rankedCriteria.length - 1];
    skipIfPoints.push(
      `You need top-tier ${lowestCriterion.label.toLowerCase()} above ${review.criteriaScores[lowestCriterion.key].toFixed(1)}/10.`
    );
  }

  return {
    strongestMetricLabel: topCriterion.label,
    strongestMetricScore: review.criteriaScores[topCriterion.key],
    buyIfPoints: buyIfPoints.slice(0, 3),
    skipIfPoints: skipIfPoints.slice(0, 2),
  };
}

export interface ResolvedCompanion<T extends CatalogReviewLike = ProductReview> {
  review: T;
  category: Category | undefined;
  reason: string;
}

export function getCompanionReviewsFrom<T extends CatalogReviewLike>(
  review: ProductReview,
  reviews: readonly T[],
  categories: readonly Category[] = CATEGORIES
): ResolvedCompanion<T>[] {
  return review.companions
    .map((comp) => {
      const target = reviews.find((r) => r.slug === comp.slug);
      if (!target) return null;
      return {
        review: target,
        category: categories.find((c) => c.slug === target.categorySlug),
        reason: comp.reason,
      };
    })
    .filter((item): item is ResolvedCompanion<T> => item !== null);
}

export function formatDisplayDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function getLatestReviewIsoDateFrom(reviews: readonly CatalogReviewLike[]): string {
  const sorted = reviews
    .map((r) => r.lastUpdated)
    .filter(Boolean)
    .sort((a, b) => b.localeCompare(a));
  return sorted[0] ?? '2026-12-10';
}

export function formatMonthYear(isoDate: string): string {
  const [year, month] = isoDate.split('-').map(Number);
  if (!year || !month) return isoDate;
  const date = new Date(Date.UTC(year, month - 1, 1));
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export const HOME_SEO_TITLE = 'Shoppingey.com — Independent Amazon Reviews (2026)';
export const HOME_META_DESCRIPTION =
  'Independent hands-on Amazon product reviews tested across Home Tech, Electronics, Kitchen, Decor, Tools & Garden. Honest verdicts, specs & FAQs.';

export function buildCategorySeoTitle(categoryName: string): string {
  return `Best ${categoryName} Reviews (2026) | Shoppingey.com`;
}

export function buildReviewSeoTitle(productName: string, reviewTitle?: string): string {
  const base = (reviewTitle?.split(':')[0] ?? `${productName} Review (2026)`).trim();
  const branded = `${base} | Shoppingey`;
  if (branded.length <= 60) {
    return branded;
  }
  if (base.length <= 60) {
    return base;
  }
  const tightened = base
    .replace(/\b(Dual-Basket|Rechargeable|Dual-Zone|Compact|& Driver Kit)\b\s*/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (tightened.length <= 60) {
    return tightened;
  }
  return base.slice(0, 60).trim();
}

// ============================================================================
// AUTOMATIC SAME-CATEGORY CLUSTER CROSS-LINKING ENGINE
// ============================================================================

const STOP_WORDS = new Set([
  'about',
  'across',
  'after',
  'against',
  'also',
  'always',
  'amazon',
  'another',
  'around',
  'available',
  'away',
  'back',
  'before',
  'best',
  'between',
  'both',
  'build',
  'built',
  'buying',
  'clean',
  'cleanly',
  'comes',
  'compared',
  'control',
  'controls',
  'could',
  'daily',
  'days',
  'delivered',
  'delivers',
  'department',
  'design',
  'designed',
  'device',
  'devices',
  'does',
  'down',
  'during',
  'each',
  'easy',
  'edition',
  'editor',
  'editorial',
  'enough',
  'even',
  'every',
  'everyday',
  'exact',
  'extra',
  'feature',
  'features',
  'feel',
  'feels',
  'feet',
  'first',
  'five',
  'four',
  'from',
  'full',
  'gear',
  'great',
  'hands',
  'handles',
  'have',
  'high',
  'home',
  'honest',
  'hour',
  'hours',
  'ideal',
  'inch',
  'inches',
  'included',
  'includes',
  'inside',
  'into',
  'just',
  'keep',
  'keeps',
  'kit',
  'large',
  'last',
  'less',
  'level',
  'levels',
  'like',
  'long',
  'look',
  'looks',
  'made',
  'make',
  'makes',
  'many',
  'material',
  'minutes',
  'mode',
  'model',
  'models',
  'more',
  'most',
  'much',
  'multi',
  'must',
  'near',
  'need',
  'needs',
  'never',
  'next',
  'only',
  'option',
  'options',
  'other',
  'outdoor',
  'outside',
  'over',
  'pairs',
  'pack',
  'part',
  'parts',
  'performance',
  'pick',
  'plus',
  'power',
  'price',
  'product',
  'products',
  'quality',
  'quick',
  'range',
  'rating',
  'real',
  'really',
  'reliable',
  'reliably',
  'review',
  'reviewed',
  'reviews',
  'right',
  'room',
  'runs',
  'same',
  'score',
  'seconds',
  'setup',
  'shoppingey',
  'should',
  'side',
  'single',
  'size',
  'skip',
  'small',
  'some',
  'space',
  'standard',
  'stays',
  'still',
  'strong',
  'such',
  'sure',
  'system',
  'systems',
  'table',
  'tested',
  'testing',
  'than',
  'that',
  'their',
  'them',
  'then',
  'there',
  'these',
  'they',
  'this',
  'those',
  'three',
  'through',
  'tier',
  'time',
  'times',
  'today',
  'tool',
  'tools',
  'total',
  'true',
  'turn',
  'under',
  'unit',
  'until',
  'upgrade',
  'used',
  'uses',
  'using',
  'value',
  'very',
  'want',
  'week',
  'weeks',
  'weight',
  'well',
  'what',
  'when',
  'where',
  'which',
  'while',
  'whose',
  'wide',
  'will',
  'with',
  'without',
  'work',
  'works',
  'worth',
  'would',
  'year',
  'years',
  'your',
  'zero',
]);

interface TokenProfile {
  weights: Map<string, number>;
  labels: Map<string, string>;
}

function normalizeTopicToken(raw: string): string {
  const lower = raw.toLowerCase();
  if (lower.length > 4 && lower.endsWith('ies')) {
    return `${lower.slice(0, -3)}y`;
  }
  if (lower.length > 4 && lower.endsWith('s') && !lower.endsWith('ss')) {
    return lower.slice(0, -1);
  }
  return lower;
}

function addWeightedTokens(profile: TokenProfile, text: string, weight: number): void {
  const matches = text.match(/[a-zA-Z0-9]+(?:[-/][a-zA-Z0-9]+)*/g);
  if (!matches) return;

  for (const token of matches) {
    const cleaned = token.replace(/^[-/]+|[-/]+$/g, '');
    if (!cleaned) continue;
    const lower = cleaned.toLowerCase();
    if (/^\d+$/.test(lower)) continue;
    if (lower.length < 2 || STOP_WORDS.has(lower)) continue;
    if (lower.length === 2 && !/^\d[a-z]$|^[a-z]\d$|^(ac|dc|4k|2k|8k|ph|uv|ir)$/.test(lower)) {
      continue;
    }

    const normalized = normalizeTopicToken(lower);
    if (STOP_WORDS.has(normalized)) continue;

    const prevWeight = profile.weights.get(normalized) ?? 0;
    profile.weights.set(normalized, Math.min(12, prevWeight + weight));

    const existingLabel = profile.labels.get(normalized);
    if (!existingLabel || (/[A-Z0-9-]/.test(cleaned) && !/[A-Z0-9-]/.test(existingLabel))) {
      profile.labels.set(normalized, cleaned);
    }
  }
}

function buildReviewTokenProfile(review: ProductReview): TokenProfile {
  const profile: TokenProfile = {
    weights: new Map(),
    labels: new Map(),
  };

  addWeightedTokens(profile, review.productName, 3);
  addWeightedTokens(profile, review.specs.map((s) => `${s.label} ${s.value}`).join(' '), 3);
  addWeightedTokens(profile, review.dimensionsSummary.callouts.join(' '), 3);

  addWeightedTokens(profile, review.highlights.join(' '), 2);
  addWeightedTokens(profile, review.quickVerdict, 2);
  addWeightedTokens(profile, review.metaDescription, 2);

  addWeightedTokens(profile, review.pros.join(' '), 1);
  addWeightedTokens(profile, review.sections.map((s) => s.heading).join(' '), 1);
  addWeightedTokens(profile, review.faqs.map((f) => f.question).join(' '), 1);

  return profile;
}

function getDominantCriterion(criteriaScores: CriteriaScores): keyof CriteriaScores {
  const entries = Object.entries(criteriaScores) as Array<[keyof CriteriaScores, number]>;
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
}

function collectDirectLinks(review: ProductReview): Set<string> {
  const targets = new Set<string>();
  for (const comp of review.companions) {
    targets.add(comp.slug);
  }
  for (const sec of review.sections) {
    if (sec.inlineLink?.targetSlug) {
      targets.add(sec.inlineLink.targetSlug);
    }
  }
  return targets;
}

function buildCrossLinkReason(
  source: ProductReview,
  candidate: ProductReview,
  sharedTopics: string[]
): string {
  const curatedCompanion = source.companions.find((c) => c.slug === candidate.slug);
  if (curatedCompanion?.reason) {
    return curatedCompanion.reason;
  }

  const categoryName =
    CATEGORIES.find((cat) => cat.slug === source.categorySlug)?.name ?? source.categorySlug;

  if (sharedTopics.length >= 2) {
    const topicSummary = sharedTopics.slice(0, 3).join(', ');
    if (source.priceTier === candidate.priceTier) {
      return `High-relevance ${categoryName} match covering ${topicSummary} at a comparable ${candidate.priceTier} tier.`;
    }
    return `Strong ${categoryName} cluster pairing across ${topicSummary} specs and use cases.`;
  }

  if (sharedTopics.length === 1) {
    return `Related ${categoryName} pick focused on ${sharedTopics[0]} performance (${candidate.scoreOutOf10.toFixed(1)}/10 Lab Score).`;
  }

  return `Top-rated ${candidate.priceTier} alternative in ${categoryName} (${candidate.scoreOutOf10.toFixed(1)}/10 Lab Score).`;
}

export function getSameCategoryCrossLinksFrom(
  review: ProductReview,
  allReviews: readonly ProductReview[],
  options: SameCategoryCrossLinkOptions = {}
): SameCategoryCrossLink[] {
  const minLinks = Math.max(3, options.minLinks ?? 3);
  const maxLinks =
    options.maxLinks !== undefined ? Math.max(minLinks, options.maxLinks) : undefined;

  const seenSlugs = new Set<string>();
  const candidates: ProductReview[] = [];
  for (const item of allReviews) {
    if (
      item.categorySlug === review.categorySlug &&
      item.slug !== review.slug &&
      !seenSlugs.has(item.slug)
    ) {
      seenSlugs.add(item.slug);
      candidates.push(item);
    }
  }

  if (candidates.length === 0) {
    return [];
  }

  const sourceProfile = buildReviewTokenProfile(review);
  const sourceDirectTargets = collectDirectLinks(review);
  const sourceStrength = getDominantCriterion(review.criteriaScores);

  const scored: SameCategoryCrossLink[] = candidates.map((candidate) => {
    const candidateProfile = buildReviewTokenProfile(candidate);
    const candidateDirectTargets = collectDirectLinks(candidate);

    const matchedTokens: Array<{ topic: string; weight: number }> = [];
    let tokenOverlapScore = 0;

    for (const [token, srcWeight] of sourceProfile.weights.entries()) {
      const candWeight = candidateProfile.weights.get(token);
      if (!candWeight) continue;
      const pairWeight = Math.min(srcWeight, candWeight);
      tokenOverlapScore += pairWeight;
      matchedTokens.push({
        topic: candidateProfile.labels.get(token) ?? sourceProfile.labels.get(token) ?? token,
        weight: srcWeight + candWeight,
      });
    }

    matchedTokens.sort((a, b) => b.weight - a.weight || a.topic.localeCompare(b.topic));
    const sharedTopics = matchedTokens.slice(0, 4).map((m) => m.topic);

    const outgoingCitation = sourceDirectTargets.has(candidate.slug);
    const incomingCitation = candidateDirectTargets.has(review.slug);
    const isDirectEditorialLink = outgoingCitation || incomingCitation;
    const editorialBonus = (outgoingCitation ? 6 : 0) + (incomingCitation ? 4 : 0);

    const tierDistance = Math.abs(
      PRICE_TIER_RANK[review.priceTier] - PRICE_TIER_RANK[candidate.priceTier]
    );
    const tierBonus = tierDistance === 0 ? 3 : tierDistance === 1 ? 1 : 0;

    const strengthBonus =
      getDominantCriterion(candidate.criteriaScores) === sourceStrength ? 2 : 0;
    const qualityScore = candidate.scoreOutOf10 * 0.6 + candidate.rating * 0.4;

    const relevanceScore = Number(
      (tokenOverlapScore + editorialBonus + tierBonus + strengthBonus + qualityScore).toFixed(2)
    );

    return {
      review: candidate,
      relevanceScore,
      sharedTopics,
      reason: buildCrossLinkReason(review, candidate, sharedTopics),
      isDirectEditorialLink,
    };
  });

  scored.sort(
    (a, b) =>
      b.relevanceScore - a.relevanceScore ||
      Number(b.isDirectEditorialLink) - Number(a.isDirectEditorialLink) ||
      b.review.scoreOutOf10 - a.review.scoreOutOf10 ||
      b.review.rating - a.review.rating ||
      a.review.slug.localeCompare(b.review.slug)
  );

  return maxLinks !== undefined ? scored.slice(0, maxLinks) : scored;
}

export function buildSameCategoryCrossLinkMapFrom(
  allReviews: readonly ProductReview[],
  minLinks = 3
): Map<string, SameCategoryCrossLink[]> {
  const clusterMap = new Map<string, SameCategoryCrossLink[]>();
  for (const review of allReviews) {
    clusterMap.set(review.slug, getSameCategoryCrossLinksFrom(review, allReviews, { minLinks }));
  }
  return clusterMap;
}

// ============================================================================
// GOOGLE RICH RESULTS JSON-LD BUILDERS
// ============================================================================

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function buildSchemaGraphJsonLd(
  nodes: Record<string, unknown>[]
): Record<string, unknown> {
  const flattenedNodes: Record<string, unknown>[] = [];

  for (const node of nodes) {
    if (Array.isArray(node['@graph'])) {
      for (const inner of node['@graph']) {
        if (inner && typeof inner === 'object') {
          const cleanInner = { ...(inner as Record<string, unknown>) };
          delete cleanInner['@context'];
          flattenedNodes.push(cleanInner);
        }
      }
    } else {
      const cleanNode = { ...node };
      delete cleanNode['@context'];
      flattenedNodes.push(cleanNode);
    }
  }

  return {
    '@context': 'https://schema.org',
    '@graph': flattenedNodes,
  };
}

export function buildSitewideJsonLd(): Record<string, unknown>[] {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${SITE_CONFIG.domain}/#organization`,
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.domain,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_CONFIG.domain}/logo-512.png`,
        width: 512,
        height: 512,
      },
      email: SITE_CONFIG.contactEmail,
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'editorial',
        email: SITE_CONFIG.contactEmail,
      },
      description: SITE_CONFIG.tagline,
      publishingPrinciples: `${SITE_CONFIG.domain}/how-we-review`,
      knowsAbout: [
        'Independent Amazon Product Reviews',
        ...CATEGORIES.map((c) => c.name),
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_CONFIG.domain}/#website`,
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.domain,
      inLanguage: 'en-US',
      publisher: {
        '@id': `${SITE_CONFIG.domain}/#organization`,
      },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_CONFIG.domain}/?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

function normalizePathForUrl(pathInput: string): string {
  if (!pathInput || pathInput === '/') return '/';
  const withLeading = pathInput.startsWith('/') ? pathInput : `/${pathInput}`;
  return withLeading.replace(/\/+$/, '') || '/';
}

function slugifyFragment(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getAuthorFragmentId(authorName: string): string {
  return slugifyFragment(authorName);
}

export interface EditorialTeamProfile<T extends CatalogReviewLike = CatalogReviewLike> {
  name: string;
  role: string;
  fragmentId: string;
  reviewCount: number;
  departments: Category[];
  flagshipReview: T;
}

export function getEditorialTeamProfiles<T extends CatalogReviewLike>(
  reviews: readonly T[],
  categories: readonly Category[] = CATEGORIES
): EditorialTeamProfile<T>[] {
  const byName = new Map<
    string,
    {
      name: string;
      role: string;
      fragmentId: string;
      reviewCount: number;
      deptSlugs: Set<CategorySlug>;
      flagshipReview: T;
    }
  >();

  for (const rev of reviews) {
    const existing = byName.get(rev.author.name);
    if (!existing) {
      byName.set(rev.author.name, {
        name: rev.author.name,
        role: rev.author.role,
        fragmentId: getAuthorFragmentId(rev.author.name),
        reviewCount: 1,
        deptSlugs: new Set([rev.categorySlug]),
        flagshipReview: rev,
      });
    } else {
      existing.reviewCount += 1;
      existing.deptSlugs.add(rev.categorySlug);
      if (
        rev.scoreOutOf10 > existing.flagshipReview.scoreOutOf10 ||
        (rev.scoreOutOf10 === existing.flagshipReview.scoreOutOf10 &&
          rev.rating > existing.flagshipReview.rating)
      ) {
        existing.flagshipReview = rev;
      }
    }
  }

  return Array.from(byName.values())
    .map((entry) => ({
      name: entry.name,
      role: entry.role,
      fragmentId: entry.fragmentId,
      reviewCount: entry.reviewCount,
      departments: categories.filter((c) => entry.deptSlugs.has(c.slug)),
      flagshipReview: entry.flagshipReview,
    }))
    .sort((a, b) => b.reviewCount - a.reviewCount || a.name.localeCompare(b.name));
}

export function buildAboutTeamJsonLd(
  reviews: readonly CatalogReviewLike[],
  categories: readonly Category[] = CATEGORIES
): Record<string, unknown>[] {
  const profiles = getEditorialTeamProfiles(reviews, categories);
  return profiles.map((profile) => ({
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${SITE_CONFIG.domain}/about#${profile.fragmentId}`,
    name: profile.name,
    jobTitle: profile.role,
    url: `${SITE_CONFIG.domain}/about#${profile.fragmentId}`,
    worksFor: {
      '@id': `${SITE_CONFIG.domain}/#organization`,
    },
    knowsAbout: profile.departments.map((d) => d.name),
  }));
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]): Record<string, unknown> {
  const lastItem = items[items.length - 1];
  const lastPath = lastItem ? normalizePathForUrl(lastItem.path) : '/';
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${SITE_CONFIG.domain}${lastPath}#breadcrumb`,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_CONFIG.domain}${normalizePathForUrl(item.path)}`,
    })),
  };
}

export function buildHomePageJsonLdFrom(
  reviews: readonly CatalogReviewLike[]
): Record<string, unknown>[] {
  const homeUrl = `${SITE_CONFIG.domain}/`;
  const latestDate = getLatestReviewIsoDateFrom(reviews);
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${SITE_CONFIG.domain}/#webpage`,
      name: HOME_SEO_TITLE,
      description: HOME_META_DESCRIPTION,
      url: homeUrl,
      dateModified: latestDate,
      inLanguage: 'en-US',
      isPartOf: {
        '@id': `${SITE_CONFIG.domain}/#website`,
      },
      about: {
        '@id': `${SITE_CONFIG.domain}/#organization`,
      },
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', 'main p'],
      },
      mainEntity: {
        '@type': 'ItemList',
        name: 'Shoppingey.com Product Review Departments',
        numberOfItems: CATEGORIES.length,
        itemListElement: CATEGORIES.map((cat, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: cat.name,
          url: `${SITE_CONFIG.domain}/category/${cat.slug}`,
          image: cat.featuredImage.startsWith('http')
            ? cat.featuredImage
            : `${SITE_CONFIG.domain}${cat.featuredImage}`,
        })),
      },
    },
  ];
}

export function buildWebPageJsonLd(options: {
  type?: 'WebPage' | 'AboutPage' | 'ContactPage';
  name: string;
  description: string;
  path: string;
}): Record<string, unknown> {
  const cleanPath = normalizePathForUrl(options.path);
  const url = `${SITE_CONFIG.domain}${cleanPath}`;
  return {
    '@context': 'https://schema.org',
    '@type': options.type ?? 'WebPage',
    '@id': `${url}#webpage`,
    name: options.name,
    description: options.description,
    url,
    inLanguage: 'en-US',
    isPartOf: {
      '@id': `${SITE_CONFIG.domain}/#website`,
    },
    breadcrumb: {
      '@id': `${url}#breadcrumb`,
    },
  };
}

export function buildCategoryCollectionJsonLd(
  category: Category,
  categoryReviews: readonly CatalogReviewLike[]
): Record<string, unknown> {
  const categoryUrl = `${SITE_CONFIG.domain}/category/${category.slug}`;
  const featuredImageUrl = category.featuredImage.startsWith('http')
    ? category.featuredImage
    : `${SITE_CONFIG.domain}${category.featuredImage}`;
  const catLastMod = getLatestReviewIsoDateFrom(categoryReviews);

  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${categoryUrl}#webpage`,
    name: `${category.name} Reviews — ${SITE_CONFIG.name}`,
    description: category.metaDescription,
    url: categoryUrl,
    dateModified: catLastMod,
    inLanguage: 'en-US',
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: featuredImageUrl,
    },
    isPartOf: {
      '@id': `${SITE_CONFIG.domain}/#website`,
    },
    breadcrumb: {
      '@id': `${categoryUrl}#breadcrumb`,
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: categoryReviews.length,
      itemListElement: categoryReviews.map((review, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${SITE_CONFIG.domain}/review/${review.slug}`,
        name: review.productName,
        image: review.image.startsWith('http')
          ? review.image
          : `${SITE_CONFIG.domain}${review.image}`,
      })),
    },
  };
}

export function buildProductReviewJsonLdFrom(
  review: ProductReview,
  category: Category | undefined,
  sameCategoryPool: readonly ProductReview[],
  allCatalogPool: readonly CatalogReviewLike[]
): Record<string, unknown> {
  const reviewUrl = `${SITE_CONFIG.domain}/review/${review.slug}`;
  const imageUrl = review.image.startsWith('http')
    ? review.image
    : `${SITE_CONFIG.domain}${review.image.startsWith('/') ? '' : '/'}${review.image}`;
  const brandName = review.productName.split(' ')[0] || SITE_CONFIG.name;
  const authorId = `${SITE_CONFIG.domain}/about#${slugifyFragment(review.author.name)}`;

  const relatedBySlug = new Map<string, CatalogReviewLike>();
  for (const sameCat of getSameCategoryCrossLinksFrom(review, sameCategoryPool, {
    minLinks: 3,
    maxLinks: 3,
  })) {
    relatedBySlug.set(sameCat.review.slug, sameCat.review);
  }
  for (const comp of getCompanionReviewsFrom(review, allCatalogPool, CATEGORIES)) {
    if (!relatedBySlug.has(comp.review.slug)) {
      relatedBySlug.set(comp.review.slug, comp.review);
    }
  }

  const relatedMentions = Array.from(relatedBySlug.values()).map((related) => ({
    '@type': 'Thing',
    name: related.productName,
    identifier: related.asin,
    image: related.image.startsWith('http')
      ? related.image
      : `${SITE_CONFIG.domain}${related.image.startsWith('/') ? '' : '/'}${related.image}`,
    url: `${SITE_CONFIG.domain}/review/${related.slug}`,
  }));
  const relatedLinks = relatedMentions.map((item) => item.url);

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${reviewUrl}#product`,
    name: review.productName,
    description: review.metaDescription,
    brand: {
      '@type': 'Brand',
      name: brandName,
    },
    sku: review.asin,
    mpn: review.asin,
    productID: review.asin,
    image: [imageUrl],
    category: category?.name ?? review.categorySlug,
    url: reviewUrl,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${reviewUrl}#webpage`,
      url: reviewUrl,
      name: review.reviewTitle,
      description: review.metaDescription,
      datePublished: review.lastUpdated,
      dateModified: review.lastUpdated,
      inLanguage: 'en-US',
      isPartOf: {
        '@id': `${SITE_CONFIG.domain}/#website`,
      },
      breadcrumb: {
        '@id': `${reviewUrl}#breadcrumb`,
      },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: imageUrl,
        width: 1200,
        height: 896,
      },
      ...(relatedLinks.length > 0 ? { relatedLink: relatedLinks } : {}),
      ...(relatedMentions.length > 0 ? { mentions: relatedMentions } : {}),
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', '#verdict-scores', '#final-verdict'],
      },
    },
    additionalProperty: review.specs.map((spec) => ({
      '@type': 'PropertyValue',
      name: spec.label,
      value: spec.value,
    })),
    review: {
      '@type': 'Review',
      '@id': `${reviewUrl}#review`,
      name: review.reviewTitle,
      headline: review.reviewTitle,
      url: reviewUrl,
      reviewBody: review.quickVerdict,
      datePublished: review.lastUpdated,
      dateModified: review.lastUpdated,
      inLanguage: 'en-US',
      author: {
        '@type': 'Person',
        '@id': authorId,
        name: review.author.name,
        jobTitle: review.author.role,
        url: `${SITE_CONFIG.domain}/about`,
      },
      publisher: {
        '@type': 'Organization',
        '@id': `${SITE_CONFIG.domain}/#organization`,
        name: SITE_CONFIG.name,
        url: SITE_CONFIG.domain,
      },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: review.rating.toFixed(1),
        bestRating: '5',
        worstRating: '1',
      },
      positiveNotes: {
        '@type': 'ItemList',
        itemListElement: review.pros.map((pro, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: pro,
        })),
      },
      negativeNotes: {
        '@type': 'ItemList',
        itemListElement: review.cons.map((con, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: con,
        })),
      },
    },
  };
}

export function buildFaqJsonLd(review: ProductReview): Record<string, unknown> {
  const reviewUrl = `${SITE_CONFIG.domain}/review/${review.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${reviewUrl}#faq`,
    url: reviewUrl,
    mainEntityOfPage: {
      '@id': `${reviewUrl}#webpage`,
    },
    mainEntity: review.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export interface CategoryBuyingTip {
  title: string;
  detail: string;
}

export interface CategoryBuyingGuide {
  heading: string;
  intro: string;
  tips: CategoryBuyingTip[];
  faqs: ProductFaq[];
}

export const CATEGORY_BUYING_GUIDES: Record<CategorySlug, CategoryBuyingGuide> = {
  'home-tech': {
    heading: 'How to Choose Reliable Smart Home & Security Hardware',
    intro:
      'Skip mandatory subscription traps and fragile 2.4GHz hubs by checking local automation standards, storage privacy, and thermal reliability before buying.',
    tips: [
      {
        title: 'Prioritize Matter-over-Thread or Local Storage Support',
        detail:
          'Smart switches, plugs, and cameras that support Matter, Apple Home, or microSD recording keep working smoothly even when cloud servers hiccup.',
      },
      {
        title: 'Match Wi-Fi Band & Router Backhaul to Floorplan',
        detail:
          'Tri-band Wi-Fi 6E mesh nodes eliminate congestion across thicker plaster walls and free up bandwidth for 2K video doorbells and security cameras.',
      },
      {
        title: 'Check True Lifetime Cost Beyond the Box',
        detail:
          'A Budget-Friendly camera can cost more over two years if person alerts or event history sit behind a monthly cloud paywall.',
      },
    ],
    faqs: [
      {
        question: 'Which Home & Tech products avoid monthly cloud subscriptions?',
        answer:
          'Look for security cameras and smart doorbells offering onboard microSD slots, local chime receivers, or Matter-compatible automation hubs rather than mandatory cloud tiers.',
      },
      {
        question: 'Is Wi-Fi 6E or Matter worth upgrading for everyday smart homes?',
        answer:
          'Yes if you run more than fifteen connected devices. Matter simplifies cross-platform pairing across iOS and Android, while 6GHz mesh backhaul cuts drop-offs for outdoor hardware.',
      },
      {
        question: 'How does Shoppingey.com test smart home uptime and app latency?',
        answer:
          'We bench-test every Home & Tech device for multi-week Wi-Fi reconnection stability, notification response times, HEPA airflow or sensor calibration accuracy, and app clarity.',
      },
      {
        question: 'Are Budget-Friendly smart switches and leak detectors reliable enough?',
        answer:
          'Several Budget-Friendly and Mid-Range picks in our rankings pass full UL safety and failover tests; reserve Premium picks for complex multi-zone HVAC, water shutoff valves, or tri-band mesh kits.',
      },
    ],
  },
  'home-electronics': {
    heading: 'How to Choose High-Value Home Audio, Video & USB-C Gear',
    intro:
      'Ignore inflated peak wattage and synthetic contrast claims—look for sustained GaN thermal stability, verified HDMI eARC routing, and honest ANSI brightness.',
    tips: [
      {
        title: 'Verify Sustained Wattage & USB-C PD 3.1 Handshakes',
        detail:
          'Multi-port GaN chargers and docks should maintain full laptop charging output without thermal throttling or renegotiating power every time a phone plugs in.',
      },
      {
        title: 'Compare Room Placement & HDMI eARC Bandwidth',
        detail:
          'Upgrading living room audio starts with HDMI eARC compatibility and balanced subwoofer integration rather than chasing oversized channel counts on tiny enclosures.',
      },
      {
        title: 'Judge Displays & Projectors by ANSI Lumens and Uniformity',
        detail:
          'Measured ANSI brightness, native resolution, and fan decibels predict movie-night clarity far better than generic marketing contrast ratios.',
      },
    ],
    faqs: [
      {
        question: 'Do I need a Dolby Atmos soundbar with a wireless subwoofer for a mid-sized room?',
        answer:
          'A dedicated wireless subwoofer makes dialogue cleaner at moderate evening volumes because the main bar stops straining to reproduce deep movie explosions.',
      },
      {
        question: 'What makes a GaN USB-C charger or power bank safe for laptops?',
        answer:
          'Tested units hold programmable PPS voltage steps steady under continuous 100W to 140W loads without surface temperatures exceeding comfortable touch thresholds.',
      },
      {
        question: 'How bright should a portable projector be for ambient indoor viewing?',
        answer:
          'Reserve lower-lumen portable LED cubes for darkened bedrooms; choose higher-output laser or dedicated home theater models when ambient evening light is present.',
      },
      {
        question: 'How do Shoppingey editors compare Budget-Friendly vs. Premium electronics?',
        answer:
          'We benchmark real signal stability, measured noise floors, build materials, and firmware update cadence across identical test media—see our 5-point rubric on How We Review.',
      },
    ],
  },
  'home-kitchen': {
    heading: 'How to Pick Kitchen Appliances Worth Countertop Space',
    intro:
      'Great weekday cooking gear heats evenly, resists nonstick wear, and cleans up in under three minutes without hogging half your prep counter.',
    tips: [
      {
        title: 'Measure Footprint & Overhead Cabinet Clearance First',
        detail:
          'Dual-basket air fryers, stand mixers, and thermal coffee brewers need extra rear vent or bowl-lift clearance so steam never warps upper wood cabinetry.',
      },
      {
        title: 'Check Heating Element Stability & Recovery Time',
        detail:
          'Thermocouple probes expose which blenders, espresso boilers, and induction burners hold accurate temperatures back-to-back during meal prep.',
      },
      {
        title: 'Favor Removable, Dishwasher-Safe Prep Surfaces',
        detail:
          'Appliances with sealed stainless basins, removable grill plates, and wide carafe openings stay in daily rotation months after novelty wears off.',
      },
    ],
    faqs: [
      {
        question: 'Are dual-basket air fryers worth the extra counter width over single-basket models?',
        answer:
          'If you cook proteins and vegetables at different temperatures simultaneously, synced finish dual baskets save an entire batch cycle nearly every weeknight.',
      },
      {
        question: 'What temperature stability matters most for pour-over coffee and espresso?',
        answer:
          'PID-regulated kettles and compact espresso machines that stay within a couple degrees avoid bitter over-extraction or sour light roasts.',
      },
      {
        question: 'How do Shoppingey kitchen tests avoid paid hype or short-term unboxing bias?',
        answer:
          'We run multi-week weekday cooking cycles testing searing evenness, acoustic noise, cleanup friction, and coating durability before assigning any 10-point score.',
      },
      {
        question: 'Which kitchen gear justifies the Premium price tier vs. Budget-Friendly?',
        answer:
          'Invest in Mid-Range or Premium tiers for daily motors (stand mixers, conical burr grinders, high-watt blenders) while many Budget-Friendly scales, kettles, and thermometers excel.',
      },
    ],
  },
  'home-decor': {
    heading: 'How to Evaluate Lighting, Textiles & Accents Sight-Unseen',
    intro:
      'Studio lifestyle photos mask cool harsh LEDs, thin veneer finishes, and hollow hardware—use measurable CRI, Kelvin warmth, and material weight instead.',
    tips: [
      {
        title: 'Look for CRI 90+ and Warm 2700K–3000K Illumination',
        detail:
          'High color rendering index lamps and sconces keep wood grain, art prints, and wall paint looking natural instead of flat or greenish after dark.',
      },
      {
        title: 'Verify Solid Materials & Base Weight Stability',
        detail:
          'Weighted spun brass bases, kiln-dried solid oak, and dense stoneware vases resist tipping on side tables and shelves in busy households.',
      },
      {
        title: 'Balance Cordless Convenience With Stepless Dimming',
        detail:
          'USB-C rechargeable accent lamps and motorized linen shades let you place warm ambiance in shelves and entryways without dangling cords.',
      },
    ],
    faqs: [
      {
        question: 'What battery runtime should I expect from cordless LED table and picture lamps?',
        answer:
          'Top tested rechargeable lamps run 20 to 60 hours at ambient evening brightness and top up cleanly via standard USB-C cables.',
      },
      {
        question: 'How do washable rugs and linen throws hold up to pets and foot traffic?',
        answer:
          'Low-pile woven runners and tightly loomed Belgian waffle throws trap far less lint and survive gentle cold machine washes without edge curling.',
      },
      {
        question: 'Why does Color Rendering Index (CRI) matter for home lighting decor?',
        answer:
          'Fixtures rated at CRI 90 or higher render skin tones, textiles, and oak tones accurately, making cozy living rooms feel cohesive rather than sterile.',
      },
      {
        question: 'How are Home Decor items scored across Budget-Friendly vs. Premium tiers?',
        answer:
          'We evaluate finish consistency, hardware joinery, flicker-free dimming, and real material heft—so well-crafted Budget-Friendly frames can score beside Premium statement pieces.',
      },
    ],
  },
  tools: {
    heading: 'How to Choose Dependable Cordless Power Tools & Shop Testers',
    intro:
      'Reliable workshop gear delivers clean torque without stripped fasteners, excessive chuck wobble, or proprietary battery packs that throttle halfway through a cut.',
    tips: [
      {
        title: 'Choose Brushless Motors for Sustained Torque & Runtime',
        detail:
          '20V brushless drills, impact drivers, routers, and saws generate less internal heat and extract dramatically more work per amp-hour charge.',
      },
      {
        title: 'Check Chuck Runout, Detents & Digital Readout Contrast',
        detail:
          'Tight all-metal 1/2-inch chucks, crisp torque wrench audible buzzers, and backlit green lasers speed up framing, trim carpentry, and diagnostics.',
      },
      {
        title: 'Match Kit Voltage & Grip Ergonomics to Your Typical Projects',
        detail:
          'Compact balanced housings and rubber overmolds reduce wrist fatigue overhead while keeping heavy electrical and plumbing diagnostics accurate.',
      },
    ],
    faqs: [
      {
        question: 'Is a 20V brushless drill kit or impact driver better for first-time homeowners?',
        answer:
          'Start with a 20V brushless drill/driver for precise hole boring and controlled cabinet screws, then add an impact driver for deck lag bolts and framing.',
      },
      {
        question: 'Are green-beam laser levels noticeably easier to read indoors than red beams?',
        answer:
          'Yes—in sunlit kitchens and workshops, tested 515nm green cross-line lasers stay crisp roughly three to four times farther than older red-diode models.',
      },
      {
        question: 'What diagnostics tools belong in an everyday home troubleshooting kit?',
        answer:
          'A deep-scanning 5-in-1 stud/AC wire finder, True-RMS clamp multimeter, and handheld thermal camera quickly pinpoint drafts, overloaded breakers, and hidden studs.',
      },
      {
        question: 'How does Shoppingey bench-test Amazon tools without brand bias?',
        answer:
          'We run timed fastener drives, arbor runout checks, drop tests, and thermal checks under real load—never accepting manufacturer-scripted test rigs.',
      },
    ],
  },
  'gardening-gadgets': {
    heading: 'How to Pick Weatherproof Irrigation & Lawn Maintenance Gear',
    intro:
      'Sub-standard garden hardware cracks after one frost or leaks at the spigot—invest in machined brass couplings, IPX5 electronics, and brushless yard power.',
    tips: [
      {
        title: 'Insist on Brass Swivel Threads for Spigot & Valve Fittings',
        detail:
          'Brass hose inlets handle full 80 PSI static residential water pressure cleanly without cross-threading or weeping under UV heat.',
      },
      {
        title: 'Choose IPX5+ Weather Sealing & Rain-Delay Automation',
        detail:
          'Smart dual-zone hose timers and outdoor lanterns with sealed battery trays prevent moisture corrosion through sudden summer downpours.',
      },
      {
        title: 'Balance Cordless Yard Weight With Brushless Cutting Speed',
        detail:
          'Electric pruning shears, mini chainsaws, and flat-free dump carts save hours across beds and hedgerows without fuel mixing or pull-cord headaches.',
      },
    ],
    faqs: [
      {
        question: 'Can smart Wi-Fi hose timers prevent overwatering during rainy weeks?',
        answer:
          'Yes—tested Wi-Fi timers pull local forecast rain-delay triggers automatically, cutting wasted water without manual unplugging every storm.',
      },
      {
        question: 'Are cordless electric pruning shears and mini chainsaws safe for weekend homeowners?',
        answer:
          'Look for dual-trigger safety interlocks, automatic bar oilers, and blade tip guards so clean cuts stay effortless around fruit trees and shrubs.',
      },
      {
        question: 'Why do brass spigot inlets outlast plastic water timers on outdoor faucets?',
        answer:
          'Sun-baked plastic threads deform under metal hose collars at 60–80 PSI, whereas solid brass couplings seat cleanly season after season.',
      },
      {
        question: 'Do Budget-Friendly garden meters and pathway lights hold up outdoors?',
        answer:
          'Die-cast aluminum solar path lights and sealed 4-in-1 digital soil testers punch well above their tier; reserve Premium picks for full-yard cordless blowers and haulers.',
      },
    ],
  },
};

export function getCategoryBuyingGuide(
  slug: CategorySlug | string
): CategoryBuyingGuide | undefined {
  return CATEGORY_BUYING_GUIDES[slug as CategorySlug];
}

export function buildCategoryFaqJsonLd(
  category: Category
): Record<string, unknown> | null {
  const guide = getCategoryBuyingGuide(category.slug);
  if (!guide || guide.faqs.length === 0) return null;

  const categoryUrl = `${SITE_CONFIG.domain}/category/${category.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${categoryUrl}#faq`,
    url: categoryUrl,
    mainEntityOfPage: {
      '@id': `${categoryUrl}#webpage`,
    },
    mainEntity: guide.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export interface ReviewSocialMeta {
  socialTitle: string;
  socialDescription: string;
  imageUrl: string;
  imageAlt: string;
  imageType: string;
  imageWidth: number;
  imageHeight: number;
  publishedTime: string;
  modifiedTime: string;
  authorName: string;
  section: string;
  tags: string[];
  twitterLabels: Array<{ label: string; data: string }>;
}

export function buildReviewSocialMeta(
  review: ProductReview,
  category?: Category
): ReviewSocialMeta {
  const categoryName =
    category?.name ??
    getCategoryBySlug(review.categorySlug, CATEGORIES)?.name ??
    review.categorySlug;
  const imageUrl = review.image.startsWith('http')
    ? review.image
    : `${SITE_CONFIG.domain}${review.image.startsWith('/') ? '' : '/'}${review.image}`;
  const lowerUrl = imageUrl.toLowerCase();
  const imageType = lowerUrl.endsWith('.png')
    ? 'image/png'
    : lowerUrl.endsWith('.webp')
      ? 'image/webp'
      : 'image/jpeg';
  const isoTimestamp = review.lastUpdated.includes('T')
    ? review.lastUpdated
    : `${review.lastUpdated}T08:00:00Z`;

  const tags = Array.from(
    new Set([
      categoryName,
      review.editorialBadge,
      review.priceTier,
      'Amazon Product Review',
      review.asin,
    ])
  );

  return {
    socialTitle: review.reviewTitle,
    socialDescription: `${review.scoreOutOf10.toFixed(1)}/10 Lab Score · ${review.editorialBadge} — ${review.metaDescription}`,
    imageUrl,
    imageAlt: review.imageAlt,
    imageType,
    imageWidth: 1200,
    imageHeight: 896,
    publishedTime: isoTimestamp,
    modifiedTime: isoTimestamp,
    authorName: review.author.name,
    section: categoryName,
    tags,
    twitterLabels: [
      {
        label: 'Lab Score',
        data: `${review.scoreOutOf10.toFixed(1)}/10 (${review.rating.toFixed(1)}/5)`,
      },
      {
        label: 'Price Tier',
        data: `${review.priceTier} · ${review.editorialBadge}`,
      },
    ],
  };
}

export function containsStaticDollarPrice(text: string): boolean {
  return /\$\s*\d+(?:,\d{3})*(?:\.\d{1,2})?/.test(text);
}
