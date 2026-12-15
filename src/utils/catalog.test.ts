import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AdContainer } from '../components/AdContainer';
import { AmazonAffiliateButton } from '../components/AmazonAffiliateButton';
import { Header, POPULAR_BUYER_QUERIES } from '../components/Header';
import { CATEGORIES, REVIEWS, SITE_CONFIG, type ProductReview } from '../data/reviews';
import {
  buildAboutTeamJsonLd,
  buildBreadcrumbJsonLd,
  buildBuyerFitSummary,
  buildCategoryCollectionJsonLd,
  buildCategoryFaqJsonLd,
  buildFaqJsonLd,
  buildHomePageJsonLd,
  buildProductReviewJsonLd,
  buildReviewSocialMeta,
  buildSameCategoryCrossLinkMap,
  buildSchemaGraphJsonLd,
  buildSitewideJsonLd,
  buildUpdatedFilterSearch,
  containsStaticDollarPrice,
  getAmazonAffiliateUrl,
  getAuthorFragmentId,
  getCategoryBuyingGuide,
  getCategoryBySlug,
  getCategoryReviewCount,
  getCategoryTierCounts,
  getCompanionReviews,
  getEditorialTeamProfiles,
  getReviewsByCategory,
  getSameCategoryCrossLinks,
  hasActiveCatalogFilters,
  parseCatalogFilterParams,
  resolveCatalogRobotsDirective,
  searchReviews,
  selectCategoryWinners,
  sortReviews,
  suggestReviewsForMissingPath,
} from './catalog';
import {
  extractPrefetchTarget,
  getResponsiveImageVariants,
  parsePathname,
  resolveAssetUrl,
  splitPathSearchHash,
  stripBasePath,
  withBasePath,
} from './router';
import {
  THEME_STORAGE_KEY,
  getStoredTheme,
  getSystemPreferredTheme,
  resolveInitialTheme,
} from './theme';

test('catalog has exactly 6 required categories and 22 reviews per category (132 total)', () => {
  assert.equal(CATEGORIES.length, 6);
  assert.deepEqual(
    CATEGORIES.map((c) => c.slug),
    ['home-tech', 'home-electronics', 'home-kitchen', 'home-decor', 'tools', 'gardening-gadgets']
  );
  assert.equal(getCategoryBySlug('homeElectronics')?.slug, 'home-electronics');
  assert.equal(REVIEWS.length, 132);
  assert.equal(new Set(REVIEWS.map((r) => r.slug)).size, 132, 'All 132 review slugs must be unique');
  assert.equal(new Set(REVIEWS.map((r) => r.asin)).size, 132, 'All 132 Amazon ASINs must be unique');
  assert.equal(new Set(REVIEWS.map((r) => r.image)).size, 132, 'All 132 product images must be unique');

  for (const cat of CATEGORIES) {
    assert.equal(
      getCategoryReviewCount(cat.slug, REVIEWS),
      22,
      `Expected exactly 22 reviews in ${cat.slug}`
    );
  }
});

test('Amazon affiliate URL and rendered button HTML emit working Amazon search links with affiliate tag', () => {
  assert.equal(SITE_CONFIG.affiliateTag, 'liveblog36507-20');
  for (const review of REVIEWS) {
    assert.match(review.asin, /^B0[A-Z0-9]{8}$/, `Invalid 10-char ASIN format: ${review.asin}`);
    const expectedUrl = getAmazonAffiliateUrl(review.asin, review.productName);
    const parsedUrl = new URL(expectedUrl);
    assert.equal(parsedUrl.origin, 'https://www.amazon.com');
    assert.equal(parsedUrl.pathname, '/s');
    assert.equal(parsedUrl.searchParams.get('tag'), 'liveblog36507-20');
    assert.ok((parsedUrl.searchParams.get('k') ?? '').length >= 8, `Search query too short for ${review.slug}`);
    assert.equal(
      getAmazonAffiliateUrl(review.asin),
      expectedUrl,
      `getAmazonAffiliateUrl(asin) must resolve identically without productName for ${review.asin}`
    );

    const html = renderToStaticMarkup(
      React.createElement(AmazonAffiliateButton, {
        asin: review.asin,
        productName: review.productName,
      })
    );
    const escapedHref = expectedUrl.replace(/&/g, '&amp;');
    const expectedAnchor =
      `<a href="${escapedHref}" class="amazon-affiliate-button" rel="sponsored nofollow noopener noreferrer" target="_blank">` +
      `<img src="/buy-on-amazon.png" alt="Buy On Amazon" width="780" height="241" loading="lazy" decoding="async" style="max-width:240px;width:100%;height:auto"/>` +
      `</a>`;
    assert.ok(
      html.includes(expectedAnchor),
      `Affiliate button markup mismatch for ${review.asin}:\nGot:      ${html}\nExpected: ${expectedAnchor}`
    );
    assert.equal(html.includes('amazon-btn-fallback'), false, 'Fallback wrapper must not exist');
  }
});

test('zero hardcoded static dollar prices anywhere in reviews or categories (Amazon Associates compliance)', () => {
  for (const cat of CATEGORIES) {
    const combined = `${cat.name} ${cat.shortDescription} ${cat.seoIntro} ${cat.metaDescription}`;
    assert.equal(containsStaticDollarPrice(combined), false, `Found static dollar price in category ${cat.slug}`);
  }

  for (const rev of REVIEWS) {
    const textChunks = [
      rev.productName,
      rev.reviewTitle,
      rev.metaDescription,
      rev.quickVerdict,
      ...rev.highlights,
      ...rev.pros,
      ...rev.cons,
      ...rev.sections.flatMap((s) => s.paragraphs),
      ...rev.specs.map((s) => `${s.label} ${s.value}`),
      ...rev.faqs.flatMap((f) => [f.question, f.answer]),
    ];

    for (const chunk of textChunks) {
      assert.equal(
        containsStaticDollarPrice(chunk),
        false,
        `Found forbidden static dollar price in ${rev.slug}: "${chunk}"`
      );
    }
  }
});

test('internal linking mesh: every review has 4 distinct inlineLinks, 3 distinct companions (zero overlap), exact 7 incoming links, and diameter <= 2', () => {
  const incomingLinks = new Map<string, Set<string>>();
  const pageAdj = new Map<string, Set<string>>();
  for (const review of REVIEWS) {
    incomingLinks.set(review.slug, new Set());
    pageAdj.set(review.slug, new Set());
  }

  for (const review of REVIEWS) {
    const companions = getCompanionReviews(review, REVIEWS, CATEGORIES);
    assert.equal(
      companions.length,
      3,
      `Review ${review.slug} must have exactly 3 valid companions (got ${companions.length})`
    );
    const sameCatCompanions = companions.filter((c) => c.review.categorySlug === review.categorySlug);
    const crossCatCompanions = companions.filter((c) => c.review.categorySlug !== review.categorySlug);
    assert.equal(
      sameCatCompanions.length,
      1,
      `Review ${review.slug} must have exactly 1 same-category companion`
    );
    assert.equal(
      crossCatCompanions.length,
      2,
      `Review ${review.slug} must have exactly 2 cross-category companions`
    );

    const inlineLinks = review.sections
      .map((s) => s.inlineLink)
      .filter((l): l is NonNullable<typeof l> => Boolean(l));
    assert.equal(
      inlineLinks.length,
      4,
      `Review ${review.slug} must contain exactly 4 contextual inline internal links (got ${inlineLinks.length})`
    );

    const editorialTargets = new Set<string>();
    const coveredCategories = new Set<string>();

    for (const comp of companions) {
      assert.notEqual(comp.review.slug, review.slug, 'Companion should not self-link');
      assert.ok(comp.reason.length > 10);
      assert.equal(
        editorialTargets.has(comp.review.slug),
        false,
        `Duplicate companion target ${comp.review.slug} in ${review.slug}`
      );
      editorialTargets.add(comp.review.slug);
      coveredCategories.add(comp.review.categorySlug);
      incomingLinks.get(comp.review.slug)?.add(review.slug);
      pageAdj.get(review.slug)?.add(comp.review.slug);
    }

    let sameCatInlineCount = 0;
    let crossCatInlineCount = 0;
    for (const link of inlineLinks) {
      assert.notEqual(link.targetSlug, review.slug, `Inline link in ${review.slug} must not self-link`);
      const target = REVIEWS.find((r) => r.slug === link.targetSlug);
      assert.ok(target, `Inline link target "${link.targetSlug}" in ${review.slug} must exist`);
      assert.equal(
        editorialTargets.has(link.targetSlug),
        false,
        `Inline link ${link.targetSlug} in ${review.slug} overlaps another inline link or companion`
      );
      editorialTargets.add(link.targetSlug);
      coveredCategories.add(target.categorySlug);
      if (target.categorySlug === review.categorySlug) sameCatInlineCount += 1;
      else crossCatInlineCount += 1;
      incomingLinks.get(target.slug)?.add(review.slug);
      pageAdj.get(review.slug)?.add(target.slug);
    }

    assert.equal(sameCatInlineCount, 1, `Review ${review.slug} must have 1 same-category inline link`);
    assert.equal(crossCatInlineCount, 3, `Review ${review.slug} must have 3 cross-category inline links`);
    assert.equal(editorialTargets.size, 7, `Review ${review.slug} must link to 7 unique editorial articles`);
    assert.equal(
      coveredCategories.size,
      CATEGORIES.length,
      `Review ${review.slug} must link across all ${CATEGORIES.length} categories`
    );

    // Also include same-category sibling cards rendered in #more-in-category
    for (const sibling of REVIEWS) {
      if (sibling.categorySlug === review.categorySlug && sibling.slug !== review.slug) {
        pageAdj.get(review.slug)?.add(sibling.slug);
      }
    }
  }

  // Verify symmetric incoming equity: every single review receives exactly 7 incoming editorial links
  for (const review of REVIEWS) {
    const incomingCount = incomingLinks.get(review.slug)?.size ?? 0;
    assert.equal(
      incomingCount,
      7,
      `Review ${review.slug} receives ${incomingCount} incoming editorial links (expected 7)`
    );
  }

  // Verify all-pairs shortest path <= 2 across the rendered review pages
  for (const source of REVIEWS) {
    const dist = new Map<string, number>([[source.slug, 0]]);
    const queue: string[] = [source.slug];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      const currDist = dist.get(curr)!;
      for (const next of pageAdj.get(curr) ?? []) {
        if (!dist.has(next)) {
          dist.set(next, currDist + 1);
          queue.push(next);
        }
      }
    }
    assert.equal(dist.size, REVIEWS.length, `Not all reviews reachable from ${source.slug}`);
    for (const [targetSlug, hops] of dist.entries()) {
      assert.ok(
        hops <= 2,
        `Path from ${source.slug} to ${targetSlug} took ${hops} clicks (expected <= 2)`
      );
    }
  }
});

test('searchReviews filters accurately by text query and category dropdown', () => {
  const drillResults = searchReviews(REVIEWS, 'brushless drill', 'all');
  assert.ok(drillResults.length >= 1);
  assert.ok(drillResults.some((r) => r.slug === 'torqpro-20v-brushless-cordless-drill-kit'));
  assert.ok(drillResults.every((r) => r.categorySlug === 'tools'));

  const kitchenFiltered = searchReviews(REVIEWS, 'drill', 'home-kitchen');
  assert.equal(kitchenFiltered.length, 0);

  const brassResults = searchReviews(REVIEWS, 'brass', 'all');
  assert.ok(brassResults.length >= 2, 'Expected brass query to match multiple brass products');

  const decorOnly = searchReviews(REVIEWS, 'brass', 'home-decor');
  assert.ok(decorOnly.some((r) => r.slug === 'lumaglow-cordless-rechargeable-led-table-lamp'));
});

test('sortReviews orders by rating, newest, and price tier', () => {
  const byRating = sortReviews(REVIEWS, 'rating');
  assert.ok(byRating[0].scoreOutOf10 >= byRating[byRating.length - 1].scoreOutOf10);

  const byNewest = sortReviews(REVIEWS, 'newest');
  assert.ok(byNewest[0].lastUpdated >= byNewest[byNewest.length - 1].lastUpdated);

  const byPriceAsc = sortReviews(REVIEWS, 'price-asc');
  assert.equal(byPriceAsc[0].priceTier, 'Budget-Friendly');
  assert.equal(byPriceAsc[byPriceAsc.length - 1].priceTier, 'Premium');

  const byPriceDesc = sortReviews(REVIEWS, 'price-desc');
  assert.equal(byPriceDesc[0].priceTier, 'Premium');
});

test('JSON-LD schema builders emit valid Home CollectionPage, Product, Review, Pros/Cons, FAQPage, Category, and BreadcrumbList', () => {
  const review = REVIEWS[0];
  const category = getCategoryBySlug(review.categorySlug)!;

  const homeSchemas = buildHomePageJsonLd() as Record<string, any>[];
  assert.equal(homeSchemas.length, 1);
  assert.equal(homeSchemas[0]['@type'], 'CollectionPage');
  assert.equal(homeSchemas[0]['@id'], 'https://www.shoppingey.com/#webpage');
  assert.equal(homeSchemas[0].mainEntity['@type'], 'ItemList');
  assert.equal(homeSchemas[0].mainEntity.numberOfItems, 6);

  const productSchema = buildProductReviewJsonLd(review, category) as Record<string, any>;
  assert.equal(productSchema['@type'], 'Product');
  assert.equal(productSchema['@id'], `https://www.shoppingey.com/review/${review.slug}#product`);
  assert.equal(productSchema.productID, review.asin);
  assert.equal(
    productSchema.mainEntityOfPage['@id'],
    `https://www.shoppingey.com/review/${review.slug}#webpage`
  );
  assert.equal(productSchema.review['@type'], 'Review');
  assert.equal(productSchema.review.headline, review.reviewTitle);
  assert.equal(
    'itemReviewed' in productSchema.review,
    false,
    'Nested Product.review must omit itemReviewed to prevent circular @id loops'
  );
  assert.equal(productSchema.review.reviewRating.bestRating, '5');
  assert.equal(productSchema.review.reviewRating.worstRating, '1');
  assert.equal(productSchema.review.positiveNotes.itemListElement.length, review.pros.length);
  assert.equal(productSchema.review.negativeNotes.itemListElement.length, review.cons.length);

  const faqSchema = buildFaqJsonLd(review) as Record<string, any>;
  assert.equal(faqSchema['@type'], 'FAQPage');
  assert.equal(faqSchema['@id'], `https://www.shoppingey.com/review/${review.slug}#faq`);
  assert.equal(faqSchema.mainEntity.length, review.faqs.length);

  const categorySchema = buildCategoryCollectionJsonLd(
    category,
    getReviewsByCategory(category.slug)
  ) as Record<string, any>;
  assert.equal(categorySchema['@type'], 'CollectionPage');
  assert.equal(categorySchema.primaryImageOfPage['@type'], 'ImageObject');
  assert.equal(categorySchema.mainEntity['@type'], 'ItemList');
  assert.equal(categorySchema.mainEntity.numberOfItems, 22);

  const breadcrumbs = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: category.name, path: `/category/${category.slug}` },
  ]) as Record<string, any>;
  assert.equal(breadcrumbs['@type'], 'BreadcrumbList');
  assert.equal(breadcrumbs.itemListElement.length, 2);

  const sitewide = buildSitewideJsonLd();
  assert.equal(sitewide.length, 2);
});

