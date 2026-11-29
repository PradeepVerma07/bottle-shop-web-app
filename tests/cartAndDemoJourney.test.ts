import { DemoCatalogProvider } from '../src/services/shopify/demoClient';

describe('Complete Shopping Journey Integration Test', () => {
  let provider: DemoCatalogProvider;

  beforeEach(() => {
    provider = new DemoCatalogProvider();
  });

  it('executes complete journey: collection -> product -> select size -> add to cart -> update qty -> checkout', async () => {
    // 1. Fetch Collections
    const collections = await provider.getCollections();
    expect(collections.length).toBeGreaterThan(0);
    const wineCollection = collections.find((c) => c.handle === 'wine');
    expect(wineCollection).toBeDefined();

    // 2. Fetch Wine Products
    const wineCatalog = await provider.getProducts({ collectionHandle: 'wine' });
    expect(wineCatalog.products.length).toBeGreaterThan(0);

    // Verify tobacco products are strictly absent
    const hasCigars = wineCatalog.products.some((p) => p.productType.toLowerCase().includes('cigar'));
    expect(hasCigars).toBe(false);

    // 3. Select Pine Ridge Cabernet Sauvignon
    const pineRidge = wineCatalog.products.find(
      (p) => p.handle === 'pine-ridge-cabernet-sauvignon'
    );
    expect(pineRidge).toBeDefined();
    expect(pineRidge?.variants.length).toBeGreaterThan(1);
    expect(pineRidge?.rating?.formatted).toBe('4.8');

    // 4. Select specific bottle size variant: 750 mL ($49.99)
    const variant750 = pineRidge!.variants.find((v) => v.title === '750 mL');
    expect(variant750).toBeDefined();
    expect(variant750?.price.amount).toBe('49.99');

    // 5. Add to Cart
    let cart = await provider.createCart([
      { variantId: variant750!.id, quantity: 1 },
    ]);
    expect(cart.lines.length).toBe(1);
    expect(cart.totalQuantity).toBe(1);
    expect(cart.cost.subtotalAmount.amount).toBe('49.99');

    // 6. Select another product (Gruet Brut $18.99)
    const gruet = wineCatalog.products.find((p) => p.handle === 'gruet-brut');
    expect(gruet).toBeDefined();
    const gruetVariant = gruet!.variants[0];

    // Add Gruet to existing cart
    cart = await provider.addLineToCart(cart.id, gruetVariant.id, 1);
    expect(cart.lines.length).toBe(2);
    expect(cart.totalQuantity).toBe(2);

    // Subtotal should be 49.99 + 18.99 = 68.98
    expect(cart.cost.subtotalAmount.amount).toBe('68.98');

    // 7. Update quantity of Gruet to 2
    const gruetLine = cart.lines.find((l) => l.variant.id === gruetVariant.id);
    expect(gruetLine).toBeDefined();
    cart = await provider.updateCartLine(cart.id, gruetLine!.id, 2);

    expect(cart.totalQuantity).toBe(3);
    // 49.99 + (18.99 * 2) = 49.99 + 37.98 = 87.97
    expect(cart.cost.subtotalAmount.amount).toBe('87.97');

    // 8. Remove line
    cart = await provider.removeCartLine(cart.id, gruetLine!.id);
    expect(cart.lines.length).toBe(1);
    expect(cart.cost.subtotalAmount.amount).toBe('49.99');

    // 9. Verify simulated demo checkout URL is present and safe
    expect(cart.checkoutUrl).toContain('simulated');
  });

  it('searches products with keyword and filters', async () => {
    const results = await provider.searchProducts('cabernet');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].title).toContain('Cabernet');

    // Zero result query
    const noResults = await provider.searchProducts('nonexistentvarietalxyz');
    expect(noResults).toHaveLength(0);
  });
});
