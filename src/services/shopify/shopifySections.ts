import { ENV } from '../../config/env';
import {
  BRAND_CONFIG,
  CollectionShortcut,
  HeroSlideConfig,
} from '../../config/brandConfig';

export interface LiveHeroSlide extends HeroSlideConfig {
  ctaUrl: string;
  signatureScript?: string;
  signatureSub?: string;
}

export interface LiveHeaderNavItem {
  title: string;
  handle: string;
  label: string;
  url: string;
  icon: string;
  isStory?: boolean;
  isDeals?: boolean;
}

export interface LiveFooterColumnLink {
  label: string;
  url: string;
  icon?: string;
}

export interface LiveFooterColumn {
  heading: string;
  links: LiveFooterColumnLink[];
}

export interface LiveFooterConfig {
  logoUrl: string;
  backgroundUrl: string;
  columns: LiveFooterColumn[];
  legalText: string;
  tagline: string;
}

export interface HeroDynamicSection {
  type: 'hero';
  id: string;
  slides: LiveHeroSlide[];
  intervalSeconds: number;
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  buttonBgColor?: string;
  buttonTextColor?: string;
}

export interface CollectionsDynamicSection {
  type: 'collections';
  id: string;
  anchor?: string;
  eyebrow: string;
  items: CollectionShortcut[];
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
}

export interface StoryDynamicSection {
  type: 'story';
  id: string;
  anchor?: string;
  eyebrow: string;
  headline: string;
  body: string;
  ctaText: string;
  ctaUrl: string;
  imageUrl: string;
  caption: string;
  parchmentBackgroundUrl: string;
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  photoAngleDeg?: number;
}

export interface GatheringDynamicSection {
  type: 'gathering';
  id: string;
  anchor?: string;
  headline: string;
  body: string;
  ctaText: string;
  ctaUrl: string;
  imageUrl: string;
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  buttonBgColor?: string;
  buttonTextColor?: string;
}

export interface NewArrivalsDynamicSection {
  type: 'new-arrivals';
  id: string;
  anchor?: string;
  eyebrow: string;
  heading: string;
  ctaText: string;
  ctaUrl: string;
  collectionHandle: string;
  productHandles: string[];
  woodBackgroundUrl: string;
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
}

export interface StoreDynamicSection {
  type: 'store';
  id: string;
  anchor?: string;
  eyebrow: string;
  headlineMain: string;
  headlineAccent: string;
  body: string;
  location: string;
  hoursLines: string[];
  phone: string;
  phoneDial: string;
  ctaText: string;
  ctaUrl: string;
  woodBackgroundUrl: string;
  imageUrl: string;
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  buttonBgColor?: string;
  buttonTextColor?: string;
}

export interface NewsletterDynamicSection {
  type: 'newsletter';
  id: string;
  anchor?: string;
  heading: string;
  body: string;
  placeholder: string;
  buttonText: string;
  backgroundUrl: string;
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  buttonBgColor?: string;
  buttonTextColor?: string;
}

export interface GenericDynamicSection {
  type: 'generic';
  id: string;
  anchor?: string;
  eyebrow?: string;
  heading?: string;
  body?: string;
  imageUrl?: string;
  ctaText?: string;
  ctaUrl?: string;
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  buttonBgColor?: string;
  buttonTextColor?: string;
}

export type DynamicHomeSection =
  | HeroDynamicSection
  | CollectionsDynamicSection
  | StoryDynamicSection
  | GatheringDynamicSection
  | NewArrivalsDynamicSection
  | StoreDynamicSection
  | NewsletterDynamicSection
  | GenericDynamicSection;

export interface StorefrontSnapshot {
  source: 'live' | 'fallback';
  fetchedAt: number;
  logoUrl: string;
  navItems: LiveHeaderNavItem[];
  sections: DynamicHomeSection[];
  footer: LiveFooterConfig;
}

export type ResolvedShopifyLink =
  | { kind: 'collection'; handle: string; title: string }
  | { kind: 'product'; handle: string }
  | { kind: 'anchor'; anchor: 'story' | 'store' | 'newsletter' | 'collections' }
  | { kind: 'external'; url: string };

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  apos: "'",
  quot: '"',
  lt: '<',
  gt: '>',
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  copy: '©',
  reg: '®',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
  hellip: '…',
};

export function decodeHtmlEntities(input: string): string {
  if (!input) return '';
  return input
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&([a-z]+);/gi, (full, name) => NAMED_ENTITIES[name.toLowerCase()] ?? full);
}

export function normalizeShopifyUrl(raw?: string | null): string {
  if (!raw) return '';
  const cleaned = decodeHtmlEntities(raw).trim();
  if (!cleaned) return '';
  if (cleaned.startsWith('//')) {
    return `https:${cleaned}`;
  }
  return cleaned;
}

function stripTagsPreserveLines(html: string): string {
  if (!html) return '';
  const withoutSvg = html.replace(/<svg[\s\S]*?<\/svg>/gi, ' ');
  const withBreaks = withoutSvg
    .replace(/<br\s*\/?>\s*/gi, '\n')
    .replace(/<\/?(p|div|li)[^>]*>/gi, '\n');
  const textOnly = withBreaks.replace(/<[^>]+>/g, '');
  const decoded = decodeHtmlEntities(textOnly);
  return decoded
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
    .trim();
}

function stripTagsSingleLine(html: string): string {
  return stripTagsPreserveLines(html).replace(/\s*\n+\s*/g, ' ').trim();
}

function extractCssVar(html: string, varName: string): string | undefined {
  const escaped = varName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = html.match(new RegExp(`${escaped}\\s*:\\s*([^;"]+)`));
  return match ? decodeHtmlEntities(match[1]).trim() : undefined;
}

