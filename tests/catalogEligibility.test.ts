import {
  isAppEligibleProduct,
  filterEligibleProducts,
} from '../src/services/catalogEligibility';
import { Product } from '../src/types/shopify';

describe('catalogEligibility — Tobacco & Cigar Exclusion', () => {
  const eligibleWine: Product = {
    id: 'prod-1',
    title: 'Pine Ridge Cabernet Sauvignon',
    handle: 'pine-ridge-cabernet',
    vendor: 'Pine Ridge',
    productType: 'Red Wine',
    availableForSale: true,
    tags: ['Wine', 'Napa Valley'],
    images: [],
    variants: [],
  };

  const eligibleBeer: Product = {
    id: 'prod-2',
    title: 'Wormtown Be Hoppy IPA',
    handle: 'wormtown-be-hoppy',
    vendor: 'Wormtown Brewery',
    productType: 'IPA',
    availableForSale: true,
    tags: ['Beer', 'Craft Beer'],
    images: [],
    variants: [],
  };

  const cigarProductType: Product = {
    id: 'prod-3',
    title: 'Vintage Reserve Maduro',
    handle: 'vintage-reserve-maduro',
    vendor: 'Artisan Tobacco',
    productType: 'Cigar',
    availableForSale: true,
    tags: ['Premium'],
    images: [],
    variants: [],
  };

  const cigarInTag: Product = {
    id: 'prod-4',
    title: 'Honduran Leaf Selection',
    handle: 'honduran-leaf-selection',
    vendor: 'Rocky Patel',
    productType: 'Accessories',
    availableForSale: true,
    tags: ['Cigars', 'Tobacco'],
    images: [],
    variants: [],
  };

  const cigarInTitle: Product = {
    id: 'prod-5',
    title: 'EDGE CABINET MISSLE COROJO CIGAR',
    handle: 'edge-cabinet-missle',
    vendor: 'Rocky Patel',
    productType: 'General',
    availableForSale: true,
    tags: ['Imports'],
    images: [],
    variants: [],
  };

  it('allows fine wines and craft beers', () => {
    expect(isAppEligibleProduct(eligibleWine)).toBe(true);
    expect(isAppEligibleProduct(eligibleBeer)).toBe(true);
  });

  it('strictly excludes products with cigar or tobacco productType', () => {
    expect(isAppEligibleProduct(cigarProductType)).toBe(false);
  });

  it('strictly excludes products with tobacco tags', () => {
    expect(isAppEligibleProduct(cigarInTag)).toBe(false);
  });

  it('strictly excludes products with cigar in title', () => {
    expect(isAppEligibleProduct(cigarInTitle)).toBe(false);
  });

  it('filters a mixed product array down to only compliant items', () => {
    const mixed = [eligibleWine, cigarProductType, eligibleBeer, cigarInTag, cigarInTitle];
    const filtered = filterEligibleProducts(mixed);
    expect(filtered).toHaveLength(2);
    expect(filtered.map((p) => p.id)).toEqual(['prod-1', 'prod-2']);
  });
});