test('parsePathname parses clean semantic paths without hash routing', () => {
  assert.deepEqual(parsePathname('/'), { type: 'home', query: undefined });
  assert.deepEqual(parsePathname('/', '?q=air+fryer'), { type: 'home', query: 'air fryer' });
  assert.deepEqual(parsePathname('/category/home-kitchen/'), {
    type: 'category',
    slug: 'home-kitchen',
  });
  assert.deepEqual(parsePathname('/review/torqpro-20v-brushless-cordless-drill-kit'), {
    type: 'review',
    slug: 'torqpro-20v-brushless-cordless-drill-kit',
  });
  assert.deepEqual(parsePathname('/affiliate-disclosure'), {
    type: 'legal',
    page: 'affiliate-disclosure',
  });
  assert.deepEqual(parsePathname('/unknown-route'), {
    type: 'not-found',
    path: '/unknown-route',
  });
});

test('GitHub Pages subpath routing and asset resolution work across / and /repo/ bases', () => {
  assert.equal(stripBasePath('/shoppingey', '/shoppingey/'), '/');
  assert.equal(stripBasePath('/shoppingey/', '/shoppingey/'), '/');
  assert.equal(stripBasePath('/shoppingey/category/tools', '/shoppingey/'), '/category/tools');
  assert.deepEqual(
    parsePathname('/shoppingey/review/torqpro-20v-brushless-cordless-drill-kit', '', '/shoppingey/'),
    { type: 'review', slug: 'torqpro-20v-brushless-cordless-drill-kit' }
  );
  assert.deepEqual(parsePathname('/shoppingey/', '', '/shoppingey/'), {
    type: 'home',
    query: undefined,
  });

  assert.equal(withBasePath('/', '/shoppingey/'), '/shoppingey/');
  assert.equal(withBasePath('/category/tools', '/shoppingey/'), '/shoppingey/category/tools');
  assert.equal(
    resolveAssetUrl('/src/assets/images/product.jpg', '/shoppingey/'),
    '/shoppingey/src/assets/images/product.jpg'
  );
  assert.equal(
    resolveAssetUrl('/src/assets/images/product.jpg', '/'),
    '/src/assets/images/product.jpg'
  );
});

test('Technical SEO: sitemap includes ONLY the 165 indexable URLs and excludes noindex legal/utility pages', async () => {
  const { buildAllSeoRoutes, buildSitemapRoutes, generateSitemapXml } = await import(
    '../../scripts/generate-seo'
  );
  const allRoutes = buildAllSeoRoutes();
  assert.equal(allRoutes.length, 169, 'Expected 169 total pre-rendered routes');

  const indexableRoutes = buildSitemapRoutes();
  assert.equal(
    indexableRoutes.length,
    165,
    'Expected 165 indexable sitemap routes (1 home + 2 E-E-A-T editorial + 6 categories + 12 buying guides + 12 versus + 132 reviews)'
  );

  const nonIndexablePaths = ['/affiliate-disclosure', '/privacy-policy', '/terms', '/contact'];
  for (const hiddenPath of nonIndexablePaths) {
    const route = allRoutes.find((r) => r.path === hiddenPath);
    assert.ok(route, `Expected pre-rendered route for ${hiddenPath}`);
    assert.equal(route.indexable, false, `${hiddenPath} must not be marked indexable`);
    assert.equal(route.robots, 'noindex, follow', `${hiddenPath} must emit noindex, follow`);
  }

  const xml = generateSitemapXml();
  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 165);
  assert.equal(new Set(locs).size, 165, 'Sitemap must have zero duplicate URLs');

  for (const hiddenPath of nonIndexablePaths) {
    assert.equal(
      locs.includes(`https://www.shoppingey.com${hiddenPath}`),
      false,
      `Non-indexable URL must be excluded from sitemap.xml: ${hiddenPath}`
    );
  }

  for (const mustInclude of ['/', '/about', '/how-we-review']) {
    assert.ok(
      locs.includes(`https://www.shoppingey.com${mustInclude}`),
      `High-value URL missing from sitemap.xml: ${mustInclude}`
    );
  }

  for (const review of REVIEWS) {
    assert.ok(
      locs.includes(`https://www.shoppingey.com/review/${review.slug}`),
      `Missing review URL in sitemap: ${review.slug}`
    );
  }
  assert.ok(xml.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'));
  assert.ok(xml.includes('xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9'));
  assert.ok(xml.includes('<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>'));
  assert.equal(xml.includes('<changefreq>'), false, 'Google ignores <changefreq>; keep sitemap lean');
  assert.equal(xml.includes('<priority>'), false, 'Google ignores <priority>; keep sitemap lean');
  const lastmods = [...xml.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map((m) => m[1]);
  assert.equal(lastmods.length, 165, 'Every <url> must include an accurate ISO <lastmod>');
  for (const d of lastmods) {
    assert.match(d, /^\d{4}-\d{2}-\d{2}$/, `Invalid ISO lastmod format: ${d}`);
  }
  assert.equal(
    indexableRoutes.find((r) => r.path === '/about')?.lastmod,
    '2026-11-18',
    'Static editorial /about lastmod must not falsely bump when new reviews publish'
  );
  assert.equal(
    indexableRoutes.find((r) => r.path === '/how-we-review')?.lastmod,
    '2026-11-18',
    'Static editorial /how-we-review lastmod must not falsely bump when new reviews publish'
  );
  assert.ok(locs[0] === 'https://www.shoppingey.com/', 'Homepage must appear first in sitemap');
  assert.ok(
    locs[1].startsWith('https://www.shoppingey.com/category/'),
    'Department hubs must follow homepage before individual articles'
  );
  const imageLocs = [...xml.matchAll(/<image:loc>(.*?)<\/image:loc>/g)].map((m) => m[1]);
  assert.equal(
    imageLocs.length,
    163,
    'Expected Image Sitemap tags for home + 6 categories + 12 buying guides + 12 versus + 132 reviews'
  );
  assert.ok(
    fs.existsSync(path.resolve(process.cwd(), 'public/sitemap.xsl')),
    'public/sitemap.xsl must exist for browser stylesheet rendering'
  );
});

test('Technical SEO: enriched Organization PNG logo, Product/Review E-E-A-T, unique titles, and meta descriptions meet Google guidelines', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  assert.ok(
    fs.existsSync(path.resolve(process.cwd(), 'public/logo-512.png')),
    'Google Rich Results requires a raster PNG Organization logo at public/logo-512.png'
  );

  const sitewide = buildSitewideJsonLd() as Record<string, any>[];
  assert.equal(sitewide[0]['@id'], 'https://www.shoppingey.com/#organization');
  assert.equal(sitewide[0].logo['@type'], 'ImageObject');
  assert.equal(sitewide[0].logo.url, 'https://www.shoppingey.com/logo-512.png');
  assert.equal(sitewide[0].publishingPrinciples, 'https://www.shoppingey.com/how-we-review');
  assert.equal(sitewide[1].publisher['@id'], 'https://www.shoppingey.com/#organization');

  const { buildSitemapRoutes } = await import('../../scripts/generate-seo');
  const indexableRoutes = buildSitemapRoutes();
  assert.equal(
    new Set(indexableRoutes.map((r) => r.title)).size,
    indexableRoutes.length,
    'Every indexable page must have a unique <title>'
  );
  assert.equal(
    new Set(indexableRoutes.map((r) => r.description)).size,
    indexableRoutes.length,
    'Every indexable page must have a unique <meta name="description">'
  );
  for (const r of indexableRoutes) {
    assert.ok(
      r.title.length >= 30 && r.title.length <= 60,
      `Route ${r.path} <title> length (${r.title.length}: "${r.title}") outside optimal 30-60 SERP range`
    );
    assert.ok(
      r.description.length >= 120 && r.description.length <= 160,
      `Route ${r.path} meta description length (${r.description.length}) outside optimal 120-160 SERP range`
    );
    if (r.path !== '/') {
      assert.equal(
        r.path.endsWith('/'),
        false,
        `Non-root canonical path must not have trailing slash (matches extensionless .html on GitHub Pages): ${r.path}`
      );
    }
  }

  for (const review of REVIEWS) {
    assert.ok(
      review.metaDescription.length >= 120 && review.metaDescription.length <= 160,
      `Review ${review.slug} metaDescription length (${review.metaDescription.length}) outside optimal 120-160 range`
    );
    const schema = buildProductReviewJsonLd(
      review,
      getCategoryBySlug(review.categorySlug)
    ) as Record<string, any>;
    assert.equal(schema.brand['@type'], 'Brand');
    assert.equal(schema.mpn, review.asin);
    assert.ok(schema.additionalProperty.length >= 4);
    assert.equal(schema.mainEntityOfPage.datePublished, review.lastUpdated);
    assert.equal(schema.mainEntityOfPage.dateModified, review.lastUpdated);
    assert.equal(schema.review.author.url, 'https://www.shoppingey.com/about');
  }

  for (const category of CATEGORIES) {
    assert.ok(
      category.metaDescription.length >= 120 && category.metaDescription.length <= 160,
      `Category ${category.slug} metaDescription length (${category.metaDescription.length}) outside optimal 120-160 range`
    );
  }
});

test('Googlebot & AI readiness: robots.txt, llms.txt, llms-full.txt, ai-catalog.json, speakable, and Product isRelatedTo', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const robotsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf8');

  for (const bot of [
    'Googlebot',
    'Googlebot-Image',
    'Google-Extended',
    'OAI-SearchBot',
    'GPTBot',
    'ClaudeBot',
    'PerplexityBot',
  ]) {
    assert.ok(robotsTxt.includes(`User-agent: ${bot}`), `robots.txt should welcome ${bot}`);
  }
  assert.ok(robotsTxt.includes('Disallow: /*?q='), 'robots.txt must block duplicate ?q= search queries');
  assert.ok(robotsTxt.includes('Sitemap: https://www.shoppingey.com/sitemap.xml'));

  const sitewide = buildSitewideJsonLd() as Record<string, any>[];
  assert.ok(Array.isArray(sitewide[0].knowsAbout) && sitewide[0].knowsAbout.length >= 5);

  const sampleSchema = buildProductReviewJsonLd(
    REVIEWS[0],
    getCategoryBySlug(REVIEWS[0].categorySlug)
  ) as Record<string, any>;
  assert.equal(
    'isRelatedTo' in sampleSchema,
    false,
    'Product must not emit isRelatedTo Thing entries that trigger Schema.org type warnings'
  );
  assert.ok(
    sampleSchema.mainEntityOfPage.mentions.length >= 5,
    'Expected merged same-category cluster + cross-category related mentions on WebPage'
  );
  const relatedUrls = sampleSchema.mainEntityOfPage.mentions.map(
    (item: { url: string }) => item.url
  );
  assert.equal(
    new Set(relatedUrls).size,
    relatedUrls.length,
    'WebPage.mentions must not contain duplicate URLs'
  );
  for (const mention of sampleSchema.mainEntityOfPage.mentions) {
    assert.equal(mention['@type'], 'Thing');
    assert.equal(
      'category' in mention,
      false,
      'Schema.org Thing must not emit invalid category property'
    );
  }
  const sameCategorySlugSet = new Set(
    getReviewsByCategory(REVIEWS[0].categorySlug).map((r) => `https://www.shoppingey.com/review/${r.slug}`)
  );
  const sameCategoryRelatedCount = relatedUrls.filter((url: string) =>
    sameCategorySlugSet.has(url)
  ).length;
  assert.ok(sameCategoryRelatedCount >= 3, 'WebPage.mentions must include at least 3 same-category products');
  assert.equal(sampleSchema.mainEntityOfPage.speakable['@type'], 'SpeakableSpecification');

  const { generateLlmsTxt, generateLlmsFullTxt, generateAiCatalogJson } = await import(
    '../../scripts/generate-seo'
  );
  const llms = generateLlmsTxt();
  const llmsFull = generateLlmsFullTxt();
  const aiJson = generateAiCatalogJson();
  const parsedAi = JSON.parse(aiJson);

  assert.equal(parsedAi.categories.length, 6);
  assert.equal(parsedAi.reviews.length, 132);
  for (const rev of parsedAi.reviews) {
    assert.ok(
      Array.isArray(rev.relatedSameCategory) && rev.relatedSameCategory.length >= 3,
      `Expected >= 3 same-category cluster entries in ai-catalog.json for ${rev.slug}`
    );
  }
  assert.equal(containsStaticDollarPrice(llms), false, 'llms.txt must not contain static dollar prices');
  assert.equal(containsStaticDollarPrice(llmsFull), false, 'llms-full.txt must not contain static dollar prices');
  assert.equal(containsStaticDollarPrice(aiJson), false, 'ai-catalog.json must not contain static dollar prices');

  for (const cat of CATEGORIES) {
    assert.ok(llms.includes(`https://www.shoppingey.com/category/${cat.slug}`));
  }
  for (const rev of REVIEWS) {
    assert.ok(llms.includes(`https://www.shoppingey.com/review/${rev.slug}`), `Missing ${rev.slug} in llms.txt`);
    assert.ok(llmsFull.includes(`ASIN: ${rev.asin}`), `Missing ASIN ${rev.asin} in llms-full.txt`);
  }
});

