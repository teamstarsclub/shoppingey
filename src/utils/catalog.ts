import {
  buildSameCategoryCrossLinkMap,
  CATEGORIES,
  getSameCategoryCrossLinks,
  REVIEWS,
  SITE_CONFIG,
  type Category,
  type CategorySlug,
  type PriceTier,
  type ProductReview,
  type SameCategoryCrossLink,
  type SameCategoryCrossLinkOptions,
} from '../data/reviews';

export {
  buildSameCategoryCrossLinkMap,
  getSameCategoryCrossLinks,
  type SameCategoryCrossLink,
  type SameCategoryCrossLinkOptions,
};

export type SortOption = 'rating' | 'newest' | 'price-asc' | 'price-desc';

const PRICE_TIER_RANK: Record<PriceTier, number> = {
  'Budget-Friendly': 1,
  'Mid-Range': 2,
  Premium: 3,
};

const AMAZON_SEARCH_QUERIES: Record<string, string> = {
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

  // New R21 Expansion Across All 6 Departments
  B0N1B4S7KM: 'Smart Wi-Fi ITO Glass Body Composition Bathroom Scale',
  B0N2M6L4WP: 'Asymmetric Aluminum Monitor Light Bar Wireless Dial',
  B0N3F8P2KR: '12 Cup Brushless Die Cast Food Processor Dicing Kit',
  B0N4C9M3PL: 'Height Adjustable Walnut Brass Jar Candle Warmer Lamp',
  B0N5R7T3KM: '20V Brushless Compact Cordless Palm Wood Router Kit',
  B0N6J4R9MP: '20V 600 PSI Brushless Cordless Portable Power Cleaner',
};

export function resolveAmazonSearchQuery(asin: string, productName?: string): string {
  const cleanAsin = asin.trim();
  const mapped = AMAZON_SEARCH_QUERIES[cleanAsin];
  if (mapped) return mapped;

  const fallbackName = productName ?? REVIEWS.find((r) => r.asin === cleanAsin)?.productName;
  if (fallbackName) {
    const words = fallbackName.replace(/[()&,+]/g, ' ').trim().split(/\s+/);
    return (words.length > 2 ? words.slice(1) : words).join(' ');
  }
  return cleanAsin;
}

export function getAmazonAffiliateUrl(asin: string, productName?: string): string {
  const query = resolveAmazonSearchQuery(asin, productName);
  const params = new URLSearchParams({
    k: query,
    tag: SITE_CONFIG.affiliateTag,
  });
  return `https://www.amazon.com/s?${params.toString()}`;
}

export function getCategoryBySlug(
  slug: string,
  categories: Category[] = CATEGORIES
): Category | undefined {
  const exact = categories.find((cat) => cat.slug === slug);
  if (exact) return exact;
  const compact = slug.toLowerCase().replace(/[^a-z0-9]/g, '');
  return categories.find((cat) => cat.slug.replace(/[^a-z0-9]/g, '') === compact);
}

export function getReviewBySlug(
  slug: string,
  reviews: ProductReview[] = REVIEWS
): ProductReview | undefined {
  return reviews.find((rev) => rev.slug === slug);
}

export function getReviewsByCategory(
  categorySlug: CategorySlug | string,
  reviews: ProductReview[] = REVIEWS
): ProductReview[] {
  return reviews.filter((rev) => rev.categorySlug === categorySlug);
}

export function getCategoryReviewCount(
  categorySlug: CategorySlug,
  reviews: ProductReview[] = REVIEWS
): number {
  return reviews.filter((rev) => rev.categorySlug === categorySlug).length;
}

export function searchReviews(
  reviews: ProductReview[],
  query: string,
  categoryFilter: CategorySlug | 'all' = 'all'
): ProductReview[] {
  const normalizedQuery = query.trim().toLowerCase();

  return reviews.filter((review) => {
    if (categoryFilter !== 'all' && review.categorySlug !== categoryFilter) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const category = getCategoryBySlug(review.categorySlug);
    const haystack = [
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
    ]
      .join(' ')
      .toLowerCase();

    return normalizedQuery
      .split(/\s+/)
      .every((token) => haystack.includes(token));
  });
}

