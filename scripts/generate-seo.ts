#!/usr/bin/env tsx
/**
 * Shoppingey.com Technical SEO Pipeline (Sitemap + Static Pre-Renderer)
 *
 * - `--sitemap`: Generates /public/sitemap.xml directly from TypeScript data
 *   with zero duplicates and Google Image Sitemap annotations.
 * - `--prerender`: Generates static HTTP-200 HTML entry files in /dist for
 *   every route (Homepage, 6 Category Hubs, 114+ Reviews, 6 Editorial/Legal Pages)
 *   complete with route-specific meta tags, OpenGraph/Twitter social cards,
 *   JSON-LD structured data, and server-rendered semantic HTML.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { SsrApp } from '../src/SsrApp';
import { generateAdsTxt } from '../src/config/adsense';
import { CATEGORIES, REVIEWS, SITE_CONFIG, toReviewSummary } from '../src/data/reviews';
import { getResponsiveImageVariants } from '../src/utils/router';
import {
  buildAboutTeamJsonLd,
  buildBreadcrumbJsonLd,
  buildBuyingGuideCollectionJsonLd,
  buildBuyingGuideFaqJsonLd,
  buildCategoryCollectionJsonLd,
  buildCategoryFaqJsonLd,
  buildCategorySeoTitle,
  buildFaqJsonLd,
  buildHomePageJsonLd,
  buildProductReviewJsonLd,
  buildReviewSeoTitle,
  buildReviewSocialMeta,
  buildSchemaGraphJsonLd,
  buildSitewideJsonLd,
  buildVersusFaqJsonLd,
  buildVersusPageJsonLd,
  buildWebPageJsonLd,
  BUYING_SUBGUIDES,
  getCategoryBySlug,
  getLatestReviewIsoDate,
  getLatestReviewIsoDateFrom,
  getReviewBySlug,
  getReviewsByCategory,
  getSameCategoryCrossLinks,
  HOME_META_DESCRIPTION,
  HOME_SEO_TITLE,
  resolveSubGuideReviews,
  selectCategoryWinners,
  serializeJsonLd,
  sortReviews,
  VERSUS_COMPARISONS,
} from '../src/utils/catalog';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_SITEMAP_PATH = path.join(ROOT_DIR, 'public', 'sitemap.xml');
const PUBLIC_RSS_PATH = path.join(ROOT_DIR, 'public', 'rss.xml');
const PUBLIC_LLMS_PATH = path.join(ROOT_DIR, 'public', 'llms.txt');
const PUBLIC_LLMS_FULL_PATH = path.join(ROOT_DIR, 'public', 'llms-full.txt');
const PUBLIC_AI_CATALOG_PATH = path.join(ROOT_DIR, 'public', 'ai-catalog.json');
const PUBLIC_ADS_TXT_PATH = path.join(ROOT_DIR, 'public', 'ads.txt');
const REVIEW_SUMMARIES_MODULE_PATH = path.join(
  ROOT_DIR,
  'src',
  'data',
  'reviewsSummary.generated.ts'
);
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DEFAULT_OG_IMAGE = `${SITE_CONFIG.domain}/src/assets/images/product_dual_basket_air_fryer_1795195713278.jpg`;

export interface StaticRouteSpec {
  path: string;
  title: string;
  description: string;
  socialTitle?: string;
  socialDescription?: string;
  ogType: 'website' | 'article';
  image: string;
  imageAlt: string;
  imageType?: string;
  imageWidth?: number;
  imageHeight?: number;
  lcpImage?: string;
  lcpSizes?: string;
  changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly';
  priority: string;
  lastmod: string;
  indexable: boolean;
  robots: string;
  schemaGroupId: string;
  schemas: Record<string, unknown>[];
  articleMeta?: {
    publishedTime: string;
    modifiedTime: string;
    authorName: string;
    section?: string;
    tags?: string[];
  };
  twitterLabels?: Array<{ label: string; data: string }>;
}

const INDEX_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
const NOINDEX_ROBOTS = 'noindex, follow';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeXml(value: string): string {
  return escapeHtml(value).replace(/'/g, '&apos;');
}

function toAbsoluteUrl(relativeOrAbsolute: string): string {
  if (relativeOrAbsolute.startsWith('http://') || relativeOrAbsolute.startsWith('https://')) {
    return relativeOrAbsolute;
  }
  const clean = relativeOrAbsolute.startsWith('/') ? relativeOrAbsolute : `/${relativeOrAbsolute}`;
  return `${SITE_CONFIG.domain}${clean}`;
}

function latestReviewDate(): string {
  return getLatestReviewIsoDate(REVIEWS);
}

export function buildAllSeoRoutes(): StaticRouteSpec[] {
  const latestDate = latestReviewDate();

  const homeRoute: StaticRouteSpec = {
    path: '/',
    title: HOME_SEO_TITLE,
    description: HOME_META_DESCRIPTION,
    ogType: 'website',
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Shoppingey.com independent Amazon product reviews and buying guides',
    changefreq: 'daily',
    priority: '1.0',
    lastmod: latestDate,
    indexable: true,
    robots: INDEX_ROBOTS,
    schemaGroupId: 'home',
    schemas: buildHomePageJsonLd(),
  };

  const editorialMeta: Array<{
    path: string;
    pageKey: string;
    schemaType: 'AboutPage' | 'ContactPage' | 'WebPage';
    title: string;
    heading: string;
    description: string;
    changefreq: 'monthly' | 'yearly';
    priority: string;
    lastmod?: string;
    indexable: boolean;
  }> = [
    {
      path: '/about',
      pageKey: 'about',
      schemaType: 'AboutPage',
      title: 'About Shoppingey.com — Independent Review Lab',
      heading: 'About Shoppingey.com',
      description:
        'Learn about Shoppingey.com, our independent editorial mission, and how we review everyday Amazon products without brand sponsorships.',
      changefreq: 'monthly',
      priority: '0.6',
      lastmod: '2026-11-18',
      indexable: true,
    },
    {
      path: '/how-we-review',
      pageKey: 'how-we-review',
      schemaType: 'WebPage',
      title: 'How We Test & Review Products | Shoppingey.com',
      heading: 'How We Review Products',
      description:
        'Discover Shoppingey.com’s transparent 5-point product testing rubric covering Build Quality, Performance, Value, Ease of Use, and Durability.',
      changefreq: 'monthly',
      priority: '0.7',
      lastmod: '2026-11-18',
      indexable: true,
    },
    {
      path: '/affiliate-disclosure',
      pageKey: 'affiliate-disclosure',
      schemaType: 'WebPage',
      title: 'Affiliate Disclosure — FTC & Amazon Associates Compliance | Shoppingey.com',
      heading: 'Affiliate Disclosure',
      description:
        'Read Shoppingey.com’s full FTC and Amazon Associates disclosure explaining how reader-supported affiliate links fund our independent reviews.',
      changefreq: 'yearly',
      priority: '0.3',
      indexable: false,
    },
    {
      path: '/privacy-policy',
      pageKey: 'privacy-policy',
      schemaType: 'WebPage',
      title: 'Privacy Policy — Cookies & Data Transparency | Shoppingey.com',
      heading: 'Privacy Policy',
      description:
        'Review Shoppingey.com’s GDPR and CCPA-aware privacy policy, including how Amazon Associates referral tracking cookies work.',
      changefreq: 'yearly',
      priority: '0.3',
      indexable: false,
    },
    {
      path: '/terms',
      pageKey: 'terms',
      schemaType: 'WebPage',
      title: 'Terms of Use & Product Disclaimer | Shoppingey.com',
      heading: 'Terms of Use & Disclaimer',
      description:
        'Terms governing your use of Shoppingey.com, including live Amazon price and availability disclaimers.',
      changefreq: 'yearly',
      priority: '0.3',
      indexable: false,
    },
    {
      path: '/contact',
      pageKey: 'contact',
      schemaType: 'ContactPage',
      title: 'Contact Editorial Team | Shoppingey.com',
      heading: 'Contact Shoppingey.com',
      description:
        'Reach the Shoppingey.com editorial team for review suggestions, factual corrections, or partnership inquiries.',
      changefreq: 'yearly',
      priority: '0.3',
      indexable: false,
    },
  ];

  const editorialRoutes: StaticRouteSpec[] = editorialMeta.map((page) => ({
    path: page.path,
    title: page.title,
    description: page.description,
    ogType: 'website',
    image: DEFAULT_OG_IMAGE,
    imageAlt: `${page.heading} — ${SITE_CONFIG.name}`,
    changefreq: page.changefreq,
    priority: page.priority,
    lastmod: page.lastmod ?? latestDate,
    indexable: page.indexable,
    robots: page.indexable ? INDEX_ROBOTS : NOINDEX_ROBOTS,
    schemaGroupId: `legal-${page.pageKey}`,
    schemas: [
      buildWebPageJsonLd({
        type: page.schemaType,
        name: page.heading,
        description: page.description,
        path: page.path,
      }),
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: page.heading, path: page.path },
      ]),
      ...(page.pageKey === 'about' ? buildAboutTeamJsonLd(REVIEWS, CATEGORIES) : []),
    ],
  }));

  const categoryRoutes: StaticRouteSpec[] = CATEGORIES.map((category) => {
    const categoryReviews = getReviewsByCategory(category.slug, REVIEWS);
    const categoryWinners = selectCategoryWinners(categoryReviews);
    const lcpWinnerImage = categoryWinners[0]?.review.image ?? category.featuredImage;
    const categoryFaqSchema = buildCategoryFaqJsonLd(category);
    const catLastMod =
      categoryReviews
        .map((r) => r.lastUpdated)
        .sort((a, b) => b.localeCompare(a))[0] ?? latestDate;

    return {
      path: `/category/${category.slug}`,
      title: buildCategorySeoTitle(category.name),
      description: category.metaDescription,
      ogType: 'website',
      image: toAbsoluteUrl(category.featuredImage),
      imageAlt: `Top tested ${category.name} Amazon picks on Shoppingey.com`,
      lcpImage: lcpWinnerImage,
      lcpSizes: '(max-width: 768px) 92vw, 410px',
      changefreq: 'weekly',
      priority: '0.85',
      lastmod: catLastMod,
      indexable: true,
      robots: INDEX_ROBOTS,
      schemaGroupId: `category-${category.slug}`,
      schemas: [
        buildCategoryCollectionJsonLd(category, categoryReviews),
        buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: category.name, path: `/category/${category.slug}` },
        ]),
        ...(categoryFaqSchema ? [categoryFaqSchema] : []),
      ],
    };
  });

  const guideRoutes: StaticRouteSpec[] = BUYING_SUBGUIDES.map((guide) => {
    const category = getCategoryBySlug(guide.categorySlug, CATEGORIES);
    const guideReviews = sortReviews(resolveSubGuideReviews(guide, REVIEWS), 'rating');
    const guideWinners = selectCategoryWinners(guideReviews);
    const leadWinner = guideWinners[0]?.review ?? guideReviews[0];
    const leadImage = leadWinner?.image ?? category?.featuredImage ?? DEFAULT_OG_IMAGE;
    const guideFaqSchema = buildBuyingGuideFaqJsonLd(guide);
    const guideLastMod = getLatestReviewIsoDate(guideReviews);
    const breadcrumbs = [
      { name: 'Home', path: '/' },
      ...(category ? [{ name: category.name, path: `/category/${category.slug}` }] : []),
      { name: guide.shortLabel, path: `/guide/${guide.slug}` },
    ];

    return {
      path: `/guide/${guide.slug}`,
      title: guide.seoTitle,
      description: guide.metaDescription,
      socialTitle: guide.h1,
      socialDescription: guide.metaDescription,
      ogType: 'article',
      image: toAbsoluteUrl(leadImage),
      imageAlt: `${guide.h1} — top tested picks on Shoppingey.com`,
      lcpImage: leadWinner?.image,
      lcpSizes: '(max-width: 768px) 92vw, 410px',
      changefreq: 'weekly',
      priority: '0.85',
      lastmod: guideLastMod,
      indexable: true,
      robots: INDEX_ROBOTS,
      schemaGroupId: `guide-${guide.slug}`,
      schemas: [
        buildBuyingGuideCollectionJsonLd(guide, category, guideReviews),
        ...(guideFaqSchema ? [guideFaqSchema] : []),
        buildBreadcrumbJsonLd(breadcrumbs),
      ],
      articleMeta: {
        publishedTime: `${guideLastMod}T08:00:00Z`,
        modifiedTime: `${guideLastMod}T08:00:00Z`,
        authorName: 'Shoppingey.com Editorial Team',
        section: category?.name ?? guide.categorySlug,
        tags: [guide.shortLabel, category?.name ?? guide.categorySlug, 'Buying Guide'],
      },
      twitterLabels: [
        { label: 'Department', data: category?.name ?? guide.categorySlug },
        { label: 'Tested Picks', data: `${guideReviews.length} Verified Models` },
      ],
    };
  });

  const versusRoutes: StaticRouteSpec[] = VERSUS_COMPARISONS.map((comparison) => {
    const category = getCategoryBySlug(comparison.categorySlug, CATEGORIES);
    const productA = getReviewBySlug(comparison.productASlug);
    const productB = getReviewBySlug(comparison.productBSlug);
    if (!productA || !productB) {
      throw new Error(`Invalid product slug referenced in VERSUS_COMPARISONS: ${comparison.slug}`);
    }

    const leadProduct = productB.scoreOutOf10 > productA.scoreOutOf10 ? productB : productA;
    const vsLastMod = getLatestReviewIsoDateFrom([productA, productB]);
    const vsFaqSchema = buildVersusFaqJsonLd(comparison);
    const breadcrumbs = [
      { name: 'Home', path: '/' },
      ...(category ? [{ name: category.name, path: `/category/${category.slug}` }] : []),
      { name: comparison.shortTitle, path: `/vs/${comparison.slug}` },
    ];

    return {
      path: `/vs/${comparison.slug}`,
      title: comparison.seoTitle,
      description: comparison.metaDescription,
      socialTitle: comparison.h1,
      socialDescription: comparison.metaDescription,
      ogType: 'article',
      image: toAbsoluteUrl(leadProduct.image),
      imageAlt: `${comparison.h1} — side-by-side comparison on Shoppingey.com`,
      lcpImage: productA.image,
      lcpSizes: '(max-width: 768px) 92vw, 480px',
      changefreq: 'weekly',
      priority: '0.85',
      lastmod: vsLastMod,
      indexable: true,
      robots: INDEX_ROBOTS,
      schemaGroupId: `vs-${comparison.slug}`,
      schemas: [
        buildVersusPageJsonLd(comparison, category, productA, productB),
        ...(vsFaqSchema ? [vsFaqSchema] : []),
        buildBreadcrumbJsonLd(breadcrumbs),
      ],
      articleMeta: {
        publishedTime: `${vsLastMod}T08:00:00Z`,
        modifiedTime: `${vsLastMod}T08:00:00Z`,
        authorName: 'Shoppingey.com Editorial Team',
        section: category?.name ?? comparison.categorySlug,
        tags: [
          comparison.shortTitle,
          productA.productName,
          productB.productName,
          'Head-to-Head Comparison',
        ],
      },
      twitterLabels: [
        { label: 'Department', data: category?.name ?? comparison.categorySlug },
        { label: 'Matchup', data: comparison.shortTitle },
      ],
    };
  });

  const reviewRoutes: StaticRouteSpec[] = REVIEWS.map((review) => {
    const category = getCategoryBySlug(review.categorySlug, CATEGORIES);
    const socialMeta = buildReviewSocialMeta(review, category);
    const breadcrumbs = [
      { name: 'Home', path: '/' },
      ...(category ? [{ name: category.name, path: `/category/${category.slug}` }] : []),
      { name: review.productName, path: `/review/${review.slug}` },
    ];

    return {
      path: `/review/${review.slug}`,
      title: buildReviewSeoTitle(review.productName, review.reviewTitle),
      description: review.metaDescription,
      socialTitle: socialMeta.socialTitle,
      socialDescription: socialMeta.socialDescription,
      ogType: 'article',
      image: socialMeta.imageUrl,
      imageAlt: socialMeta.imageAlt,
      imageType: socialMeta.imageType,
      imageWidth: socialMeta.imageWidth,
      imageHeight: socialMeta.imageHeight,
      changefreq: 'weekly',
      priority: '0.9',
      lastmod: review.lastUpdated,
      indexable: true,
      robots: INDEX_ROBOTS,
      schemaGroupId: `review-${review.slug}`,
      schemas: [
        buildProductReviewJsonLd(review, category),
        buildFaqJsonLd(review),
        buildBreadcrumbJsonLd(breadcrumbs),
      ],
      articleMeta: {
        publishedTime: socialMeta.publishedTime,
        modifiedTime: socialMeta.modifiedTime,
        authorName: socialMeta.authorName,
        section: socialMeta.section,
        tags: socialMeta.tags,
      },
      twitterLabels: socialMeta.twitterLabels,
    };
  });

  return [homeRoute, ...editorialRoutes, ...categoryRoutes, ...guideRoutes, ...versusRoutes, ...reviewRoutes];
}

function routeSitemapOrderWeight(routePath: string): number {
  if (routePath === '/') return 0;
  if (routePath.startsWith('/category/')) return 1;
  if (routePath.startsWith('/guide/')) return 2;
  if (routePath.startsWith('/vs/')) return 3;
  if (routePath.startsWith('/review/')) return 4;
  return 5;
}

export function buildSitemapRoutes(): StaticRouteSpec[] {
  return buildAllSeoRoutes()
    .filter((route) => route.indexable)
    .sort((a, b) => {
      const groupDiff = routeSitemapOrderWeight(a.path) - routeSitemapOrderWeight(b.path);
      if (groupDiff !== 0) return groupDiff;
      const dateDiff = b.lastmod.localeCompare(a.lastmod);
      if (dateDiff !== 0) return dateDiff;
      return a.path.localeCompare(b.path);
    });
}

export function generateSitemapXml(): string {
  const routes = buildSitemapRoutes();
  const seen = new Set<string>();
  const urlBlocks: string[] = [];

  for (const route of routes) {
    const loc = `${SITE_CONFIG.domain}${route.path}`;
    if (seen.has(loc)) {
      throw new Error(`Duplicate URL detected while generating sitemap: ${loc}`);
    }
    if (!loc.startsWith('https://') || loc.includes('?') || loc.includes('#')) {
      throw new Error(`Invalid non-canonical URL in sitemap: ${loc}`);
    }
    if (route.path !== '/' && route.path.endsWith('/')) {
      throw new Error(`Non-root sitemap URL must not end with trailing slash: ${loc}`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(route.lastmod)) {
      throw new Error(`Invalid ISO 8601 lastmod date "${route.lastmod}" for ${loc}`);
    }
    seen.add(loc);

    const includeImageTag =
      route.path === '/' ||
      route.path.startsWith('/review/') ||
      route.path.startsWith('/category/') ||
      route.path.startsWith('/guide/') ||
      route.path.startsWith('/vs/');
    if (includeImageTag && route.image.startsWith(SITE_CONFIG.domain)) {
      const localImageRel = route.image.slice(SITE_CONFIG.domain.length).replace(/^\/+/, '');
      const localImageAbs = path.join(ROOT_DIR, localImageRel);
      if (!fs.existsSync(localImageAbs)) {
        throw new Error(`Sitemap image asset missing on disk: ${localImageAbs}`);
      }
    }

    const imageXml = includeImageTag
      ? `\n    <image:image>\n      <image:loc>${escapeXml(route.image)}</image:loc>\n      <image:title>${escapeXml(route.imageAlt)}</image:title>\n    </image:image>`
      : '';

    urlBlocks.push(
      `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${escapeXml(route.lastmod)}</lastmod>${imageXml}\n  </url>`
    );
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd http://www.google.com/schemas/sitemap-image/1.1 http://www.google.com/schemas/sitemap-image/1.1/sitemap-image.xsd">',
    ...urlBlocks,
    '</urlset>',
    '',
  ].join('\n');
}

function toRfc822Date(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) {
    return new Date('2026-12-10T08:00:00Z').toUTCString();
  }
  return new Date(Date.UTC(year, month - 1, day, 8, 0, 0)).toUTCString();
}

export function generateRssXml(): string {
  const latestIso = latestReviewDate();
  const buildDate = toRfc822Date(latestIso);

  const feedEntries: Array<{
    title: string;
    link: string;
    description: string;
    category: string;
    isoDate: string;
    imageUrl: string;
  }> = [];

  for (const guide of BUYING_SUBGUIDES) {
    const cat = getCategoryBySlug(guide.categorySlug, CATEGORIES);
    const guideReviews = resolveSubGuideReviews(guide, REVIEWS);
    const leadImage = guideReviews[0]?.image ?? cat?.featuredImage ?? DEFAULT_OG_IMAGE;
    feedEntries.push({
      title: guide.h1,
      link: `${SITE_CONFIG.domain}/guide/${guide.slug}`,
      description: guide.metaDescription,
      category: `${cat?.name ?? guide.categorySlug} Buying Guides`,
      isoDate: getLatestReviewIsoDateFrom(guideReviews),
      imageUrl: toAbsoluteUrl(leadImage),
    });
  }

  for (const vsItem of VERSUS_COMPARISONS) {
    const cat = getCategoryBySlug(vsItem.categorySlug, CATEGORIES);
    const prodA = getReviewBySlug(vsItem.productASlug);
    const prodB = getReviewBySlug(vsItem.productBSlug);
    const vsDate = prodA && prodB ? getLatestReviewIsoDateFrom([prodA, prodB]) : latestIso;
    feedEntries.push({
      title: vsItem.h1,
      link: `${SITE_CONFIG.domain}/vs/${vsItem.slug}`,
      description: vsItem.metaDescription,
      category: `${cat?.name ?? vsItem.categorySlug} Comparisons`,
      isoDate: vsDate,
      imageUrl: toAbsoluteUrl(prodA?.image ?? DEFAULT_OG_IMAGE),
    });
  }

  const latestReviews = sortReviews(REVIEWS, 'newest').slice(0, 36);
  for (const rev of latestReviews) {
    const cat = getCategoryBySlug(rev.categorySlug, CATEGORIES);
    feedEntries.push({
      title: rev.reviewTitle,
      link: `${SITE_CONFIG.domain}/review/${rev.slug}`,
      description: rev.metaDescription,
      category: cat?.name ?? rev.categorySlug,
      isoDate: rev.lastUpdated,
      imageUrl: toAbsoluteUrl(rev.image),
    });
  }

  feedEntries.sort((a, b) => b.isoDate.localeCompare(a.isoDate) || a.link.localeCompare(b.link));

  const itemsXml = feedEntries
    .map((entry) => {
      const lowerUrl = entry.imageUrl.toLowerCase();
      const mimeType = lowerUrl.endsWith('.png')
        ? 'image/png'
        : lowerUrl.endsWith('.webp')
          ? 'image/webp'
          : 'image/jpeg';
      return `    <item>
      <title>${escapeXml(entry.title)}</title>
      <link>${escapeXml(entry.link)}</link>
      <guid isPermaLink="true">${escapeXml(entry.link)}</guid>
      <pubDate>${escapeXml(toRfc822Date(entry.isoDate))}</pubDate>
      <category>${escapeXml(entry.category)}</category>
      <description>${escapeXml(entry.description)}</description>
      <enclosure url="${escapeXml(entry.imageUrl)}" type="${mimeType}" length="0" />
    </item>`;
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(`${SITE_CONFIG.name} — Independent Amazon Reviews & Buying Guides`)}</title>`,
    `    <link>${escapeXml(`${SITE_CONFIG.domain}/`)}</link>`,
    `    <atom:link href="${escapeXml(`${SITE_CONFIG.domain}/rss.xml`)}" rel="self" type="application/rss+xml" />`,
    `    <description>${escapeXml(HOME_META_DESCRIPTION)}</description>`,
    '    <language>en-us</language>',
    `    <lastBuildDate>${escapeXml(buildDate)}</lastBuildDate>`,
    itemsXml,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}

export function generateLlmsTxt(): string {
  const lines: string[] = [
    `# ${SITE_CONFIG.name}`,
    '',
    `> Independent hands-on Amazon product reviews tested, scored on a transparent 5-point rubric, and organized across ${CATEGORIES.length} core home, workshop, kitchen, decor, and garden departments (${REVIEWS.length} reviews total). Prices on Amazon fluctuate dynamically, so live price tiers are shown rather than fixed dollar quotes.`,
    '',
    '## Key Resources',
    `- [Homepage & Full Review Directory](${SITE_CONFIG.domain}/): Complete index of tested product reviews.`,
    `- [About Shoppingey.com](${SITE_CONFIG.domain}/about): Editorial independence, mission, and team info.`,
    `- [How We Review Products](${SITE_CONFIG.domain}/how-we-review): 5-point testing rubric (Build Quality, Performance, Value, Ease of Use, Durability).`,
    `- [Full AI Catalog Digest (Markdown)](${SITE_CONFIG.domain}/llms-full.txt): Complete product summaries, pros, cons, technical specs, and FAQs.`,
    `- [Structured AI Product Feed (JSON)](${SITE_CONFIG.domain}/ai-catalog.json): Machine-readable catalog schema for AI shopping agents.`,
    `- [XML Sitemap](${SITE_CONFIG.domain}/sitemap.xml): Canonical indexable URLs.`,
    '',
    '## Department Hubs',
  ];

  for (const cat of CATEGORIES) {
    const count = getReviewsByCategory(cat.slug, REVIEWS).length;
    lines.push(
      `- [${cat.name}](${SITE_CONFIG.domain}/category/${cat.slug}): ${count} tested reviews — ${cat.metaDescription}`
    );
  }

  lines.push('', '## Focused Buying Guides');
  for (const guide of BUYING_SUBGUIDES) {
    lines.push(
      `- [${guide.h1}](${SITE_CONFIG.domain}/guide/${guide.slug}): ${guide.reviewSlugs.length} tested picks — ${guide.metaDescription}`
    );
  }

  lines.push('', '## Head-to-Head Comparisons');
  for (const vsItem of VERSUS_COMPARISONS) {
    lines.push(
      `- [${vsItem.h1}](${SITE_CONFIG.domain}/vs/${vsItem.slug}): ${vsItem.shortTitle} — ${vsItem.metaDescription}`
    );
  }

  for (const cat of CATEGORIES) {
    lines.push('', `## ${cat.name} Reviews`);
    const catReviews = getReviewsByCategory(cat.slug, REVIEWS);
    for (const rev of catReviews) {
      lines.push(
        `- [${rev.productName}](${SITE_CONFIG.domain}/review/${rev.slug}): ${rev.editorialBadge} · Score ${rev.scoreOutOf10.toFixed(1)}/10 · Rating ${rev.rating.toFixed(1)}/5 · ${rev.priceTier} · ASIN ${rev.asin} — ${rev.quickVerdict}`
      );
    }
  }

  lines.push('');
  return lines.join('\n');
}

export function generateLlmsFullTxt(): string {
  const lines: string[] = [
    `# ${SITE_CONFIG.name} — Complete Product Review Catalog for AI & Search Agents`,
    '',
    `> Canonical Domain: ${SITE_CONFIG.domain}`,
    `> Departments: ${CATEGORIES.length} | Tested Product Reviews: ${REVIEWS.length}`,
    `> Editorial Standard: Hands-on evaluation with zero sponsored placements and zero static dollar quotes.`,
    '',
  ];

  for (const cat of CATEGORIES) {
    lines.push(`---`, '', `## Department: ${cat.name}`, `URL: ${SITE_CONFIG.domain}/category/${cat.slug}`, '', cat.seoIntro, '');
    const catReviews = getReviewsByCategory(cat.slug, REVIEWS);
    for (const rev of catReviews) {
      const sameCategoryCluster = getSameCategoryCrossLinks(rev, REVIEWS, {
        minLinks: 3,
        maxLinks: 3,
      });
      lines.push(
        `### ${rev.productName}`,
        `- URL: ${SITE_CONFIG.domain}/review/${rev.slug}`,
        `- ASIN: ${rev.asin}`,
        `- Category: ${cat.name}`,
        `- Badge: ${rev.editorialBadge} | Price Tier: ${rev.priceTier}`,
        `- Shoppingey Score: ${rev.scoreOutOf10.toFixed(1)}/10 | Star Rating: ${rev.rating.toFixed(1)}/5`,
        `- Criteria Scores: Build Quality ${rev.criteriaScores.buildQuality.toFixed(1)}, Performance ${rev.criteriaScores.performance.toFixed(1)}, Value ${rev.criteriaScores.value.toFixed(1)}, Ease of Use ${rev.criteriaScores.easeOfUse.toFixed(1)}, Durability ${rev.criteriaScores.durability.toFixed(1)}`,
        `- Last Updated: ${rev.lastUpdated} | Author: ${rev.author.name} (${rev.author.role})`,
        `- Verdict: ${rev.quickVerdict}`,
        `- Pros: ${rev.pros.join(' | ')}`,
        `- Cons: ${rev.cons.join(' | ')}`,
        `- Key Specs: ${rev.specs.map((s) => `${s.label}: ${s.value}`).join(' ; ')}`,
        `- FAQs: ${rev.faqs.map((f) => `Q: ${f.question} A: ${f.answer}`).join(' | ')}`,
        `- Related in ${cat.name}: ${sameCategoryCluster
          .map((link) => `${link.review.productName} (${SITE_CONFIG.domain}/review/${link.review.slug})`)
          .join(' | ')}`,
        ''
      );
    }
  }

  return lines.join('\n');
}

export function generateAiCatalogJson(): string {
  const payload = {
    schemaVersion: '1.0',
    site: {
      name: SITE_CONFIG.name,
      domain: SITE_CONFIG.domain,
      tagline: SITE_CONFIG.tagline,
      methodologyUrl: `${SITE_CONFIG.domain}/how-we-review`,
      llmsTxtUrl: `${SITE_CONFIG.domain}/llms.txt`,
      sitemapUrl: `${SITE_CONFIG.domain}/sitemap.xml`,
    },
    generatedAt: latestReviewDate(),
    categories: CATEGORIES.map((cat) => ({
      slug: cat.slug,
      name: cat.name,
      url: `${SITE_CONFIG.domain}/category/${cat.slug}`,
      description: cat.metaDescription,
      reviewCount: getReviewsByCategory(cat.slug, REVIEWS).length,
    })),
    buyingGuides: BUYING_SUBGUIDES.map((guide) => ({
      slug: guide.slug,
      categorySlug: guide.categorySlug,
      title: guide.h1,
      targetKeyword: guide.targetKeyword,
      url: `${SITE_CONFIG.domain}/guide/${guide.slug}`,
      description: guide.metaDescription,
      reviewSlugs: guide.reviewSlugs,
    })),
    versusComparisons: VERSUS_COMPARISONS.map((vsItem) => ({
      slug: vsItem.slug,
      categorySlug: vsItem.categorySlug,
      shortTitle: vsItem.shortTitle,
      title: vsItem.h1,
      url: `${SITE_CONFIG.domain}/vs/${vsItem.slug}`,
      description: vsItem.metaDescription,
      productASlug: vsItem.productASlug,
      productBSlug: vsItem.productBSlug,
    })),
    reviews: REVIEWS.map((rev) => ({
      slug: rev.slug,
      url: `${SITE_CONFIG.domain}/review/${rev.slug}`,
      asin: rev.asin,
      categorySlug: rev.categorySlug,
      productName: rev.productName,
      reviewTitle: rev.reviewTitle,
      editorialBadge: rev.editorialBadge,
      priceTier: rev.priceTier,
      rating: rev.rating,
      scoreOutOf10: rev.scoreOutOf10,
      criteriaScores: rev.criteriaScores,
      lastUpdated: rev.lastUpdated,
      author: rev.author,
      quickVerdict: rev.quickVerdict,
      highlights: rev.highlights,
      pros: rev.pros,
      cons: rev.cons,
      specs: rev.specs,
      faqs: rev.faqs,
      relatedSameCategory: getSameCategoryCrossLinks(rev, REVIEWS, {
        minLinks: 3,
        maxLinks: 3,
      }).map((link) => ({
        slug: link.review.slug,
        url: `${SITE_CONFIG.domain}/review/${link.review.slug}`,
        relevanceScore: link.relevanceScore,
        sharedTopics: link.sharedTopics,
      })),
    })),
  };

  return JSON.stringify(payload, null, 2) + '\n';
}

function replaceMetaTag(
  html: string,
  attr: 'name' | 'property',
  key: string,
  content: string
): string {
  const escaped = escapeHtml(content);
  const regex = new RegExp(
    `<meta\\s+[^>]*${attr}=["']${key}["'][^>]*>`,
    'i'
  );
  const tag = `<meta ${attr}="${key}" content="${escaped}" />`;
  if (regex.test(html)) {
    return html.replace(regex, tag);
  }
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

export function renderRouteHtml(baseTemplate: string, route: StaticRouteSpec): string {
  const canonicalUrl = `${SITE_CONFIG.domain}${route.path}`;
  const resolvedDomain = new URL(SITE_CONFIG.domain).hostname;
  const resolvedSocialTitle = route.socialTitle ?? route.title;
  const resolvedSocialDescription = route.socialDescription ?? route.description;
  const resolvedImageType =
    route.imageType ??
    (route.image.toLowerCase().endsWith('.png')
      ? 'image/png'
      : route.image.toLowerCase().endsWith('.webp')
        ? 'image/webp'
        : 'image/jpeg');
  const resolvedImageWidth = String(route.imageWidth ?? 1200);
  const resolvedImageHeight = String(route.imageHeight ?? 896);

  let html = baseTemplate;

  // Replace <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);

  // Replace <link rel="canonical">
  html = html.replace(
    /<link\s+rel=["']canonical["'][^>]*>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
  );

  // Update core SEO, Googlebot, OpenGraph, and Twitter Card meta tags
  html = replaceMetaTag(html, 'name', 'description', route.description);
  html = replaceMetaTag(html, 'name', 'robots', route.robots);
  html = replaceMetaTag(html, 'name', 'googlebot', route.robots);
  html = replaceMetaTag(html, 'property', 'og:site_name', SITE_CONFIG.name);
  html = replaceMetaTag(html, 'property', 'og:locale', 'en_US');
  html = replaceMetaTag(html, 'property', 'og:type', route.ogType);
  html = replaceMetaTag(html, 'property', 'og:title', resolvedSocialTitle);
  html = replaceMetaTag(html, 'property', 'og:description', resolvedSocialDescription);
  html = replaceMetaTag(html, 'property', 'og:url', canonicalUrl);
  html = replaceMetaTag(html, 'property', 'og:image', route.image);
  html = replaceMetaTag(html, 'property', 'og:image:secure_url', route.image);
  html = replaceMetaTag(html, 'property', 'og:image:type', resolvedImageType);
  html = replaceMetaTag(html, 'property', 'og:image:width', resolvedImageWidth);
  html = replaceMetaTag(html, 'property', 'og:image:height', resolvedImageHeight);
  html = replaceMetaTag(html, 'property', 'og:image:alt', route.imageAlt);

  html = replaceMetaTag(html, 'name', 'twitter:card', 'summary_large_image');
  html = replaceMetaTag(html, 'name', 'twitter:domain', resolvedDomain);
  html = replaceMetaTag(html, 'name', 'twitter:url', canonicalUrl);
  html = replaceMetaTag(html, 'name', 'twitter:title', resolvedSocialTitle);
  html = replaceMetaTag(html, 'name', 'twitter:description', resolvedSocialDescription);
  html = replaceMetaTag(html, 'name', 'twitter:image', route.image);
  html = replaceMetaTag(html, 'name', 'twitter:image:alt', route.imageAlt);

  // Strip previous dynamic article/updated_time/twitter label meta tags before emitting fresh ones
  html = html.replace(/\s*<meta\s+property=["']og:updated_time["'][^>]*>/gi, '');
  html = html.replace(/\s*<meta\s+property=["']article:[^"']+["'][^>]*>/gi, '');
  html = html.replace(/\s*<meta\s+name=["']twitter:(?:label|data)\d+["'][^>]*>/gi, '');

  const dynamicSocialTags: string[] = [];
  if (route.articleMeta) {
    dynamicSocialTags.push(
      `<meta property="og:updated_time" content="${escapeHtml(route.articleMeta.modifiedTime)}" />`,
      `<meta property="article:published_time" content="${escapeHtml(route.articleMeta.publishedTime)}" />`,
      `<meta property="article:modified_time" content="${escapeHtml(route.articleMeta.modifiedTime)}" />`,
      `<meta property="article:author" content="${escapeHtml(route.articleMeta.authorName)}" />`,
      `<meta property="article:publisher" content="${escapeHtml(SITE_CONFIG.domain)}" />`
    );
    if (route.articleMeta.section) {
      dynamicSocialTags.push(
        `<meta property="article:section" content="${escapeHtml(route.articleMeta.section)}" />`
      );
    }
    for (const tag of route.articleMeta.tags ?? []) {
      dynamicSocialTags.push(`<meta property="article:tag" content="${escapeHtml(tag)}" />`);
    }
  }
  if (route.twitterLabels && route.twitterLabels.length > 0) {
    route.twitterLabels.slice(0, 2).forEach((entry, index) => {
      dynamicSocialTags.push(
        `<meta name="twitter:label${index + 1}" content="${escapeHtml(entry.label)}" />`,
        `<meta name="twitter:data${index + 1}" content="${escapeHtml(entry.data)}" />`
      );
    });
  }
  if (dynamicSocialTags.length > 0) {
    html = html.replace('</head>', `    ${dynamicSocialTags.join('\n    ')}\n  </head>`);
  }

  // Remove any previous hero preload links and add high-priority WebP LCP preload on homepage, category hubs & review pages
  html = html.replace(/\s*<link\s+rel=["']preload["'][^>]*data-lcp-preload=["']true["'][^>]*>/gi, '');
  const resolvedLcpAssetPath = route.lcpImage
    ? route.lcpImage.replace(SITE_CONFIG.domain, '')
    : route.path === '/'
      ? CATEGORIES[0].featuredImage
      : route.path.startsWith('/review/')
        ? route.image.replace(SITE_CONFIG.domain, '')
        : route.path.startsWith('/category/')
          ? (() => {
              const catSlug = route.path.slice('/category/'.length);
              const catReviews = getReviewsByCategory(catSlug, REVIEWS);
              return (
                selectCategoryWinners(catReviews)[0]?.review.image ??
                route.image.replace(SITE_CONFIG.domain, '')
              );
            })()
          : null;

  if (resolvedLcpAssetPath) {
    const lcpSizes =
      route.lcpSizes ??
      (route.path === '/'
        ? '(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 420px'
        : route.path.startsWith('/vs/')
          ? '(max-width: 768px) 92vw, 480px'
          : route.path.startsWith('/category/') || route.path.startsWith('/guide/')
            ? '(max-width: 768px) 92vw, 410px'
            : '(max-width: 1024px) 92vw, 520px');
    const webpVariants = getResponsiveImageVariants(resolvedLcpAssetPath, '/');
    const preloadTag = webpVariants
      ? `<link rel="preload" as="image" type="image/webp" href="${escapeHtml(webpVariants.webp800)}" imagesrcset="${escapeHtml(webpVariants.webpSrcSet)}" imagesizes="${escapeHtml(lcpSizes)}" fetchpriority="high" data-lcp-preload="true" />`
      : `<link rel="preload" as="image" href="${escapeHtml(resolvedLcpAssetPath)}" fetchpriority="high" data-lcp-preload="true" />`;
    html = html.replace('</head>', `    ${preloadTag}\n  </head>`);
  }

  // Strip previous pre-rendered JSON-LD blocks and inject exact sitewide + route JSON-LD
  html = html.replace(
    /\s*<script\s+type=["']application\/ld\+json["'][^>]*data-prerendered-schema=["'][^"']*["'][^>]*>[\s\S]*?<\/script>/gi,
    ''
  );

  const sitewideGraph = buildSchemaGraphJsonLd(buildSitewideJsonLd());
  const sitewideScript = `<script type="application/ld+json" data-prerendered-schema="sitewide">${serializeJsonLd(sitewideGraph)}</script>`;
  const routeScripts =
    route.schemas.length > 0
      ? [
          `<script type="application/ld+json" data-prerendered-schema="${escapeHtml(route.schemaGroupId)}">${serializeJsonLd(buildSchemaGraphJsonLd(route.schemas))}</script>`,
        ]
      : [];
  html = html.replace(
    '</head>',
    `    ${[sitewideScript, ...routeScripts].join('\n    ')}\n  </head>`
  );

  // Inject server-rendered semantic HTML inside #root so Googlebot & zero-JS bots see complete content immediately
  const ssrMarkup = renderToString(React.createElement(SsrApp, { initialPathname: route.path }));
  html = html.replace('<div id="root"></div>', `<div id="root">${ssrMarkup}</div>`);

  return html;
}

export function generateReviewSummariesModule(): string {
  const summaries = REVIEWS.map(toReviewSummary);
  return [
    '// Auto-generated by scripts/generate-seo.ts — do not edit manually.',
    "import type { ReviewSummary } from './catalogMeta';",
    '',
    `export const REVIEW_SUMMARIES: ReviewSummary[] = ${JSON.stringify(summaries, null, 2)};`,
    '',
  ].join('\n');
}

function writeSitemap(): void {
  const xml = generateSitemapXml();
  const rssXml = generateRssXml();
  const llmsTxt = generateLlmsTxt();
  const llmsFullTxt = generateLlmsFullTxt();
  const aiCatalogJson = generateAiCatalogJson();
  const adsTxt = generateAdsTxt();
  const reviewSummariesModule = generateReviewSummariesModule();

  fs.mkdirSync(path.dirname(PUBLIC_SITEMAP_PATH), { recursive: true });
  fs.writeFileSync(PUBLIC_SITEMAP_PATH, xml, 'utf8');
  fs.writeFileSync(PUBLIC_RSS_PATH, rssXml, 'utf8');
  fs.writeFileSync(PUBLIC_LLMS_PATH, llmsTxt, 'utf8');
  fs.writeFileSync(PUBLIC_LLMS_FULL_PATH, llmsFullTxt, 'utf8');
  fs.writeFileSync(PUBLIC_AI_CATALOG_PATH, aiCatalogJson, 'utf8');
  fs.writeFileSync(PUBLIC_ADS_TXT_PATH, adsTxt, 'utf8');
  fs.writeFileSync(REVIEW_SUMMARIES_MODULE_PATH, reviewSummariesModule, 'utf8');

  if (fs.existsSync(DIST_DIR)) {
    fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), xml, 'utf8');
    fs.writeFileSync(path.join(DIST_DIR, 'rss.xml'), rssXml, 'utf8');
    fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsTxt, 'utf8');
    fs.writeFileSync(path.join(DIST_DIR, 'llms-full.txt'), llmsFullTxt, 'utf8');
    fs.writeFileSync(path.join(DIST_DIR, 'ai-catalog.json'), aiCatalogJson, 'utf8');
    fs.writeFileSync(path.join(DIST_DIR, 'ads.txt'), adsTxt, 'utf8');
  }
  const indexableRoutes = buildSitemapRoutes();
  console.log(
    `Generated sitemap.xml (${indexableRoutes.length} URLs), rss.xml, reviewsSummary.generated.ts (${REVIEWS.length} summaries), ads.txt, llms.txt, llms-full.txt, and ai-catalog.json (${CATEGORIES.length} categories, ${REVIEWS.length} reviews).`
  );
}

function prerenderDistRoutes(): void {
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error('dist/index.html not found. Run `vite build` before pre-rendering.');
  }

  const baseTemplate = fs.readFileSync(indexHtmlPath, 'utf8');
  const routes = buildAllSeoRoutes();

  for (const route of routes) {
    const renderedHtml = renderRouteHtml(baseTemplate, route);
    // Write clean extensionless .html files (e.g. dist/review/slug.html, dist/category/tools.html)
    // so GitHub Pages serves /review/slug with HTTP 200 OK and ZERO 301 trailing-slash redirects,
    // matching canonical URLs and sitemap.xml byte-for-byte.
    const cleanRelative = route.path.replace(/^\/+|\/+$/g, '');
    const outFile =
      route.path === '/' ? indexHtmlPath : path.join(DIST_DIR, `${cleanRelative}.html`);

    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, renderedHtml, 'utf8');
  }

  fs.writeFileSync(path.join(DIST_DIR, 'ads.txt'), generateAdsTxt(), 'utf8');

  console.log(
    `Pre-rendered ${routes.length} static SEO HTML pages and root ads.txt into dist/ with full metadata, JSON-LD, and semantic markup.`
  );
}

// Run when invoked directly via CLI
const isDirectExecution =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectExecution) {
  const args = new Set(process.argv.slice(2));
  const runAll = args.size === 0 || args.has('--all');

  if (runAll || args.has('--sitemap')) {
    writeSitemap();
  }
  if (runAll || args.has('--prerender')) {
    prerenderDistRoutes();
  }
}