test('automatic same-category cross-linking guarantees >= 3 high-relevance cluster links for existing and newly added reviews', () => {
  const clusterMap = buildSameCategoryCrossLinkMap(REVIEWS, 3);
  assert.equal(clusterMap.size, REVIEWS.length);

  for (const review of REVIEWS) {
    const links = clusterMap.get(review.slug) ?? [];
    assert.ok(
      links.length >= 3,
      `Expected at least 3 same-category cross-links for ${review.slug}, got ${links.length}`
    );

    const seen = new Set<string>();
    for (let i = 0; i < links.length; i += 1) {
      const link = links[i];
      assert.notEqual(link.review.slug, review.slug, 'Auto cross-link must never self-link');
      assert.equal(
        link.review.categorySlug,
        review.categorySlug,
        `Cross-link target ${link.review.slug} must match source category ${review.categorySlug}`
      );
      assert.equal(seen.has(link.review.slug), false, 'Auto cross-links must be deduplicated');
      seen.add(link.review.slug);
      assert.ok(link.relevanceScore > 0, 'Relevance score must be positive');
      assert.ok(link.reason.length >= 20, 'Cross-link reason must be descriptive');
      assert.equal(containsStaticDollarPrice(link.reason), false, 'Reason must not contain static dollar price');
      if (i > 0) {
        assert.ok(
          links[i - 1].relevanceScore >= link.relevanceScore,
          'Auto cross-links must be sorted by descending relevanceScore'
        );
      }
    }

    const boundedTop3 = getSameCategoryCrossLinks(review, REVIEWS, { minLinks: 3, maxLinks: 3 });
    assert.equal(boundedTop3.length, 3);
    assert.deepEqual(
      boundedTop3.map((l) => l.review.slug),
      links.slice(0, 3).map((l) => l.review.slug)
    );
  }

  // Verify zero-manual-link new article automatically receives >= 3 semantically relevant same-category links
  const syntheticElectronicsReview: ProductReview = {
    ...REVIEWS[0],
    slug: 'synthetic-dolby-atmos-hdmi-earc-streaming-amp',
    categorySlug: 'home-electronics',
    asin: 'B0SYNTH001',
    productName: 'StreamAmp 4K HDMI eARC Dolby Atmos Wireless Hub',
    reviewTitle: 'StreamAmp 4K HDMI eARC Hub Review (2026)',
    metaDescription:
      'Hands-on StreamAmp 4K HDMI eARC hub review testing Dolby Atmos pass-through, Bluetooth 5.3 streaming audio, and USB-C power.',
    priceTier: 'Premium',
    rating: 4.7,
    scoreOutOf10: 9.2,
    quickVerdict:
      'Brings effortless 4K HDR streaming, lossless HDMI eARC Dolby Atmos routing, and Bluetooth wireless audio to living room theaters.',
    highlights: [
      'HDMI eARC pass-through supports Dolby Atmos and 4K HDR TVs',
      'Bluetooth 5.3 low-latency wireless audio pairing for headphones and projectors',
      '100W USB-C power delivery keeps desk hubs tidy',
    ],
    pros: ['Zero-lag HDMI eARC Atmos audio', 'Compact brushed metal enclosure'],
    cons: ['Requires High-Speed HDMI cable'],
    sections: [
      {
        id: 'overview',
        heading: 'HDMI eARC & Wireless Audio Performance',
        paragraphs: ['Delivers crisp 4K Atmos streaming without manual link configuration.'],
      },
    ],
    specs: [
      { label: 'Video Output', value: '4K HDR10+ Dolby Vision' },
      { label: 'Audio Routing', value: 'HDMI eARC Dolby Atmos & Bluetooth 5.3' },
    ],
    companions: [],
  };

  const syntheticLinks = getSameCategoryCrossLinks(
    syntheticElectronicsReview,
    [...REVIEWS, syntheticElectronicsReview],
    { minLinks: 3 }
  );
  assert.ok(syntheticLinks.length >= 3, 'New review without manual links must still receive >= 3 same-category links');
  assert.ok(
    syntheticLinks
      .slice(0, 3)
      .every((item) => item.review.categorySlug === 'home-electronics' && item.sharedTopics.length >= 1),
    'Top 3 auto-links for new Home Electronics review must stay inside home-electronics with shared topic matches'
  );
  assert.ok(
    syntheticLinks
      .slice(0, 3)
      .some((item) => item.review.slug === 'soundpulse-dolby-atmos-soundbar-subwoofer'),
    'HDMI eARC Dolby Atmos test article should rank SoundPulse Atmos Soundbar inside its top 3 auto-links'
  );
});

test('Social head configuration: all 132 review pages emit comprehensive dynamic Open Graph & Twitter Card tags', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { buildAllSeoRoutes, renderRouteHtml } = await import('../../scripts/generate-seo');

  const indexTemplate = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.ok(
    indexTemplate.includes(
      "<meta name='impact-site-verification' value='391f589b-27ef-4de9-acf5-e3a46b472439'>"
    ),
    'index.html must preserve Impact verification meta tag'
  );
  assert.ok(
    indexTemplate.includes(
      '<meta name="ads.txt" content="google.com, pub-5379808297296166, DIRECT, f08c47fec0942fa0" />'
    ),
    'index.html <head> must contain ads.txt verification meta tag'
  );
  assert.ok(
    indexTemplate.includes(
      '<meta name="google-adsense-account" content="ca-pub-5379808297296166" />'
    ),
    'index.html <head> must contain google-adsense-account meta tag'
  );
  const publicAdsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/ads.txt'), 'utf8').trim();
  assert.equal(publicAdsTxt, 'google.com, pub-5379808297296166, DIRECT, f08c47fec0942fa0');

  const allRoutes = buildAllSeoRoutes();
  const reviewRoutes = allRoutes.filter((r) => r.path.startsWith('/review/'));
  assert.equal(reviewRoutes.length, 132);

  for (const review of REVIEWS) {
    const category = getCategoryBySlug(review.categorySlug);
    const socialMeta = buildReviewSocialMeta(review, category);
    assert.equal(containsStaticDollarPrice(socialMeta.socialTitle), false);
    assert.equal(containsStaticDollarPrice(socialMeta.socialDescription), false);
    assert.equal(socialMeta.twitterLabels.length, 2);
    assert.ok(socialMeta.tags.length >= 4);

    const route = reviewRoutes.find((r) => r.path === `/review/${review.slug}`);
    assert.ok(route, `Expected pre-render route for ${review.slug}`);

    const html = renderRouteHtml(indexTemplate, route);
    const headHtml = html.slice(0, html.indexOf('</head>'));
    const expectedUrl = `https://www.shoppingey.com/review/${review.slug}`;

    const requiredSnippets = [
      `<meta name='impact-site-verification' value='391f589b-27ef-4de9-acf5-e3a46b472439'>`,
      `<meta property="og:site_name" content="Shoppingey.com" />`,
      `<meta property="og:locale" content="en_US" />`,
      `<meta property="og:type" content="article" />`,
      `<meta property="og:url" content="${expectedUrl}" />`,
      `<meta property="og:image" content="${socialMeta.imageUrl}" />`,
      `<meta property="og:image:secure_url" content="${socialMeta.imageUrl}" />`,
      `<meta property="og:image:type" content="${socialMeta.imageType}" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="896" />`,
      `<meta property="og:updated_time" content="${socialMeta.modifiedTime}" />`,
      `<meta property="article:published_time" content="${socialMeta.publishedTime}" />`,
      `<meta property="article:modified_time" content="${socialMeta.modifiedTime}" />`,
      `<meta property="article:publisher" content="https://www.shoppingey.com" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:domain" content="www.shoppingey.com" />`,
      `<meta name="twitter:url" content="${expectedUrl}" />`,
      `<meta name="twitter:image" content="${socialMeta.imageUrl}" />`,
      `<meta name="twitter:label1" content="Lab Score" />`,
      `<meta name="twitter:label2" content="Price Tier" />`,
    ];

    for (const snippet of requiredSnippets) {
      assert.ok(
        headHtml.includes(snippet),
        `Missing required social meta tag "${snippet}" in rendered head for ${review.slug}`
      );
    }

    assert.ok(
      headHtml.includes(`<meta property="article:tag" content="${review.asin}" />`),
      `Missing ASIN article:tag in rendered head for ${review.slug}`
    );
  }

  // Non-review route must emit clean website OG/Twitter cards without stray article tags
  const homeRoute = allRoutes.find((r) => r.path === '/')!;
  const homeHead = renderRouteHtml(indexTemplate, homeRoute).split('</head>')[0];
  assert.ok(homeHead.includes('<meta property="og:type" content="website" />'));
  assert.equal(homeHead.includes('article:published_time'), false);
  assert.equal(homeHead.includes('twitter:label1'), false);
});

test('Breadcrumb navigation trail renders Home > Category on CategoryPage and Home > Category > Product on ReviewPage without duplicate Microdata', async () => {
  const { CategoryPage } = await import('../pages/CategoryPage');
  const { ReviewPage } = await import('../pages/ReviewPage');
  const { buildAllSeoRoutes } = await import('../../scripts/generate-seo');

  for (const cat of CATEGORIES) {
    const categoryHtml = renderToStaticMarkup(
      React.createElement(CategoryPage, { slug: cat.slug })
    );
    assert.ok(
      categoryHtml.includes('aria-label="Breadcrumb"'),
      `CategoryPage ${cat.slug} must render Breadcrumb nav`
    );
    assert.equal(
      categoryHtml.includes('https://schema.org/BreadcrumbList'),
      false,
      `CategoryPage ${cat.slug} must not duplicate BreadcrumbList in HTML Microdata alongside JSON-LD`
    );
    const escapedCatName = cat.name.replace(/&/g, '&amp;');
    assert.ok(
      categoryHtml.includes('>Home<') && categoryHtml.includes(`>${escapedCatName}<`),
      `CategoryPage ${cat.slug} must display Home > ${cat.name} trail`
    );
  }

  for (const rev of REVIEWS) {
    const cat = getCategoryBySlug(rev.categorySlug)!;
    const reviewHtml = renderToStaticMarkup(
      React.createElement(ReviewPage, { slug: rev.slug })
    );
    assert.ok(
      reviewHtml.includes('aria-label="Breadcrumb"'),
      `ReviewPage ${rev.slug} must render Breadcrumb nav`
    );
    assert.equal(
      reviewHtml.includes('https://schema.org/BreadcrumbList'),
      false,
      `ReviewPage ${rev.slug} must not duplicate BreadcrumbList in HTML Microdata alongside JSON-LD`
    );
    assert.ok(
      reviewHtml.includes(`href="/category/${cat.slug}"`),
      `ReviewPage ${rev.slug} breadcrumb must link back to /category/${cat.slug}`
    );
    assert.ok(
      reviewHtml.includes('aria-current="page"'),
      `ReviewPage ${rev.slug} breadcrumb must mark current product page`
    );
  }

  // Google Rich Results Audit: Product snippets, Review snippets, and Breadcrumbs across ALL routes
  function collectNodesByType(node: unknown, targetType: string, acc: Record<string, any>[] = []) {
    if (Array.isArray(node)) {
      for (const item of node) collectNodesByType(item, targetType, acc);
    } else if (node && typeof node === 'object') {
      const obj = node as Record<string, any>;
      if (obj['@type'] === targetType) {
        acc.push(obj);
      }
      for (const val of Object.values(obj)) {
        collectNodesByType(val, targetType, acc);
      }
    }
    return acc;
  }

  const allRoutes = buildAllSeoRoutes();
  for (const route of allRoutes) {
    const breadcrumbNodes = collectNodesByType(route.schemas, 'BreadcrumbList');
    if (route.path === '/') {
      assert.equal(breadcrumbNodes.length, 0, 'Homepage should not emit BreadcrumbList');
    } else {
      assert.equal(
        breadcrumbNodes.length,
        1,
        `Route ${route.path} must emit exactly 1 canonical BreadcrumbList JSON-LD`
      );
      const list = breadcrumbNodes[0].itemListElement as Array<Record<string, any>>;
      assert.ok(list.length >= 2, `Route ${route.path} BreadcrumbList must have >= 2 items`);
      list.forEach((item, idx) => {
        assert.equal(item.position, idx + 1);
        assert.ok(typeof item.name === 'string' && item.name.trim().length > 0);
        assert.ok(
          typeof item.item === 'string' && item.item.startsWith('https://www.shoppingey.com/'),
          `Breadcrumb item on ${route.path} must use canonical https URL (got ${item.item})`
        );
      });
    }

    const productNodes = collectNodesByType(route.schemas, 'Product');
    const reviewNodes = collectNodesByType(route.schemas, 'Review');

    if (route.path.startsWith('/review/')) {
      assert.equal(
        productNodes.length,
        1,
        `Review route ${route.path} must emit exactly 1 Product entity (no incomplete nested Product nodes in isRelatedTo)`
      );
      assert.equal(
        reviewNodes.length,
        1,
        `Review route ${route.path} must emit exactly 1 Review entity`
      );
      const prod = productNodes[0];
      const revNode = reviewNodes[0];
      assert.ok(Array.isArray(prod.image) && prod.image.length >= 1);
      assert.ok(prod.brand?.name);
      assert.equal(prod.review['@id'], revNode['@id']);
      assert.equal(
        'itemReviewed' in revNode,
        false,
        `Review ${route.path} nested inside Product must omit itemReviewed to avoid circular graph references`
      );
      assert.ok(revNode.author?.name && revNode.author['@type'] === 'Person');
      assert.ok(Number(revNode.reviewRating?.ratingValue) >= 1 && Number(revNode.reviewRating?.ratingValue) <= 5);
      assert.equal(revNode.reviewRating?.bestRating, '5');
      assert.equal(revNode.reviewRating?.worstRating, '1');
      assert.ok(
        revNode.positiveNotes?.itemListElement?.length >= 2,
        `Review ${route.path} positiveNotes must have >= 2 pros for Google Pros/Cons snippet`
      );
      assert.ok(
        revNode.negativeNotes?.itemListElement?.length >= 2,
        `Review ${route.path} negativeNotes must have >= 2 cons for Google Pros/Cons snippet`
      );

      // Verify unified @graph wraps all route schemas cleanly with zero inner @context leaks
      const graph = buildSchemaGraphJsonLd(route.schemas) as Record<string, any>;
      assert.equal(graph['@context'], 'https://schema.org');
      assert.ok(Array.isArray(graph['@graph']) && graph['@graph'].length === 3);
      for (const node of graph['@graph']) {
        assert.equal('@context' in node, false, 'Inner @graph nodes must not duplicate @context');
      }
    } else {
      assert.equal(productNodes.length, 0, `Non-review route ${route.path} must not emit Product snippets`);
      assert.equal(reviewNodes.length, 0, `Non-review route ${route.path} must not emit Review snippets`);
    }
  }
});