function extractFirstAttr(html: string, attr: string): string | undefined {
  const match = html.match(new RegExp(`${attr}\\s*=\\s*["']([^"']+)["']`, 'i'));
  return match ? decodeHtmlEntities(match[1]).trim() : undefined;
}

function extractImgSrc(tagOrHtml: string): string {
  const srcMatch =
    tagOrHtml.match(/\bsrc\s*=\s*["']([^"']+)["']/i) ||
    tagOrHtml.match(/\bdata-src\s*=\s*["']([^"']+)["']/i);
  return normalizeShopifyUrl(srcMatch?.[1]);
}

function extractBlocksByClass(html: string, classSubstring: string): string[] {
  const results: string[] = [];
  const tokenRegex = new RegExp(
    `<([a-z0-9-]+)([^>]*class\\s*=\\s*["'][^"']*\\b${classSubstring}\\b[^"']*["'][^>]*)>`,
    'gi'
  );
  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(html)) !== null) {
    const tag = match[1].toLowerCase();
    const startIdx = match.index;
    const combined = new RegExp(`</?${tag}(?:\\s[^>]*)?>`, 'gi');
    combined.lastIndex = startIdx;
    let depth = 0;
    let endIdx = html.length;
    let tagMatch: RegExpExecArray | null;
    while ((tagMatch = combined.exec(html)) !== null) {
      const token = tagMatch[0];
      if (token.startsWith('</')) {
        depth -= 1;
        if (depth <= 0) {
          endIdx = tagMatch.index + token.length;
          break;
        }
      } else if (!token.endsWith('/>')) {
        depth += 1;
      }
    }
    results.push(html.slice(startIdx, endIdx));
    tokenRegex.lastIndex = endIdx;
  }
  return results;
}

function extractTopLevelShopifySections(
  html: string
): Array<{ id: string; className: string; innerHtml: string }> {
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const scope = mainMatch ? mainMatch[1] : html;
  const sections: Array<{ id: string; className: string; innerHtml: string }> = [];

  const startRegex = /<section\b([^>]*\bid\s*=\s*["'](shopify-section-[^"']+)["'][^>]*)>/gi;
  let match: RegExpExecArray | null;
  while ((match = startRegex.exec(scope)) !== null) {
    const attrs = match[1];
    const id = match[2];
    const classMatch = attrs.match(/\bclass\s*=\s*["']([^"']*)["']/i);
    const className = classMatch ? classMatch[1] : '';

    const tagScanner = /<\/?section(?:\s[^>]*)?>/gi;
    tagScanner.lastIndex = match.index;
    let depth = 0;
    let closeEnd = scope.length;
    let contentEnd = scope.length;
    let scanMatch: RegExpExecArray | null;
    while ((scanMatch = tagScanner.exec(scope)) !== null) {
      if (scanMatch[0].startsWith('</')) {
        depth -= 1;
        if (depth <= 0) {
          contentEnd = scanMatch.index;
          closeEnd = scanMatch.index + scanMatch[0].length;
          break;
        }
      } else {
        depth += 1;
      }
    }

    const innerHtml = scope.slice(match.index + match[0].length, contentEnd);
    sections.push({ id, className, innerHtml });
    startRegex.lastIndex = closeEnd;
  }

  return sections;
}

function parseAnchorHandle(url: string): { handle: string; title: string } {
  const cleanUrl = normalizeShopifyUrl(url);
  const colMatch = cleanUrl.match(/\/collections\/([a-z0-9_-]+)/i);
  if (colMatch) {
    const handle = colMatch[1].toLowerCase();
    const labelMap: Record<string, string> = {
      all: 'All products',
      wine: 'Wine',
      spirits: 'Spirits',
      beer: 'Beer',
      'ready-to-drink': 'Ready to drink',
      gifts: 'Gifts',
      deals: 'Deals',
    };
    return {
      handle,
      title:
        labelMap[handle] ||
        handle
          .split('-')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' '),
    };
  }
  return { handle: 'all', title: 'All products' };
}

