import { CatalogProvider } from './types';
import {
  Product,
  Collection,
  Cart,
  CustomerProfile,
  CustomerOrder,
  CustomerAuthMethod,
  CatalogFilterState,
} from '../../types/shopify';
import { ENV } from '../../config/env';
import { filterEligibleProducts } from '../catalogEligibility';
import { parseCustomRating } from '../ratingService';
import {
  fetchCustomerAccountOrders,
  fetchCustomerAccountProfile,
  fetchStorefrontCustomerOrders,
  fetchStorefrontCustomerProfile,
} from './customerAuth';

export class ShopifyStorefrontProvider implements CatalogProvider {
  public readonly isDemo = false;
  private readonly endpoint: string;
  private readonly token: string;

  constructor() {
    this.endpoint = `https://${ENV.shopifyStoreDomain}/api/${ENV.shopifyApiVersion}/graphql.json`;
    this.token = ENV.shopifyStorefrontToken;
  }

  private async executeGraphQL<T>(query: string, variables?: Record<string, any>): Promise<T> {
    if (!this.token) {
      throw new Error(
        'Shopify Storefront Access Token is missing. Configure EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN.'
      );
    }

    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': this.token,
      },
      body: JSON.stringify({ query, variables }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Shopify API HTTP Error ${response.status}: ${errorText}`);
    }

    const json = await response.json();
    if (json.errors && json.errors.length > 0) {
      throw new Error(`Shopify GraphQL Error: ${json.errors[0].message}`);
    }

    return json.data as T;
  }

  private mapShopifyProduct(node: any): Product {
    const rawImages = node.images?.edges?.map((e: any) => e.node) || [];
    
    // Extract size from title if available (e.g. "Pine Ridge Cabernet Sauvignon - 750 ml")
    const sizeMatch = node.title?.match(/\b(\d+(\.\d+)?\s*(ml|l|fl\s*oz(\s*,\s*\d+-pack)?))\b/i);
    const fallbackSize = sizeMatch ? sizeMatch[0] : '750 mL';

    const rawVariants =
      node.variants?.edges?.map((e: any) => {
        const v = e.node;
        const sizeOption = v.selectedOptions?.find(
          (opt: any) =>
            opt.name.toLowerCase() === 'size' || opt.name.toLowerCase() === 'title'
        );
        const resolvedSize =
          sizeOption?.value && sizeOption.value !== 'Default Title'
            ? sizeOption.value
            : fallbackSize;

        return {
          id: v.id,
          title: v.title !== 'Default Title' ? v.title : resolvedSize,
          price: v.price,
          compareAtPrice: v.compareAtPrice,
          availableForSale: v.availableForSale,
          selectedOptions: v.selectedOptions || [],
          sku: v.sku,
          bottleSize: resolvedSize,
          image: v.image,
        };
      }) || [];

    const rawMetafields = node.metafields || [];
    const rating = parseCustomRating(rawMetafields);

    const tastingNoteField = rawMetafields.find(
      (m: any) => m && m.namespace === 'custom' && m.key === 'tasting_notes'
    );
    const regionField = rawMetafields.find(
      (m: any) => m && m.namespace === 'custom' && m.key === 'region'
    );

    // Format description text cleanly with line breaks
    let cleanDescription = node.description;
    if (node.descriptionHtml) {
      cleanDescription = node.descriptionHtml
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p>/gi, '\n\n')
        .replace(/<\/?[^>]+(>|$)/g, '')
        .trim();
    }

    return {
      id: node.id,
      title: node.title,
      handle: node.handle,
      vendor: node.vendor || 'The Bottle Shop',
      productType: node.productType || '',
      descriptionHtml: node.descriptionHtml,
      description: cleanDescription,
      availableForSale: node.availableForSale ?? true,
      featuredImage: rawImages[0] || null,
      images: rawImages,
      variants: rawVariants,
      tags: node.tags || [],
      metafields: rawMetafields,
      rating,
      tastingNotes: tastingNoteField?.value || null,
      region: regionField?.value || null,
      bottleSizes: rawVariants
        .map((v: any) => v.bottleSize)
        .filter((s: any): s is string => Boolean(s)),
    };
  }

  async getCollections(): Promise<Collection[]> {
    const query = `
      query GetCollections {
        collections(first: 20) {
          edges {
            node {
              id
              title
              handle
              description
              image {
                url
                altText
              }
            }
          }
        }
      }
    `;

    const data = await this.executeGraphQL<{ collections: { edges: { node: any }[] } }>(query);
    return data.collections.edges.map((e) => ({
      id: e.node.id,
      title: e.node.title,
      handle: e.node.handle,
      description: e.node.description,
      image: e.node.image,
    }));
  }

  private applyClientFilters(products: Product[], filters?: CatalogFilterState): Product[] {
    if (!filters) return products;
    return products.filter((p) => {
      if (filters.wineType) {
        const needle = filters.wineType.toLowerCase();
        const hay = `${p.title} ${p.productType} ${p.description} ${(p.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      if (filters.bottleSize) {
        const sizeNeedle = filters.bottleSize.toLowerCase().replace(/\s+/g, '');
        const hasSize =
          (p.bottleSizes || []).some((s) => s.toLowerCase().replace(/\s+/g, '').includes(sizeNeedle)) ||
          p.title.toLowerCase().replace(/\s+/g, '').includes(sizeNeedle);
        if (!hasSize) return false;
      }
      if (filters.priceRange) {
        const [minP, maxP] = filters.priceRange;
        const price = parseFloat(p.variants[0]?.price?.amount || '0');
        if (price < minP || price > maxP) return false;
      }
      return true;
    });
  }