export function sortReviews(
  reviews: ProductReview[],
  sortBy: SortOption
): ProductReview[] {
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

export interface ResolvedCompanion {
  review: ProductReview;
  category: Category | undefined;
  reason: string;
}

export function getCompanionReviews(
  review: ProductReview,
  reviews: ProductReview[] = REVIEWS,
  categories: Category[] = CATEGORIES
): ResolvedCompanion[] {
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
    .filter((item): item is ResolvedCompanion => item !== null);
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

export function getLatestReviewIsoDate(reviews: ProductReview[] = REVIEWS): string {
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
// GOOGLE RICH RESULTS JSON-LD BUILDERS
// ============================================================================

/**
 * Serializes JSON-LD safely for inline HTML <script> tags without breaking on '<'.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/**
 * Combines multiple Schema.org nodes into a single connected JSON-LD @graph
 * document so all intra-page @id references (#webpage, #breadcrumb, #product,
 * #faq, #organization, #website) resolve unambiguously within one block.
 */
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

export function buildHomePageJsonLd(): Record<string, unknown>[] {
  const homeUrl = `${SITE_CONFIG.domain}/`;
  const latestDate = getLatestReviewIsoDate(REVIEWS);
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
  categoryReviews: ProductReview[]
): Record<string, unknown> {
  const categoryUrl = `${SITE_CONFIG.domain}/category/${category.slug}`;
  const featuredImageUrl = category.featuredImage.startsWith('http')
    ? category.featuredImage
    : `${SITE_CONFIG.domain}${category.featuredImage}`;
  const catLastMod = getLatestReviewIsoDate(categoryReviews);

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

export function buildProductReviewJsonLd(
  review: ProductReview,
  category?: Category
): Record<string, unknown> {
  const reviewUrl = `${SITE_CONFIG.domain}/review/${review.slug}`;
  const imageUrl = review.image.startsWith('http')
    ? review.image
    : `${SITE_CONFIG.domain}${review.image.startsWith('/') ? '' : '/'}${review.image}`;
  const brandName = review.productName.split(' ')[0] || SITE_CONFIG.name;
  const authorId = `${SITE_CONFIG.domain}/about#${slugifyFragment(review.author.name)}`;

  const relatedBySlug = new Map<string, ProductReview>();
  for (const sameCat of getSameCategoryCrossLinks(review, REVIEWS, { minLinks: 3, maxLinks: 3 })) {
    relatedBySlug.set(sameCat.review.slug, sameCat.review);
  }
  for (const comp of getCompanionReviews(review, REVIEWS, CATEGORIES)) {
    if (!relatedBySlug.has(comp.review.slug)) {
      relatedBySlug.set(comp.review.slug, comp.review);
    }
  }

  // Emit related companion items as valid Schema.org Thing mentions on WebPage (never as incomplete
  // Product nodes or invalid Thing.category fields) so Google Product Snippets evaluates ONLY the
  // single primary Product on this review page.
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

  // Per Google Search Central Product & Review Snippet guidelines, when Review is nested inside
  // Product.review, itemReviewed MUST be omitted to avoid circular graph references.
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

/**
 * Generates dynamic, high-CTR Open Graph and Twitter Card metadata for any
 * product review page, shared identically between runtime SEOHead and the
 * build-time HTML pre-renderer. Zero static dollar prices are ever emitted.
 */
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

/**
 * Utility used in tests and quality checks to guarantee Amazon Associates compliance:
 * Ensures zero static dollar prices (like $89.99 or $120) exist in review copy.
 */
export function containsStaticDollarPrice(text: string): boolean {
  return /\$\s*\d+(?:,\d{3})*(?:\.\d{1,2})?/.test(text);
}