test('AdSense monetization: Auto Ads script in head, high-CTR ad slots across pages, and Privacy Policy cookie disclosure', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    ADSENSE_CLIENT_ID,
    ADSENSE_SLOTS,
    AD_SLOT_BY_NUMBER,
    ADS_TXT_RECORD,
    generateAdsTxt,
    getAdSlotByNumber,
  } = await import('../config/adsense');
  const { HomePage } = await import('../pages/HomePage');
  const { CategoryPage } = await import('../pages/CategoryPage');
  const { ReviewPage } = await import('../pages/ReviewPage');
  const { LegalPages } = await import('../pages/LegalPages');

  assert.equal(ADSENSE_CLIENT_ID, 'ca-pub-5379808297296166');
  assert.equal(ADS_TXT_RECORD, 'google.com, pub-5379808297296166, DIRECT, f08c47fec0942fa0');
  assert.equal(generateAdsTxt(), 'google.com, pub-5379808297296166, DIRECT, f08c47fec0942fa0\n');

  const slotEntries = Object.values(ADSENSE_SLOTS);
  assert.equal(slotEntries.length, 10, 'Expected 10 dedicated numbered AdSense slots');
  assert.deepEqual(
    slotEntries.map((s) => s.slotNumber).sort((a, b) => a - b),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
  );
  assert.equal(Object.keys(AD_SLOT_BY_NUMBER).length, 10);
  assert.equal(getAdSlotByNumber(1).placement, 'homeLeaderboard');

  const slotIds = slotEntries.map((s) => s.slotId);
  assert.equal(new Set(slotIds).size, slotIds.length, 'Every AdSense slotId must be unique');
  assert.equal(ADSENSE_SLOTS.homeLeaderboard.slotId, '7534528283');
  assert.equal(ADSENSE_SLOTS.homeLeaderboard.format, 'auto');
  assert.equal(ADSENSE_SLOTS.homeLeaderboard.fullWidthResponsive, true);
  assert.equal(ADSENSE_SLOTS.homeLeaderboard.isConfigured, true);

  assert.equal(ADSENSE_SLOTS.homeTopAboveCategories.slotNumber, 2);
  assert.equal(ADSENSE_SLOTS.homeTopAboveCategories.slotId, '9774690575');
  assert.equal(ADSENSE_SLOTS.homeTopAboveCategories.format, undefined);
  assert.equal(ADSENSE_SLOTS.homeTopAboveCategories.fullWidthResponsive, false);
  assert.deepEqual(ADSENSE_SLOTS.homeTopAboveCategories.insStyle, {
    display: 'inline-block',
    width: '728px',
    height: '90px',
  });
  assert.equal(ADSENSE_SLOTS.homeTopAboveCategories.isConfigured, true);

  assert.equal(ADSENSE_SLOTS.homeMidBanner.slotNumber, 3);
  assert.equal(ADSENSE_SLOTS.homeMidBanner.slotId, '7891625043');
  assert.equal(ADSENSE_SLOTS.homeMidBanner.format, 'autorelaxed');
  assert.equal(ADSENSE_SLOTS.homeMidBanner.fullWidthResponsive, false);
  assert.equal(ADSENSE_SLOTS.homeMidBanner.isConfigured, true);

  assert.equal(ADSENSE_SLOTS.categoryTopBanner.slotNumber, 4);
  assert.equal(ADSENSE_SLOTS.categoryTopBanner.slotId, '3066560428');
  assert.equal(ADSENSE_SLOTS.categoryTopBanner.format, undefined);
  assert.equal(ADSENSE_SLOTS.categoryTopBanner.fullWidthResponsive, false);
  assert.deepEqual(ADSENSE_SLOTS.categoryTopBanner.insStyle, {
    display: 'inline-block',
    width: '728px',
    height: '90px',
  });
  assert.equal(ADSENSE_SLOTS.categoryTopBanner.isConfigured, true);

  assert.equal(ADSENSE_SLOTS.categoryInFeed.slotNumber, 5);
  assert.equal(ADSENSE_SLOTS.categoryInFeed.slotId, '3880291839');
  assert.equal(ADSENSE_SLOTS.categoryInFeed.format, 'fluid');
  assert.equal(ADSENSE_SLOTS.categoryInFeed.layoutKey, '-fb+5w+4e-db+86');
  assert.equal(ADSENSE_SLOTS.categoryInFeed.layout, undefined);
  assert.equal(ADSENSE_SLOTS.categoryInFeed.fullWidthResponsive, false);
  assert.equal(ADSENSE_SLOTS.categoryInFeed.isConfigured, true);

  assert.equal(ADSENSE_SLOTS.reviewPostHero.slotNumber, 7);
  assert.equal(ADSENSE_SLOTS.reviewPostHero.slotId, '8685169873');
  assert.equal(ADSENSE_SLOTS.reviewPostHero.format, 'auto');
  assert.equal(ADSENSE_SLOTS.reviewPostHero.fullWidthResponsive, true);
  assert.equal(ADSENSE_SLOTS.reviewPostHero.isConfigured, true);

  for (const [key, slot] of Object.entries(ADSENSE_SLOTS)) {
    if (
      key === 'homeLeaderboard' ||
      key === 'homeTopAboveCategories' ||
      key === 'homeMidBanner' ||
      key === 'categoryTopBanner' ||
      key === 'categoryInFeed' ||
      key === 'reviewPostHero'
    ) {
      continue;
    }
    assert.equal(
      slot.isConfigured,
      false,
      `Placeholder slot ${key} (#${slot.slotNumber}) must remain dormant until real AdSense unit ID is supplied`
    );
  }

  const robotsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf8');
  assert.ok(robotsTxt.includes('User-agent: Mediapartners-Google'));
  assert.ok(robotsTxt.includes('User-agent: AdsBot-Google'));

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const headHtml = indexHtml.slice(0, indexHtml.indexOf('</head>'));
  assert.ok(
    headHtml.includes(
      'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5379808297296166'
    ),
    'index.html <head> must contain the exact Google AdSense Auto Ads script'
  );
  assert.ok(headHtml.includes('crossorigin="anonymous"'));

  const homeHtml = renderToStaticMarkup(React.createElement(HomePage, {}));
  assert.ok(homeHtml.includes('data-ad-slot-number="1"'));
  assert.ok(homeHtml.includes('data-ad-slot-number="2"'));
  assert.ok(homeHtml.includes('data-ad-slot-number="3"'));
  assert.ok(homeHtml.includes('data-ad-placement="homeLeaderboard"'));
  assert.ok(homeHtml.includes('data-ad-placement="homeTopAboveCategories"'));
  assert.ok(homeHtml.includes('data-ad-placement="homeMidBanner"'));
  assert.ok(homeHtml.includes('data-ad-slot="7534528283"'));
  assert.ok(homeHtml.includes('data-ad-slot="9774690575"'));
  assert.ok(homeHtml.includes('data-ad-slot="7891625043"'));
  assert.ok(homeHtml.includes('display:inline-block;width:728px;height:90px'));
  assert.ok(homeHtml.includes('data-ad-format="auto"'));
  assert.ok(homeHtml.includes('data-ad-format="autorelaxed"'));
  assert.ok(homeHtml.includes('data-full-width-responsive="true"'));
  assert.ok(homeHtml.includes('data-ad-configured="true"'));
  assert.ok(homeHtml.includes('data-ad-client="ca-pub-5379808297296166"'));
  // Ensure Slot #2 sits above Browse by Category, Slot #1 below it, and Slot #3 below Featured Reviews
  const slot2Idx = homeHtml.indexOf('data-ad-slot-number="2"');
  const slot977Idx = homeHtml.indexOf('data-ad-slot="9774690575"');
  const browseEndIdx = homeHtml.indexOf('id="browse-categories-heading"');
  const adIdx = homeHtml.indexOf('data-ad-slot-number="1"');
  const featuredIdx = homeHtml.indexOf('id="featured-reviews"');
  const slot3Idx = homeHtml.indexOf('data-ad-slot-number="3"');
  const slot789Idx = homeHtml.indexOf('data-ad-slot="7891625043"');
  assert.ok(
    slot2Idx > 0 &&
      slot977Idx > slot2Idx &&
      browseEndIdx > slot977Idx &&
      adIdx > browseEndIdx &&
      featuredIdx > adIdx &&
      slot3Idx > featuredIdx &&
      slot789Idx > slot3Idx
  );

  const catHtml = renderToStaticMarkup(React.createElement(CategoryPage, { slug: 'home-tech' }));
  assert.ok(catHtml.includes('data-ad-slot-number="4"'));
  assert.ok(catHtml.includes('data-ad-slot="3066560428"'));
  assert.ok(catHtml.includes('display:inline-block;width:728px;height:90px'));
  assert.ok(catHtml.includes('data-ad-slot-number="5"'));
  assert.ok(catHtml.includes('data-ad-slot="3880291839"'));
  assert.ok(catHtml.includes('data-ad-format="fluid"'));
  assert.ok(catHtml.includes('data-ad-layout-key="-fb+5w+4e-db+86"'));
  assert.ok(catHtml.includes('data-ad-slot-number="6"'));
  assert.ok(catHtml.includes('data-ad-placement="categoryTopBanner"'));
  assert.ok(catHtml.includes('data-ad-placement="categoryInFeed"'));
  assert.ok(catHtml.includes('data-ad-placement="categoryBottomBanner"'));

  const reviewHtml = renderToStaticMarkup(
    React.createElement(ReviewPage, { slug: REVIEWS[0].slug })
  );
  for (const [slotNumber, placement] of [
    [7, 'reviewPostHero'],
    [8, 'reviewSidebarSticky'],
    [9, 'reviewInArticle'],
    [10, 'reviewPostVerdict'],
  ] as const) {
    assert.ok(
      reviewHtml.includes(`data-ad-slot-number="${slotNumber}"`),
      `ReviewPage must include Slot #${slotNumber}`
    );
    assert.ok(
      reviewHtml.includes(`data-ad-placement="${placement}"`),
      `ReviewPage must include ${placement} AdSense slot`
    );
  }
  assert.ok(reviewHtml.includes('data-ad-slot="8685169873"'));
  assert.ok(reviewHtml.includes('data-ad-layout="in-article"'));

  const privacyHtml = renderToStaticMarkup(
    React.createElement(LegalPages, { page: 'privacy-policy' })
  );
  assert.ok(
    privacyHtml.includes('Google AdSense') && privacyHtml.includes('myadcenter.google.com'),
    'Privacy Policy must disclose Google AdSense cookies and ad personalization opt-out'
  );
});

test('AdContainer renders div.ad-slot-shell and handles empty and fallback states gracefully', async () => {
  const { ADSENSE_SLOTS } = await import('../config/adsense');
  const { ensureAdSenseScript, resetAdSenseScriptCacheForTests } = await import(
    '../components/AdContainer'
  );

  assert.equal(ADSENSE_SLOTS.homeTopAboveCategories.shellClassName, 'hidden min-[820px]:block');
  assert.equal(ADSENSE_SLOTS.categoryTopBanner.shellClassName, 'hidden min-[820px]:block');
  assert.equal(ADSENSE_SLOTS.categoryInFeed.shellClassName, 'col-span-full');

  const activeHtml = renderToStaticMarkup(
    React.createElement(AdContainer, {
      adSlot: '7534528283',
      placement: 'homeLeaderboard',
    })
  );
  assert.ok(activeHtml.startsWith('<div '), 'AdContainer must render a <div> root element');
  assert.ok(activeHtml.includes('class="ad-slot-shell '), 'AdContainer must have ad-slot-shell class');
  assert.ok(activeHtml.includes('overflow-x-auto overflow-y-visible'));
  assert.ok(!activeHtml.includes('overflow-hidden text-center'));
  assert.ok(activeHtml.includes('data-ad-state="loading"'));
  assert.ok(activeHtml.includes('data-ad-configured="true"'));
  assert.ok(activeHtml.includes('data-ad-slot="7534528283"'));
  assert.ok(activeHtml.includes('class="adsbygoogle block w-full"'));
  assert.ok(!activeHtml.includes('>Advertisement<'), 'Loading AdContainer must not show an empty Advertisement label');
  assert.ok(!activeHtml.includes('min-h-[96px]'), 'Loading AdContainer must not reserve blank box height before filling');
  assert.ok(!activeHtml.includes(' hidden=""'));

  const placeholderEmptyHtml = renderToStaticMarkup(
    React.createElement(AdContainer, {
      adSlot: '5379801002',
      placement: 'homeMidBanner',
    })
  );
  assert.ok(placeholderEmptyHtml.startsWith('<div '));
  assert.ok(placeholderEmptyHtml.includes('class="ad-slot-shell '));
  assert.ok(placeholderEmptyHtml.includes('data-ad-state="empty"'));
  assert.ok(placeholderEmptyHtml.includes('data-ad-configured="false"'));
  assert.ok(placeholderEmptyHtml.includes('hidden=""'), 'Empty AdContainer without fallback must collapse');
  assert.ok(!placeholderEmptyHtml.includes('class="adsbygoogle '));

  const fallbackHtml = renderToStaticMarkup(
    React.createElement(AdContainer, {
      adSlot: '',
      fallback: React.createElement('span', null, 'Explore our tested buying guides'),
    })
  );
  assert.ok(fallbackHtml.startsWith('<div '));
  assert.ok(fallbackHtml.includes('data-ad-state="empty"'));
  assert.ok(fallbackHtml.includes('data-ad-has-fallback="true"'));
  assert.ok(!fallbackHtml.includes('hidden=""'), 'AdContainer with fallback must remain visible');
  assert.ok(fallbackHtml.includes('Explore our tested buying guides'));

  // Verify ensureAdSenseScript works cleanly in SSR (no window) and never poisons existing <head> script
  assert.equal(await ensureAdSenseScript(), false);
  const originalWindow = (globalThis as { window?: unknown }).window;
  const originalDocument = (globalThis as { document?: unknown }).document;
  try {
    resetAdSenseScriptCacheForTests();
    const fakeScript = {
      dataset: {} as Record<string, string>,
      addEventListener: () => {},
      removeEventListener: () => {},
    };
    (globalThis as { window?: unknown }).window = {
      adsbygoogle: Object.assign([], { loaded: true }),
      setInterval: globalThis.setInterval.bind(globalThis),
      clearInterval: globalThis.clearInterval.bind(globalThis),
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
    };
    (globalThis as { document?: unknown }).document = {
      querySelector: () => fakeScript,
    };
    const resolved = await ensureAdSenseScript('ca-pub-5379808297296166');
    assert.equal(resolved, true);
    assert.notEqual(fakeScript.dataset.adsenseStatus, 'error');
  } finally {
    resetAdSenseScriptCacheForTests();
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = originalWindow;
    }
    if (originalDocument === undefined) {
      delete (globalThis as { document?: unknown }).document;
    } else {
      (globalThis as { document?: unknown }).document = originalDocument;
    }
  }
});

