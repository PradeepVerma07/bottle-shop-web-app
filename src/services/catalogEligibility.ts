// App Catalog Eligibility Strategy
// Mandatory requirement: Tobacco/nicotine/cigar products must NOT appear in mobile app shopping flows.
// Applied across catalog, search, recommendations, wishlist resolution, and direct links.

import { Product } from '../types/shopify';

const INELIGIBLE_KEYWORDS = [
  'cigar',
  'cigars',
  'cigarillo',
  'cigarillos',
  'tobacco',
  'nicotine',
  'vape',
  'cigarette',
  'cigarettes',
  'hookah',
  'smokes',
];

export function isAppEligibleProduct(product: Partial<Product> | null | undefined): boolean {
  if (!product) return false;

  // Check productType
  const productType = (product.productType || '').toLowerCase();
  for (const kw of INELIGIBLE_KEYWORDS) {
    if (productType.includes(kw)) {
      return false;
    }
  }

  // Check tags
  if (product.tags && Array.isArray(product.tags)) {
    for (const tag of product.tags) {
      const lowerTag = tag.toLowerCase();
      for (const kw of INELIGIBLE_KEYWORDS) {
        if (lowerTag === kw || lowerTag.includes(kw)) {
          return false;
        }
      }
    }
  }

  // Check title
  const title = (product.title || '').toLowerCase();
  for (const kw of ['cigar', 'cigars', 'tobacco']) {
    // Word boundary check
    const regex = new RegExp(`\\b${kw}\\b`, 'i');
    if (regex.test(title)) {
      return false;
    }
  }

  return true;
}

export function filterEligibleProducts(products: Product[]): Product[] {
  if (!Array.isArray(products)) return [];
  return products.filter((p) => isAppEligibleProduct(p));
}