  async getProducts(options?: {
    collectionHandle?: string;
    first?: number;
    after?: string;
    sortKey?: 'CREATED_AT' | 'BEST_SELLING' | 'PRICE' | 'TITLE';
    reverse?: boolean;
    filters?: CatalogFilterState;
  }): Promise<{ products: Product[]; hasNextPage: boolean; endCursor?: string }> {
    const first = options?.first || 40;

    let query: string;
    const variables: Record<string, any> = { first, after: options?.after || null };

    if (
      options?.collectionHandle &&
      options.collectionHandle !== 'all' &&
      options.collectionHandle !== 'deals'
    ) {
      query = `
        query GetProductsByCollection($handle: String!, $first: Int!, $after: String) {
          collection(handle: $handle) {
            products(first: $first, after: $after) {
              pageInfo {
                hasNextPage
                endCursor
              }
              edges {
                node {
                  id
                  title
                  handle
                  vendor
                  productType
                  tags
                  availableForSale
                  description
                  descriptionHtml
                  images(first: 5) {
                    edges {
                      node {
                        url
                        altText
                      }
                    }
                  }
                  variants(first: 10) {
                    edges {
                      node {
                        id
                        title
                        availableForSale
                        price {
                          amount
                          currencyCode
                        }
                        compareAtPrice {
                          amount
                          currencyCode
                        }
                        selectedOptions {
                          name
                          value
                        }
                      }
                    }
                  }
                  metafields(identifiers: [
                    {namespace: "custom", key: "rating"},
                    {namespace: "custom", key: "tasting_notes"},
                    {namespace: "custom", key: "region"}
                  ]) {
                    namespace
                    key
                    value
                    type
                  }
                }
              }
            }
          }
        }
      `;
      variables.handle = options.collectionHandle;
      const data = await this.executeGraphQL<{ collection: { products: any } }>(query, variables);
      if (!data.collection) {
        return { products: [], hasNextPage: false };
      }
      const rawProducts = data.collection.products.edges.map((e: any) =>
        this.mapShopifyProduct(e.node)
      );
      const eligible = this.applyClientFilters(filterEligibleProducts(rawProducts), options?.filters);
      return {
        products: eligible,
        hasNextPage: data.collection.products.pageInfo.hasNextPage,
        endCursor: data.collection.products.pageInfo.endCursor,
      };
    } else {
      variables.sortKey = options?.sortKey || 'CREATED_AT';
      variables.reverse = options?.reverse ?? true;
      query = `
        query GetProducts($first: Int!, $after: String, $sortKey: ProductSortKeys, $reverse: Boolean) {
          products(first: $first, after: $after, sortKey: $sortKey, reverse: $reverse) {
            pageInfo {
              hasNextPage
              endCursor
            }
            edges {
              node {
                id
                title
                handle
                vendor
                productType
                tags
                availableForSale
                description
                descriptionHtml
                images(first: 5) {
                  edges {
                    node {
                      url
                      altText
                    }
                  }
                }
                variants(first: 10) {
                  edges {
                    node {
                      id
                      title
                      availableForSale
                      price {
                        amount
                        currencyCode
                      }
                      compareAtPrice {
                        amount
                        currencyCode
                      }
                      selectedOptions {
                        name
                        value
                      }
                    }
                  }
                }
                metafields(identifiers: [
                  {namespace: "custom", key: "rating"},
                  {namespace: "custom", key: "tasting_notes"},
                  {namespace: "custom", key: "region"}
                ]) {
                  namespace
                  key
                  value
                  type
                }
              }
            }
          }
        }
      `;
      const data = await this.executeGraphQL<{ products: any }>(query, variables);
      let rawProducts = data.products.edges.map((e: any) => this.mapShopifyProduct(e.node));
      if (options?.collectionHandle === 'deals') {
        const onSale = rawProducts.filter((p: Product) => {
          const v = p.variants[0];
          return (
            v?.compareAtPrice?.amount &&
            parseFloat(v.compareAtPrice.amount) > parseFloat(v.price.amount)
          );
        });
        rawProducts = onSale;
      }
      const eligible = this.applyClientFilters(filterEligibleProducts(rawProducts), options?.filters);
      return {
        products: eligible,
        hasNextPage: data.products.pageInfo.hasNextPage,
        endCursor: data.products.pageInfo.endCursor,
      };
    }
  }

