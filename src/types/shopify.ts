// Shopify Storefront & Bottle Shop Core Domain Types

export interface ProductImage {
  id?: string;
  url: string;
  altText?: string | null;
  width?: number;
  height?: number;
}

export interface SelectedOption {
  name: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  title: string;
  price: {
    amount: string;
    currencyCode: string;
  };
  compareAtPrice?: {
    amount: string;
    currencyCode: string;
  } | null;
  availableForSale: boolean;
  selectedOptions: SelectedOption[];
  image?: ProductImage | null;
  sku?: string | null;
  bottleSize?: string;
}

export interface Metafield {
  namespace: string;
  key: string;
  value: string;
  type?: string;
}

export interface ParsedRating {
  value: number;       // Numeric rating, e.g. 4.8
  scaleMax: number;    // Usually 5.0
  reviewCount?: number; // Only if genuinely present, NEVER fabricated
  formatted: string;   // "4.8"
}

export interface Product {
  id: string;
  title: string;
  handle: string;
  vendor: string;
  productType: string;
  descriptionHtml?: string;
  description?: string;
  availableForSale: boolean;
  featuredImage?: ProductImage | null;
  images: ProductImage[];
  variants: ProductVariant[];
  tags: string[];
  metafields?: (Metafield | null)[];
  rating?: ParsedRating | null;
  tastingNotes?: string | null;
  region?: string | null;
  bottleSizes?: string[]; // e.g. ["375 mL", "750 mL", "1.5 L"]
  isAppEligible?: boolean;
}

export interface Collection {
  id: string;
  title: string;
  handle: string;
  description?: string;
  image?: ProductImage | null;
  productCount?: number;
}

export interface CartLine {
  id: string;
  quantity: number;
  variant: ProductVariant;
  product: {
    id: string;
    title: string;
    handle: string;
    vendor: string;
    availableForSale?: boolean;
    featuredImage?: ProductImage | null;
    tastingNotes?: string | null;
  };
  cost: {
    totalAmount: {
      amount: string;
      currencyCode: string;
    };
  };
}

export interface Cart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: {
    subtotalAmount: {
      amount: string;
      currencyCode: string;
    };
    totalAmount: {
      amount: string;
      currencyCode: string;
    };
    totalTaxAmount?: {
      amount: string;
      currencyCode: string;
    } | null;
  };
  lines: CartLine[];
}

export interface CustomerOrderLine {
  id: string;
  title: string;
  quantity: number;
  variantTitle?: string;
  imageUrl?: string;
  price: string;
}

export interface CustomerOrder {
  id: string;
  orderNumber: string;
  processedAt: string;
  financialStatus: string;
  fulfillmentStatus: string;
  totalPrice: {
    amount: string;
    currencyCode: string;
  };
  lineItems: CustomerOrderLine[];
}

export interface CustomerAddress {
  id: string;
  name?: string | null;
  address1?: string | null;
  address2?: string | null;
  city?: string | null;
  provinceCode?: string | null;
  zip?: string | null;
  country?: string | null;
  phone?: string | null;
}

export interface CustomerProfile {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  email: string;
  phone?: string | null;
  defaultAddress?: CustomerAddress | null;
  addresses?: CustomerAddress[];
}

export type CustomerAuthMethod =
  | 'customer-account-api'
  | 'storefront'
  | 'web-portal'
  | 'demo';

export interface ShopifyAuthSession {
  authMethod: CustomerAuthMethod;
  accessToken: string;
  refreshToken?: string;
  idToken?: string;
  expiresAt: number;
}

export type ViewMode = 'grid' | 'list';

export interface CatalogFilterState {
  category?: string;
  wineType?: string;
  bottleSize?: string;
  priceRange?: [number, number];
  searchQuery?: string;
  inStockOnly?: boolean;
}