test('global dark mode config, pre-paint index.html init, SSR theme helpers, and Header toggle button are intact', () => {
  const indexCss = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf8');
  assert.ok(
    indexCss.includes('@custom-variant dark (&:where(.dark, .dark *));'),
    'src/index.css must configure Tailwind v4 class-based dark variant'
  );
  assert.ok(
    indexCss.includes('.dark {') && indexCss.includes('--theme-canvas'),
    'src/index.css must define .dark CSS custom properties for Tailwind theme colors'
  );

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.ok(
    indexHtml.includes(THEME_STORAGE_KEY) && indexHtml.includes("classList.toggle('dark'"),
    'index.html must initialize theme from localStorage before first paint'
  );
  assert.ok(
    indexHtml.includes('dark:bg-[#0B1117]') && indexHtml.includes('dark:text-[#F3F4F6]'),
    'index.html body must include dark canvas and text classes'
  );

  assert.equal(THEME_STORAGE_KEY, 'shoppingey-theme');
  assert.equal(getStoredTheme(), null);
  assert.equal(getSystemPreferredTheme(), 'light');
  assert.equal(resolveInitialTheme(), 'light');

  const headerHtml = renderToStaticMarkup(React.createElement(Header, { activePath: '/' }));
  assert.ok(
    headerHtml.includes('data-testid="theme-toggle"'),
    'Header must render accessible dark mode toggle button'
  );
  assert.ok(
    headerHtml.includes('aria-pressed="false"'),
    'Header dark mode toggle defaults to light mode in SSR'
  );
});

test('HomePage renders initial 9 reviews with scroll-to-load indicator instead of click toggle button', async () => {
  const { HomePage } = await import('../pages/HomePage');
  const homeHtml = renderToStaticMarkup(React.createElement(HomePage, {}));

  const featuredSectionStart = homeHtml.indexOf('id="featured-reviews"');
  const slot3Start = homeHtml.indexOf('data-ad-slot-number="3"');
  assert.ok(featuredSectionStart > 0 && slot3Start > featuredSectionStart);

  const featuredSectionHtml = homeHtml.slice(featuredSectionStart, slot3Start);
  const articleCount = (featuredSectionHtml.match(/<article\b/g) || []).length;
  assert.equal(articleCount, 9, 'HomePage must render initial batch of 9 featured review cards');
  assert.ok(
    !featuredSectionHtml.includes('Show All 96 Tested Reviews'),
    'HomePage must not require clicking a Show All button to see more articles'
  );
  assert.ok(
    featuredSectionHtml.includes(`Showing 9 of ${REVIEWS.length} tested reviews`),
    'HomePage must render scroll-to-load indicator below initial batch'
  );
});

test('ComparisonTable renders top 5 picks on CategoryPage and 4-model head-to-head table on ReviewPage', async () => {
  const { CategoryPage } = await import('../pages/CategoryPage');
  const { ReviewPage } = await import('../pages/ReviewPage');

  const catHtml = renderToStaticMarkup(React.createElement(CategoryPage, { slug: 'home-tech' }));
  const catTableStart = catHtml.indexOf('id="category-comparison"');
  const catTableEnd = catHtml.indexOf('</table>', catTableStart);
  assert.ok(catTableStart > 0 && catTableEnd > catTableStart, 'CategoryPage must render #category-comparison');
  const catTableSection = catHtml.slice(catTableStart, catTableEnd);
  assert.ok(catTableSection.includes('5 Models Compared'));
  assert.ok(catTableSection.includes('class="amazon-affiliate-button"'));
  assert.equal(containsStaticDollarPrice(catTableSection), false);

  const reviewHtml = renderToStaticMarkup(
    React.createElement(ReviewPage, { slug: REVIEWS[0].slug })
  );
  const revTableStart = reviewHtml.indexOf('id="head-to-head-comparison"');
  const revTableEnd = reviewHtml.indexOf('</table>', revTableStart);
  assert.ok(revTableStart > 0 && revTableEnd > revTableStart, 'ReviewPage must render #head-to-head-comparison');
  const revTableSection = reviewHtml.slice(revTableStart, revTableEnd);
  assert.ok(revTableSection.includes('4 Models Compared'));
  assert.ok(revTableSection.includes('Currently Viewing'));
  assert.ok(revTableSection.includes('class="amazon-affiliate-button"'));
  assert.equal(containsStaticDollarPrice(revTableSection), false);
});

test('Code-split REVIEW_SUMMARIES and dynamic categoryChunkLoaders match full REVIEWS catalog', async () => {
  const { REVIEW_SUMMARIES } = await import('../data/reviewsSummary.generated');
  const { loadCategoryReviews, getCachedCategoryReviews } = await import(
    '../data/categoryChunkLoaders'
  );
  const { resolveAmazonSearchQueryCore, searchReviews: searchCore } = await import('./catalogCore');

  assert.equal(REVIEW_SUMMARIES.length, REVIEWS.length);
  for (let i = 0; i < REVIEWS.length; i += 1) {
    assert.equal(REVIEW_SUMMARIES[i].slug, REVIEWS[i].slug);
    assert.equal(REVIEW_SUMMARIES[i].asin, REVIEWS[i].asin);
    assert.equal(REVIEW_SUMMARIES[i].categorySlug, REVIEWS[i].categorySlug);
    assert.equal(REVIEW_SUMMARIES[i].scoreOutOf10, REVIEWS[i].scoreOutOf10);
    assert.equal(
      resolveAmazonSearchQueryCore(REVIEWS[i].asin),
      resolveAmazonSearchQueryCore(REVIEWS[i].asin, REVIEWS[i].productName, REVIEWS),
      `AMAZON_SEARCH_QUERIES must resolve ${REVIEWS[i].asin} without loading full REVIEWS`
    );
  }

  // Search parity between lightweight summary index and full catalog
  for (const q of [
    'brushless drill',
    'air fryer',
    'brass',
    'doorbell',
    'body fat',
    'wifi',
    'water shutoff',
    'wireless hdmi',
    'composter',
    'blackout curtains',
    'thermal camera',
    'dump cart',
  ]) {
    const fullSlugs = searchReviews(REVIEWS, q, 'all').map((r) => r.slug);
    const summarySlugs = searchCore(REVIEW_SUMMARIES, q, 'all').map((r) => r.slug);
    assert.deepEqual(
      summarySlugs,
      fullSlugs,
      `Summary search results diverged from full REVIEWS for query "${q}"`
    );
  }

  // Dynamic category chunk loaders return all 22 reviews per category and populate sync cache
  for (const cat of CATEGORIES) {
    const loaded = await loadCategoryReviews(cat.slug);
    const expected = getReviewsByCategory(cat.slug, REVIEWS);
    assert.equal(loaded.length, 22, `Expected 22 loaded reviews in ${cat.slug}`);
    assert.deepEqual(
      loaded.map((r) => r.slug),
      expected.map((r) => r.slug),
      `Chunk loader slugs mismatch for ${cat.slug}`
    );
    assert.equal(getCachedCategoryReviews(cat.slug)?.length, 22);
  }
});

test('Core Web Vitals media pipeline: all 132 catalog assets have compact WebP 480w/800w variants, <picture> markup, lazy CategoryPage loading, and WebP LCP preload', async () => {
  const { ProductImage } = await import('../components/ProductImage');
  const { ComparisonTable } = await import('../components/ComparisonTable');
  const { HomePage } = await import('../pages/HomePage');
  const { CategoryPage } = await import('../pages/CategoryPage');
  const { ReviewPage } = await import('../pages/ReviewPage');
  const { buildAllSeoRoutes, renderRouteHtml } = await import('../../scripts/generate-seo');

  // Verify helper behavior across root, subpath, and external/SVG URLs
  const sampleVariants = getResponsiveImageVariants(
    '/src/assets/images/product_dual_basket_air_fryer_1795195713278.jpg',
    '/shoppingey/'
  );
  assert.deepEqual(sampleVariants, {
    fallbackSrc: '/shoppingey/src/assets/images/product_dual_basket_air_fryer_1795195713278.jpg',
    webp480: '/shoppingey/src/assets/images/product_dual_basket_air_fryer_1795195713278-480w.webp',
    webp800: '/shoppingey/src/assets/images/product_dual_basket_air_fryer_1795195713278-800w.webp',
    webpSrcSet:
      '/shoppingey/src/assets/images/product_dual_basket_air_fryer_1795195713278-480w.webp 480w, /shoppingey/src/assets/images/product_dual_basket_air_fryer_1795195713278-800w.webp 800w',
  });
  assert.equal(getResponsiveImageVariants('/favicon.svg'), null);
  assert.equal(getResponsiveImageVariants('https://g.top4top.io/p_390434fjf1.png'), null);

  // Verify every review & category image has 480w and 800w WebP files on disk smaller than originals
  const allAssetPaths = new Set([
    ...REVIEWS.map((r) => r.image),
    ...CATEGORIES.map((c) => c.featuredImage),
  ]);
  for (const relAsset of allAssetPaths) {
    const variants = getResponsiveImageVariants(relAsset, '/');
    assert.ok(variants, `Expected responsive WebP variants for ${relAsset}`);
    const origAbs = path.resolve(process.cwd(), relAsset.replace(/^\/+/, ''));
    const w480Abs = path.resolve(process.cwd(), variants.webp480.replace(/^\/+/, ''));
    const w800Abs = path.resolve(process.cwd(), variants.webp800.replace(/^\/+/, ''));

    assert.ok(fs.existsSync(origAbs), `Original missing: ${relAsset}`);
    assert.ok(fs.existsSync(w480Abs), `Missing 480w WebP: ${variants.webp480}`);
    assert.ok(fs.existsSync(w800Abs), `Missing 800w WebP: ${variants.webp800}`);

    const origBytes = fs.statSync(origAbs).size;
    const w480Bytes = fs.statSync(w480Abs).size;
    const w800Bytes = fs.statSync(w800Abs).size;
    assert.ok(w480Bytes > 1000 && w480Bytes < origBytes * 0.4, `Unexpected 480w size for ${relAsset}`);
    assert.ok(w800Bytes > 1000 && w800Bytes < origBytes * 0.5, `Unexpected 800w size for ${relAsset}`);
  }

  // Verify ProductImage & ComparisonTable emit <picture> + WebP <source>
  const heroImgHtml = renderToStaticMarkup(
    React.createElement(ProductImage, {
      src: REVIEWS[0].image,
      alt: REVIEWS[0].imageAlt,
      priority: true,
    })
  );
  assert.ok(heroImgHtml.includes('<picture class="contents"><source type="image/webp" srcSet="'));
  assert.ok(heroImgHtml.includes('-480w.webp 480w'));
  assert.ok(heroImgHtml.includes('-800w.webp 800w'));
  assert.ok(heroImgHtml.includes('loading="eager"'));
  assert.ok(heroImgHtml.includes('fetchPriority="high"'));

  const tableHtml = renderToStaticMarkup(
    React.createElement(ComparisonTable, {
      title: 'Top Picks',
      items: REVIEWS.slice(0, 4),
    })
  );
  assert.ok(tableHtml.includes('<picture class="contents"><source type="image/webp"'));
  assert.ok(tableHtml.includes('sizes="64px"'));

  // Verify HomePage & ReviewPage render WebP <picture> sources
  const homeHtml = renderToStaticMarkup(React.createElement(HomePage, {}));
  assert.ok(homeHtml.includes('<picture class="contents"><source type="image/webp"'));

  const reviewHtml = renderToStaticMarkup(
    React.createElement(ReviewPage, { slug: REVIEWS[0].slug })
  );
  assert.ok(reviewHtml.includes('<picture class="contents"><source type="image/webp"'));

  // Verify CategoryPage sets ONLY the first review card to eager/high priority and lazy-loads the remaining 21 cards
  const catHtml = renderToStaticMarkup(React.createElement(CategoryPage, { slug: 'home-tech' }));
  const eagerMatches = catHtml.match(/loading="eager"[^>]*fetchPriority="high"|fetchPriority="high"[^>]*loading="eager"/g) ?? [];
  assert.equal(
    eagerMatches.length,
    1,
    `CategoryPage must only mark the 1st product card as eager/high-priority LCP (found ${eagerMatches.length})`
  );

  // Verify pre-rendered HTML emits WebP LCP preload with imagesrcset while preserving JPEG/PNG og:image
  const indexTemplate = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const allRoutes = buildAllSeoRoutes();
  const homeRoute = allRoutes.find((r) => r.path === '/')!;
  const reviewRoute = allRoutes.find((r) => r.path === `/review/${REVIEWS[0].slug}`)!;

  for (const route of [homeRoute, reviewRoute]) {
    const html = renderRouteHtml(indexTemplate, route);
    const headHtml = html.slice(0, html.indexOf('</head>'));
    assert.ok(
      headHtml.includes('rel="preload" as="image" type="image/webp"'),
      `Route ${route.path} <head> must preload WebP LCP image`
    );
    assert.ok(
      headHtml.includes('imagesrcset="') && headHtml.includes('-800w.webp 800w"'),
      `Route ${route.path} preload must include responsive WebP imagesrcset`
    );
    assert.ok(
      headHtml.includes(`property="og:image" content="${route.image}"`),
      `Route ${route.path} og:image must remain standard raster format for social crawlers`
    );
  }
});

