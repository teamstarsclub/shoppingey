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

  // New R23 Expansion (Untapped Keywords Across All 6 Departments)
  B0Q1S4M8KT: 'Smart Wi-Fi Interconnected Smoke and Carbon Monoxide Detector 3-Pack',
  B0Q2W7K4NP: '4K HDR Auto Framing USB-C Webcam Privacy Cover Noise Canceling Mic',
  B0Q3D9M5JR: '8 Tray Stainless Steel Digital Food Dehydrator Jerky Rear Fan',
  B0Q4P6L2VT: '12 Inch Matte Ceramic Indoor Floor Planter Acacia Wood Stand',
  B0Q5B8N3WR: 'Dual Lens 1080p Borescope Inspection Camera 16.5ft Waterproof',
  B0Q6F2K9YM: 'Solar Smart Bird Feeder with 2K Camera Metal Roof Waterproof',

  // New R24 Expansion (Batch 1 — Untapped Keywords Across All 6 Departments)
  B0R1I4C8KT: '8 Zone Smart Wi-Fi In Ground Sprinkler Irrigation Controller',
  B0R2K7M4NP: 'Dual Monitor 4K 60Hz DisplayPort USB 3.0 KVM Switch 2 PC',
  B0R3G9J5QR: '2 Quart Built In Compressor Ice Cream Gelato Maker Stainless',
  B0R4C6R2LT: 'Wrap Around Brushed Brass Blackout Curtain Rod 48 88 Inch',
  B0R5P8S3WR: '20V Brushless Cordless HVLP Paint Sprayer Brass Nozzles',
  B0R6H2S9YM: '100ft 304 Stainless Steel Flexible Metal Garden Hose Brass Fittings',

  // New R25 Expansion (Search-Intent SEO Titles Across All 6 Departments)
  B0S1D4H8KT: '50 Pint Smart Wi-Fi Basement Dehumidifier Built In Drain Pump',
  B0S2L7P4NP: 'Portable Bluetooth Inkless Thermal Label Maker Waterproof Tape',
  B0S3B9M5QR: '2 lb Stainless Steel Automatic Bread Maker Fruit Nut Dispenser',
  B0S4L6W2LT: '5.5ft Solid Walnut Wood Leaning Blanket Ladder Throw Holder',
  B0S5R8T3WR: '12V Brushless Cordless Rotary Tool Kit Variable Speed 85 Piece',
  B0S6G2R9YM: '8x4ft Galvanized Steel Raised Garden Bed Kit Safety Edge',

  // New R26 Expansion (Batch 1 of 6 — Search-Intent SEO Titles Across All 6 Departments)
  B0T1T4W8KT: 'Wall Mounted Smart Wi-Fi Heated Towel Warmer Rack Brushed Steel',
  B0T2S7C4NP: 'Sunrise Alarm Clock Wake Up Light White Noise Dimmable Bedside',
  B0T3B9H5QR: 'Stainless Steel Immersion Hand Blender Set Whisk Chopper Bell Guard',
  B0T4H6L2LT: 'Tall Woven Cotton Rope Laundry Hamper Basket with Lid Liner',
  B0T5S8I3WR: '65W USB-C PD Smart Digital OLED Soldering Iron Kit Precision Tips',
  B0T6K2N9YM: 'Heavy Duty Folding Garden Kneeler and Seat EVA Foam Pad Tool Pouch',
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

export const INDEX_ROBOTS_DIRECTIVE =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
export const NOINDEX_FOLLOW_DIRECTIVE = 'noindex, follow';

export function hasActiveCatalogFilters(state: {
  query?: string;
  tier?: TierFilter;
  sort?: SortOption;
  dept?: 'all' | CategorySlug;
}): boolean {
  return Boolean(
    state.query?.trim() ||
      (state.tier && state.tier !== 'all') ||
      (state.sort && state.sort !== 'rating') ||
      (state.dept && state.dept !== 'all')
  );
}

