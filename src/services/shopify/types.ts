import {
  Product,
  Collection,
  Cart,
  CustomerProfile,
  CustomerOrder,
  CustomerAuthMethod,
  CatalogFilterState,
} from '../../types/shopify';

export interface CatalogProvider {
  readonly isDemo: boolean;
  getCollections(): Promise<Collection[]>;
  getProducts(options?: {
    collectionHandle?: string;
    first?: number;
    after?: string;
    sortKey?: 'CREATED_AT' | 'BEST_SELLING' | 'PRICE' | 'TITLE';
    reverse?: boolean;
    filters?: CatalogFilterState;
  }): Promise<{ products: Product[]; hasNextPage: boolean; endCursor?: string }>;
  getProductByHandle(handle: string): Promise<Product | null>;
  getProductById(id: string): Promise<Product | null>;
  searchProducts(query: string, filters?: CatalogFilterState): Promise<Product[]>;
  createCart(lines: { variantId: string; quantity: number }[]): Promise<Cart>;
  addLineToCart(cartId: string, variantId: string, quantity: number): Promise<Cart>;
  updateCartLine(cartId: string, lineId: string, quantity: number): Promise<Cart>;
  removeCartLine(cartId: string, lineId: string): Promise<Cart>;
  getCustomerProfile(token?: string, authMethod?: CustomerAuthMethod): Promise<CustomerProfile | null>;
  getCustomerOrders(token?: string, authMethod?: CustomerAuthMethod): Promise<CustomerOrder[]>;
}