test('CategoryPage winner showcase renders 3 distinct Top Picks (Best Overall, Best Value, Premium Pick) and live price-tier counts', async () => {
  const { CategoryPage } = await import('../pages/CategoryPage');

  for (const cat of CATEGORIES) {
    const catReviews = getReviewsByCategory(cat.slug, REVIEWS);
    const winners = selectCategoryWinners(catReviews);
    assert.equal(winners.length, 3, `Expected 3 winners for ${cat.slug}`);
    assert.deepEqual(
      winners.map((w) => w.slot),
      ['overall', 'value', 'premium']
    );
    assert.equal(
      new Set(winners.map((w) => w.review.slug)).size,
      3,
      `All 3 winner picks in ${cat.slug} must be unique`
    );
    assert.equal(
      winners.find((w) => w.slot === 'value')?.review.priceTier,
      'Budget-Friendly',
      `Best Value winner in ${cat.slug} should select Budget-Friendly tier`
    );
    assert.equal(
      winners.find((w) => w.slot === 'premium')?.review.priceTier,
      'Premium',
      `Premium Pick in ${cat.slug} must select Premium tier`
    );

    const counts = getCategoryTierCounts(catReviews);
    assert.equal(counts.all, 22);
    assert.equal(counts['Budget-Friendly'] + counts['Mid-Range'] + counts.Premium, 22);

    const html = renderToStaticMarkup(React.createElement(CategoryPage, { slug: cat.slug }));
    const winnersStart = html.indexOf('id="category-winners"');
    const toolbarStart = html.indexOf('id="all-department-reviews"');
    assert.ok(
      winnersStart > 0 && toolbarStart > winnersStart,
      `CategoryPage ${cat.slug} must render #category-winners above filter toolbar`
    );
    const winnersSection = html.slice(winnersStart, toolbarStart);
    assert.ok(winnersSection.includes('Best Overall'));
    assert.ok(winnersSection.includes('Best Value'));
    assert.ok(winnersSection.includes('Premium Pick'));
    assert.ok(winnersSection.includes('class="amazon-affiliate-button"'));
    assert.equal(containsStaticDollarPrice(winnersSection), false);
    assert.ok(html.includes(`All Tiers (${counts.all})`));
    assert.ok(html.includes(`Budget-Friendly (${counts['Budget-Friendly']})`));
    assert.ok(html.includes(`Mid-Range (${counts['Mid-Range']})`));
    assert.ok(html.includes(`Premium (${counts.Premium})`));
  }
});

test('ReviewPage conversion & E-E-A-T UX: BuyerFitCard, scroll-spy TOC progress, and verified reviewer attribution card', async () => {
  const { ReviewPage } = await import('../pages/ReviewPage');

  for (const rev of REVIEWS.slice(0, 12)) {
    const fit = buildBuyerFitSummary(rev);
    assert.ok(fit.strongestMetricLabel.length > 0);
    assert.ok(fit.strongestMetricScore >= 7 && fit.strongestMetricScore <= 10);
    assert.ok(fit.buyIfPoints.length >= 2 && fit.buyIfPoints.length <= 3);
    assert.ok(fit.skipIfPoints.length >= 1 && fit.skipIfPoints.length <= 2);
    assert.equal(containsStaticDollarPrice(fit.buyIfPoints.join(' ')), false);
    assert.equal(containsStaticDollarPrice(fit.skipIfPoints.join(' ')), false);
  }

  const sampleReview = REVIEWS[0];
  const html = renderToStaticMarkup(React.createElement(ReviewPage, { slug: sampleReview.slug }));
  assert.ok(html.includes('id="buyer-fit"'), 'ReviewPage must render #buyer-fit decision card');
  assert.ok(html.includes('Buy It If'));
  assert.ok(html.includes('Skip It If'));
  assert.ok(html.includes('href="#head-to-head-comparison"'));
  assert.ok(html.includes('href="#buyer-fit"'), 'TOC must link to #buyer-fit');
  assert.ok(html.includes('aria-current="location"'), 'Desktop TOC must mark active section');
  assert.ok(html.includes('id="reviewed-by"'), 'ReviewPage must render #reviewed-by E-E-A-T attribution box');
  assert.ok(html.includes(sampleReview.author.name));
  assert.ok(html.includes('href="/how-we-review"'));
  assert.equal(containsStaticDollarPrice(html.slice(html.indexOf('id="buyer-fit"'), html.indexOf('id="review-body"'))), false);
});

test('Header instant search emits combobox ARIA, keyboard shortcut hint, and guaranteed-match buyer queries', () => {
  assert.equal(POPULAR_BUYER_QUERIES.length, 6);
  for (const popularQuery of POPULAR_BUYER_QUERIES) {
    assert.ok(popularQuery.trim().length > 0);
    const matches = searchReviews(REVIEWS, popularQuery, 'all');
    assert.ok(
      matches.length >= 1,
      `Popular buyer query "${popularQuery}" must match at least 1 product review`
    );
  }

  const headerHtml = renderToStaticMarkup(React.createElement(Header, { activePath: '/' }));
  assert.ok(headerHtml.includes('role="combobox"'));
  assert.ok(headerHtml.includes('aria-controls="header-search-listbox"'));
  assert.ok(headerHtml.includes('id="header-search-input"'));
  assert.ok(headerHtml.includes('>/</kbd>'), 'Desktop search bar should show "/" keyboard shortcut hint');
  assert.ok(headerHtml.includes('data-testid="theme-toggle"'));
});

test('HomePage search-first layout, Price Tier & Sort filters, and URL filter param sync work cleanly', async () => {
  const { HomePage } = await import('../pages/HomePage');

  assert.deepEqual(parseCatalogFilterParams('?tier=Budget-Friendly&sort=newest&dept=tools'), {
    tier: 'Budget-Friendly',
    sort: 'newest',
    dept: 'tools',
  });
  assert.deepEqual(parseCatalogFilterParams('?tier=invalid&sort=bogus&dept=nope'), {
    tier: 'all',
    sort: 'rating',
    dept: 'all',
  });
  assert.equal(
    buildUpdatedFilterSearch('?q=drill&tier=Budget-Friendly', { sort: 'price-asc' }),
    '?q=drill&tier=Budget-Friendly&sort=price-asc'
  );
  assert.equal(
    buildUpdatedFilterSearch('?q=drill&tier=Budget-Friendly', { tier: 'all' }),
    '?q=drill'
  );

  // Default HomePage keeps Price Tier + Sort controls and Hero CTA
  const homeHtml = renderToStaticMarkup(React.createElement(HomePage, {}));
  assert.ok(homeHtml.includes('Browse Top-Rated Picks'));
  assert.ok(homeHtml.includes('id="home-sort-select"'));
  assert.ok(homeHtml.includes('Budget-Friendly ('));
  assert.ok(homeHtml.includes('All Tiers (132)'));

  // Search-first mode places #featured-reviews above #browse-categories-heading
  const searchHtml = renderToStaticMarkup(React.createElement(HomePage, { initialQuery: 'drill' }));
  const searchFeaturedIdx = searchHtml.indexOf('id="featured-reviews"');
  const searchCategoriesIdx = searchHtml.indexOf('id="browse-categories-heading"');
  assert.ok(
    searchFeaturedIdx > 0 && searchCategoriesIdx > searchFeaturedIdx,
    'When initialQuery is set, #featured-reviews must render above Browse by Category'
  );
  assert.ok(searchHtml.includes('Search Results for'));
  assert.ok(searchHtml.includes('id="home-sort-select"'));

  // Zero-result search offers popular buyer recovery links
  const emptySearchHtml = renderToStaticMarkup(
    React.createElement(HomePage, { initialQuery: 'nonexistentproductxyz' })
  );
  assert.ok(emptySearchHtml.includes('/?q=Air%20Fryer'));
  assert.ok(emptySearchHtml.includes('View All Featured Reviews'));
});

test('E-E-A-T editorial author profiles, Person JSON-LD @id graph, scoring scale, and review author anchors stay aligned', async () => {
  const { LegalPages } = await import('../pages/LegalPages');
  const { ReviewPage } = await import('../pages/ReviewPage');
  const { buildAllSeoRoutes } = await import('../../scripts/generate-seo');

  const profiles = getEditorialTeamProfiles(REVIEWS, CATEGORIES);
  assert.ok(profiles.length >= 6);
  const totalAuthored = profiles.reduce((sum, p) => sum + p.reviewCount, 0);
  assert.equal(totalAuthored, REVIEWS.length, 'Editorial profiles must account for all 132 reviews');

  const personSchemas = buildAboutTeamJsonLd(REVIEWS, CATEGORIES);
  assert.equal(personSchemas.length, profiles.length);
  const personIds = new Set(personSchemas.map((s) => s['@id']));

  for (const rev of REVIEWS) {
    const revSchema = buildProductReviewJsonLd(rev, getCategoryBySlug(rev.categorySlug)) as {
      review: { author: { '@id': string } };
    };
    assert.ok(
      personIds.has(revSchema.review.author['@id']),
      `Review author @id ${revSchema.review.author['@id']} must match a Person schema on /about`
    );
  }

  const aboutHtml = renderToStaticMarkup(React.createElement(LegalPages, { page: 'about' }));
  assert.ok(aboutHtml.includes('id="editorial-team"'));
  assert.equal(containsStaticDollarPrice(aboutHtml), false);
  for (const profile of profiles) {
    assert.ok(
      aboutHtml.includes(`id="${profile.fragmentId}"`),
      `/about must render card with id="${profile.fragmentId}" for ${profile.name}`
    );
    assert.ok(aboutHtml.includes(profile.name));
  }

  const howHtml = renderToStaticMarkup(React.createElement(LegalPages, { page: 'how-we-review' }));
  assert.ok(howHtml.includes('9.0 – 10.0 · Top Pick'));
  assert.ok(howHtml.includes('href="/about#editorial-team"'));
  assert.equal(containsStaticDollarPrice(howHtml), false);
  for (const cat of CATEGORIES) {
    assert.ok(howHtml.includes(`href="/category/${cat.slug}"`));
  }

  const sampleReview = REVIEWS[0];
  const expectedFragment = getAuthorFragmentId(sampleReview.author.name);
  const reviewHtml = renderToStaticMarkup(React.createElement(ReviewPage, { slug: sampleReview.slug }));
  assert.ok(reviewHtml.includes(`href="/about#${expectedFragment}"`));

  const aboutRoute = buildAllSeoRoutes().find((r) => r.path === '/about');
  assert.ok(aboutRoute);
  const routePersonCount = aboutRoute.schemas.filter((s) => s['@type'] === 'Person').length;
  assert.equal(routePersonCount, profiles.length);
});

test('Interactive product shortlist comparison helpers and card/page CompareToggleButton work cleanly', async () => {
  const { MAX_COMPARE_ITEMS, resolveCompareWinnerSlug, sanitizeCompareSlugs } = await import('./compare');
  const { ReviewCard } = await import('../components/ReviewCard');
  const { CompareTray } = await import('../components/CompareTray');
  const { CategoryPage } = await import('../pages/CategoryPage');
  const { ReviewPage } = await import('../pages/ReviewPage');
  const { REVIEW_SUMMARIES } = await import('../data/reviewsSummary.generated');

  assert.equal(MAX_COMPARE_ITEMS, 4);
  const sanitized = sanitizeCompareSlugs([
    REVIEWS[0].slug,
    REVIEWS[0].slug,
    'invalid-slug',
    42,
    REVIEWS[1].slug,
    REVIEWS[2].slug,
    REVIEWS[3].slug,
    REVIEWS[4].slug,
  ]);
  assert.deepEqual(sanitized, [REVIEWS[0].slug, REVIEWS[1].slug, REVIEWS[2].slug, REVIEWS[3].slug]);

  assert.equal(resolveCompareWinnerSlug([REVIEW_SUMMARIES[0]]), null);
  const pair = REVIEW_SUMMARIES.slice(0, 3);
  const expectedWinner = [...pair].sort(
    (a, b) => b.scoreOutOf10 - a.scoreOutOf10 || b.rating - a.rating
  )[0].slug;
  assert.equal(resolveCompareWinnerSlug(pair), expectedWinner);

  const cardHtml = renderToStaticMarkup(React.createElement(ReviewCard, { review: REVIEW_SUMMARIES[0] }));
  assert.ok(cardHtml.includes(`data-compare-toggle="${REVIEW_SUMMARIES[0].slug}"`));
  assert.ok(cardHtml.includes('aria-pressed="false"'));

  const catHtml = renderToStaticMarkup(React.createElement(CategoryPage, { slug: 'home-tech' }));
  assert.ok(catHtml.includes('data-compare-toggle="'));

  const revHtml = renderToStaticMarkup(React.createElement(ReviewPage, { slug: REVIEWS[0].slug }));
  assert.ok(revHtml.includes(`data-compare-toggle="${REVIEWS[0].slug}"`));

  // Tray renders nothing when 0 products are pinned
  assert.equal(renderToStaticMarkup(React.createElement(CompareTray, { activePath: '/' })), '');
});