export function resolveShopifyHref(href?: string | null): ResolvedShopifyLink {
  const url = normalizeShopifyUrl(href);
  if (!url) {
    return { kind: 'collection', handle: 'all', title: 'All products' };
  }

  const anchorMatch = url.match(/#bottle-(story|store|newsletter|collections)\b/i);
  if (anchorMatch) {
    return {
      kind: 'anchor',
      anchor: anchorMatch[1].toLowerCase() as 'story' | 'store' | 'newsletter' | 'collections',
    };
  }

  const productMatch = url.match(/\/products\/([a-z0-9_-]+)/i);
  if (productMatch) {
    return { kind: 'product', handle: productMatch[1].toLowerCase() };
  }

  if (/\/collections\//i.test(url)) {
    const { handle, title } = parseAnchorHandle(url);
    return { kind: 'collection', handle, title };
  }

  if (url === '/' || /\/#/.test(url)) {
    return { kind: 'anchor', anchor: 'collections' };
  }

  return { kind: 'external', url };
}

function parseHeroSection(id: string, html: string): HeroDynamicSection {
  const slideBlocks = extractBlocksByClass(html, 'bs-hero__slide');
  const intervalAttr = extractFirstAttr(html, 'data-interval');
  const intervalSeconds = Math.max(3, Number(intervalAttr) || 5);

  const slides: LiveHeroSlide[] = slideBlocks.map((slideHtml, index) => {
    const mobileBlock = extractBlocksByClass(slideHtml, 'bs-hero__mobile')[0] || '';
    const desktopBlock = extractBlocksByClass(slideHtml, 'bs-hero__desktop')[0] || '';
    const imageUrl =
      extractImgSrc(mobileBlock) ||
      extractImgSrc(desktopBlock) ||
      extractImgSrc(slideHtml) ||
      BRAND_CONFIG.heroSlides[index]?.imageUrl ||
      BRAND_CONFIG.heroSlides[0].imageUrl;

    const eyebrowHtml = slideHtml.match(/<p[^>]*class="[^"]*bs-eyebrow[^"]*"[^>]*>([\s\S]*?)<\/p>/i)?.[1] || '';
    const eyebrowText = stripTagsPreserveLines(eyebrowHtml).toUpperCase();

    const headingHtml =
      slideHtml.match(/<h[12][^>]*class="[^"]*bs-hero__heading[^"]*"[^>]*>([\s\S]*?)<\/h[12]>/i)?.[1] || '';
    const subheadingHtml =
      slideHtml.match(/<[^>]*class="[^"]*bs-hero__subheading[^"]*"[^>]*>([\s\S]*?)<\/[^>]+>/i)?.[1] || '';
    const descHtml = extractBlocksByClass(slideHtml, 'bs-hero__description')[0] || '';

    const solidBtnMatch = slideHtml.match(
      /<a[^>]*class="[^"]*bs-button--solid[^"]*"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i
    );
    const anyBtnMatch =
      solidBtnMatch ||
      slideHtml.match(/<a[^>]*class="[^"]*bs-button[^"]*"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i);

    const ctaUrl = normalizeShopifyUrl(anyBtnMatch?.[1]) || '/collections/all';
    const ctaText = stripTagsSingleLine(anyBtnMatch?.[2] || '').toUpperCase() || 'SHOP NOW';
    const target = parseAnchorHandle(ctaUrl);

    const sigBlock = extractBlocksByClass(slideHtml, 'bs-hero__signature')[0] || '';
    const sigScript = stripTagsPreserveLines(
      sigBlock.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] || ''
    );
    const sigSub = stripTagsSingleLine(
      sigBlock.match(/<small[^>]*>([\s\S]*?)<\/small>/i)?.[1] || ''
    ).toUpperCase();

    const ariaLabel = extractFirstAttr(slideHtml, 'aria-label') || '';
    const counter = ariaLabel.includes('/')
      ? ariaLabel
          .split('/')
          .map((p) => p.trim().padStart(2, '0'))
          .join(' / ')
      : `${String(index + 1).padStart(2, '0')} / ${String(Math.max(slideBlocks.length, 1)).padStart(2, '0')}`;

    return {
      id: `slide-${index + 1}`,
      counter,
      eyebrow: eyebrowText || BRAND_CONFIG.heroSlides[index]?.eyebrow || 'FEATURED',
      titleWhite:
        stripTagsPreserveLines(headingHtml).toUpperCase() ||
        BRAND_CONFIG.heroSlides[index]?.titleWhite ||
        '',
      titleGold:
        stripTagsPreserveLines(subheadingHtml).toUpperCase() ||
        BRAND_CONFIG.heroSlides[index]?.titleGold ||
        '',
      description:
        stripTagsSingleLine(descHtml) ||
        BRAND_CONFIG.heroSlides[index]?.description ||
        '',
      ctaText,
      ctaUrl,
      categoryTarget: target.handle,
      categoryLabel: target.title,
      imageUrl,
      signatureScript: sigScript || undefined,
      signatureSub: sigSub || undefined,
    };
  });

  return {
    type: 'hero',
    id,
    slides: slides.length > 0 ? slides : BRAND_CONFIG.heroSlides.map((s) => ({ ...s, ctaUrl: `/collections/${s.categoryTarget}` })),
    intervalSeconds,
    bgColor: extractCssVar(html, '--bs-bg'),
    textColor: extractCssVar(html, '--bs-text'),
    accentColor: extractCssVar(html, '--bs-accent'),
    buttonBgColor: extractCssVar(html, '--bs-button-bg'),
    buttonTextColor: extractCssVar(html, '--bs-button-text'),
  };
}

function parseCollectionsSection(id: string, html: string): CollectionsDynamicSection {
  const eyebrowMatch = html.match(
    /bs-collections__heading[\s\S]*?<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i
  );
  const eyebrow = stripTagsSingleLine(eyebrowMatch?.[1] || '').toUpperCase() || 'EXPLORE OUR COLLECTION';

  const cardBlocks = extractBlocksByClass(html, 'bs-collection-card');
  const items: CollectionShortcut[] = cardBlocks
    .map((cardHtml, idx) => {
      const href = extractFirstAttr(cardHtml, 'href') || '/collections/all';
      const { handle, title } = parseAnchorHandle(href);
      const mobileWrap = extractBlocksByClass(cardHtml, 'bs-collection-card__mobile')[0] || '';
      const desktopWrap = extractBlocksByClass(cardHtml, 'bs-collection-card__desktop')[0] || '';
      const imageUrl =
        extractImgSrc(mobileWrap) ||
        extractImgSrc(desktopWrap) ||
        extractImgSrc(cardHtml) ||
        BRAND_CONFIG.collectionGrid[idx]?.imageUrl ||
        '';

      const headingHtml =
        cardHtml.match(/<[^>]*class="[^"]*bs-heading[^"]*"[^>]*>([\s\S]*?)<\/[^>]+>/i)?.[1] || '';
      const rawDisplay = stripTagsPreserveLines(headingHtml).toUpperCase();
      const plainTitle = rawDisplay.replace(/\s+/g, ' ').trim();
      const cleanLabel = plainTitle
        ? plainTitle.charAt(0).toUpperCase() + plainTitle.slice(1).toLowerCase()
        : title;

      const resolvedHandle = /#bottle-newsletter/i.test(href) ? 'deals' : handle;

      return {
        id: `${resolvedHandle}-${idx}`,
        title: cleanLabel,
        displayTitle: rawDisplay || cleanLabel.toUpperCase(),
        handle: resolvedHandle,
        imageUrl,
        categoryFilter: resolvedHandle,
      };
    })
    .filter((item) => Boolean(item.displayTitle));

  return {
    type: 'collections',
    id,
    anchor: extractFirstAttr(html, 'data-bs-anchor'),
    eyebrow,
    items: items.length > 0 ? items : BRAND_CONFIG.collectionGrid,
    bgColor: extractCssVar(html, '--bs-bg'),
    textColor: extractCssVar(html, '--bs-text'),
    accentColor: extractCssVar(html, '--bs-accent'),
  };
}