  async getProductByHandle(handle: string): Promise<Product | null> {
    const query = `
      query GetProductByHandle($handle: String!) {
        product(handle: $handle) {
          id
          title
          handle
          vendor
          productType
          tags
          availableForSale
          description
          descriptionHtml
          images(first: 10) {
            edges {
              node {
                url
                altText
              }
            }
          }
          variants(first: 15) {
            edges {
              node {
                id
                title
                availableForSale
                price {
                  amount
                  currencyCode
                }
                selectedOptions {
                  name
                  value
                }
              }
            }
          }
          metafields(identifiers: [
            {namespace: "custom", key: "rating"},
            {namespace: "custom", key: "tasting_notes"},
            {namespace: "custom", key: "region"}
          ]) {
            namespace
            key
            value
            type
          }
        }
      }
    `;

    const data = await this.executeGraphQL<{ product: any }>(query, { handle });
    if (!data.product) return null;
    const mapped = this.mapShopifyProduct(data.product);
    return filterEligibleProducts([mapped]).length ? mapped : null;
  }

  async getProductById(id: string): Promise<Product | null> {
    const query = `
      query GetProductById($id: ID!) {
        product(id: $id) {
          id
          title
          handle
          vendor
          productType
          tags
          availableForSale
          description
          descriptionHtml
          images(first: 10) {
            edges {
              node {
                url
                altText
              }
            }
          }
          variants(first: 15) {
            edges {
              node {
                id
                title
                availableForSale
                price {
                  amount
                  currencyCode
                }
                selectedOptions {
                  name
                  value
                }
              }
            }
          }
          metafields(identifiers: [
            {namespace: "custom", key: "rating"},
            {namespace: "custom", key: "tasting_notes"},
            {namespace: "custom", key: "region"}
          ]) {
            namespace
            key
            value
            type
          }
        }
      }
    `;

    const data = await this.executeGraphQL<{ product: any }>(query, { id });
    if (!data.product) return null;
    const mapped = this.mapShopifyProduct(data.product);
    return filterEligibleProducts([mapped]).length ? mapped : null;
  }

  async searchProducts(queryText: string, filters?: CatalogFilterState): Promise<Product[]> {
    if (!queryText.trim()) return [];

    const query = `
      query SearchProducts($query: String!) {
        products(first: 25, query: $query) {
          edges {
            node {
              id
              title
              handle
              vendor
              productType
              tags
              availableForSale
              images(first: 3) {
                edges {
                  node {
                    url
                    altText
                  }
                }
              }
              variants(first: 5) {
                edges {
                  node {
                    id
                    title
                    availableForSale
                    price {
                      amount
                      currencyCode
                    }
                    selectedOptions {
                      name
                      value
                    }
                  }
                }
              }
              metafields(identifiers: [
                {namespace: "custom", key: "rating"},
                {namespace: "custom", key: "tasting_notes"}
              ]) {
                namespace
                key
                value
                type
              }
            }
          }
        }
      }
    `;

    const data = await this.executeGraphQL<{ products: { edges: { node: any }[] } }>(query, {
      query: queryText,
    });

    const raw = data.products.edges.map((e) => this.mapShopifyProduct(e.node));
    return filterEligibleProducts(raw);
  }