test('CategoryPage buying guides, FAQPage JSON-LD, pre-rendered schemas, and winner compare toggles render cleanly', async () => {
  const { CategoryPage } = await import('../pages/CategoryPage');
  const { buildAllSeoRoutes } = await import('../../scripts/generate-seo');

  const allRoutes = buildAllSeoRoutes();

  for (const cat of CATEGORIES) {
    const guide = getCategoryBuyingGuide(cat.slug);
    assert.ok(guide, `Expected buying guide for category ${cat.slug}`);
    assert.equal(guide.tips.length, 3, `Expected 3 buying tips for ${cat.slug}`);
    assert.equal(guide.faqs.length, 4, `Expected 4 buyer FAQs for ${cat.slug}`);
    assert.equal(
      containsStaticDollarPrice(
        `${guide.heading} ${guide.intro} ${guide.tips.map((t) => `${t.title} ${t.detail}`).join(' ')} ${guide.faqs.map((f) => `${f.question} ${f.answer}`).join(' ')}`
      ),
      false,
      `Category buying guide for ${cat.slug} must not contain static dollar prices`
    );

    const faqSchema = buildCategoryFaqJsonLd(cat) as Record<string, any>;
    assert.equal(faqSchema['@type'], 'FAQPage');
    assert.equal(faqSchema['@id'], `https://www.shoppingey.com/category/${cat.slug}#faq`);
    assert.equal(faqSchema.mainEntityOfPage['@id'], `https://www.shoppingey.com/category/${cat.slug}#webpage`);
    assert.equal(faqSchema.mainEntity.length, 4);

    const catHtml = renderToStaticMarkup(React.createElement(CategoryPage, { slug: cat.slug }));
    const decodedCatHtml = catHtml.replace(/&amp;/g, '&').replace(/&#x27;/g, "'");
    assert.ok(decodedCatHtml.includes('id="category-buying-guide"'));
    assert.ok(decodedCatHtml.includes('id="category-faqs"'));
    assert.ok(decodedCatHtml.includes(guide.heading));
    assert.ok(decodedCatHtml.includes(guide.faqs[0].question));

    const winnersStart = catHtml.indexOf('id="category-winners"');
    const toolbarStart = catHtml.indexOf('id="all-department-reviews"');
    const winnersHtml = catHtml.slice(winnersStart, toolbarStart);
    const compareToggleMatches = winnersHtml.match(/data-compare-toggle="/g) ?? [];
    assert.equal(
      compareToggleMatches.length,
      3,
      `Expected 3 Compare buttons inside CategoryWinnersGrid on ${cat.slug}`
    );

    const route = allRoutes.find((r) => r.path === `/category/${cat.slug}`);
    assert.ok(route);
    assert.equal(route.schemas.filter((s) => s['@type'] === 'FAQPage').length, 1);
  }
});

test('Router hash fragment splitting, intent prefetch filtering, and review category chunk preloading work cleanly', async () => {
  const { preloadClientRoute, resetPrefetchCacheForTests } = await import('./routePrefetch');
  const { getCachedCategoryReviews } = await import('../data/categoryChunkLoaders');

  assert.deepEqual(splitPathSearchHash('/about#marcus-vance'), {
    pathname: '/about',
    search: '',
    hash: '#marcus-vance',
  });
  assert.deepEqual(splitPathSearchHash('/?q=air+fryer#featured-reviews'), {
    pathname: '/',
    search: '?q=air+fryer',
    hash: '#featured-reviews',
  });
  assert.deepEqual(splitPathSearchHash('/category/tools'), {
    pathname: '/category/tools',
    search: '',
    hash: '',
  });

  assert.deepEqual(extractPrefetchTarget('/review/torqpro-20v-brushless-cordless-drill-kit'), {
    pathname: '/review/torqpro-20v-brushless-cordless-drill-kit',
    search: '',
  });
  assert.deepEqual(extractPrefetchTarget('/about#editorial-team'), {
    pathname: '/about',
    search: '',
  });
  assert.equal(extractPrefetchTarget('#featured-reviews'), null);
  assert.equal(extractPrefetchTarget('https://www.amazon.com/s?k=drill'), null);
  assert.equal(extractPrefetchTarget('mailto:contact@shoppingey.com'), null);

  resetPrefetchCacheForTests();
  const sampleReview = REVIEWS[0];
  await preloadClientRoute(`/review/${sampleReview.slug}`);
  const warmed = getCachedCategoryReviews(sampleReview.categorySlug);
  assert.ok(
    warmed && warmed.some((rev) => rev.slug === sampleReview.slug),
    'preloadClientRoute on a review route must warm its category review chunk in cache'
  );
});

test('Smart 404 product recovery helper, NotFoundPage suggestions, and Category Hub WebP LCP preloads work cleanly', async () => {
  const { REVIEW_SUMMARIES } = await import('../data/reviewsSummary.generated');
  const { NotFoundPage } = await import('../pages/NotFoundPage');
  const { buildAllSeoRoutes, renderRouteHtml } = await import('../../scripts/generate-seo');

  const drillRecovery = suggestReviewsForMissingPath(
    '/review/cordless-drill-kit-v2',
    REVIEW_SUMMARIES,
    3
  );
  assert.equal(drillRecovery.suggestions.length, 3);
  assert.ok(
    drillRecovery.suggestions[0].productName.toLowerCase().includes('drill'),
    'First 404 recovery suggestion for /review/cordless-drill-kit-v2 must be a drill review'
  );
  assert.ok(drillRecovery.extractedQuery.length > 0);
  assert.ok(
    searchReviews(REVIEW_SUMMARIES, drillRecovery.extractedQuery, 'all').length >= 1,
    'Extracted 404 search recovery query must match catalog reviews'
  );

  const emptyRecovery = suggestReviewsForMissingPath(
    '/review/zzzunknownxyz',
    REVIEW_SUMMARIES,
    3
  );
  assert.equal(emptyRecovery.suggestions.length, 0);
  assert.equal(emptyRecovery.extractedQuery, '');

  const airFryer404Html = renderToStaticMarkup(
    React.createElement(NotFoundPage, { path: '/review/air-fryer-pro' })
  );
  assert.ok(airFryer404Html.includes('data-testid="not-found-suggestions"'));
  assert.ok(airFryer404Html.includes('data-testid="not-found-search-recovery"'));
  assert.ok(airFryer404Html.includes('Air Fryer'));
  assert.equal(containsStaticDollarPrice(airFryer404Html), false);

  const blank404Html = renderToStaticMarkup(
    React.createElement(NotFoundPage, { path: '/review/zzzunknownxyz' })
  );
  assert.ok(!blank404Html.includes('data-testid="not-found-suggestions"'));
  assert.ok(!blank404Html.includes('data-testid="not-found-search-recovery"'));
  for (const cat of CATEGORIES) {
    assert.ok(blank404Html.includes(`href="/category/${cat.slug}"`));
  }

  const indexTemplate = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const seoRoutes = buildAllSeoRoutes();
  for (const cat of CATEGORIES) {
    const catRoute = seoRoutes.find((r) => r.path === `/category/${cat.slug}`);
    assert.ok(catRoute, `Missing SEO route for /category/${cat.slug}`);

    const winners = selectCategoryWinners(getReviewsByCategory(cat.slug, REVIEWS));
    const expectedVariants = getResponsiveImageVariants(winners[0].review.image, '/');
    assert.ok(expectedVariants);

    const renderedHtml = renderRouteHtml(indexTemplate, catRoute);
    assert.ok(
      renderedHtml.includes(
        `<link rel="preload" as="image" type="image/webp" href="${expectedVariants.webp800}"`
      ),
      `/category/${cat.slug} HTML must preload #1 Best Overall winner WebP LCP image`
    );
    assert.ok(renderedHtml.includes('imagesizes="(max-width: 768px) 92vw, 410px"'));
    assert.ok(renderedHtml.includes('data-lcp-preload="true"'));
  }
});

test('Technical SEO cleanup: zero remote affiliate button errors, no orphan screenshots, 6-dept metadata, and filter crawl controls', () => {
  assert.equal(
    fs.existsSync(path.resolve(process.cwd(), 'public/assets/aistudio/Screenshot_2026-12-06_155841_fa48f655.png')),
    false,
    'Orphan screenshot asset must be deleted from public/'
  );
  assert.ok(
    fs.existsSync(path.resolve(process.cwd(), 'public/buy-on-amazon.png')),
    'Local /buy-on-amazon.png asset must exist in public/'
  );

  const buttonSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/AmazonAffiliateButton.tsx'),
    'utf8'
  );
  assert.equal(
    buttonSource.includes('g.top4top.io'),
    false,
    'AmazonAffiliateButton must serve local /buy-on-amazon.png without requesting expired third-party hosts'
  );

  const metadata = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'metadata.json'), 'utf8')
  ) as { description: string };
  assert.ok(
    metadata.description.includes('Home Electronics'),
    'metadata.json description must include all 6 departments'
  );

  const robotsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf8');
  for (const rule of [
    'Disallow: /*?q=',
    'Disallow: /*?tier=',
    'Disallow: /*?sort=',
    'Disallow: /*?dept=',
    'Disallow: /*&tier=',
    'Disallow: /*&sort=',
    'Disallow: /*&dept=',
  ]) {
    assert.ok(robotsTxt.includes(rule), `robots.txt must include ${rule}`);
  }

  assert.equal(hasActiveCatalogFilters({}), false);
  assert.equal(
    resolveCatalogRobotsDirective({}),
    'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
  );
  assert.equal(resolveCatalogRobotsDirective({ query: 'air fryer' }), 'noindex, follow');
  assert.equal(resolveCatalogRobotsDirective({ tier: 'Budget-Friendly' }), 'noindex, follow');
  assert.equal(resolveCatalogRobotsDirective({ sort: 'newest' }), 'noindex, follow');
  assert.equal(resolveCatalogRobotsDirective({ dept: 'tools' }), 'noindex, follow');
});

test('Keyword-targeted buying sub-guides (/guide/<slug>): data integrity, JSON-LD, SSR, hub links, and WebP LCP preloads', async () => {
  const {
    BUYING_SUBGUIDES,
    buildBuyingGuideCollectionJsonLd,
    buildBuyingGuideFaqJsonLd,
    getBuyingSubGuideBySlug,
    getBuyingSubGuidesByCategory,
    getBuyingSubGuidesForReview,
    resolveSubGuideReviews,
  } = await import('./catalog');
  const { GuidePage } = await import('../pages/GuidePage');
  const { CategoryPage } = await import('../pages/CategoryPage');
  const { ReviewPageView } = await import('../pages/ReviewPageView');
  const { buildAllSeoRoutes, generateLlmsTxt, generateAiCatalogJson, renderRouteHtml } =
    await import('../../scripts/generate-seo');

  assert.equal(BUYING_SUBGUIDES.length, 12, 'Expected 12 buying sub-guides (2 per department)');
  assert.equal(
    new Set(BUYING_SUBGUIDES.map((g) => g.slug)).size,
    12,
    'Every buying sub-guide slug must be unique'
  );

  for (const cat of CATEGORIES) {
    const deptGuides = getBuyingSubGuidesByCategory(cat.slug);
    assert.equal(deptGuides.length, 2, `Expected 2 sub-guides in department ${cat.slug}`);
  }

  for (const guide of BUYING_SUBGUIDES) {
    assert.ok(
      guide.seoTitle.length >= 30 && guide.seoTitle.length <= 60,
      `Sub-guide ${guide.slug} seoTitle length (${guide.seoTitle.length}) must stay in 30-60 chars`
    );
    assert.ok(
      guide.metaDescription.length >= 120 && guide.metaDescription.length <= 160,
      `Sub-guide ${guide.slug} metaDescription length (${guide.metaDescription.length}) must stay in 120-160 chars`
    );
    assert.ok(guide.reviewSlugs.length >= 6, `Expected >= 6 reviews in guide ${guide.slug}`);

    const resolved = resolveSubGuideReviews(guide, REVIEWS);
    assert.equal(
      resolved.length,
      guide.reviewSlugs.length,
      `Every slug in ${guide.slug} must resolve cleanly against REVIEWS`
    );
    for (const item of resolved) {
      assert.equal(
        item.categorySlug,
        guide.categorySlug,
        `Review ${item.slug} inside guide ${guide.slug} must match department ${guide.categorySlug}`
      );
    }

    const joinedCopy = [
      guide.h1,
      guide.seoTitle,
      guide.metaDescription,
      guide.intro,
      ...guide.checklistTips.map((t) => `${t.title} ${t.detail}`),
      ...guide.faqs.map((f) => `${f.question} ${f.answer}`),
    ].join(' ');
    assert.equal(
      containsStaticDollarPrice(joinedCopy),
      false,
      `Buying sub-guide ${guide.slug} must never contain static $ price quotes`
    );

    const cat = getCategoryBySlug(guide.categorySlug);
    const colLd = buildBuyingGuideCollectionJsonLd(guide, cat, resolved) as Record<string, any>;
    assert.equal(colLd['@type'], 'CollectionPage');
    assert.equal(colLd.mainEntity.numberOfItems, resolved.length);

    const faqLd = buildBuyingGuideFaqJsonLd(guide) as Record<string, any>;
    assert.equal(faqLd['@type'], 'FAQPage');
    assert.equal(faqLd.mainEntity.length, guide.faqs.length);
  }

  assert.deepEqual(parsePathname('/guide/coffee-espresso-and-pour-over-gear'), {
    type: 'guide',
    slug: 'coffee-espresso-and-pour-over-gear',
  });

  const sampleGuide = getBuyingSubGuideBySlug('smart-home-security-cameras-and-locks');
  assert.ok(sampleGuide);
  const guideHtml = renderToStaticMarkup(
    React.createElement(GuidePage, { slug: sampleGuide.slug })
  );
  assert.ok(guideHtml.replace(/&amp;/g, '&').includes(sampleGuide.h1));
  assert.ok(guideHtml.includes('id="guide-comparison"'));
  assert.ok(guideHtml.includes('id="guide-checklist"'));
  assert.ok(guideHtml.includes('id="guide-faqs"'));
  assert.equal(containsStaticDollarPrice(guideHtml), false);

  const catHtml = renderToStaticMarkup(
    React.createElement(CategoryPage, { slug: 'home-tech' })
  );
  assert.ok(catHtml.includes('data-testid="category-subguides"'));
  assert.ok(catHtml.includes('/guide/smart-home-security-cameras-and-locks'));
  assert.ok(catHtml.includes('/guide/smart-home-air-water-and-automation'));

  const targetReview = REVIEWS.find(
    (r) => r.slug === 'auravision-2k-smart-wifi-video-doorbell'
  );
  assert.ok(targetReview);
  assert.equal(getBuyingSubGuidesForReview(targetReview.slug).length >= 1, true);
  const reviewHtml = renderToStaticMarkup(
    React.createElement(ReviewPageView, {
      review: targetReview,
      sameCategoryReviews: getReviewsByCategory(targetReview.categorySlug),
      allCatalogSummaries: REVIEWS,
    })
  );
  assert.ok(reviewHtml.includes('data-testid="review-subguide-links"'));
  assert.ok(reviewHtml.includes('/guide/smart-home-security-cameras-and-locks'));

  const indexTemplate = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const guideRoute = buildAllSeoRoutes().find(
    (r) => r.path === `/guide/${sampleGuide.slug}`
  );
  assert.ok(guideRoute);
  assert.ok(guideRoute.lcpImage);
  const expectedVariants = getResponsiveImageVariants(guideRoute.lcpImage, '/');
  assert.ok(expectedVariants);
  const prerenderedGuideHtml = renderRouteHtml(indexTemplate, guideRoute);
  assert.ok(
    prerenderedGuideHtml.includes(
      `<link rel="preload" as="image" type="image/webp" href="${expectedVariants.webp800}"`
    )
  );

  const llmsTxt = generateLlmsTxt();
  const aiCatalog = JSON.parse(generateAiCatalogJson());
  assert.equal(aiCatalog.buyingGuides.length, 12);
  for (const guide of BUYING_SUBGUIDES) {
    assert.ok(llmsTxt.includes(`https://www.shoppingey.com/guide/${guide.slug}`));
  }
});