function parseStorySection(id: string, html: string): StoryDynamicSection {
  const copyBlock = extractBlocksByClass(html, 'bs-story__copy')[0] || html;
  const eyebrowHtml =
    copyBlock.match(/<p[^>]*class="[^"]*bs-eyebrow[^"]*"[^>]*>([\s\S]*?)<\/p>/i)?.[1] || '';
  const headingHtml =
    copyBlock.match(/<h[1-3][^>]*class="[^"]*bs-heading[^"]*"[^>]*>([\s\S]*?)<\/h[1-3]>/i)?.[1] || '';
  const bodyHtml = extractBlocksByClass(copyBlock, 'bs-copy')[0] || '';
  const btnMatch = copyBlock.match(
    /<a[^>]*class="[^"]*bs-button[^"]*"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i
  );

  const bgImgTag = html.match(/<img[^>]*class="[^"]*bs-background[^"]*"[^>]*>/i)?.[0] || '';
  const figureBlock = extractBlocksByClass(html, 'bs-story__figure')[0] || '';
  const captionHtml =
    figureBlock.match(/<figcaption[^>]*>([\s\S]*?)<\/figcaption>/i)?.[1] || '';
  const desktopBgTag =
    html.match(/<img[^>]*class="[^"]*bs-story__desktop-background[^"]*"[^>]*>/i)?.[0] || '';

  const angleRaw = extractCssVar(html, '--bs-photo-angle');
  const angleNum = angleRaw ? parseFloat(angleRaw) : -2;

  return {
    type: 'story',
    id,
    anchor: extractFirstAttr(html, 'data-bs-anchor') || 'bottle-story',
    eyebrow:
      stripTagsSingleLine(eyebrowHtml).toUpperCase() ||
      BRAND_CONFIG.heritageStory.eyebrow,
    headline:
      stripTagsPreserveLines(headingHtml).toUpperCase() ||
      BRAND_CONFIG.heritageStory.headline,
    body: stripTagsSingleLine(bodyHtml) || BRAND_CONFIG.heritageStory.body,
    ctaText:
      stripTagsSingleLine(btnMatch?.[2] || '').toUpperCase() ||
      BRAND_CONFIG.heritageStory.ctaText,
    ctaUrl: normalizeShopifyUrl(btnMatch?.[1]) || '/#bottle-store',
    imageUrl:
      extractImgSrc(figureBlock) ||
      extractImgSrc(desktopBgTag) ||
      BRAND_CONFIG.heritageStory.imageUrl,
    caption: stripTagsSingleLine(captionHtml) || BRAND_CONFIG.heritageStory.caption,
    parchmentBackgroundUrl:
      extractImgSrc(bgImgTag) || BRAND_CONFIG.heritageStory.parchmentBackgroundUrl,
    bgColor: extractCssVar(html, '--bs-bg'),
    textColor: extractCssVar(html, '--bs-text'),
    accentColor: extractCssVar(html, '--bs-accent'),
    photoAngleDeg: Number.isFinite(angleNum) ? angleNum : -2,
  };
}

function parseGatheringSection(id: string, html: string): GatheringDynamicSection {
  const copyBlock = extractBlocksByClass(html, 'bs-gathering__copy')[0] || html;
  const headingHtml =
    copyBlock.match(/<h[1-3][^>]*class="[^"]*bs-heading[^"]*"[^>]*>([\s\S]*?)<\/h[1-3]>/i)?.[1] || '';
  const bodyHtml = extractBlocksByClass(copyBlock, 'bs-copy')[0] || '';
  const btnMatch = copyBlock.match(
    /<a[^>]*class="[^"]*bs-button[^"]*"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i
  );
  const bgTag = html.match(/<img[^>]*class="[^"]*bs-background[^"]*"[^>]*>/i)?.[0] || '';

  return {
    type: 'gathering',
    id,
    anchor: extractFirstAttr(html, 'data-bs-anchor'),
    headline:
      stripTagsPreserveLines(headingHtml).toUpperCase() ||
      BRAND_CONFIG.gatheringBanner.headline,
    body: stripTagsSingleLine(bodyHtml) || BRAND_CONFIG.gatheringBanner.body,
    ctaText:
      stripTagsSingleLine(btnMatch?.[2] || '').toUpperCase() ||
      BRAND_CONFIG.gatheringBanner.ctaText,
    ctaUrl: normalizeShopifyUrl(btnMatch?.[1]) || '/collections/all',
    imageUrl: extractImgSrc(bgTag) || extractImgSrc(html) || BRAND_CONFIG.gatheringBanner.imageUrl,
    bgColor: extractCssVar(html, '--bs-bg'),
    textColor: extractCssVar(html, '--bs-text'),
    accentColor: extractCssVar(html, '--bs-accent'),
    buttonBgColor: extractCssVar(html, '--bs-button-bg'),
    buttonTextColor: extractCssVar(html, '--bs-button-text'),
  };
}

