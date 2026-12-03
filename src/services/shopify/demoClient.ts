import { CatalogProvider } from './types';
import {
  Product,
  Collection,
  Cart,
  CartLine,
  CustomerProfile,
  CustomerOrder,
  CatalogFilterState,
} from '../../types/shopify';
import {
  DEMO_COLLECTIONS,
  DEMO_PRODUCTS,
  DEMO_ORDERS,
  DEMO_CUSTOMER_PROFILE,
} from './demoData';
import { filterEligibleProducts } from '../catalogEligibility';
import { parseCustomRating } from '../ratingService';

export class DemoCatalogProvider implements CatalogProvider {
  public readonly isDemo = true;
  private cart: Cart = {
    id: 'demo-cart-initial',
    checkoutUrl: 'https://eazf8k-q9.myshopify.com/checkouts/demo_simulated',
    totalQuantity: 0,
    cost: {
      subtotalAmount: { amount: '0.00', currencyCode: 'USD' },
      totalAmount: { amount: '0.00', currencyCode: 'USD' },
      totalTaxAmount: { amount: '0.00', currencyCode: 'USD' },
    },
    lines: [],
  };

  constructor() {
    // Pre-populate with items to match initial cart screenshot if desired, or start fresh
  }

  async getCollections(): Promise<Collection[]> {
    return DEMO_COLLECTIONS;
  }

  async getProducts(options?: {
    collectionHandle?: string;
    first?: number;
    after?: string;
    filters?: CatalogFilterState;
  }): Promise<{ products: Product[]; hasNextPage: boolean; endCursor?: string }> {
    let eligible = filterEligibleProducts(DEMO_PRODUCTS);

    // Apply collection filter
    if (options?.collectionHandle && options.collectionHandle !== 'all') {
      const handle = options.collectionHandle.toLowerCase();
      eligible = eligible.filter((p) => {
        if (handle === 'wine') {
          return (
            p.productType.toLowerCase().includes('wine') ||
            p.productType.toLowerCase().includes('sparkling') ||
            p.tags.some((t) => t.toLowerCase() === 'wine')
          );
        }
        if (handle === 'spirits') {
          return (
            p.productType.toLowerCase().includes('spirits') ||
            p.productType.toLowerCase().includes('bourbon') ||
            p.productType.toLowerCase().includes('tequila') ||
            p.tags.some((t) => t.toLowerCase() === 'spirits')
          );
        }
        if (handle === 'beer') {
          return (
            p.productType.toLowerCase().includes('beer') ||
            p.productType.toLowerCase().includes('ipa') ||
            p.productType.toLowerCase().includes('cider') ||
            p.tags.some((t) => t.toLowerCase() === 'beer' || t.toLowerCase() === 'cider')
          );
        }
        if (handle === 'ready-to-drink') {
          return (
            p.productType.toLowerCase().includes('drink') ||
            p.tags.some((t) => t.toLowerCase() === 'ready to drink')
          );
        }
        return true;
      });
    }

    // Apply specific wine sub-category filter (e.g., Red, White, Sparkling)
    if (options?.filters?.wineType && options.filters.wineType !== 'All wine') {
      const wt = options.filters.wineType.toLowerCase();
      eligible = eligible.filter(
        (p) =>
          p.productType.toLowerCase().includes(wt) ||
          p.tags.some((t) => t.toLowerCase().includes(wt))
      );
    }

    // Apply bottle size filter
    if (options?.filters?.bottleSize) {
      const bs = options.filters.bottleSize.toLowerCase();
      eligible = eligible.filter(
        (p) =>
          p.bottleSizes?.some((s) => s.toLowerCase().includes(bs)) ||
          p.variants.some((v) => v.bottleSize?.toLowerCase().includes(bs))
      );
    }

    // Apply price range filter
    if (options?.filters?.priceRange) {
      const [min, max] = options.filters.priceRange;
      eligible = eligible.filter((p) => {
        const price = parseFloat(p.variants[0]?.price.amount || '0');
        return price >= min && price <= max;
      });
    }

    // Parse ratings safely
    const hydrated = eligible.map((p) => ({
      ...p,
      rating: p.rating || parseCustomRating(p.metafields),
    }));

    return {
      products: hydrated,
      hasNextPage: false,
    };
  }

  async getProductByHandle(handle: string): Promise<Product | null> {
    const found = DEMO_PRODUCTS.find((p) => p.handle === handle);
    if (!found || !filterEligibleProducts([found]).length) return null;
    return {
      ...found,
      rating: found.rating || parseCustomRating(found.metafields),
    };
  }

  async getProductById(id: string): Promise<Product | null> {
    const found = DEMO_PRODUCTS.find((p) => p.id === id);
    if (!found || !filterEligibleProducts([found]).length) return null;
    return {
      ...found,
      rating: found.rating || parseCustomRating(found.metafields),
    };
  }