  private mapShopifyCart(cartData: any): Cart {
    const lines =
      cartData.lines?.edges?.map((e: any) => {
        const line = e.node;
        const merchandise = line.merchandise;
        const product = merchandise.product || {};
        
        // Extract bottle size if title is 'Default Title'
        const sizeMatch = product.title?.match(/\b(\d+(\.\d+)?\s*(ml|l|fl\s*oz(\s*,\s*\d+-pack)?))\b/i);
        const resolvedSize =
          merchandise.title && merchandise.title !== 'Default Title'
            ? merchandise.title
            : sizeMatch ? sizeMatch[0] : '750 mL';

        const lineQty = typeof line.quantity === 'number' ? line.quantity : 1;
        const priceAmount = parseFloat(merchandise.price?.amount || '0');
        const costAmount = (priceAmount * lineQty).toFixed(2);

        return {
          id: line.id,
          quantity: lineQty,
          variant: {
            id: merchandise.id,
            title: merchandise.title !== 'Default Title' ? merchandise.title : resolvedSize,
            price: merchandise.price,
            availableForSale:
              merchandise.availableForSale ?? product.availableForSale ?? false,
            selectedOptions: merchandise.selectedOptions || [],
            bottleSize: resolvedSize,
          },
          product: {
            id: product.id || '',
            title: product.title || 'Fine Beverage',
            handle: product.handle || '',
            vendor: product.vendor || 'The Bottle Shop',
            availableForSale: product.availableForSale ?? false,
            featuredImage: merchandise.image || product.featuredImage || null,
          },
          cost: {
            totalAmount: {
              amount: costAmount,
              currencyCode: merchandise.price?.currencyCode || 'USD',
            },
          },
        };
      }) || [];

    let computedSubtotal = 0;
    let computedTotalQuantity = 0;
    for (const l of lines) {
      computedSubtotal += parseFloat(l.cost?.totalAmount?.amount || '0');
      computedTotalQuantity += l.quantity;
    }

    const rawSubtotal = cartData.cost?.subtotalAmount?.amount;
    const resolvedSubtotalAmount =
      rawSubtotal && parseFloat(rawSubtotal) > 0
        ? parseFloat(rawSubtotal).toFixed(2)
        : computedSubtotal.toFixed(2);

    return {
      id: cartData.id,
      checkoutUrl: cartData.checkoutUrl,
      totalQuantity: cartData.totalQuantity > 0 ? cartData.totalQuantity : computedTotalQuantity,
      cost: {
        subtotalAmount: {
          amount: resolvedSubtotalAmount,
          currencyCode: cartData.cost?.subtotalAmount?.currencyCode || 'USD',
        },
        totalAmount: {
          amount: resolvedSubtotalAmount,
          currencyCode: cartData.cost?.totalAmount?.currencyCode || 'USD',
        },
        totalTaxAmount: cartData.cost?.totalTaxAmount || { amount: '0.00', currencyCode: 'USD' },
      },
      lines,
    };
  }

  async createCart(lines: { variantId: string; quantity: number }[]): Promise<Cart> {
    const query = `
      mutation CartCreate($input: CartInput!) {
        cartCreate(input: $input) {
          cart {
            id
            checkoutUrl
            totalQuantity
            cost {
              subtotalAmount { amount currencyCode }
              totalAmount { amount currencyCode }
              totalTaxAmount { amount currencyCode }
            }
            lines(first: 50) {
              edges {
                node {
                  id
                  quantity
                  cost {
                    totalAmount { amount currencyCode }
                  }
                  merchandise {
                    ... on ProductVariant {
                      id
                      title
                      availableForSale
                      price { amount currencyCode }
                      image { url altText }
                      product {
                        id
                        title
                        handle
                        vendor
                        availableForSale
                        featuredImage { url altText }
                      }
                    }
                  }
                }
              }
            }
          }
          userErrors {
            code
            field
            message
          }
        }
      }
    `;

    const input = {
      lines: lines.map((l) => ({ merchandiseId: l.variantId, quantity: l.quantity })),
    };

    const data = await this.executeGraphQL<{ cartCreate: { cart: any; userErrors: any[] } }>(
      query,
      { input }
    );

    if (data.cartCreate.userErrors && data.cartCreate.userErrors.length > 0) {
      throw new Error(`Cart error: ${data.cartCreate.userErrors[0].message}`);
    }

    return this.mapShopifyCart(data.cartCreate.cart);
  }