function parseNewArrivalsSection(id: string, html: string): NewArrivalsDynamicSection {
  const headingWrap = extractBlocksByClass(html, 'bs-new-arrivals__heading')[0] || html;
  const eyebrowHtml =
    headingWrap.match(/<p[^>]*class="[^"]*bs-eyebrow[^"]*"[^>]*>([\s\S]*?)<\/p>/i)?.[1] || '';
  const headingHtml =
    headingWrap.match(/<h[1-3][^>]*class="[^"]*bs-heading[^"]*"[^>]*>([\s\S]*?)<\/h[1-3]>/i)?.[1] || '';
  const actionMatch = headingWrap.match(
    /<a[^>]*class="[^"]*bs-button[^"]*"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i
  );
  const ctaUrl = normalizeShopifyUrl(actionMatch?.[1]) || '/collections/all';
  const { handle: collectionHandle } = parseAnchorHandle(ctaUrl);

  const handleSet = new Set<string>();
  const productLinks = html.matchAll(/href="[^"]*\/products\/([a-z0-9_-]+)/gi);
  for (const m of productLinks) {
    handleSet.add(m[1].toLowerCase());
  }

  return {
    type: 'new-arrivals',
    id,
    anchor: extractFirstAttr(html, 'data-bs-anchor'),
    eyebrow: stripTagsSingleLine(eyebrowHtml).toUpperCase() || 'FRESH POURS & RARE FINDS',
    heading: stripTagsSingleLine(headingHtml).toUpperCase() || 'NEW ARRIVALS',
    ctaText: stripTagsSingleLine(actionMatch?.[2] || '').toUpperCase() || 'EXPLORE ALL NEW',
    ctaUrl,
    collectionHandle,
    productHandles: Array.from(handleSet),
    woodBackgroundUrl: BRAND_CONFIG.storeShowcase.woodBackgroundUrl,
    bgColor: extractCssVar(html, '--bs-bg'),
    textColor: extractCssVar(html, '--bs-text'),
    accentColor: extractCssVar(html, '--bs-accent'),
  };
}

function parseStoreSection(id: string, html: string): StoreDynamicSection {
  const panelBlock = extractBlocksByClass(html, 'bs-store__panel')[0] || html;
  const photoBlock = extractBlocksByClass(html, 'bs-store__photo')[0] || '';

  const woodBgTag = panelBlock.match(/<img[^>]*class="[^"]*bs-background[^"]*"[^>]*>/i)?.[0] || '';
  const eyebrowHtml =
    panelBlock.match(/<p[^>]*class="[^"]*bs-eyebrow[^"]*"[^>]*>([\s\S]*?)<\/p>/i)?.[1] || '';
  const mainHeadingHtml =
    panelBlock.match(/<[^>]*class="[^"]*bs-store__heading-main[^"]*"[^>]*>([\s\S]*?)<\/[^>]+>/i)?.[1] || '';
  const accentHeadingHtml =
    panelBlock.match(/<[^>]*class="[^"]*bs-store__heading-accent[^"]*"[^>]*>([\s\S]*?)<\/[^>]+>/i)?.[1] || '';
  const copyHtml =
    panelBlock.match(/<div[^>]*class="[^"]*bs-copy[^"]*"[^>]*>([\s\S]*?)<\/div>/i)?.[1] || '';

  const detailBlocks = extractBlocksByClass(panelBlock, 'bs-detail');
  let location = BRAND_CONFIG.storeShowcase.location;
  let hoursLines = [
    BRAND_CONFIG.storeShowcase.hoursLine1,
    BRAND_CONFIG.storeShowcase.hoursLine2,
  ];
  let phone = BRAND_CONFIG.storeShowcase.phone;

  detailBlocks.forEach((det) => {
    const label = stripTagsSingleLine(
      det.match(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/i)?.[1] || ''
    ).toLowerCase();
    const valHtml = extractBlocksByClass(det, 'bs-copy')[0] || '';
    const valLines = stripTagsPreserveLines(valHtml)
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (label.includes('location') && valLines.length > 0) {
      location = valLines.join(', ');
    } else if (label.includes('hour') && valLines.length > 0) {
      hoursLines = valLines;
    } else if ((label.includes('contact') || label.includes('phone')) && valLines.length > 0) {
      phone = valLines[0];
    }
  });

  const phoneDigits = phone.replace(/[^\d]/g, '');
  const phoneDial = phoneDigits.length === 10 ? `+1${phoneDigits}` : phoneDigits ? `+${phoneDigits}` : BRAND_CONFIG.storeShowcase.phoneDial;

  const btnMatch = panelBlock.match(
    /<a[^>]*class="[^"]*bs-button[^"]*"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i
  );

  return {
    type: 'store',
    id,
    anchor: extractFirstAttr(html, 'data-bs-anchor') || 'bottle-store',
    eyebrow: stripTagsSingleLine(eyebrowHtml).toUpperCase() || BRAND_CONFIG.storeShowcase.eyebrow,
    headlineMain:
      stripTagsSingleLine(mainHeadingHtml).toUpperCase() ||
      BRAND_CONFIG.storeShowcase.headlineMain,
    headlineAccent:
      stripTagsSingleLine(accentHeadingHtml).toUpperCase() ||
      BRAND_CONFIG.storeShowcase.headlineAccent,
    body: stripTagsSingleLine(copyHtml) || BRAND_CONFIG.storeShowcase.body,
    location,
    hoursLines,
    phone,
    phoneDial,
    ctaText:
      stripTagsSingleLine(btnMatch?.[2] || '').toUpperCase() ||
      BRAND_CONFIG.storeShowcase.ctaText,
    ctaUrl: normalizeShopifyUrl(btnMatch?.[1]) || '',
    woodBackgroundUrl: extractImgSrc(woodBgTag) || BRAND_CONFIG.storeShowcase.woodBackgroundUrl,
    imageUrl: extractImgSrc(photoBlock) || BRAND_CONFIG.storeShowcase.imageUrl,
    bgColor: extractCssVar(html, '--bs-bg'),
    textColor: extractCssVar(html, '--bs-text'),
    accentColor: extractCssVar(html, '--bs-accent'),
    buttonBgColor: extractCssVar(html, '--bs-button-bg'),
    buttonTextColor: extractCssVar(html, '--bs-button-text'),
  };
}