test('Structured Lab Test Benchmarks: cohort ranking, delta accuracy, verified telemetry, speakable schema, and ReviewPage SSR across all 132 reviews', async () => {
  const { buildLabBenchmarkSummary, buildProductReviewJsonLd } = await import('./catalog');
  const { LabBenchmarkCard } = await import('../components/LabBenchmarkCard');
  const { ReviewPage } = await import('../pages/ReviewPage');

  for (const review of REVIEWS) {
    const deptReviews = getReviewsByCategory(review.categorySlug);
    const cat = getCategoryBySlug(review.categorySlug);
    const bench = buildLabBenchmarkSummary(review, deptReviews, cat);

    assert.equal(bench.departmentTotal, deptReviews.length);
    assert.ok(
      bench.departmentRank >= 1 && bench.departmentRank <= bench.departmentTotal,
      `Invalid department rank for ${review.slug}`
    );
    assert.equal(bench.criteriaBenchmarks.length, 5);
    assert.ok(
      bench.measuredObservations.length >= 2,
      `Expected >= 2 measured telemetry observations for ${review.slug}`
    );

    const benchText = [
      bench.protocolTitle,
      bench.protocolFocus,
      ...bench.measuredObservations.map((o) => `${o.source} ${o.metric}`),
    ].join(' ');
    assert.equal(
      containsStaticDollarPrice(benchText),
      false,
      `Lab benchmark text must never contain static $ prices for ${review.slug}`
    );
  }

  const flagship = REVIEWS[0];
  const flagshipCat = getCategoryBySlug(flagship.categorySlug);
  const flagshipDeptReviews = getReviewsByCategory(flagship.categorySlug);

  const cardHtml = renderToStaticMarkup(
    React.createElement(LabBenchmarkCard, {
      review: flagship,
      sameCategoryReviews: flagshipDeptReviews,
      category: flagshipCat,
    })
  );
  assert.ok(cardHtml.includes('id="lab-benchmarks"'));
  assert.ok(cardHtml.includes('Verified Hardware Telemetry'));
  assert.ok(cardHtml.includes('Test Criterion'));
  assert.equal(containsStaticDollarPrice(cardHtml), false);

  const reviewHtml = renderToStaticMarkup(
    React.createElement(ReviewPage, { slug: flagship.slug })
  );
  assert.ok(reviewHtml.includes('id="lab-benchmarks"'));
  assert.ok(reviewHtml.includes('href="#lab-benchmarks"'));
  assert.equal(containsStaticDollarPrice(reviewHtml), false);

  const schema = buildProductReviewJsonLd(flagship, flagshipCat) as Record<string, any>;
  assert.ok(
    schema.mainEntityOfPage.speakable.cssSelector.includes('#lab-benchmarks'),
    'Product Review speakable JSON-LD must target #lab-benchmarks'
  );
});

test('Head-to-Head Versus Guides & Best-For use-case labels: 12 valid pairs, SSR rendering, cross-links, WebP preloads, and feeds', async () => {
  const {
    VERSUS_COMPARISONS,
    buildVersusPageJsonLd,
    buildVersusFaqJsonLd,
    getVersusComparisonBySlug,
    getVersusComparisonsByCategory,
    getVersusComparisonsForReview,
    resolveBestForLabel,
  } = await import('./catalog');
  const { VersusPage } = await import('../pages/VersusPage');
  const { CategoryPage } = await import('../pages/CategoryPage');
  const { GuidePage } = await import('../pages/GuidePage');
  const { ReviewPageView } = await import('../pages/ReviewPageView');
  const { ReviewCard } = await import('../components/ReviewCard');
  const { buildAllSeoRoutes, generateLlmsTxt, generateAiCatalogJson, renderRouteHtml } =
    await import('../../scripts/generate-seo');

  for (const rev of REVIEWS) {
    const label = resolveBestForLabel(rev);
    assert.ok(
      label.startsWith('Best '),
      `Expected "Best ..." label for ${rev.slug}, received "${label}"`
    );
    assert.equal(containsStaticDollarPrice(label), false);
  }

  assert.equal(VERSUS_COMPARISONS.length, 12, 'Expected 12 versus guides (2 per department)');
  assert.equal(
    new Set(VERSUS_COMPARISONS.map((v) => v.slug)).size,
    12,
    'Every versus guide slug must be unique'
  );

  for (const cat of CATEGORIES) {
    assert.equal(
      getVersusComparisonsByCategory(cat.slug).length,
      2,
      `Expected 2 versus comparisons in ${cat.slug}`
    );
  }

  for (const vsItem of VERSUS_COMPARISONS) {
    assert.ok(
      vsItem.seoTitle.length >= 30 && vsItem.seoTitle.length <= 60,
      `Versus ${vsItem.slug} seoTitle length (${vsItem.seoTitle.length}) outside 30-60 chars`
    );
    assert.ok(
      vsItem.metaDescription.length >= 120 && vsItem.metaDescription.length <= 160,
      `Versus ${vsItem.slug} metaDescription length (${vsItem.metaDescription.length}) outside 120-160 chars`
    );
    const prodA = REVIEWS.find((r) => r.slug === vsItem.productASlug);
    const prodB = REVIEWS.find((r) => r.slug === vsItem.productBSlug);
    assert.ok(prodA && prodB, `Missing product slugs for ${vsItem.slug}`);
    assert.equal(prodA.categorySlug, vsItem.categorySlug);
    assert.equal(prodB.categorySlug, vsItem.categorySlug);
    assert.notEqual(prodA.slug, prodB.slug);

    const vsCopy = [
      vsItem.h1,
      vsItem.seoTitle,
      vsItem.metaDescription,
      vsItem.verdictSummary,
      vsItem.winnerReason,
      ...vsItem.chooseAIf,
      ...vsItem.chooseBIf,
      ...vsItem.faqs.map((f) => `${f.question} ${f.answer}`),
    ].join(' ');
    assert.equal(containsStaticDollarPrice(vsCopy), false);

    const cat = getCategoryBySlug(vsItem.categorySlug);
    const colLd = buildVersusPageJsonLd(vsItem, cat, prodA, prodB) as Record<string, any>;
    assert.equal(colLd['@type'], 'CollectionPage');
    assert.equal(colLd.mainEntity.numberOfItems, 2);

    const faqLd = buildVersusFaqJsonLd(vsItem) as Record<string, any>;
    assert.equal(faqLd['@type'], 'FAQPage');
    assert.equal(faqLd.mainEntity.length, vsItem.faqs.length);
  }

  assert.deepEqual(parsePathname('/vs/aerovanc-dual-air-fryer-vs-crispbake-toaster-oven'), {
    type: 'versus',
    slug: 'aerovanc-dual-air-fryer-vs-crispbake-toaster-oven',
  });

  const sampleVs = getVersusComparisonBySlug('aerovanc-dual-air-fryer-vs-crispbake-toaster-oven');
  assert.ok(sampleVs);
  const vsHtml = renderToStaticMarkup(React.createElement(VersusPage, { slug: sampleVs.slug }));
  assert.ok(vsHtml.replace(/&amp;/g, '&').includes(sampleVs.h1));
  assert.ok(vsHtml.includes('id="versus-verdict"'));
  assert.ok(vsHtml.includes('id="score-duel"'));
  assert.ok(vsHtml.includes('id="spec-comparison"'));
  assert.ok(vsHtml.includes('id="versus-decision"'));
  assert.ok(vsHtml.includes('id="versus-faqs"'));
  assert.equal(containsStaticDollarPrice(vsHtml), false);

  const kitchenCatHtml = renderToStaticMarkup(
    React.createElement(CategoryPage, { slug: 'home-kitchen' })
  );
  assert.ok(kitchenCatHtml.includes('data-testid="category-versus"'));
  assert.ok(kitchenCatHtml.includes('/vs/aerovanc-dual-air-fryer-vs-crispbake-toaster-oven'));

  const kitchenGuideHtml = renderToStaticMarkup(
    React.createElement(GuidePage, { slug: 'coffee-espresso-and-pour-over-gear' })
  );
  assert.ok(kitchenGuideHtml.includes('data-testid="guide-versus-links"'));
  assert.ok(kitchenGuideHtml.includes('/vs/cremapro-espresso-machine-vs-steepcraft-coffee-maker'));

  const fryerReview = REVIEWS.find((r) => r.slug === 'aerovanc-crispduo-8qt-dual-basket-air-fryer');
  assert.ok(fryerReview);
  assert.equal(getVersusComparisonsForReview(fryerReview.slug).length, 1);
  const fryerReviewHtml = renderToStaticMarkup(
    React.createElement(ReviewPageView, {
      review: fryerReview,
      sameCategoryReviews: getReviewsByCategory(fryerReview.categorySlug),
      allCatalogSummaries: REVIEWS,
    })
  );
  assert.ok(fryerReviewHtml.includes('data-testid="review-versus-links"'));
  assert.ok(fryerReviewHtml.includes('/vs/aerovanc-dual-air-fryer-vs-crispbake-toaster-oven'));
  assert.ok(fryerReviewHtml.includes(resolveBestForLabel(fryerReview).replace(/&/g, '&amp;')));

  const cardHtml = renderToStaticMarkup(React.createElement(ReviewCard, { review: fryerReview }));
  assert.ok(cardHtml.includes(resolveBestForLabel(fryerReview).replace(/&/g, '&amp;')));

  const indexTemplate = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const vsRoute = buildAllSeoRoutes().find((r) => r.path === `/vs/${sampleVs.slug}`);
  assert.ok(vsRoute && vsRoute.lcpImage);
  const webpVariants = getResponsiveImageVariants(vsRoute.lcpImage, '/');
  assert.ok(webpVariants);
  const prerenderedVsHtml = renderRouteHtml(indexTemplate, vsRoute);
  assert.ok(
    prerenderedVsHtml.includes(
      `<link rel="preload" as="image" type="image/webp" href="${webpVariants.webp800}"`
    )
  );

  const llmsTxt = generateLlmsTxt();
  const aiCatalog = JSON.parse(generateAiCatalogJson());
  assert.equal(aiCatalog.versusComparisons.length, 12);
  for (const vsItem of VERSUS_COMPARISONS) {
    assert.ok(llmsTxt.includes(`https://www.shoppingey.com/vs/${vsItem.slug}`));
  }
});

test('Homepage Depth-1 Guides & Versus Hub, CollectionPage significantLink JSON-LD, Header/Footer links, and RSS 2.0 XML feed', async () => {
  const { HomePage } = await import('../pages/HomePage');
  const { Footer } = await import('../components/Footer');
  const { BUYING_SUBGUIDES, VERSUS_COMPARISONS, buildHomePageJsonLd } = await import('./catalog');
  const { generateRssXml } = await import('../../scripts/generate-seo');

  const homeHtml = renderToStaticMarkup(React.createElement(HomePage, {}));
  assert.ok(homeHtml.includes('id="guides-and-matchups"'));
  assert.ok(homeHtml.includes('data-testid="home-buying-guides"'));
  assert.ok(homeHtml.includes('data-testid="home-versus-guides"'));
  for (const guide of BUYING_SUBGUIDES) {
    assert.ok(
      homeHtml.includes(`/guide/${guide.slug}`),
      `Homepage must link directly to buying guide /guide/${guide.slug}`
    );
  }
  for (const vsItem of VERSUS_COMPARISONS) {
    assert.ok(
      homeHtml.includes(`/vs/${vsItem.slug}`),
      `Homepage must link directly to versus guide /vs/${vsItem.slug}`
    );
  }
  assert.equal(containsStaticDollarPrice(homeHtml), false);

  const homeLd = buildHomePageJsonLd() as Record<string, any>[];
  assert.equal(homeLd[0]['@type'], 'CollectionPage');
  assert.equal(
    homeLd[0].significantLink.length,
    BUYING_SUBGUIDES.length + VERSUS_COMPARISONS.length,
    'Homepage CollectionPage significantLink must reference all 24 buying guides and versus duels'
  );

  const headerHtml = renderToStaticMarkup(React.createElement(Header, { activePath: '/' }));
  assert.ok(headerHtml.includes('/#guides-and-matchups'), 'Header must link to homepage guides hub');

  const footerHtml = renderToStaticMarkup(React.createElement(Footer));
  assert.ok(footerHtml.includes('/rss.xml'), 'Footer must include RSS Feed discovery link');

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.ok(
    indexHtml.includes('type="application/rss+xml"') &&
      indexHtml.includes('https://www.shoppingey.com/rss.xml'),
    'index.html must include RSS autodiscovery link tag'
  );

  const rssXml = generateRssXml();
  assert.ok(rssXml.includes('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">'));
  assert.ok(rssXml.includes('href="https://www.shoppingey.com/rss.xml" rel="self"'));
  const rssItems = rssXml.match(/<item>/g) ?? [];
  assert.equal(
    rssItems.length,
    60,
    'RSS feed must emit 60 recent items (12 guides + 12 versus + 36 newest reviews)'
  );
  for (const guide of BUYING_SUBGUIDES) {
    assert.ok(rssXml.includes(`https://www.shoppingey.com/guide/${guide.slug}`));
  }
  for (const vsItem of VERSUS_COMPARISONS) {
    assert.ok(rssXml.includes(`https://www.shoppingey.com/vs/${vsItem.slug}`));
  }
  assert.equal(containsStaticDollarPrice(rssXml), false, 'RSS feed must never quote static $ prices');
});