  async addLineToCart(cartId: string, variantId: string, quantity: number): Promise<Cart> {
    const query = `
      mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
        cartLinesAdd(cartId: $cartId, lines: $lines) {
          cart {
            id
            checkoutUrl
            totalQuantity
            cost {
              subtotalAmount { amount currencyCode }
              totalAmount { amount currencyCode }
              totalTaxAmount { amount currencyCode }
            }
            lines(first: 50) {
              edges {
                node {
                  id
                  quantity
                  cost {
                    totalAmount { amount currencyCode }
                  }
                  merchandise {
                    ... on ProductVariant {
                      id
                      title
                      availableForSale
                      price { amount currencyCode }
                      image { url altText }
                      product {
                        id
                        title
                        handle
                        vendor
                        availableForSale
                        featuredImage { url altText }
                      }
                    }
                  }
                }
              }
            }
          }
          userErrors {
            code
            field
            message
          }
        }
      }
    `;

    const lines = [{ merchandiseId: variantId, quantity }];
    const data = await this.executeGraphQL<{ cartLinesAdd: { cart: any; userErrors: any[] } }>(
      query,
      { cartId, lines }
    );

    if (data.cartLinesAdd.userErrors && data.cartLinesAdd.userErrors.length > 0) {
      throw new Error(`Add line error: ${data.cartLinesAdd.userErrors[0].message}`);
    }

    return this.mapShopifyCart(data.cartLinesAdd.cart);
  }

  async updateCartLine(cartId: string, lineId: string, quantity: number): Promise<Cart> {
    const query = `
      mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
        cartLinesUpdate(cartId: $cartId, lines: $lines) {
          cart {
            id
            checkoutUrl
            totalQuantity
            cost {
              subtotalAmount { amount currencyCode }
              totalAmount { amount currencyCode }
            }
            lines(first: 50) {
              edges {
                node {
                  id
                  quantity
                  cost {
                    totalAmount { amount currencyCode }
                  }
                  merchandise {
                    ... on ProductVariant {
                      id
                      title
                      availableForSale
                      price { amount currencyCode }
                      product { id title handle vendor availableForSale }
                    }
                  }
                }
              }
            }
          }
          userErrors {
            code
            field
            message
          }
        }
      }
    `;

    const lines = [{ id: lineId, quantity }];
    const data = await this.executeGraphQL<{ cartLinesUpdate: { cart: any; userErrors: any[] } }>(
      query,
      { cartId, lines }
    );

    if (data.cartLinesUpdate.userErrors && data.cartLinesUpdate.userErrors.length > 0) {
      throw new Error(`Update cart line error: ${data.cartLinesUpdate.userErrors[0].message}`);
    }

    return this.mapShopifyCart(data.cartLinesUpdate.cart);
  }

  async removeCartLine(cartId: string, lineId: string): Promise<Cart> {
    const query = `
      mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
        cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
          cart {
            id
            checkoutUrl
            totalQuantity
            cost {
              subtotalAmount { amount currencyCode }
              totalAmount { amount currencyCode }
            }
            lines(first: 50) {
              edges {
                node {
                  id
                  quantity
                  cost {
                    totalAmount { amount currencyCode }
                  }
                  merchandise {
                    ... on ProductVariant {
                      id
                      title
                      availableForSale
                      price { amount currencyCode }
                      product { id title handle vendor availableForSale }
                    }
                  }
                }
              }
            }
          }
          userErrors {
            code
            field
            message
          }
        }
      }
    `;

    const lineIds = [lineId];
    const data = await this.executeGraphQL<{ cartLinesRemove: { cart: any; userErrors: any[] } }>(
      query,
      { cartId, lineIds }
    );

    if (data.cartLinesRemove.userErrors && data.cartLinesRemove.userErrors.length > 0) {
      throw new Error(`Remove cart line error: ${data.cartLinesRemove.userErrors[0].message}`);
    }

    return this.mapShopifyCart(data.cartLinesRemove.cart);
  }

  async getCustomerProfile(
    token?: string,
    authMethod: CustomerAuthMethod = 'customer-account-api'
  ): Promise<CustomerProfile | null> {
    if (!token) return null;
    if (authMethod === 'storefront') {
      return fetchStorefrontCustomerProfile(token);
    }
    return fetchCustomerAccountProfile(token);
  }

  async getCustomerOrders(
    token?: string,
    authMethod: CustomerAuthMethod = 'customer-account-api'
  ): Promise<CustomerOrder[]> {
    if (!token) return [];
    if (authMethod === 'storefront') {
      return fetchStorefrontCustomerOrders(token);
    }
    return fetchCustomerAccountOrders(token);
  }
}