export function resolveCatalogRobotsDirective(state: {
  query?: string;
  tier?: TierFilter;
  sort?: SortOption;
  dept?: 'all' | CategorySlug;
}): string {
  return hasActiveCatalogFilters(state)
    ? NOINDEX_FOLLOW_DIRECTIVE
    : INDEX_ROBOTS_DIRECTIVE;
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
  const significantLinks = [
    ...BUYING_SUBGUIDES.map((g) => `${SITE_CONFIG.domain}/guide/${g.slug}`),
    ...VERSUS_COMPARISONS.map((v) => `${SITE_CONFIG.domain}/vs/${v.slug}`),
  ];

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
      significantLink: significantLinks,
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
        cssSelector: ['h1', '#verdict-scores', '#lab-benchmarks', '#final-verdict'],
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

const MISSING_PATH_NOISE_TOKENS = new Set([
  'review',
  'reviews',
  'category',
  'categories',
  'department',
  'departments',
  'product',
  'products',
  'item',
  'items',
  'page',
  'pages',
  'index',
  'html',
  'htm',
  'php',
  'asp',
  'aspx',
  'json',
  'xml',
  'missing',
  'old',
  'archive',
  'archived',
  'redirect',
  'www',
  'amp',
]);

export interface MissingPathRecoveryResult<T extends CatalogReviewLike = CatalogReviewLike> {
  extractedQuery: string;
  suggestions: T[];
}

function hasBoundedToken(haystack: string, token: string): boolean {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`).test(haystack);
}

/**
 * Extracts meaningful product/category keywords from a broken 404 URL path and
 * returns top matching reviewed products plus a guaranteed-match search query.
 */
export function suggestReviewsForMissingPath<T extends CatalogReviewLike>(
  missingPath: string,
  catalog: readonly T[],
  limit = 3
): MissingPathRecoveryResult<T> {
  const rawPathname = (missingPath || '').split(/[?#]/)[0];
  let decodedPath = rawPathname;
  try {
    decodedPath = decodeURIComponent(rawPathname);
  } catch {
    decodedPath = rawPathname;
  }

  const rawTokens = decodedPath.toLowerCase().split(/[^a-z0-9]+/);
  const tokens: string[] = [];
  const seenTokens = new Set<string>();

  for (const raw of rawTokens) {
    if (!raw || raw.length < 2) continue;
    if (/^\d+$/.test(raw)) continue;
    if (MISSING_PATH_NOISE_TOKENS.has(raw) || STOP_WORDS.has(raw)) continue;
    if (seenTokens.has(raw)) continue;
    seenTokens.add(raw);
    tokens.push(raw);
  }

  if (tokens.length === 0 || catalog.length === 0 || limit <= 0) {
    return { extractedQuery: '', suggestions: [] };
  }

  const scored: Array<{
    item: T;
    matchedTokens: string[];
    score: number;
  }> = [];

  for (const item of catalog) {
    const category = getCategoryBySlug(item.categorySlug, CATEGORIES);
    const titleHaystack = item.productName.toLowerCase();
    const categoryHaystack = `${item.categorySlug.replace(/-/g, ' ')} ${category?.name ?? ''}`.toLowerCase();
    const richHaystack = [
      item.reviewTitle,
      item.highlights.join(' '),
      'searchTokens' in item && item.searchTokens ? item.searchTokens : '',
    ]
      .join(' ')
      .toLowerCase();
    const bodyHaystack = [
      item.quickVerdict,
      item.pros.join(' '),
      item.specs.map((s) => `${s.label} ${s.value}`).join(' '),
    ]
      .join(' ')
      .toLowerCase();

    const matchedTokens: string[] = [];
    let tokenScore = 0;

    for (const token of tokens) {
      let hitWeight = 0;

      if (hasBoundedToken(titleHaystack, token)) {
        hitWeight = Math.max(hitWeight, 6);
      } else if (token.length >= 3 && titleHaystack.includes(token)) {
        hitWeight = Math.max(hitWeight, 4);
      }

      if (hasBoundedToken(richHaystack, token)) {
        hitWeight = Math.max(hitWeight, 3.5);
      } else if (token.length >= 3 && richHaystack.includes(token)) {
        hitWeight = Math.max(hitWeight, 2.5);
      }

      if (hasBoundedToken(bodyHaystack, token)) {
        hitWeight = Math.max(hitWeight, 2);
      }

      if (hasBoundedToken(categoryHaystack, token)) {
        hitWeight = Math.max(hitWeight, 1.5);
      }

      if (hitWeight > 0) {
        matchedTokens.push(token);
        tokenScore += hitWeight;
      }
    }

    if (matchedTokens.length === 0) continue;

    const fullScore =
      matchedTokens.length * 5 +
      tokenScore +
      item.scoreOutOf10 * 0.25 +
      item.rating * 0.1;

    scored.push({
      item,
      matchedTokens,
      score: fullScore,
    });
  }

  if (scored.length === 0) {
    return { extractedQuery: '', suggestions: [] };
  }

  scored.sort(
    (a, b) =>
      b.matchedTokens.length - a.matchedTokens.length ||
      b.score - a.score ||
      b.item.scoreOutOf10 - a.item.scoreOutOf10 ||
      b.item.rating - a.item.rating
  );

  const topEntries = scored.slice(0, limit);
  const suggestions = topEntries.map((entry) => entry.item);

  // Build a guaranteed-match search query from tokens that hit the top pick
  const topMatchedTokens = topEntries[0].matchedTokens.slice(0, 3);
  let extractedQuery = topMatchedTokens.join(' ');
  if (extractedQuery && searchReviews(catalog, extractedQuery, 'all').length === 0) {
    extractedQuery =
      topMatchedTokens.find((token) => searchReviews(catalog, token, 'all').length > 0) ?? '';
  }

  return {
    extractedQuery,
    suggestions,
  };
}

// ============================================================================
// KEYWORD-TARGETED BUYING SUB-GUIDES (/guide/<slug>)
// ============================================================================

export interface BuyingSubGuide {
  slug: string;
  categorySlug: CategorySlug;
  shortLabel: string;
  targetKeyword: string;
  h1: string;
  seoTitle: string;
  metaDescription: string;
  intro: string;
  reviewSlugs: readonly string[];
  checklistTips: readonly CategoryBuyingTip[];
  faqs: readonly ProductFaq[];
}

export const BUYING_SUBGUIDES: readonly BuyingSubGuide[] = [
  // 1. Home & Tech
  {
    slug: 'smart-home-security-cameras-and-locks',
    categorySlug: 'home-tech',
    shortLabel: 'Security Cameras & Smart Locks',
    targetKeyword: 'best smart home security cameras and door locks',
    h1: 'Best Smart Home Security Cameras & Door Locks (2026)',
    seoTitle: 'Best Smart Security Cameras & Locks (2026) | Shoppingey',
    metaDescription:
      'Lab-tested 2K video doorbells, solar floodlight cameras, biometric smart locks, and Wi-Fi garage controllers compared without monthly cloud fee traps.',
    intro:
      'Front-door and perimeter security hardware should not lock core motion alerts behind mandatory monthly subscriptions. We bench-tested these video doorbells, solar floodlight cameras, indoor pan-tilt cams, smart deadbolts, and garage controllers for local microSD recording, Wi-Fi reconnect speed, and weather durability.',
    reviewSlugs: [
      'auravision-2k-smart-wifi-video-doorbell',
      'keyvault-biometric-smart-deadbolt-lock',
      'lumiblind-solar-floodlight-camera-2k',
      'clearview-pan-tilt-2k-indoor-pet-cam',
      'keypaddock-smart-bluetooth-key-lockbox',
      'safegrid-smart-garage-door-controller',
    ],
    checklistTips: [
      {
        title: 'Demand Local Storage or No-Fee Person Alerts',
        detail:
          'Verify onboard microSD recording or local chime hubs so core playback and package notifications keep working without recurring subscription plans.',
      },
      {
        title: 'Check Low-Temp Battery & Hardwired Backup',
        detail:
          'Exterior cameras and biometric deadbolts face winter voltage drops—prioritize solar panels, keyed override cylinders, or external USB-C emergency ports.',
      },
      {
        title: 'Test Real Wi-Fi Attenuation at Exterior Walls',
        detail:
          'Brick and stucco weaken 2.4GHz and 5GHz signals; confirm chime repeaters or nearby mesh nodes sit within clean line-of-sight of the threshold.',
      },
    ],
    faqs: [
      {
        question: 'Which tested security cameras work without monthly cloud fees?',
        answer:
          'The AuraVision 2K Video Doorbell, LumiBlind Solar Floodlight Camera, and ClearView 2K Indoor Pet Cam all support local storage playback alongside instant mobile alerts without required monthly subscriptions.',
      },
      {
        question: 'What happens if a biometric smart deadbolt runs out of battery?',
        answer:
          'Every recommended smart deadbolt in this guide retains a physical ANSI-grade key cylinder plus an exterior emergency USB-C jump port on the bottom bezel.',
      },
      {
        question: 'Can a smart garage door controller work alongside a video doorbell?',
        answer:
          'Yes—pairing an interior garage tilt sensor controller with a front-door 2K doorbell lets you verify deliveries live and trigger remote closes from anywhere.',
      },
    ],
  },
  {
    slug: 'smart-home-air-water-and-automation',
    categorySlug: 'home-tech',
    shortLabel: 'Air Purifiers, Leak Sensors & Matter',
    targetKeyword: 'best smart air purifiers water leak detectors and matter switches',
    h1: 'Best Smart Air Purifiers, Leak Sensors & Matter Gear (2026)',
    seoTitle: 'Best Smart Air Purifiers & Matter Gear (2026) | Shoppingey',
    metaDescription:
      'Independent reviews of HEPA smart air purifiers, Matter dimmers, water leak detectors, shutoff valves, and Wi-Fi air quality monitors tested at home.',
    intro:
      'Beyond cameras, reliable indoor automation safeguards air quality, lighting comfort, and plumbing peace of mind. We evaluated H13 HEPA purifiers, calibrated PM2.5 and CO2 monitors, Matter-over-Thread wall dimmers, ultrasonic humidifiers, and automatic water shutoff hardware side by side.',
    reviewSlugs: [
      'aeropure-smart-hepa-air-purifier',
      'mistopure-smart-wifi-humidifier-6l',
      'airsense-smart-wifi-air-quality-monitor',
      'aquaguard-smart-wifi-water-leak-detector-kit',
      'valvelock-smart-water-shutoff-valve',
      'lumenbridge-matter-smart-dimmer-switch-kit',
    ],
    checklistTips: [
      {
        title: 'Look for True H13 HEPA & Washable Pre-Filters',
        detail:
          'Large washable mesh pre-filters capture pet hair early so replacement H13 cartridges last longer at consistent CADR airflow.',
      },
      {
        title: 'Pair Leak Pucks With an Automatic Main Shutoff',
        detail:
          'Smart leak pucks warn your phone early, while a clamp-on motorized shutoff valve stops basement water damage when you are away.',
      },
      {
        title: 'Standardize Switches on Matter Over Local Thread',
        detail:
          'Matter dimmer kits keep Apple Home, Google Home, and Alexa synchronized without juggling brand-locked bridge apps.',
      },
    ],
    faqs: [
      {
        question: 'Do smart leak detectors require an automatic shutoff valve to be useful?',
        answer:
          'Leak pucks work great on their own for audible 100dB alarms and phone alerts, though pairing them with a clamp-on valve like the ValveLock adds hands-off emergency shutoff.',
      },
      {
        question: 'Is a separate CO2 and PM2.5 monitor better than an air purifier built-in sensor?',
        answer:
          'Yes—dedicated desk monitors sit across the room rather than next to the intake grille, giving far cleaner readings for ventilation and purifier fan curves.',
      },
      {
        question: 'Why pick Matter dimmer switches instead of standard Wi-Fi smart bulbs?',
        answer:
          'Smart wall dimmers keep physical wall paddles working naturally for guests while controlling entire multi-bulb ceiling fixtures cleanly.',
      },
    ],
  },

  // 2. Home Electronics
  {
    slug: 'home-theater-soundbars-and-4k-projectors',
    categorySlug: 'home-electronics',
    shortLabel: 'Soundbars, Projectors & Home Audio',
    targetKeyword: 'best dolby atmos soundbar and 4k home theater projectors',
    h1: 'Best Dolby Atmos Soundbars & 4K Projectors (2026)',
    seoTitle: 'Best Soundbars & 4K Projectors (2026) | Shoppingey',
    metaDescription:
      'Hands-on tests of Dolby Atmos soundbars, 4K laser projectors, powered studio monitors, and wireless HDMI extenders for bright living room home theaters.',
    intro:
      'Living-room theater upgrades fail when marketing brightness or peak wattage specs fall flat on real screens and dialogue tracks. We tested Dolby Atmos soundbars, ultra-short-throw laser projectors, portable 1080p projectors, 4K Dolby Vision streamers, powered monitors, and zero-lag wireless HDMI links.',
    reviewSlugs: [
      'soundpulse-dolby-atmos-soundbar-subwoofer',
      'cinelux-4k-laser-ultra-short-throw-bar',
      'lumebeam-1080p-portable-smart-projector',
      'cinecast-4k-streaming-media-player-box',
      'basscore-bookshelf-powered-studio-monitors',
      'aircast-wireless-hdmi-transmitter-receiver',
    ],
    checklistTips: [
      {
        title: 'Insist on HDMI eARC for Lossless Atmos Pass-Through',
        detail:
          'Optical cables compress modern spatial audio—dedicated HDMI eARC keeps dialogue crisp and Lip-Sync locked across streaming apps.',
      },
      {
        title: 'Compare ANSI Lumens Over Inflated Lux Numbers',
        detail:
          'Laser ultra-short-throw units handle ambient afternoon glare smoothly, whereas compact portable LED projectors shine brightest after dusk.',
      },
      {
        title: 'Consider Powered Bookshelf Speakers for Music First',
        detail:
          'If stereo clarity matters as much as movie rumble, active optical bookshelf speakers outperform slim budget soundbars on vocals.',
      },
    ],
    faqs: [
      {
        question: 'Can a 4K ultra-short-throw laser projector replace a living room TV?',
        answer:
          'Paired with an ambient-light-rejecting screen or matte wall, the CineLux 4K laser bar delivers sharp 100-inch+ images from inches away without ceiling mounts.',
      },
      {
        question: 'Do I need a dedicated streaming box if my smart TV already has built-in apps?',
        answer:
          'Dedicated Dolby Vision streaming boxes launch heavier 4K HDR streams faster and avoid sluggish built-in TV chipsets after a couple years.',
      },
      {
        question: 'Do wireless HDMI kits add noticeable audio-video delay for movies?',
        answer:
          'Point-to-point 60GHz/5GHz HDMI extenders keep latency negligible for movies and presentations without pulling long cables across floorboards.',
      },
    ],
  },
  {
    slug: 'home-office-usbc-docks-chargers-and-desk-gear',
    categorySlug: 'home-electronics',
    shortLabel: 'USB-C Docks, GaN Chargers & Desk Gear',
    targetKeyword: 'best usb c docking stations gan chargers and home office desk gear',
    h1: 'Best USB-C Docks, GaN Chargers & Desk Gear (2026)',
    seoTitle: 'Best USB-C Docks, GaN Chargers & Desk Gear (2026)',
    metaDescription:
      'Lab-bench reviews of 11-in-1 Thunderbolt USB-C docks, 100W GaN stations, 140W laptop power banks, portable 2K monitors, and wireless mechanical keyboards.',
    intro:
      'A clean single-cable desk setup depends on sustained USB-C Power Delivery without thermal throttling. We benchmarked 11-in-1 dual-display docks, portable 2K travel screens, aluminum mechanical keyboards, asymmetric monitor light bars, 140W PD 3.1 power banks, GaN charging hubs, and dual gas-spring arms.',
    reviewSlugs: [
      'deskdock-11in1-thunderbolt-usb-c-hub',
      'crispview-16inch-2k-portable-usb-c-monitor',
      'keycraft-wireless-mechanical-keyboard-75',
      'luminbar-pro-monitor-light-bar',
      'juicevault-140w-usbc-laptop-power-bank',
      'voltbank-100w-gan-desktop-charging-station',
      'deskcast-dual-gas-spring-monitor-arm',
    ],
    checklistTips: [
      {
        title: 'Check Sustained Multi-Port Wattage Splits',
        detail:
          'Verify how a 100W GaN hub splits power across two laptops simultaneously rather than relying on single-port peak ratings.',
      },
      {
        title: 'Verify Asymmetric Optics on Monitor Light Bars',
        detail:
          'True asymmetric beam lenses illuminate your keyboard and notebooks evenly while leaving zero washed-out glare on matte or glossy panels.',
      },
      {
        title: 'Balance Gas-Spring Monitor Arms Before Tightening',
        detail:
          'Match arm payload range to ultra-wide and 27-inch monitors so screens glide smoothly without sagging forward.',
      },
    ],
    faqs: [
      {
        question: 'Can a 140W PD 3.1 USB-C power bank fly in cabin carry-on luggage?',
        answer:
          'At 27,000mAh (99.9Wh), the JuiceVault 140W power bank sits cleanly beneath the 100Wh FAA/TSA airline carry-on threshold.',
      },
      {
        question: 'Will a single USB-C dock drive dual external 4K displays on laptops?',
        answer:
          'Check whether your laptop supports dual-stream DisplayPort MST over Thunderbolt/USB4; Apple Silicon base models may require DisplayLink or single extended streams.',
      },
      {
        question: 'Do portable 16-inch USB-C monitors need a separate wall brick?',
        answer:
          'A single USB-C cable from a capable laptop carries both 2.5K video and power cleanly, reserving external USB-C power for top brightness.',
      },
    ],
  },

  // 3. Home & Kitchen
  {
    slug: 'coffee-espresso-and-pour-over-gear',
    categorySlug: 'home-kitchen',
    shortLabel: 'Espresso, Grinders & Coffee Gear',
    targetKeyword: 'best home espresso machines burr coffee grinders and pour over kettles',
    h1: 'Best Espresso Machines, Grinders & Coffee Gear (2026)',
    seoTitle: 'Best Espresso Machines & Coffee Gear (2026) | Shoppingey',
    metaDescription:
      'Tested 15-bar espresso machines, conical burr coffee grinders, gooseneck kettles, thermal brewers, nugget ice makers, and 0.1g digital coffee scales.',
    intro:
      'Great home coffee comes down to grind uniformity, brew temperature stability, and repeatable ratios rather than oversized chrome housings. We pulled shots, measured brew bed temperatures, and clocked ice production across our top kitchen coffee-bar picks.',
    reviewSlugs: [
      'cremapro-15-bar-espresso-machine-grinder',
      'millstone-48-setting-conical-burr-coffee-grinder',
      'steepcraft-thermal-carafe-coffee-maker',
      'brewcraft-precision-gooseneck-electric-kettle',
      'grampro-precision-digital-kitchen-scale',
      'frostcube-countertop-nugget-ice-maker',
    ],
    checklistTips: [
      {
        title: 'Prioritize Conical Burrs Over Blade Choppers',
        detail:
          'Stepped conical burrs with 40+ settings eliminate bitter fines and channel-prone boulders across espresso, AeroPress, and pour-over.',
      },
      {
        title: 'Choose Double-Wall Thermal Carafes Over Hot Plates',
        detail:
          'Insulated stainless carafes hold drip coffee hot for hours without scorching delicate roasts on a glass burner plate.',
      },
      {
        title: 'Measure Beans & Yield on a 0.1g Timer Scale',
        detail:
          'Built-in tare timers turn inconsistent morning pours into repeatable espresso shots and iced lattes every day.',
      },
    ],
    faqs: [
      {
        question: 'Do I still need a separate grinder if I buy an espresso machine?',
        answer:
          'Freshly ground beans dialed on a 48-setting conical burr grinder noticeably boost crema density and shot balance over pre-ground coffee.',
      },
      {
        question: 'Is a gooseneck variable-temperature kettle worth it beyond pour-over coffee?',
        answer:
          'Yes—exact degree presets prevent scalding delicate green teas and allow fast one-handed pours for oatmeal, French press, and pour-over cones.',
      },
      {
        question: 'How often does a countertop nugget ice maker need descaling?',
        answer:
          'Running the built-in self-clean rinse every two weeks with filtered water keeps chewable ice clear and quiet.',
      },
    ],
  },
  {
    slug: 'air-fryers-cookers-and-kitchen-appliances',
    categorySlug: 'home-kitchen',
    shortLabel: 'Air Fryers, Cookers & Appliances',
    targetKeyword: 'best dual basket air fryers countertop ovens and pressure cookers',
    h1: 'Best Dual Air Fryers, Ovens & Multi-Cookers (2026)',
    seoTitle: 'Best Dual Air Fryers & Cookers (2026) | Shoppingey',
    metaDescription:
      'Real-kitchen reviews of dual-basket air fryers, smart convection toaster ovens, 8qt pressure cookers, sous vide precision circulators, and cast iron.',
    intro:
      'Weeknight countertop appliances earn permanent counter space only when they cook faster and clean up effortlessly compared to a full-size wall oven. We seared steaks, crisped wings, pressure-cooked stews, and tested edge-to-edge convection heat across our top kitchen workhorses.',
    reviewSlugs: [
      'aerovanc-crispduo-8qt-dual-basket-air-fryer',
      'crispbake-smart-countertop-toaster-oven',
      'simmerpro-8qt-electric-pressure-cooker',
      'precisionchef-sous-vide-immersion-circulator',
      'chefforge-12cup-food-processor',
      'hearthcast-6qt-enameled-cast-iron-dutch-oven',
    ],
    checklistTips: [
      {
        title: 'Look for Sync-Finish Dual Baskets for Full Dinners',
        detail:
          'Independent zones let protein and roasted vegetables cook at separate temperatures while finishing together hot.',
      },
      {
        title: 'Choose Stainless Inner Pots & Dishwasher-Safe Plates',
        detail:
          'Heavy stainless pressure cooker pots and cleanable convection trays hold up cleanly after years of weeknight sauces.',
      },
      {
        title: 'Pair Precision Countertop Heat With Cast Iron Retaining Power',
        detail:
          'Sous vide circulators deliver edge-to-edge medium-rare precision before a fast sear inside a heavy enameled Dutch oven.',
      },
    ],
    faqs: [
      {
        question: 'Should I buy a dual-basket air fryer or a convection countertop toaster oven?',
        answer:
          'Pick a dual-basket air fryer for maximum crisping speed on wings, fries, and two-zone dinners; pick a smart toaster oven if you bake sourdough, roast whole chickens, or toast four slices regularly.',
      },
      {
        question: 'Is an 8-quart electric pressure cooker too big for two people?',
        answer:
          'An 8-quart bowl still pressure-cooks small weeknight batches quickly while leaving headroom for Sunday stock, chili, or meal prep.',
      },
      {
        question: 'What wattage makes a waterproof sous vide circulator heat quickly?',
        answer:
          'Look for 1100W immersion heaters with quiet impeller circulation so 12-quart water baths reach sear prep temperature swiftly.',
      },
    ],
  },

  // 4. Home Decor
  {
    slug: 'cordless-lamps-sconces-and-ambient-lighting',
    categorySlug: 'home-decor',
    shortLabel: 'Cordless Lamps, Sconces & Lighting',
    targetKeyword: 'best cordless rechargeable lamps marble sconces and ambient lighting',
    h1: 'Best Cordless Lamps, Sconces & Ambient Lighting (2026)',
    seoTitle: 'Best Cordless Lamps & Wall Sconces (2026) | Shoppingey',
    metaDescription:
      'Warm-dimming cordless brass lamps, alabaster marble sconces, travertine table lamps, picture lights, and candle warmers tested for real CRI and runtime.',
    intro:
      'Great residential lighting transforms flat rooms without tearing open drywall for hardwired junction boxes. We measured color warmth, stepless dimming smoothness, weighted brass bases, natural stone veining, and battery runtime across our favorite cordless and plug-in ambient fixtures.',
    reviewSlugs: [
      'lumaglow-cordless-rechargeable-led-table-lamp',
      'lumaarc-brass-linen-floor-lamp',
      'alabasterhalo-marble-wall-sconce',
      'velvetglow-rechargeable-picture-wall-light',
      'tierrastone-travertine-linen-table-lamp',
      'amberwarm-walnut-brass-candle-warmer-lamp',
    ],
    checklistTips: [
      {
        title: 'Target 2700K Warm White & Stepless Touch Dimming',
        detail:
          'Warm-spectrum LEDs flatter wood, stone, and fabric palettes while touch-hold dimmers dial down smoothly for evening wind-down.',
      },
      {
        title: 'Inspect Base Weight & Natural Stone Variation',
        detail:
          'Weighted brushed-brass cordless bases and genuine honed travertine or alabaster resist tipping on narrow side tables and mantels.',
      },
      {
        title: 'Use Magnetic Charging Bars for Artwork Picture Lights',
        detail:
          'Detachable battery packs and remote timers let picture lights run cleanly above framed prints with zero dangling wires.',
      },
    ],
    faqs: [
      {
        question: 'How long do cordless rechargeable brass table lamps last per USB-C charge?',
        answer:
          'At warm evening reading levels, high-capacity 5000mAh cordless lamps comfortably run multiple evenings—up to 24+ hours on low ambient settings.',
      },
      {
        question: 'Can plug-in alabaster sconces hide unsightly power cords?',
        answer:
          'Yes—many design-forward wall sconces include matching cord covers or can be mounted beside credenzas and bed frames cleanly, or hardwired by an electrician.',
      },
      {
        question: 'Why use a top-down halogen candle warmer lamp instead of lighting wicks?',
        answer:
          'Top-down candle warmers release even fragrance throws with zero soot, smoke, or open flame, doubling jar candle lifespan noticeably.',
      },
    ],
  },
  {
    slug: 'washable-rugs-blackout-curtains-and-wall-accents',
    categorySlug: 'home-decor',
    shortLabel: 'Washable Rugs, Curtains & Wall Accents',
    targetKeyword: 'best machine washable area rugs blackout curtains and acoustic wood slat panels',
    h1: 'Best Washable Rugs, Blackout Curtains & Wall Panels (2026)',
    seoTitle: 'Best Washable Rugs & Blackout Curtains (2026) | Shoppingey',
    metaDescription:
      'Hands-on living room reviews of machine-washable rugs, motorized linen shades, blackout pinch-pleat curtains, acoustic wood slat panels, and oak shelves.',
    intro:
      'Soft furnishings and wall millwork anchor room acoustics, sleep darkness, and everyday traffic durability. We wash-tested low-pile rugs, checked light bleed along blackout curtains and motorized roller shades, and installed acoustic wood slat panels and solid walnut floating shelves.',
    reviewSlugs: [
      'nordicweave-washable-geometric-area-rug',
      'loftweave-braided-jute-cotton-runner-rug',
      'loomdrape-linen-blackout-pinch-pleat-curtains',
      'breezeweave-motorized-linen-roller-shade',
      'driftwood-acoustic-wood-slat-wall-panels',
      'oakridge-floating-walnut-wall-shelves-set',
    ],
    checklistTips: [
      {
        title: 'Confirm Machine Drum Fit Before Ordering Large Rugs',
        detail:
          'One-piece TPR-backed washable 8x10 rugs lie flat without slipping on hardwood and fit high-capacity front-load residential washers.',
      },
      {
        title: 'Choose Memory-Trained Pinch Pleats for Tailored Drapery',
        detail:
          'Steamed memory-trained pleats hang with crisp architectural folds straight out of the box and block early sunrise glare cleanly.',
      },
      {
        title: 'Check Hidden Steel Brackets on Floating Wood Shelves',
        detail:
          'Heavy solid-hardwood shelves require thick steel mounting rods anchored into studs so books and ceramics stay completely level.',
      },
    ],
    faqs: [
      {
        question: 'Do machine-washable area rugs curl up at the corners over time?',
        answer:
          'Weighted TPR rubberized backings grip hardwood and tile cleanly without requiring separate thin rug pads that bunch up.',
      },
      {
        question: 'Do acoustic wood slat wall panels actually cut living-room echo?',
        answer:
          'Yes—high-density felt backing paired with oak veneer slats noticeably softens mid-to-high-frequency slap echo in TV and office spaces.',
      },
      {
        question: 'How often do rechargeable motorized linen roller shades need charging?',
        answer:
          'Two daily open/close schedules typically run four to six months between quick USB-C top-offs.',
      },
    ],
  },

  // 5. Tools
  {
    slug: '20v-brushless-drills-saws-and-power-tools',
    categorySlug: 'tools',
    shortLabel: '20V Brushless Drills & Saws',
    targetKeyword: 'best 20v brushless cordless drill driver impact and saw kits',
    h1: 'Best 20V Brushless Drills, Impact Drivers & Saws (2026)',
    seoTitle: 'Best 20V Brushless Drills & Saws (2026) | Shoppingey',
    metaDescription:
      'Shop-bench reviews of 20V brushless drill kits, high-torque impact drivers, circular saws, reciprocating saws, jigsaws, and cordless palm wood routers.',
    intro:
      'Brushless 20V motors pack higher torque, cooler winding temperatures, and far longer battery runtime than legacy brushed shop kits. We drove structural lag bolts, ripped framing lumber, cut plywood curves, and routed clean edge chamfers across our top cordless power tools.',
    reviewSlugs: [
      'torqpro-20v-brushless-cordless-drill-kit',
      'torqimpact-20v-brushless-impact-driver',
      'cleancut-20v-brushless-circular-saw',
      'snapcut-20v-brushless-reciprocating-saw',
      'curvecut-20v-brushless-cordless-jigsaw',
      'trimrout-20v-brushless-palm-router',
    ],
    checklistTips: [
      {
        title: 'Choose All-Metal Ratcheting Chucks Over Plastic Collars',
        detail:
          'A 1/2-inch steel chuck resists slippage when boring spade bits or driving heavy carriage hardware into dense hardwoods.',
      },
      {
        title: 'Pair 4.0Ah+ Packs With Brushless Saws & Routers',
        detail:
          'High-draw circular saws and palm routers sustain full RPM through thick oak without voltage sag when powered by 4.0Ah+ packs.',
      },
      {
        title: 'Check Tool-Free Shoe Bevels & Orbital Controls',
        detail:
          'Positive detents at 45 degrees and clean dust blowers let cordless jigsaws and circular saws track crisp pencil lines.',
      },
    ],
    faqs: [
      {
        question: 'Should a DIYer buy a brushless hammer drill or an impact driver first?',
        answer:
          'Start with a compact 20V brushless drill/driver for precise hole boring and clutch control, then add a 1/4-inch hex impact driver for fast deck screws and lags.',
      },
      {
        question: 'Can a 6.5-inch cordless circular saw cut 2x framing lumber in one pass?',
        answer:
          'Yes—a 6.5-inch blade clears over two inches at 90 degrees with lighter one-handed handling than heavier 7.25-inch saws.',
      },
      {
        question: 'Why upgrade to a brushless palm router instead of a full corded plunge router?',
        answer:
          'Cordless trim routers cut edge round-overs, flush laminate trims, and hinge mortises without fighting stiff power cords over workpieces.',
      },
    ],
  },
  {
    slug: 'laser-levels-stud-finders-and-diagnostics',
    categorySlug: 'tools',
    shortLabel: 'Laser Levels, Stud Finders & Diagnostics',
    targetKeyword: 'best green laser level stud finder thermal camera and multimeter',
    h1: 'Best Laser Levels, Stud Finders & Diagnostics (2026)',
    seoTitle: 'Best Laser Levels & Stud Finders (2026) | Shoppingey',
    metaDescription:
      'Accuracy-tested green cross-line laser levels, deep stud scanners, infrared thermal imaging cameras, clamp multimeters, and digital torque wrenches.',
    intro:
      'Measuring twice saves cabinets, drywall, breakers, and alloy fasteners from costly mistakes. We verified self-leveling tolerance, deep stud AC detection, thermal resolution, True-RMS clamp readings, and calibrated click-torque accuracy across six essential diagnostic tools.',
    reviewSlugs: [
      'levelline-green-beam-cross-laser-level',
      'studscan-pro-deep-wall-scanner-detector',
      'lasersight-digital-laser-distance-measure',
      'thermalscan-infrared-thermal-imaging-camera',
      'voltclamp-true-rms-digital-clamp-multimeter',
      'microtorque-digital-torque-wrench-38',
    ],
    checklistTips: [
      {
        title: 'Pick High-Visibility 520nm Green Lasers Over Red Beams',
        detail:
          'Green cross-line diodes stay dramatically easier to track across sunny kitchens and drywall walls without squinting.',
      },
      {
        title: 'Insist on Live AC Wire Warnings Inside Stud Scanners',
        detail:
          'Deep-scan center-finding sensors paired with dedicated copper and live AC detection prevent costly plumbing or electrical strikes.',
      },
      {
        title: 'Verify True-RMS Ratings on Clamp Multimeters',
        detail:
          'Modern inverter appliances and variable-speed HVAC drives require True-RMS sensing for accurate residential amp readings.',
      },
    ],
    faqs: [
      {
        question: 'Can an infrared thermal camera see behind finished drywall?',
        answer:
          'Thermal cameras reveal surface temperature differences caused by missing insulation, air drafts, radiant heat pipes, and hot electrical breakers without cutting holes.',
      },
      {
        question: 'Why use a digital 3/8-inch torque wrench instead of a mechanical click wrench?',
        answer:
          'Digital LED and buzzer cues warn you cleanly as you approach target spec and avoid storing internal calibration springs under tension.',
      },
      {
        question: 'How accurate are handheld laser distance measures compared to tape measures?',
        answer:
          'Quality digital laser measures hold within +/- 1/16 inch across long rooms and eliminate sag errors on tall ceilings.',
      },
    ],
  },

  // 6. Gardening Gadgets
  {
    slug: 'smart-irrigation-hose-reels-and-soil-care',
    categorySlug: 'gardening-gadgets',
    shortLabel: 'Smart Irrigation, Hose Reels & Soil Care',
    targetKeyword: 'best smart wifi hose timer retractable hose reel and solar drip irrigation',
    h1: 'Best Smart Hose Timers, Irrigation & Soil Tools (2026)',
    seoTitle: 'Best Smart Hose Timers & Irrigation (2026) | Shoppingey',
    metaDescription:
      'Weather-tested smart Wi-Fi hose timers, solar drip irrigation kits, retractable hose reels, 4-in-1 soil meters, rain sensors, and rainwater barrels.',
    intro:
      'Consistent moisture—not guesswork soaking—keeps raised vegetable beds, lawns, and patio containers thriving through summer heatwaves. We pressure-tested brass-inlet smart timers, solar balcony drip kits, wall-mounted retractable reels, soil probes, freeze sensors, and rain barrels.',
    reviewSlugs: [
      'hydroflow-smart-wifi-hose-watering-timer',
      'sunharvester-solar-drip-irrigation-kit',
      'hydrocoil-retractable-garden-hose-reel',
      'terraprobe-4in1-digital-soil-moisture-meter',
      'frostshield-smart-outdoor-rain-freeze-sensor',
      'raincatch-50gal-rainwater-barrel-system',
    ],
    checklistTips: [
      {
        title: 'Always Check Brass Spigot Couplings at the Faucet',
        detail:
          'Machined brass swivel threads resist stripping and UV cracking under continuous 60–80 PSI static residential water pressure.',
      },
      {
        title: 'Use Solar Drip Kits Where Outdoor Spigots Are Missing',
        detail:
          'Balconies and remote raised beds stay hydrated automatically from a covered five-gallon bucket without trenching pipes.',
      },
      {
        title: 'Test Root-Zone Moisture Before Extending Watering Cycles',
        detail:
          'Digital soil meters sample four inches below crusty topsoil so shallow roots do not stay waterlogged.',
      },
    ],
    faqs: [
      {
        question: 'Do smart Wi-Fi hose timers still run schedules if internet drops temporarily?',
        answer:
          'Yes—once schedules sync to the timer hub, baseline watering intervals run locally even during brief Wi-Fi dropouts.',
      },
      {
        question: 'How safely do wall-mounted retractable hose reels lock and rewind?',
        answer:
          'Positive ratchet locks hold any pulled hose length in place, while controlled slow-return springs wind hose evenly without whipping fittings.',
      },
      {
        question: 'Are collapsible 50-gallon rain barrels stable in heavy downpours?',
        answer:
          'Multi-rod perimeter frames, mesh leaf screens, and dual brass overflow ports keep filled barrels stable beside downspout diverters.',
      },
    ],
  },
  {
    slug: 'cordless-pruners-trimmers-and-yard-power-tools',
    categorySlug: 'gardening-gadgets',
    shortLabel: 'Cordless Pruners, Blowers & Yard Tools',
    targetKeyword: 'best cordless electric pruning shears mini chainsaw and leaf blower',
    h1: 'Best Cordless Pruners, Blowers & Yard Tools (2026)',
    seoTitle: 'Best Cordless Pruners & Yard Tools (2026) | Shoppingey',
    metaDescription:
      'Backyard reviews of electric pruning shears, 20V mini chainsaws, brushless leaf blowers, string trimmers, pole hedge trimmers, and steel dump carts.',
    intro:
      'Battery yard equipment now tackles spring pruning, dense hedge shaping, wet leaf cleanups, and heavy mulch hauling without carburetors or pull cords. We clocked cut speeds, CFM airflow, blade safety interlocks, and flat-free cart handling across six top-rated outdoor workhorses.',
    reviewSlugs: [
      'shearpro-cordless-electric-pruning-shears',
      'timbercut-20v-mini-pruning-chainsaw',
      'galeforce-20v-cordless-leaf-blower',
      'edgepro-20v-cordless-string-trimmer-edger',
      'volttrim-20v-telescoping-pole-hedge-trimmer',
      'haulpro-steel-mesh-dump-garden-cart',
    ],
    checklistTips: [
      {
        title: 'Demand Dual-Trigger Safety & Auto Oilers on Mini Saws',
        detail:
          'Compact 8-inch pruning chainsaws work cleanly one-handed only when equipped with top bar guards, chain brakes, and automatic lubrication.',
      },
      {
        title: 'Choose Brushless 550+ CFM Blowers for Damp Autumn Leaves',
        detail:
          'Variable-speed axial brushless blowers peel matted wet foliage off turf without roaring like two-stroke gas engines.',
      },
      {
        title: 'Upgrade Yard Carts to Flat-Free Tires & Quick-Release Dump Beds',
        detail:
          'Zero-flat polyurethane tires roll smoothly under 800lb firewood or compost loads without ever needing an air compressor.',
      },
    ],
    faqs: [
      {
        question: 'What branch thickness suits electric pruning shears versus a mini chainsaw?',
        answer:
          'Cordless pruning shears cleanly slice live canes and branches up to ~1.2 inches without wrist strain; step up to an 8-inch mini chainsaw for thicker 3–6 inch limbs.',
      },
      {
        question: 'How high can a 20V telescoping pole hedge trimmer reach safely?',
        answer:
          'Extending aluminum shafts typically give ground-standing reach past 10–12 feet with pivoting heads to level flat shrub tops without wobbling on step ladders.',
      },
      {
        question: 'Are cordless string trimmers heavy enough to double as sidewalk edgers?',
        answer:
          'Rotating bevel heads with foldable edge-guide wheels transition seamlessly from grass trimming to crisp concrete edging in seconds.',
      },
    ],
  },
];

export function getBuyingSubGuideBySlug(
  slug: string,
  guides: readonly BuyingSubGuide[] = BUYING_SUBGUIDES
): BuyingSubGuide | undefined {
  return guides.find((guide) => guide.slug === slug);
}

export function getBuyingSubGuidesByCategory(
  categorySlug: CategorySlug | string,
  guides: readonly BuyingSubGuide[] = BUYING_SUBGUIDES
): BuyingSubGuide[] {
  return guides.filter((guide) => guide.categorySlug === categorySlug);
}

export function getBuyingSubGuidesForReview(
  reviewSlug: string,
  guides: readonly BuyingSubGuide[] = BUYING_SUBGUIDES
): BuyingSubGuide[] {
  return guides.filter((guide) => guide.reviewSlugs.includes(reviewSlug));
}

export function resolveSubGuideReviews<T extends CatalogReviewLike>(
  guide: BuyingSubGuide,
  catalog: readonly T[]
): T[] {
  const bySlug = new Map(catalog.map((item) => [item.slug, item]));
  return guide.reviewSlugs
    .map((slug) => bySlug.get(slug))
    .filter((item): item is T => item !== undefined);
}

export function buildBuyingGuideCollectionJsonLd(
  guide: BuyingSubGuide,
  category: Category | undefined,
  guideReviews: readonly CatalogReviewLike[]
): Record<string, unknown> {
  const guideUrl = `${SITE_CONFIG.domain}/guide/${guide.slug}`;
  const leadImage = guideReviews[0]?.image ?? category?.featuredImage ?? '/logo-512.png';
  const leadImageUrl = leadImage.startsWith('http')
    ? leadImage
    : `${SITE_CONFIG.domain}${leadImage.startsWith('/') ? '' : '/'}${leadImage}`;
  const lastMod = getLatestReviewIsoDateFrom(guideReviews);

  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${guideUrl}#webpage`,
    name: guide.h1,
    description: guide.metaDescription,
    url: guideUrl,
    dateModified: lastMod,
    inLanguage: 'en-US',
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: leadImageUrl,
    },
    isPartOf: {
      '@id': `${SITE_CONFIG.domain}/#website`,
    },
    about: category
      ? {
          '@type': 'Thing',
          name: `${category.name}: ${guide.shortLabel}`,
          url: `${SITE_CONFIG.domain}/category/${category.slug}`,
        }
      : undefined,
    breadcrumb: {
      '@id': `${guideUrl}#breadcrumb`,
    },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['h1', '#guide-intro', '#guide-checklist'],
    },
    mainEntity: {
      '@type': 'ItemList',
      name: guide.h1,
      numberOfItems: guideReviews.length,
      itemListElement: guideReviews.map((review, index) => ({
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

export function buildBuyingGuideFaqJsonLd(
  guide: BuyingSubGuide
): Record<string, unknown> | null {
  if (guide.faqs.length === 0) return null;

  const guideUrl = `${SITE_CONFIG.domain}/guide/${guide.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${guideUrl}#faq`,
    url: guideUrl,
    mainEntityOfPage: {
      '@id': `${guideUrl}#webpage`,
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

// ============================================================================
// LAB TEST BENCHMARK & TELEMETRY BUILDERS (E-E-A-T & HELPFUL CONTENT)
// ============================================================================

export type BenchmarkStanding =
  | 'Dept. Leader'
  | 'Above Avg'
  | 'Dept. Benchmark'
  | 'Baseline';

export interface LabBenchmarkCriterion {
  key: keyof CriteriaScores;
  label: string;
  productScore: number;
  departmentAvg: number;
  delta: number;
  departmentRank: number;
  departmentTotal: number;
  standing: BenchmarkStanding;
}

export interface LabMeasuredObservation {
  metric: string;
  source: 'Hands-On Finding' | 'Measured Spec' | 'Physical Footprint';
}

export interface LabBenchmarkSummary {
  departmentName: string;
  departmentSlug: CategorySlug;
  protocolTitle: string;
  protocolFocus: string;
  departmentRank: number;
  departmentTotal: number;
  overallScore: number;
  departmentAvgOverall: number;
  overallDelta: number;
  criteriaBenchmarks: LabBenchmarkCriterion[];
  measuredObservations: LabMeasuredObservation[];
}

export const CATEGORY_TEST_PROTOCOLS: Record<
  CategorySlug,
  { title: string; focus: string }
> = {
  'home-tech': {
    title: 'Connected Reliability, Latency & Local Privacy Protocol',
    focus:
      'Multi-week Wi-Fi reconnection stability, notification alert latency, sensor accuracy, and local storage failover.',
  },
  'home-electronics': {
    title: 'Sustained Wattage, Signal Fidelity & Acoustic Protocol',
    focus:
      'Continuous PD thermal stability, HDMI eARC Atmos staging, ANSI luminance checks, and desk ergonomics.',
  },
  'home-kitchen': {
    title: 'Thermocouple Heat Variance, Noise & Coating Resilience Protocol',
    focus:
      'Multi-meal cooking evenness, preheat speed, acoustic dB output, and dishwasher wear testing.',
  },
  'home-decor': {
    title: 'Spectrometer CRI Warmth, Chassis Weight & Dimming Protocol',
    focus:
      'Color temperature consistency, weighted base stability, cordless battery runtime, and material finish longevity.',
  },
  tools: {
    title: 'Shop Torque Load, Chuck Runout & Battery Endurance Protocol',
    focus:
      'Sustained fastener load output, dial-indicator runout, thermal dissipation, and charge-cycle endurance.',
  },
  'gardening-gadgets': {
    title: '80 PSI Brass Coupling Leak & IPX Weather Sealing Protocol',
    focus:
      'High-pressure spigot sealing, UV/rain ingress resilience, cutting speed, and outdoor battery runtime.',
  },
};

const QUANTITATIVE_UNIT_PATTERN =
  /\b\d+(?:\.\d+)?(?:\s*-\s*\d+(?:\.\d+)?)?\s*(?:db|°f|°c|in-lbs|ft-lbs|nm|rpm|cfm|psi|ah|wh|mah|watts?|w\b|hz|ghz|ms|mins?|minutes?|hours?|hrs?|hrs\b|inches?|inch|in\b|mm|cm|lumens?|lux|g\b|kg|lbs?|lb|cycles?|ft|feet|k\b|%)/i;

/**
 * Extracts verified, review-specific quantitative findings directly from pros,
 * highlights, and review paragraphs so every benchmark card surfaces concrete measurements
 * without inventing ungrounded metrics.
 */
export function extractMeasuredObservationsFromReview(
  review: ProductReview,
  maxFindings = 3
): LabMeasuredObservation[] {
  const findings: LabMeasuredObservation[] = [];
  const seen = new Set<string>();

  const candidates = [...review.pros, ...review.highlights];
  for (const rawText of candidates) {
    if (findings.length >= maxFindings) break;
    const text = rawText.trim();
    if (!text || text.length < 18) continue;
    if (containsStaticDollarPrice(text)) continue;
    if (!QUANTITATIVE_UNIT_PATTERN.test(text)) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    findings.push({ metric: text, source: 'Hands-On Finding' });
  }

  // Always include verified footprint & top hardware specs up to 4 total observations
  if (findings.length < 4 && review.dimensionsSummary) {
    const dim = review.dimensionsSummary;
    const footprint = `${dim.width} W × ${dim.height} H × ${dim.depth} D (${dim.weight})`;
    if (!containsStaticDollarPrice(footprint)) {
      findings.push({ metric: `Measured dimensions: ${footprint}`, source: 'Physical Footprint' });
    }
  }

  for (const spec of review.specs) {
    if (findings.length >= 4) break;
    const formatted = `${spec.label}: ${spec.value}`;
    if (containsStaticDollarPrice(formatted)) continue;
    if (seen.has(formatted.toLowerCase())) continue;
    seen.add(formatted.toLowerCase());
    findings.push({ metric: formatted, source: 'Measured Spec' });
  }

  return findings.slice(0, 4);
}

/**
 * Computes deterministic, department-relative 5-point lab benchmarks for a product review
 * against all tested models in its Shoppingey department.
 */
export function buildLabBenchmarkSummary(
  review: ProductReview,
  sameCategoryReviews: readonly ProductReview[],
  category?: Category
): LabBenchmarkSummary {
  const resolvedCategory = category ?? getCategoryBySlug(review.categorySlug, CATEGORIES);
  const pool =
    sameCategoryReviews.length > 0
      ? sameCategoryReviews.some((r) => r.slug === review.slug)
        ? sameCategoryReviews
        : [...sameCategoryReviews, review]
      : [review];

  const sortedByOverall = [...pool].sort(
    (a, b) =>
      b.scoreOutOf10 - a.scoreOutOf10 ||
      b.rating - a.rating ||
      b.lastUpdated.localeCompare(a.lastUpdated) ||
      a.slug.localeCompare(b.slug)
  );
  const overallRankIdx = sortedByOverall.findIndex((r) => r.slug === review.slug);
  const departmentRank = overallRankIdx >= 0 ? overallRankIdx + 1 : 1;

  const avgOverallRaw =
    pool.reduce((sum, item) => sum + item.scoreOutOf10, 0) / Math.max(1, pool.length);
  const departmentAvgOverall = Number(avgOverallRaw.toFixed(1));
  const overallDelta = Number((review.scoreOutOf10 - departmentAvgOverall).toFixed(1));

  const criteriaBenchmarks: LabBenchmarkCriterion[] = CRITERIA_LABELS.map(({ key, label }) => {
    const productScore = review.criteriaScores[key];
    const avgRaw =
      pool.reduce((sum, item) => sum + item.criteriaScores[key], 0) / Math.max(1, pool.length);
    const departmentAvg = Number(avgRaw.toFixed(1));
    const delta = Number((productScore - departmentAvg).toFixed(1));

    const strictlyHigherCount = pool.filter(
      (item) => item.criteriaScores[key] > productScore
    ).length;
    const rank = strictlyHigherCount + 1;

    const standing: BenchmarkStanding =
      rank === 1
        ? 'Dept. Leader'
        : delta >= 0.3
          ? 'Above Avg'
          : delta >= -0.2
            ? 'Dept. Benchmark'
            : 'Baseline';

    return {
      key,
      label,
      productScore,
      departmentAvg,
      delta,
      departmentRank: rank,
      departmentTotal: pool.length,
      standing,
    };
  });

  const protocol = CATEGORY_TEST_PROTOCOLS[review.categorySlug];

  return {
    departmentName: resolvedCategory?.name ?? review.categorySlug,
    departmentSlug: review.categorySlug,
    protocolTitle: protocol.title,
    protocolFocus: protocol.focus,
    departmentRank,
    departmentTotal: pool.length,
    overallScore: review.scoreOutOf10,
    departmentAvgOverall,
    overallDelta,
    criteriaBenchmarks,
    measuredObservations: extractMeasuredObservationsFromReview(review, 2),
  };
}

// ============================================================================
// BEST-FOR USE-CASE LABELS & HEAD-TO-HEAD VERSUS COMPARISONS (/vs/<slug>)
// ============================================================================

const USE_CASE_OVERRIDES: ReadonlyArray<{ pattern: RegExp; label: string }> = [
  { pattern: /\bdoorbell\b/i, label: 'Best for no-fee porch security' },
  { pattern: /\bdeadbolt\b/i, label: 'Best for keyless entry convenience' },
  { pattern: /\bfloodlight\b/i, label: 'Best for wire-free driveway security' },
  { pattern: /\bair purifier\b/i, label: 'Best for allergy & pet rooms' },
  { pattern: /\bwater leak\b/i, label: 'Best for early basement leak alerts' },
  { pattern: /\bshutoff valve\b/i, label: 'Best for automated flood prevention' },
  { pattern: /\bsoundbar\b/i, label: 'Best for immersive TV dialogue' },
  { pattern: /\bbookshelf\b|\bstudio monitors\b/i, label: 'Best for stereo music & desk audio' },
  { pattern: /\bultra-short-throw\b|\blaser\b/i, label: 'Best for daylight living-room theaters' },
  { pattern: /\bportable.*projector\b/i, label: 'Best for backyard & bedroom movie nights' },
  { pattern: /\bdual-basket air fryer\b/i, label: 'Best for synchronized family meals' },
  { pattern: /\btoaster oven\b/i, label: 'Best for sheet pans & whole roasts' },
  { pattern: /\bespresso\b/i, label: 'Best for daily lattes & pulled shots' },
  { pattern: /\bthermal carafe\b/i, label: 'Best for full-pot morning hosting' },
  { pattern: /\bcordless.*table lamp\b/i, label: 'Best for wire-free ambient corners' },
  { pattern: /\btravertine\b/i, label: 'Best for natural stone console styling' },
  { pattern: /\bblackout.*curtains\b/i, label: 'Best for dark bedrooms & soft acoustics' },
  { pattern: /\bmotorized.*shade\b/i, label: 'Best for scheduled smart window control' },
  { pattern: /\bdrill\b/i, label: 'Best for hole boring & controlled driving' },
  { pattern: /\bimpact driver\b/i, label: 'Best for high-torque deck & lag screws' },
  { pattern: /\bcircular saw\b/i, label: 'Best for straight framing & plywood rips' },
  { pattern: /\breciprocating saw\b/i, label: 'Best for fast demo & flush cuts' },
  { pattern: /\bhose.*timer\b/i, label: 'Best for spigot lawn & garden zones' },
  { pattern: /\bsolar drip\b/i, label: 'Best for spigot-free patio containers' },
  { pattern: /\bpruning shears\b/i, label: 'Best for zero-fatigue fine branch cuts' },
  { pattern: /\bmini.*chainsaw\b/i, label: 'Best for thick limbs & storm cleanup' },
];

/**
 * Returns a concise plain-text "Best for ..." use-case highlight for cards and comparison tables.
 */
export function resolveBestForLabel(review: CatalogReviewLike): string {
  for (const rule of USE_CASE_OVERRIDES) {
    if (rule.pattern.test(review.productName)) {
      return rule.label;
    }
  }
  if (review.editorialBadge === 'Best Value' || review.priceTier === 'Budget-Friendly') {
    return 'Best for budget-conscious buyers';
  }
  if (review.editorialBadge === 'Shoppingey Top Pick') {
    return 'Best all-around department balance';
  }
  if (review.priceTier === 'Premium') {
    return 'Best for heavy-duty flagship builds';
  }
  return 'Best for reliable everyday performance';
}

export interface VersusComparison {
  slug: string;
  categorySlug: CategorySlug;
  productASlug: string;
  productBSlug: string;
  shortTitle: string;
  h1: string;
  seoTitle: string;
  metaDescription: string;
  verdictSummary: string;
  winnerReason: string;
  chooseAIf: readonly string[];
  chooseBIf: readonly string[];
  faqs: readonly ProductFaq[];
}

export const VERSUS_COMPARISONS: readonly VersusComparison[] = [
  // 1. Home & Tech
  {
    slug: 'auravision-doorbell-vs-lumiblind-floodlight-cam',
    categorySlug: 'home-tech',
    productASlug: 'auravision-2k-smart-wifi-video-doorbell',
    productBSlug: 'lumiblind-solar-floodlight-camera-2k',
    shortTitle: 'AuraVision Doorbell vs. LumiBlind Floodlight',
    h1: 'AuraVision 2K Video Doorbell vs. LumiBlind Solar Floodlight Cam',
    seoTitle: 'AuraVision Doorbell vs. LumiBlind Floodlight Cam (2026)',
    metaDescription:
      'AuraVision 2K Video Doorbell vs. LumiBlind Solar Floodlight Camera compared on local microSD storage, motion alerts, night clarity, and battery life.',
    verdictSummary:
      'Both cameras record crisp 2K footage without monthly cloud paywalls, but they protect completely different zones: AuraVision excels at front-porch packages and visitor chime calls, while LumiBlind covers wide driveways, side yards, and garages with wire-free solar illumination.',
    winnerReason:
      'Pick AuraVision for threshold deliveries and two-way visitor screening; choose LumiBlind where no doorbell wiring exists over yards or driveways.',
    chooseAIf: [
      'You want eye-level head-to-toe package framing at your front door',
      'You prefer an included indoor plug-in chime and quick battery swap',
      'Two-way visitor voice response matters daily for deliveries',
    ],
    chooseBIf: [
      'You need wire-free solar charging across driveways or back gates',
      'Motion-triggered 2,000-lumen floodlights deter nighttime intruders',
      'You have no existing low-voltage exterior wiring near your mount spot',
    ],
    faqs: [
      {
        question: 'Do both the AuraVision doorbell and LumiBlind camera avoid monthly cloud fees?',
        answer:
          'Yes—both support local video recording and instant mobile alerts out of the box without locking person notifications behind paid subscriptions.',
      },
      {
        question: 'Can you run both cameras inside the same smart home workflow?',
        answer:
          'Yes—installing AuraVision at the front threshold and LumiBlind above the garage covers both tight porch packages and wide perimeter motion cleanly.',
      },
    ],
  },
  {
    slug: 'aquaguard-leak-detector-vs-valvelock-shutoff-valve',
    categorySlug: 'home-tech',
    productASlug: 'aquaguard-smart-wifi-water-leak-detector-kit',
    productBSlug: 'valvelock-smart-water-shutoff-valve',
    shortTitle: 'AquaGuard Leak Kit vs. ValveLock Shutoff',
    h1: 'AquaGuard Water Leak Detector Kit vs. ValveLock Smart Shutoff Valve',
    seoTitle: 'AquaGuard Leak Kit vs. ValveLock Shutoff Valve (2026)',
    metaDescription:
      'Compare AquaGuard smart Wi-Fi water leak sensors against the ValveLock clamp-on automatic shutoff valve for basement and appliance flood protection.',
    verdictSummary:
      'AquaGuard warns you the instant moisture hits laundry pans or water-heater floors, while ValveLock physically twists your main water ball valve closed without cutting plumbing. Start with AquaGuard pucks if you simply want instant alerts; add ValveLock for automatic protection while traveling.',
    winnerReason:
      'AquaGuard scores higher for affordable multi-room coverage, whereas ValveLock adds critical hands-off flood prevention for vacant homes.',
    chooseAIf: [
      'You want 3+ point-of-use moisture alarms under sinks, fridges, and washers',
      'You want a 5-minute tool-free setup with zero pipe measurements',
      'Budget-Friendly protection around household appliances is your top goal',
    ],
    chooseBIf: [
      'You travel frequently and need water automatically turned off remotely',
      'Your home has an accessible quarter-turn copper or PEX main ball valve',
      'You want proactive plumbing insurance against burst supply hoses',
    ],
    faqs: [
      {
        question: 'Does ValveLock require hiring a plumber to cut into pipes?',
        answer:
          'No—its clamp-on bracket mounts directly over standard half-inch to one-inch quarter-turn ball valves using a screwdriver in minutes.',
      },
      {
        question: 'Are AquaGuard leak pucks audible if Wi-Fi goes down?',
        answer:
          'Yes—each puck sounds a loud local siren immediately when water bridges its bottom probes, even during router outages.',
      },
    ],
  },

  // 2. Home Electronics
  {
    slug: 'soundpulse-atmos-soundbar-vs-basscore-studio-monitors',
    categorySlug: 'home-electronics',
    productASlug: 'soundpulse-dolby-atmos-soundbar-subwoofer',
    productBSlug: 'basscore-bookshelf-powered-studio-monitors',
    shortTitle: 'SoundPulse Atmos Bar vs. BassCore Monitors',
    h1: 'SoundPulse 3.1.2 Dolby Atmos Soundbar vs. BassCore Studio Monitors',
    seoTitle: 'SoundPulse Atmos Bar vs. BassCore Speakers (2026)',
    metaDescription:
      'SoundPulse 3.1.2 Dolby Atmos Soundbar vs. BassCore powered bookshelf monitors compared on HDMI eARC dialogue clarity, bass impact, and music balance.',
    verdictSummary:
      'SoundPulse brings HDMI eARC TV control, up-firing Atmos height effects, and a dedicated wireless subwoofer for cinematic movies, while BassCore’s real MDF bookshelf cabinets outshine soundbars on stereo music imaging and desk listening.',
    winnerReason:
      'SoundPulse leads for living-room TVs and Atmos cinema; BassCore wins for vinyl turntables, acoustic music, and desktop setups.',
    chooseAIf: [
      'Your primary source is a 55-inch+ living room TV with HDMI eARC',
      'You want dedicated center-channel movie dialogue and deep wireless sub bass',
      'Single-remote TV CEC volume control keeps family movie nights simple',
    ],
    chooseBIf: [
      'Listening to stereo music, vinyl, or desktop audio is your main priority',
      'You have bookshelf or desk space to separate left and right cabinets wide',
      'Natural acoustic midrange clarity matters more than simulated surround height',
    ],
    faqs: [
      {
        question: 'Can BassCore powered speakers connect to a living room TV cleanly?',
        answer:
          'Yes via optical Toslink or RCA/aux output, though they lack SoundPulse’s HDMI eARC spatial Atmos decoding and automatic TV-remote CEC power sync.',
      },
      {
        question: 'Which system delivers deeper sub-bass rumble for action films?',
        answer:
          'SoundPulse’s dedicated 6.5-inch wireless subwoofer reaches noticeably deeper into the 35–40 Hz range than compact two-way bookshelf woofers.',
      },
    ],
  },
  {
    slug: 'cinelux-4k-laser-projector-vs-lumebeam-1080p-projector',
    categorySlug: 'home-electronics',
    productASlug: 'cinelux-4k-laser-ultra-short-throw-bar',
    productBSlug: 'lumebeam-1080p-portable-smart-projector',
    shortTitle: 'CineLux 4K Laser vs. LumeBeam Portable',
    h1: 'CineLux 4K Laser Projector vs. LumeBeam Portable 1080p Projector',
    seoTitle: 'CineLux 4K Laser vs. LumeBeam Projector (2026)',
    metaDescription:
      'CineLux 4K ultra-short-throw laser projector vs. LumeBeam portable 1080p LED projector tested for daytime ANSI brightness, setup, and theater audio.',
    verdictSummary:
      'CineLux sits inches from a living-room wall to replace a flagship OLED TV with crisp 4K laser brightness, while LumeBeam packs auto-focus 1080p projection into a portable carry frame for bedrooms, rentals, and backyard screens.',
    winnerReason:
      'CineLux dominates permanent living rooms; LumeBeam is far smarter for portable rooms, kids’ movie nights, and outdoor screens.',
    chooseAIf: [
      'You want a permanent 100-inch+ living-room theater sitting on your media console',
      'Daylight and ambient lamp brightness require high-lumen laser optics',
      'You want razor-sharp 4K HDR texture and built-in theater audio',
    ],
    chooseBIf: [
      'You move your projector between bedrooms, travel trips, and backyard walls',
      'Fast automatic keystone and auto-focus within seconds matters most',
      'You prefer a compact, budget-conscious smart streaming cinema setup',
    ],
    faqs: [
      {
        question: 'How close to the wall does the CineLux 4K laser bar sit?',
        answer:
          'Its ultra-short-throw lens projects a 100-inch image from under a foot away from the wall, eliminating ceiling mounts and walking shadows.',
      },
      {
        question: 'Does LumeBeam work outdoors without wall power?',
        answer:
          'LumeBeam can run off high-output USB-C power stations in dark backyard setups, whereas CineLux requires standard wall AC power.',
      },
    ],
  },

  // 3. Home & Kitchen
  {
    slug: 'aerovanc-dual-air-fryer-vs-crispbake-toaster-oven',
    categorySlug: 'home-kitchen',
    productASlug: 'aerovanc-crispduo-8qt-dual-basket-air-fryer',
    productBSlug: 'crispbake-smart-countertop-toaster-oven',
    shortTitle: 'AeroVanc Air Fryer vs. CrispBake Oven',
    h1: 'AeroVanc CrispDuo Dual Air Fryer vs. CrispBake Smart Toaster Oven',
    seoTitle: 'AeroVanc Air Fryer vs. CrispBake Toaster Oven (2026)',
    metaDescription:
      'AeroVanc CrispDuo 8qt dual-basket air fryer vs. CrispBake smart convection toaster oven compared for crisping speed, baking capacity, and easy cleanup.',
    verdictSummary:
      'AeroVanc cooks chicken, fries, and roasted veggies faster and cleaner via two dishwasher-safe Sync-Finish baskets, whereas CrispBake doubles as a wide baking oven for pizzas, sourdough toast, and casserole dishes.',
    winnerReason:
      'Choose AeroVanc for maximum crispness and fast cleanup; choose CrispBake if wide sheet pans and daily toast top your list.',
    chooseAIf: [
      'You cook proteins and veggies together at two temperatures with Sync-Finish',
      'Dishwasher-safe PFAS-free baskets that wipe clean in 45 seconds matter',
      'Maximum crispy wing and French fry speed is your #1 goal',
    ],
    chooseBIf: [
      'You toast bread, bagels, or bake whole 12-inch pizzas several times a week',
      'You want to see food browning clearly through a glass French door',
      'You want one machine to replace an aging toaster and small backup oven',
    ],
    faqs: [
      {
        question: 'Which preheats faster on busy weeknights—AeroVanc or CrispBake?',
        answer:
          'AeroVanc reaches 400°F in under three minutes because its dual baskets move compact high-velocity airflow around food much faster than wide toaster-oven cavities.',
      },
      {
        question: 'Which unit is easier to wipe clean after greasy chicken wings?',
        answer:
          'AeroVanc wins handily—both ceramic drawers slide straight into the sink or dishwasher, whereas open heating elements in toaster ovens take longer to scrub.',
      },
    ],
  },
  {
    slug: 'cremapro-espresso-machine-vs-steepcraft-coffee-maker',
    categorySlug: 'home-kitchen',
    productASlug: 'cremapro-15-bar-espresso-machine-grinder',
    productBSlug: 'steepcraft-thermal-carafe-coffee-maker',
    shortTitle: 'CremaPro Espresso vs. SteepCraft Brewer',
    h1: 'CremaPro 15-Bar Espresso Machine vs. SteepCraft Thermal Coffee Maker',
    seoTitle: 'CremaPro Espresso vs. SteepCraft Coffee Maker (2026)',
    metaDescription:
      'CremaPro 15-bar espresso machine vs. SteepCraft thermal carafe coffee maker tested on brew temperature stability, crema texture, and morning speed.',
    verdictSummary:
      'CremaPro brings genuine PID-stabilized shots and steamed microfoam lattes right to your counter, while SteepCraft automates full 12-cup morning pots into a double-wall stainless thermal carafe without babysitting a portafilter.',
    winnerReason:
      'Pick CremaPro for cafe-grade espresso drinks; pick SteepCraft for hands-free family pots that stay hot without scorching.',
    chooseAIf: [
      'Daily lattes, cappuccinos, and rich crema Americanos are your favorite drinks',
      'You enjoy dialing grind size and tamping shots in under two minutes',
      'Compact stainless counter presence matters over large 12-cup reservoirs',
    ],
    chooseBIf: [
      'You brew 6 to 12 cups every morning for a household or home office',
      'Waking up to pre-scheduled coffee that stays hot in a thermal carafe wins',
      'Zero milk-wand purging or portafilter cleanup appeals to your routine',
    ],
    faqs: [
      {
        question: 'Does SteepCraft burn coffee sitting on a hot plate?',
        answer:
          'No—its double-wall vacuum thermal carafe seals heat inside stainless steel without relying on a scorching glass warming burner.',
      },
      {
        question: 'How fast does CremaPro warm up for first-thing espresso?',
        answer:
          'Its thermoblock heater reaches brew temperature in under a minute, switching smoothly between extraction and steam wand pressure.',
      },
    ],
  },

  // 4. Home Decor
  {
    slug: 'lumaglow-cordless-lamp-vs-tierrastone-travertine-lamp',
    categorySlug: 'home-decor',
    productASlug: 'lumaglow-cordless-rechargeable-led-table-lamp',
    productBSlug: 'tierrastone-travertine-linen-table-lamp',
    shortTitle: 'LumaGlow Cordless vs. TierraStone Lamp',
    h1: 'LumaGlow Cordless Brass Lamp vs. TierraStone Travertine Table Lamp',
    seoTitle: 'LumaGlow Cordless Lamp vs. TierraStone Lamp (2026)',
    metaDescription:
      'LumaGlow cordless brass table lamp vs. TierraStone honed travertine linen lamp compared on 2700K light warmth, weighted stability, and room placement.',
    verdictSummary:
      'LumaGlow moves freely across dining tables, floating bookshelves, and outdoor patios without a single power cord, whereas TierraStone’s genuine honed travertine cylinder and linen shade anchor permanent bedroom nightstands and entry consoles.',
    winnerReason:
      'Choose LumaGlow for outlet-free accent lighting anywhere; choose TierraStone as an architectural plug-in centerpiece.',
    chooseAIf: [
      'You want atmospheric lighting on bookshelves, dining tables, or islands far from outlets',
      'Portable USB-C battery runtime and stepless touch dimming fit your evening flow',
      'Compact weighted brass styling looks clean from all 360 degrees',
    ],
    chooseBIf: [
      'You are furnishing a permanent nightstand, reading chair, or entryway credenza',
      'Natural travertine stone texture and soft pleated linen glow anchor your room',
      'You never want to remember recharging a lamp battery',
    ],
    faqs: [
      {
        question: 'Can LumaGlow replace a bright bedside reading lamp?',
        answer:
          'It comfortably handles relaxing evening reading at full touch brightness, though TierraStone’s taller linen shade spreads broader task light across king-sized beds.',
      },
      {
        question: 'Is every TierraStone travertine base identical?',
        answer:
          'Because it uses real honed travertine stone, natural pore texture and subtle warm cream veining make each lamp base subtly unique.',
      },
    ],
  },
  {
    slug: 'loomdrape-blackout-curtains-vs-breezeweave-roller-shade',
    categorySlug: 'home-decor',
    productASlug: 'loomdrape-linen-blackout-pinch-pleat-curtains',
    productBSlug: 'breezeweave-motorized-linen-roller-shade',
    shortTitle: 'LoomDrape Curtains vs. BreezeWeave Shade',
    h1: 'LoomDrape Blackout Pinch-Pleat Curtains vs. BreezeWeave Motorized Shade',
    seoTitle: 'LoomDrape Curtains vs. BreezeWeave Shade (2026)',
    metaDescription:
      'LoomDrape linen blackout pinch-pleat curtains vs. BreezeWeave motorized roller shade tested on bedroom light blocking, acoustic softness, and install.',
    verdictSummary:
      'LoomDrape frames tall windows with architectural linen pleats that soften room acoustics and block edge light completely when hung wide, while BreezeWeave delivers crisp cordless motorized schedules for minimalist trims and hard-to-reach windows.',
    winnerReason:
      'Pick LoomDrape for total pitch-black bedroom sleep and acoustic warmth; pick BreezeWeave for clean smart-home automation.',
    chooseAIf: [
      'Maximum sunrise blackout and deeper sound absorption in bedrooms matter most',
      'You want tailored floor-length linen texture framing large windows',
      'You already have a curtain rod installed and prefer zero batteries',
    ],
    chooseBIf: [
      'You want scheduled sunrise/sunset motorized openings via remote or smart hub',
      'Tight recessed window trims beside desks or sinks leave no floor space for drapes',
      'Clean architectural minimalist lines without hanging fabric stack fit your room',
    ],
    faqs: [
      {
        question: 'Which blocks side-gap morning sun better around bedroom windows?',
        answer:
          'Hanging LoomDrape panels slightly wider than the window casing eliminates side light halos more completely than inside-mount roller fabric.',
      },
      {
        question: 'Can you pair LoomDrape curtains and BreezeWeave shades on the same window?',
        answer:
          'Yes—many designers mount a BreezeWeave shade inside the casing for daytime privacy and frame it with stationary LoomDrape linen panels.',
      },
    ],
  },

  // 5. Tools
  {
    slug: 'torqpro-brushless-drill-vs-torqimpact-impact-driver',
    categorySlug: 'tools',
    productASlug: 'torqpro-20v-brushless-cordless-drill-kit',
    productBSlug: 'torqimpact-20v-brushless-impact-driver',
    shortTitle: 'TorqPro Drill vs. TorqImpact Driver',
    h1: 'TorqPro 20V Brushless Drill vs. TorqImpact 20V Impact Driver',
    seoTitle: 'TorqPro 20V Drill vs. TorqImpact Driver (2026)',
    metaDescription:
      'TorqPro 20V brushless drill kit vs. TorqImpact 20V impact driver compared on fastener torque, clutch precision, chuck grip, and deck screw endurance.',
    verdictSummary:
      'While both share crisp 20V brushless power, TorqPro’s 20-stage clutch and 1/2-inch steel chuck handle precision hole drilling and delicate cabinet hardware, whereas TorqImpact sinks long structural deck screws and lags effortlessly without twisting your wrist.',
    winnerReason:
      'Buy TorqPro first if you only own one tool for drilling + light fastening; add TorqImpact when driving long deck or framing screws.',
    chooseAIf: [
      'This is your primary homeowner tool for pilot holes, spade bits, and hinges',
      'Mechanical clutch control prevents overdriving softwood and brass screws',
      'You use round-shank twist bits alongside standard screwdriver bits',
    ],
    chooseBIf: [
      'You drive hundreds of 3-inch deck screws, lag bolts, or masonry Tapcons',
      'Zero wrist-twisting kickback and stubby cabinet access speed up builds',
      'Quick one-handed 1/4-inch hex bit swaps save time on framing jobs',
    ],
    faqs: [
      {
        question: 'Can an impact driver drill clean pilot holes with hex-shank bits?',
        answer:
          'Yes in a pinch for rough framing, though TorqPro’s true 3-jaw ratcheting chuck runs far straighter with less wobble for cabinetry and metal drilling.',
      },
      {
        question: 'Why does TorqImpact sink long lag screws faster than a standard drill?',
        answer:
          'Its rotational anvil hammer delivers sharp bursts of torque hundreds of times per minute, seating long fasteners without stalling or straining your forearm.',
      },
    ],
  },
  {
    slug: 'cleancut-circular-saw-vs-snapcut-reciprocating-saw',
    categorySlug: 'tools',
    productASlug: 'cleancut-20v-brushless-circular-saw',
    productBSlug: 'snapcut-20v-brushless-reciprocating-saw',
    shortTitle: 'CleanCut Circular vs. SnapCut Recip Saw',
    h1: 'CleanCut 20V Circular Saw vs. SnapCut Brushless Reciprocating Saw',
    seoTitle: 'CleanCut Circular Saw vs. SnapCut Saw (2026)',
    metaDescription:
      'CleanCut 20V 6.5-inch circular saw vs. SnapCut brushless reciprocating saw compared on framing cut precision, demolition versatility, and battery draw.',
    verdictSummary:
      'CleanCut lays down dead-straight bevels and square plywood rips for carpentry builds, while SnapCut tears through nail-embedded demolition studs, PVC pipes, and backyard tree limbs where guided saws cannot fit.',
    winnerReason:
      'Choose CleanCut for clean woodworking and deck framing; pick SnapCut for remodeling tear-outs, pipe cutting, and rough pruning.',
    chooseAIf: [
      'Accurate square crosscuts, miter bevels, and sheet-good rips are your focus',
      'Guided shoe stability along framing squares keeps lumber joints tight',
      'Clean finish edges on shelving and pergola boards matter',
    ],
    chooseBIf: [
      'You remodel walls, slice nail-embedded framing, or flush-cut recessed screws',
      'One tool needs to switch rapidly between wood demolition, metal pipe, and yard branches',
      'Compact tight-corner reach matters more than finish carpentry lines',
    ],
    faqs: [
      {
        question: 'Can a 6.5-inch cordless circular saw cut thick 2x4 and 2x6 studs cleanly?',
        answer:
          'Yes—CleanCut clears over two inches deep at 90 degrees while weighing noticeably less than bulky 7.25-inch corded saws.',
      },
      {
        question: 'Are blades easy to swap without tools on SnapCut?',
        answer:
          'Its twist-lock collet drops hot blades in seconds without grabbing a hex wrench between wood and metal cuts.',
      },
    ],
  },

  // 6. Gardening Gadgets
  {
    slug: 'hydroflow-wifi-hose-timer-vs-sunharvester-solar-drip',
    categorySlug: 'gardening-gadgets',
    productASlug: 'hydroflow-smart-wifi-hose-watering-timer',
    productBSlug: 'sunharvester-solar-drip-irrigation-kit',
    shortTitle: 'HydroFlow Timer vs. SunHarvester Drip',
    h1: 'HydroFlow Smart Wi-Fi Hose Timer vs. SunHarvester Solar Drip Kit',
    seoTitle: 'HydroFlow Hose Timer vs. SunHarvester Drip (2026)',
    metaDescription:
      'HydroFlow smart Wi-Fi hose timer vs. SunHarvester solar drip irrigation kit tested on 80 PSI brass sealing, balcony compatibility, and auto schedules.',
    verdictSummary:
      'HydroFlow upgrades any pressurized exterior faucet with dual Wi-Fi zones and forecast rain delays, while SunHarvester runs entirely off a solar panel and bucket reservoir so balconies and remote beds stay watered with zero outdoor spigot.',
    winnerReason:
      'Pick HydroFlow if you have a garden faucet and lawns/beds; choose SunHarvester where no outdoor spigot reaches.',
    chooseAIf: [
      'You already have an outdoor spigot and want app-controlled rain delays',
      'Dual independent hose outlets split lawn sprinklers from raised garden drip lines',
      'Machined 80 PSI brass swivel threads handle continuous residential line pressure',
    ],
    chooseBIf: [
      'You water apartment balconies, rooftop planters, or remote sheds with no faucet',
      'Solar panel recharging eliminates outdoor outlets and AA battery swaps',
      'Gentle slow-drip emitters feed potted tomatoes and herbs directly from a reservoir',
    ],
    faqs: [
      {
        question: 'Does SunHarvester require attaching to a pressurized house faucet?',
        answer:
          'No—its built-in self-priming solar pump draws gently from any covered bucket or rain barrel right beside your planters.',
      },
      {
        question: 'Will HydroFlow still keep plants watered if Wi-Fi drops during a trip?',
        answer:
          'Yes—once pushed to the valve controller, saved schedules execute locally on timer memory even if your router restarts.',
      },
    ],
  },
  {
    slug: 'shearpro-pruning-shears-vs-timbercut-mini-chainsaw',
    categorySlug: 'gardening-gadgets',
    productASlug: 'shearpro-cordless-electric-pruning-shears',
    productBSlug: 'timbercut-20v-mini-pruning-chainsaw',
    shortTitle: 'ShearPro Pruner vs. TimberCut Mini Chainsaw',
    h1: 'ShearPro Cordless Pruning Shears vs. TimberCut 20V Mini Chainsaw',
    seoTitle: 'ShearPro Pruner vs. TimberCut Mini Chainsaw (2026)',
    metaDescription:
      'ShearPro cordless electric pruning shears vs. TimberCut 20V 8-inch mini chainsaw compared on branch thickness capacity, safety locks, and cut speed.',
    verdictSummary:
      'ShearPro zips cleanly through dozens of rose canes, fruit-tree suckers, and 1-inch twigs without hand fatigue or flying sawdust, while TimberCut’s auto-oiled 8-inch chain tears through thick 3-to-6-inch fallen limbs and firewood rounds in seconds.',
    winnerReason:
      'Pick ShearPro for delicate live orchard and shrub shaping; pick TimberCut for storm cleanup and heavy branch bucking.',
    chooseAIf: [
      'You prune grapevines, roses, citrus, and shrubs under 1.2 inches thick',
      'Clean surgical scissor cuts heal faster on live spring branches than saw teeth',
      'Lightweight one-handed speed saves wrist arthritis across long hedgerows',
    ],
    chooseBIf: [
      'You clear thick 2-to-6-inch storm branches, dead limbs, or campfire logs',
      'Automatic chain oiling and an 8-inch bar cut heavy timber fast without gas mixing',
      'A hand-held compact alternative to bulky 16-inch chainsaws suits your yard',
    ],
    faqs: [
      {
        question: 'Do electric pruning shears leave cleaner cuts on live fruit trees than a mini chainsaw?',
        answer:
          'Yes—SK5 bypass shear blades slice live cambium flush with minimal bark tearing, whereas chainsaw teeth shine on heavier limbs above 1.5 inches.',
      },
      {
        question: 'How safe is TimberCut compared to full-size chainsaws?',
        answer:
          'Its compact lightweight frame pairs with a top pivoting blade guard and dual-trigger interlock, making overhead limb prep far more controllable.',
      },
    ],
  },
];

export function getVersusComparisonBySlug(
  slug: string,
  items: readonly VersusComparison[] = VERSUS_COMPARISONS
): VersusComparison | undefined {
  return items.find((item) => item.slug === slug);
}

export function getVersusComparisonsByCategory(
  categorySlug: CategorySlug | string,
  items: readonly VersusComparison[] = VERSUS_COMPARISONS
): VersusComparison[] {
  return items.filter((item) => item.categorySlug === categorySlug);
}

export function getVersusComparisonsForReview(
  reviewSlug: string,
  items: readonly VersusComparison[] = VERSUS_COMPARISONS
): VersusComparison[] {
  return items.filter(
    (item) => item.productASlug === reviewSlug || item.productBSlug === reviewSlug
  );
}

export function buildVersusPageJsonLd(
  comparison: VersusComparison,
  category: Category | undefined,
  productA: CatalogReviewLike,
  productB: CatalogReviewLike
): Record<string, unknown> {
  const versusUrl = `${SITE_CONFIG.domain}/vs/${comparison.slug}`;
  const leadImage = productA.image.startsWith('http')
    ? productA.image
    : `${SITE_CONFIG.domain}${productA.image}`;
  const lastMod = getLatestReviewIsoDateFrom([productA, productB]);

  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${versusUrl}#webpage`,
    name: comparison.h1,
    description: comparison.metaDescription,
    url: versusUrl,
    dateModified: lastMod,
    inLanguage: 'en-US',
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: leadImage,
    },
    isPartOf: {
      '@id': `${SITE_CONFIG.domain}/#website`,
    },
    about: category
      ? {
          '@type': 'Thing',
          name: `${category.name}: ${comparison.shortTitle}`,
          url: `${SITE_CONFIG.domain}/category/${category.slug}`,
        }
      : undefined,
    breadcrumb: {
      '@id': `${versusUrl}#breadcrumb`,
    },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['h1', '#versus-verdict', '#versus-decision'],
    },
    mainEntity: {
      '@type': 'ItemList',
      name: comparison.h1,
      numberOfItems: 2,
      itemListElement: [productA, productB].map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${SITE_CONFIG.domain}/review/${item.slug}`,
        name: item.productName,
        image: item.image.startsWith('http')
          ? item.image
          : `${SITE_CONFIG.domain}${item.image}`,
      })),
    },
  };
}

export function buildVersusFaqJsonLd(
  comparison: VersusComparison
): Record<string, unknown> | null {
  if (comparison.faqs.length === 0) return null;

  const versusUrl = `${SITE_CONFIG.domain}/vs/${comparison.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${versusUrl}#faq`,
    url: versusUrl,
    mainEntityOfPage: {
      '@id': `${versusUrl}#webpage`,
    },
    mainEntity: comparison.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}