function parseNewsletterSection(id: string, html: string): NewsletterDynamicSection {
  const headingHtml =
    html.match(/<h[1-3][^>]*class="[^"]*bs-heading[^"]*"[^>]*>([\s\S]*?)<\/h[1-3]>/i)?.[1] || '';
  const copyHtml = extractBlocksByClass(html, 'bs-copy')[0] || '';
  const bgTag = html.match(/<img[^>]*class="[^"]*bs-background[^"]*"[^>]*>/i)?.[0] || '';
  const placeholder =
    html.match(/<input[^>]*type=["']email["'][^>]*placeholder=["']([^"']+)["']/i)?.[1] ||
    'Your email address';
  const btnHtml = html.match(/<button[^>]*type=["']submit["'][^>]*>([\s\S]*?)<\/button>/i)?.[1] || '';

  return {
    type: 'newsletter',
    id,
    anchor: extractFirstAttr(html, 'data-bs-anchor') || 'bottle-newsletter',
    heading: stripTagsSingleLine(headingHtml).toUpperCase() || 'STAY IN THE POUR',
    body:
      stripTagsSingleLine(copyHtml) ||
      'Get the latest releases, special offers and local events.',
    placeholder: decodeHtmlEntities(placeholder),
    buttonText: stripTagsSingleLine(btnHtml) || 'Subscribe',
    backgroundUrl: extractImgSrc(bgTag) || BRAND_CONFIG.newsletterBackgroundUrl,
    bgColor: extractCssVar(html, '--bs-bg'),
    textColor: extractCssVar(html, '--bs-text'),
    accentColor: extractCssVar(html, '--bs-accent'),
    buttonBgColor: extractCssVar(html, '--bs-button-bg'),
    buttonTextColor: extractCssVar(html, '--bs-button-text'),
  };
}

function parseGenericSection(id: string, html: string): GenericDynamicSection | null {
  const eyebrow = stripTagsSingleLine(
    html.match(/<[^>]*class="[^"]*bs-eyebrow[^"]*"[^>]*>([\s\S]*?)<\/[^>]+>/i)?.[1] || ''
  ).toUpperCase();
  const heading = stripTagsPreserveLines(
    html.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i)?.[1] || ''
  ).toUpperCase();
  const copyHtml = extractBlocksByClass(html, 'bs-copy')[0] || '';
  const paragraphHtml = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] || '';
  const body = stripTagsSingleLine(copyHtml || paragraphHtml);
  const imageUrl = extractImgSrc(html) || undefined;
  const linkMatch =
    html.match(/<a[^>]*class="[^"]*bs-button[^"]*"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i) ||
    html.match(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i);
  const ctaUrl = normalizeShopifyUrl(linkMatch?.[1]) || undefined;
  const ctaText = stripTagsSingleLine(linkMatch?.[2] || '').toUpperCase() || undefined;

  if (!heading && !body && !imageUrl) {
    return null;
  }

  return {
    type: 'generic',
    id,
    anchor: extractFirstAttr(html, 'data-bs-anchor'),
    eyebrow: eyebrow || undefined,
    heading: heading || undefined,
    body: body || undefined,
    imageUrl,
    ctaText,
    ctaUrl,
    bgColor: extractCssVar(html, '--bs-bg'),
    textColor: extractCssVar(html, '--bs-text'),
    accentColor: extractCssVar(html, '--bs-accent'),
    buttonBgColor: extractCssVar(html, '--bs-button-bg'),
    buttonTextColor: extractCssVar(html, '--bs-button-text'),
  };
}

function mapNavIcon(handle: string, label: string): string {
  const key = `${handle} ${label}`.toLowerCase();
  if (key.includes('wine')) return 'wine-outline';
  if (key.includes('spirit') || key.includes('bourbon') || key.includes('whiskey')) return 'flask-outline';
  if (key.includes('beer')) return 'beer-outline';
  if (key.includes('ready')) return 'pint-outline';
  if (key.includes('gift')) return 'gift-outline';
  if (key.includes('deal') || key.includes('newsletter')) return 'pricetag-outline';
  if (key.includes('about') || key.includes('story')) return 'people-outline';
  if (key.includes('store') || key.includes('visit')) return 'location-outline';
  return 'sparkles-outline';
}

function parseHeaderNav(html: string): { logoUrl: string; navItems: LiveHeaderNavItem[] } {
  const logoWrap =
    extractBlocksByClass(html, 'bs-mobile-menu__logo')[0] ||
    extractBlocksByClass(html, 'bs-logo')[0] ||
    '';
  const logoUrl = extractImgSrc(logoWrap) || BRAND_CONFIG.logoUrl;

  const navListMatch = html.match(/<ul[^>]*class="[^"]*bs-navigation[^"]*"[^>]*>([\s\S]*?)<\/ul>/i);
  const navItems: LiveHeaderNavItem[] = [];
  if (navListMatch) {
    const linkMatches = navListMatch[1].matchAll(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi);
    for (const m of linkMatches) {
      const url = normalizeShopifyUrl(m[1]);
      const label = stripTagsSingleLine(m[2]);
      if (!label) continue;
      const isStory = /#bottle-story|\/about/i.test(url) || label.toLowerCase() === 'about';
      const isDeals = /#bottle-newsletter|deals/i.test(url) || label.toLowerCase() === 'deals';
      const { handle } = parseAnchorHandle(url);
      const resolvedHandle = isStory ? 'story' : isDeals ? 'deals' : handle;
      navItems.push({
        title: label.toUpperCase(),
        handle: resolvedHandle,
        label,
        url,
        icon: mapNavIcon(resolvedHandle, label),
        isStory,
        isDeals,
      });
    }
  }

  return {
    logoUrl,
    navItems:
      navItems.length > 0
        ? navItems
        : [
            { title: 'WINE', handle: 'wine', label: 'Wine', url: '/collections/wine', icon: 'wine-outline' },
            { title: 'SPIRITS', handle: 'spirits', label: 'Spirits', url: '/collections/spirits', icon: 'flask-outline' },
            { title: 'BEER', handle: 'beer', label: 'Beer', url: '/collections/beer', icon: 'beer-outline' },
            { title: 'READY TO DRINK', handle: 'ready-to-drink', label: 'Ready to drink', url: '/collections/ready-to-drink', icon: 'pint-outline' },
            { title: 'GIFTS', handle: 'gifts', label: 'Gifts', url: '/collections/gifts', icon: 'gift-outline' },
            { title: 'DEALS', handle: 'deals', label: 'Deals', url: '/#bottle-newsletter', icon: 'pricetag-outline', isDeals: true },
            { title: 'ABOUT', handle: 'story', label: 'About', url: '/#bottle-story', icon: 'people-outline', isStory: true },
          ],
  };
}

function parseFooter(html: string): LiveFooterConfig {
  const footerMatch = html.match(/<footer\b[^>]*class="[^"]*bs-footer[^"]*"[^>]*>([\s\S]*?)<\/footer>/i);
  if (!footerMatch) {
    return getDefaultStorefrontSnapshot().footer;
  }
  const fHtml = footerMatch[1];
  const bgTag = fHtml.match(/<img[^>]*class="[^"]*bs-background[^"]*"[^>]*>/i)?.[0] || '';
  const logoWrap = extractBlocksByClass(fHtml, 'bs-footer__logo')[0] || '';
  const colBlocks = extractBlocksByClass(fHtml, 'bs-footer__column');

  const columns: LiveFooterColumn[] = colBlocks
    .map((colHtml) => {
      const heading = stripTagsSingleLine(
        colHtml.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i)?.[1] || ''
      ).toUpperCase();
      const firstCopyBlock = extractBlocksByClass(colHtml, 'bs-copy')[0] || colHtml;
      const links: LiveFooterColumnLink[] = [];
      const anchors = firstCopyBlock.matchAll(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi);
      for (const a of anchors) {
        const url = normalizeShopifyUrl(a[1]);
        const label = stripTagsSingleLine(a[2]);
        if (!label) continue;
        let icon: string | undefined;
        if (url.startsWith('tel:')) icon = 'call-outline';
        else if (/hour/i.test(label)) icon = 'time-outline';
        else if (/longmeadow|ma/i.test(label)) icon = 'location-outline';
        links.push({ label, url, icon });
      }
      return { heading, links };
    })
    .filter((c) => Boolean(c.heading) && c.links.length > 0);

  const legalBlock = extractBlocksByClass(fHtml, 'bs-footer__legal')[0] || '';
  const legalSpans = Array.from(legalBlock.matchAll(/<span[^>]*>([\s\S]*?)<\/span>/gi))
    .map((m) => stripTagsSingleLine(m[1]))
    .filter(Boolean);
  const tagline = stripTagsSingleLine(
    extractBlocksByClass(fHtml, 'bs-footer__tagline')[0] || ''
  );

  return {
    logoUrl: extractImgSrc(logoWrap) || BRAND_CONFIG.logoUrl,
    backgroundUrl: extractImgSrc(bgTag) || BRAND_CONFIG.footerBackgroundUrl,
    columns: columns.length > 0 ? columns : getDefaultStorefrontSnapshot().footer.columns,
    legalText:
      legalSpans.length > 0
        ? legalSpans.join('   |   ')
        : '© 2026 The Bottle Shop. All rights reserved.   |   Drink responsibly.   |   21+ only.',
    tagline: tagline || BRAND_CONFIG.tagline,
  };
}

export function getDefaultStorefrontSnapshot(): StorefrontSnapshot {
  return {
    source: 'fallback',
    fetchedAt: 0,
    logoUrl: BRAND_CONFIG.logoUrl,
    navItems: parseHeaderNav('').navItems,
    sections: [
      {
        type: 'hero',
        id: 'default-hero',
        slides: BRAND_CONFIG.heroSlides.map((s) => ({
          ...s,
          ctaUrl: `/collections/${s.categoryTarget}`,
          signatureScript:
            s.id === 'slide-1' ? 'Bold Heritage.\nExceptional Taste.' : undefined,
          signatureSub: s.id === 'slide-1' ? 'KENTUCKY, USA' : undefined,
        })),
        intervalSeconds: 5,
      },
      {
        type: 'collections',
        id: 'default-collections',
        anchor: 'bottle-collections',
        eyebrow: 'EXPLORE OUR COLLECTION',
        items: BRAND_CONFIG.collectionGrid,
      },
      {
        type: 'story',
        id: 'default-story',
        anchor: 'bottle-story',
        eyebrow: BRAND_CONFIG.heritageStory.eyebrow,
        headline: BRAND_CONFIG.heritageStory.headline,
        body: BRAND_CONFIG.heritageStory.body,
        ctaText: BRAND_CONFIG.heritageStory.ctaText,
        ctaUrl: '/#bottle-store',
        imageUrl: BRAND_CONFIG.heritageStory.imageUrl,
        caption: BRAND_CONFIG.heritageStory.caption,
        parchmentBackgroundUrl: BRAND_CONFIG.heritageStory.parchmentBackgroundUrl,
        photoAngleDeg: -2,
      },
      {
        type: 'gathering',
        id: 'default-gathering',
        headline: BRAND_CONFIG.gatheringBanner.headline,
        body: BRAND_CONFIG.gatheringBanner.body,
        ctaText: BRAND_CONFIG.gatheringBanner.ctaText,
        ctaUrl: `/collections/${BRAND_CONFIG.gatheringBanner.categoryTarget}`,
        imageUrl: BRAND_CONFIG.gatheringBanner.imageUrl,
      },
      {
        type: 'new-arrivals',
        id: 'default-new-arrivals',
        eyebrow: 'FRESH POURS & RARE FINDS',
        heading: 'NEW ARRIVALS',
        ctaText: 'EXPLORE ALL NEW',
        ctaUrl: '/collections/all',
        collectionHandle: 'all',
        productHandles: [],
        woodBackgroundUrl: BRAND_CONFIG.storeShowcase.woodBackgroundUrl,
      },
      {
        type: 'store',
        id: 'default-store',
        anchor: 'bottle-store',
        eyebrow: BRAND_CONFIG.storeShowcase.eyebrow,
        headlineMain: BRAND_CONFIG.storeShowcase.headlineMain,
        headlineAccent: BRAND_CONFIG.storeShowcase.headlineAccent,
        body: BRAND_CONFIG.storeShowcase.body,
        location: BRAND_CONFIG.storeShowcase.location,
        hoursLines: [
          BRAND_CONFIG.storeShowcase.hoursLine1,
          BRAND_CONFIG.storeShowcase.hoursLine2,
        ],
        phone: BRAND_CONFIG.storeShowcase.phone,
        phoneDial: BRAND_CONFIG.storeShowcase.phoneDial,
        ctaText: BRAND_CONFIG.storeShowcase.ctaText,
        ctaUrl: 'https://www.google.com/maps/search/?api=1&query=The+Bottle+Shop+Longmeadow+MA',
        woodBackgroundUrl: BRAND_CONFIG.storeShowcase.woodBackgroundUrl,
        imageUrl: BRAND_CONFIG.storeShowcase.imageUrl,
      },
      {
        type: 'newsletter',
        id: 'default-newsletter',
        anchor: 'bottle-newsletter',
        heading: 'STAY IN THE POUR',
        body: 'Get the latest releases, special offers and local events.',
        placeholder: 'Your email address',
        buttonText: 'Subscribe',
        backgroundUrl: BRAND_CONFIG.newsletterBackgroundUrl,
      },
    ],
    footer: {
      logoUrl: BRAND_CONFIG.logoUrl,
      backgroundUrl: BRAND_CONFIG.footerBackgroundUrl,
      columns: [
        {
          heading: 'SHOP',
          links: [
            { label: 'Wine', url: '/collections/wine' },
            { label: 'Spirits', url: '/collections/spirits' },
            { label: 'Beer', url: '/collections/beer' },
            { label: 'Ready to drink', url: '/collections/ready-to-drink' },
            { label: 'Gifts', url: '/collections/gifts' },
          ],
        },
        {
          heading: 'ABOUT',
          links: [
            { label: 'Our story', url: '/#bottle-story' },
            { label: 'Visit us', url: '/#bottle-store' },
            { label: 'Events', url: '/#bottle-newsletter' },
            { label: 'Contact', url: '/#bottle-store' },
          ],
        },
        {
          heading: 'STORE',
          links: [
            { label: 'Longmeadow, MA', url: '/#bottle-store', icon: 'location-outline' },
            { label: 'Store hours', url: '/#bottle-store', icon: 'time-outline' },
            { label: '(413) 555–0123', url: 'tel:+14135550123', icon: 'call-outline' },
          ],
        },
      ],
      legalText:
        '© 2026 The Bottle Shop. All rights reserved.   |   Drink responsibly.   |   21+ only.',
      tagline: BRAND_CONFIG.tagline,
    },
  };
}

export function parseShopifyHomepageHtml(html: string): StorefrontSnapshot {
  const rawSections = extractTopLevelShopifySections(html);
  const parsedSections: DynamicHomeSection[] = [];

  for (const sec of rawSections) {
    const body = sec.innerHtml;
    const lowered = `${sec.id} ${sec.className}`.toLowerCase();

    if (body.includes('bs-hero')) {
      parsedSections.push(parseHeroSection(sec.id, body));
    } else if (body.includes('bs-collections')) {
      parsedSections.push(parseCollectionsSection(sec.id, body));
    } else if (body.includes('bs-story') || lowered.includes('__story')) {
      parsedSections.push(parseStorySection(sec.id, body));
    } else if (body.includes('bs-gathering') || lowered.includes('__gathering')) {
      parsedSections.push(parseGatheringSection(sec.id, body));
    } else if (
      body.includes('bs-new-arrivals') ||
      lowered.includes('new_arrivals') ||
      lowered.includes('featured_collection')
    ) {
      parsedSections.push(parseNewArrivalsSection(sec.id, body));
    } else if (body.includes('bs-store') || lowered.includes('__store')) {
      parsedSections.push(parseStoreSection(sec.id, body));
    } else if (body.includes('bs-newsletter') || lowered.includes('__newsletter')) {
      parsedSections.push(parseNewsletterSection(sec.id, body));
    } else {
      const generic = parseGenericSection(sec.id, body);
      if (generic) {
        parsedSections.push(generic);
      }
    }
  }

  const { logoUrl, navItems } = parseHeaderNav(html);
  const footer = parseFooter(html);

  return {
    source: 'live',
    fetchedAt: Date.now(),
    logoUrl,
    navItems,
    sections: parsedSections.length > 0 ? parsedSections : getDefaultStorefrontSnapshot().sections,
    footer,
  };
}

export async function fetchLiveStorefrontSnapshot(): Promise<StorefrontSnapshot | null> {
  const domain = ENV.shopifyStoreDomain
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '');
  const url = `https://${domain}/?_ts=${Date.now()}`;

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeout = controller ? setTimeout(() => controller.abort(), 9000) : null;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'text/html,application/xhtml+xml',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
      ...(controller ? { signal: controller.signal } : {}),
    });
    if (!response.ok) {
      return null;
    }
    const html = await response.text();
    if (!html || !html.includes('shopify-section')) {
      return null;
    }
    return parseShopifyHomepageHtml(html);
  } catch {
    // Graceful fallback when offline or blocked by browser CORS on Web preview
    return null;
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}
