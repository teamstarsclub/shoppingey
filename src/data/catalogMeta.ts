export type CategorySlug =
  | 'home-tech'
  | 'home-electronics'
  | 'home-kitchen'
  | 'home-decor'
  | 'tools'
  | 'gardening-gadgets';

export type PriceTier = 'Budget-Friendly' | 'Mid-Range' | 'Premium';

export type EditorialBadge = 'Shoppingey Top Pick' | 'Best Value' | 'Editor Tested';

export interface Category {
  slug: CategorySlug;
  name: string;
  shortDescription: string;
  seoIntro: string;
  metaDescription: string;
  iconName: 'cpu' | 'tv' | 'utensils' | 'lamp' | 'wrench' | 'sprout';
  featuredImage: string;
}

export interface ReviewInlineLink {
  beforeText: string;
  linkText: string;
  targetSlug: string;
  afterText: string;
}

export interface ReviewSection {
  id: string;
  heading: string;
  paragraphs: string[];
  inlineLink?: ReviewInlineLink;
}

export interface CompanionRecommendation {
  slug: string;
  reason: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductFaq {
  question: string;
  answer: string;
}

export interface CriteriaScores {
  buildQuality: number;
  performance: number;
  value: number;
  easeOfUse: number;
  durability: number;
}

export interface DimensionsSummary {
  width: string;
  height: string;
  depth: string;
  weight: string;
  callouts: string[];
}

export interface ProductReview {
  slug: string;
  categorySlug: CategorySlug;
  /** Replace placeholder ASIN below with your live 10-character Amazon ASIN */
  asin: string;
  productName: string;
  reviewTitle: string;
  metaDescription: string;
  editorialBadge: EditorialBadge;
  priceTier: PriceTier;
  rating: number;
  scoreOutOf10: number;
  author: {
    name: string;
    role: string;
  };
  lastUpdated: string;
  image: string;
  imageAlt: string;
  detailZoomOrigin: string;
  dimensionsSummary: DimensionsSummary;
  quickVerdict: string;
  highlights: string[];
  criteriaScores: CriteriaScores;
  pros: string[];
  cons: string[];
  sections: ReviewSection[];
  specs: ProductSpec[];
  companions: CompanionRecommendation[];
  faqs: ProductFaq[];
}

export interface ReviewSummary {
  slug: string;
  categorySlug: CategorySlug;
  asin: string;
  productName: string;
  reviewTitle: string;
  editorialBadge: EditorialBadge;
  priceTier: PriceTier;
  rating: number;
  scoreOutOf10: number;
  author: {
    name: string;
    role: string;
  };
  lastUpdated: string;
  image: string;
  imageAlt: string;
  quickVerdict: string;
  highlights: string[];
  pros: string[];
  cons: string[];
  specs: ProductSpec[];
  searchTokens: string;
}

export interface SameCategoryCrossLink {
  review: ProductReview;
  relevanceScore: number;
  sharedTopics: string[];
  reason: string;
  isDirectEditorialLink: boolean;
}

export interface SameCategoryCrossLinkOptions {
  minLinks?: number;
  maxLinks?: number;
}

export const SITE_CONFIG = {
  name: 'Shoppingey.com',
  domain: 'https://www.shoppingey.com',
  affiliateTag: 'liveblog36507-20',
  contactEmail: 'contact@shoppingey.com',
  tagline: 'Independent Amazon Product Reviews — Tested, Compared & Organized by Department',
} as const;

export const CATEGORIES: Category[] = [
  {
    slug: 'home-tech',
    name: 'Home & Tech',
    shortDescription: 'Smart security, connected lighting, and dependable everyday home electronics.',
    seoIntro:
      'Every smart home gadget promises effortless automation, yet many stumble on flaky Wi-Fi handshakes, forced cloud fees, or sluggish mobile apps. Our Home & Tech department benchmarks real-world latency, weather sealing, privacy controls, and multi-week uptime so you buy hardware that stays reliable long after setup day.',
    metaDescription:
      'Independent Amazon Home & Tech product reviews tested for reliability, app latency, local storage, and long-term value at Shoppingey.com.',
    iconName: 'cpu',
    featuredImage: '/src/assets/images/product_smart_video_doorbell_1795195714291.jpg',
  },
  {
    slug: 'home-electronics',
    name: 'Home Electronics',
    shortDescription: 'Dolby Atmos audio, 4K streaming boxes, projectors, ANC headphones & USB-C hubs.',
    seoIntro:
      'Consumer electronics specs are crowded with inflated peak lumen claims, compressed wireless codecs, and overheating charging bricks. Our Home Electronics department benchmarks true HDMI eARC Atmos staging, ANSI projection brightness, 100W GaN sustained wattage, and multi-week desk stability so every upgrade performs reliably day in, day out.',
    metaDescription:
      'Independent Amazon Home Electronics reviews testing Dolby Atmos soundbars, 4K streamers, projectors, ANC headphones, and GaN USB-C chargers.',
    iconName: 'tv',
    featuredImage: '/src/assets/images/product_dolby_atmos_soundbar_1795675239867.jpg',
  },
  {
    slug: 'home-kitchen',
    name: 'Home & Kitchen',
    shortDescription: 'Countertop appliances, cookware, and daily prep tools tested in real kitchens.',
    seoIntro:
      'Countertop space is earned, not given. We evaluate Amazon kitchen appliances across dozens of weekday meals—measuring preheat speed, heat evenness, acoustic noise, coating resilience, and cleanup time—so only workhorse tools make our shortlist.',
    metaDescription:
      'Hands-on Amazon Home & Kitchen appliance reviews covering cooking performance, build quality, cleanup ease, and real durability.',
    iconName: 'utensils',
    featuredImage: '/src/assets/images/product_dual_basket_air_fryer_1795195713278.jpg',
  },
  {
    slug: 'home-decor',
    name: 'Home Decor',
    shortDescription: 'Architectural lighting, warm accents, and tactile finishes that elevate rooms.',
    seoIntro:
      'Online decor photos often hide lightweight plastics, uneven color temperatures, or wobbly hardware. Our Home Decor reviews inspect material weight, color rendering accuracy (CRI), finish consistency, and cable-free convenience to surface pieces that look genuinely refined in person.',
    metaDescription:
      'Honest Amazon Home Decor reviews evaluating lighting quality, finish durability, materials, and room-ready design at Shoppingey.com.',
    iconName: 'lamp',
    featuredImage: '/src/assets/images/product_cordless_brass_lamp_1795195740235.jpg',
  },
  {
    slug: 'tools',
    name: 'Tools',
    shortDescription: 'Cordless power tools, precision drivers, and workshop gear built to work hard.',
    seoIntro:
      'Whether you are mounting exterior security hardware or tackling a weekend cabinetry rebuild, sloppy chucks and weak batteries waste hours. Our Tools reviews measure driving torque, chuck runout, thermal stability, and battery charge cycles under demanding shop loads.',
    metaDescription:
      'Bench-tested Amazon Tools reviews covering cordless drills, torque output, ergonomics, and battery endurance by Shoppingey.com editors.',
    iconName: 'wrench',
    featuredImage: '/src/assets/images/product_brushless_cordless_drill_1795195759490.jpg',
  },
  {
    slug: 'gardening-gadgets',
    name: 'Gardening Gadgets',
    shortDescription: 'Smart irrigation timers, weather-aware lawn gear, and outdoor maintenance tools.',
    seoIntro:
      'Outdoor gadgets face UV exposure, fluctuating hose pressure, and sudden rainstorms that quickly kill cheap plastic housings. Our Gardening Gadgets department tests brass couplings, valve leak resistance, scheduling accuracy, and seasonal battery life across real backyard zones.',
    metaDescription:
      'Field-tested Amazon Gardening Gadgets reviews for smart watering timers, leakproof brass valves, and outdoor durability at Shoppingey.com.',
    iconName: 'sprout',
    featuredImage: '/src/assets/images/product_smart_hose_timer_1795196018612.jpg',
  },
];

export function toReviewSummary(review: ProductReview): ReviewSummary {
  const extraSearchTerms = [
    review.editorialBadge,
    review.priceTier,
    review.asin,
    ...review.highlights.slice(3),
    ...review.pros.slice(2),
    ...review.specs.slice(4).map((s) => `${s.label} ${s.value}`),
  ]
    .join(' ')
    .toLowerCase();

  return {
    slug: review.slug,
    categorySlug: review.categorySlug,
    asin: review.asin,
    productName: review.productName,
    reviewTitle: review.reviewTitle,
    editorialBadge: review.editorialBadge,
    priceTier: review.priceTier,
    rating: review.rating,
    scoreOutOf10: review.scoreOutOf10,
    author: review.author,
    lastUpdated: review.lastUpdated,
    image: review.image,
    imageAlt: review.imageAlt,
    quickVerdict: review.quickVerdict,
    highlights: review.highlights.slice(0, 3),
    pros: review.pros.slice(0, 2),
    cons: review.cons.slice(0, 2),
    specs: review.specs.slice(0, 4),
    searchTokens: extraSearchTerms,
  };
}
