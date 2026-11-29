// Environment Configuration & Validation

export interface AppEnv {
  shopifyStoreDomain: string;
  shopifyStorefrontToken: string;
  shopifyApiVersion: string;
  useDemoData: boolean;
  customerAccountClientId?: string;
  customerAccountRedirectUri: string;
}

const DEFAULT_STORE_DOMAIN = 'eazf8k-q9.myshopify.com';
const DEFAULT_STOREFRONT_TOKEN = '115c8901888218aee7fe5bff65d4fc7c'; // Public storefront access token
const DEFAULT_API_VERSION = '2024-07';

export function getAppEnv(): AppEnv {
  const storeDomain =
    process.env.EXPO_PUBLIC_SHOPIFY_STORE_DOMAIN || DEFAULT_STORE_DOMAIN;
  const storefrontToken =
    process.env.EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN || DEFAULT_STOREFRONT_TOKEN;
  const apiVersion =
    process.env.EXPO_PUBLIC_SHOPIFY_API_VERSION || DEFAULT_API_VERSION;

  // By default, if EXPO_PUBLIC_USE_DEMO_DATA is 'true', we use demo mode.
  // If not set, we default to demo mode if credentials are empty or if explicitly requested.
  const useDemoData = process.env.EXPO_PUBLIC_USE_DEMO_DATA === 'true';

  return {
    shopifyStoreDomain: storeDomain,
    shopifyStorefrontToken: storefrontToken,
    shopifyApiVersion: apiVersion,
    useDemoData,
    customerAccountClientId: process.env.EXPO_PUBLIC_SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID || '',
    customerAccountRedirectUri:
      process.env.EXPO_PUBLIC_SHOPIFY_CUSTOMER_ACCOUNT_REDIRECT_URI ||
      'bottleshop://auth/callback',
  };
}

export const ENV = getAppEnv();