  async searchProducts(query: string, filters?: CatalogFilterState): Promise<Product[]> {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();
    const eligible = filterEligibleProducts(DEMO_PRODUCTS);

    let results = eligible.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.vendor.toLowerCase().includes(q) ||
        p.productType.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );

    if (filters?.wineType && filters.wineType !== 'All wine') {
      const wt = filters.wineType.toLowerCase();
      results = results.filter(
        (p) =>
          p.productType.toLowerCase().includes(wt) ||
          p.tags.some((t) => t.toLowerCase().includes(wt))
      );
    }

    if (filters?.bottleSize) {
      const bs = filters.bottleSize.toLowerCase();
      results = results.filter(
        (p) =>
          p.bottleSizes?.some((s) => s.toLowerCase().includes(bs)) ||
          p.variants.some((v) => v.bottleSize?.toLowerCase().includes(bs))
      );
    }

    if (filters?.priceRange) {
      const [min, max] = filters.priceRange;
      results = results.filter((p) => {
        const price = parseFloat(p.variants[0]?.price.amount || '0');
        return price >= min && price <= max;
      });
    }

    return results.map((p) => ({
      ...p,
      rating: p.rating || parseCustomRating(p.metafields),
    }));
  }

  private recalculateCart(): Cart {
    let subtotal = 0;
    let totalQty = 0;

    for (const line of this.cart.lines) {
      const price = parseFloat(line.variant.price.amount);
      const lineCost = price * line.quantity;
      line.cost = {
        totalAmount: {
          amount: lineCost.toFixed(2),
          currencyCode: 'USD',
        },
      };
      subtotal += lineCost;
      totalQty += line.quantity;
    }

    this.cart.totalQuantity = totalQty;
    this.cart.cost = {
      subtotalAmount: { amount: subtotal.toFixed(2), currencyCode: 'USD' },
      totalAmount: { amount: subtotal.toFixed(2), currencyCode: 'USD' },
      totalTaxAmount: { amount: '0.00', currencyCode: 'USD' },
    };

    return { ...this.cart };
  }

  async createCart(lines: { variantId: string; quantity: number }[]): Promise<Cart> {
    this.cart.lines = [];
    for (const item of lines) {
      await this.addLineToCart(this.cart.id, item.variantId, item.quantity);
    }
    return this.recalculateCart();
  }

  async addLineToCart(
    cartId: string,
    variantId: string,
    quantity: number
  ): Promise<Cart> {
    // Find product and variant across demo products
    let foundProduct: Product | undefined;
    let foundVariant: Product['variants'][0] | undefined;

    for (const p of DEMO_PRODUCTS) {
      const v = p.variants.find((vr) => vr.id === variantId);
      if (v) {
        foundProduct = p;
        foundVariant = v;
        break;
      }
    }

    if (!foundProduct || !foundVariant) {
      throw new Error(`Variant ${variantId} not found`);
    }

    const existingIndex = this.cart.lines.findIndex((l) => l.variant.id === variantId);
    if (existingIndex >= 0) {
      this.cart.lines[existingIndex].quantity += quantity;
    } else {
      const price = parseFloat(foundVariant.price.amount);
      this.cart.lines.push({
        id: `demo-line-${Date.now()}-${Math.random()}`,
        quantity,
        variant: foundVariant,
        product: {
          id: foundProduct.id,
          title: foundProduct.title,
          handle: foundProduct.handle,
          vendor: foundProduct.vendor,
          featuredImage: foundProduct.featuredImage || foundProduct.images[0],
          tastingNotes: foundProduct.tastingNotes,
        },
        cost: {
          totalAmount: {
            amount: (price * quantity).toFixed(2),
            currencyCode: 'USD',
          },
        },
      });
    }

    return this.recalculateCart();
  }

  async updateCartLine(cartId: string, lineId: string, quantity: number): Promise<Cart> {
    const lineIndex = this.cart.lines.findIndex((l) => l.id === lineId);
    if (lineIndex >= 0) {
      if (quantity <= 0) {
        this.cart.lines.splice(lineIndex, 1);
      } else {
        this.cart.lines[lineIndex].quantity = quantity;
      }
    }
    return this.recalculateCart();
  }

  async removeCartLine(cartId: string, lineId: string): Promise<Cart> {
    this.cart.lines = this.cart.lines.filter((l) => l.id !== lineId);
    return this.recalculateCart();
  }

  async getCustomerProfile(_token?: string, _authMethod?: any): Promise<CustomerProfile | null> {
    return DEMO_CUSTOMER_PROFILE;
  }

  async getCustomerOrders(_token?: string, _authMethod?: any): Promise<CustomerOrder[]> {
    return DEMO_ORDERS;
  }
}
