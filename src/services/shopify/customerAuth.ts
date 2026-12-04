import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ENV } from '../../config/env';
import {
  CustomerAddress,
  CustomerOrder,
  CustomerProfile,
  ShopifyAuthSession,
} from '../../types/shopify';

const PENDING_PKCE_KEY = '@bottle_shop_oauth_pkce_v1';
const CUSTOM_CLIENT_ID_KEY = '@bottle_shop_customer_client_id_v1';

interface OpenIdConfig {
  authorization_endpoint: string;
  token_endpoint: string;
  end_session_endpoint?: string;
}

interface CustomerAccountApiDiscovery {
  graphql_api: string;
}

interface PendingPkceState {
  state: string;
  nonce: string;
  codeVerifier: string;
  redirectUri: string;
  clientId: string;
  createdAt: number;
}

// ============================================================================
// Pure-JS SHA-256 + Base64URL helpers (for PKCE S256 across Web, iOS, Android)
// ============================================================================

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

export function sha256Bytes(input: string): Uint8Array {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, w[i - 15]) ^ rotr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
      const s1 = rotr(17, w[i - 2]) ^ rotr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  outView.setUint32(0, h0, false);
  outView.setUint32(4, h1, false);
  outView.setUint32(8, h2, false);
  outView.setUint32(12, h3, false);
  outView.setUint32(16, h4, false);
  outView.setUint32(20, h5, false);
  outView.setUint32(24, h6, false);
  outView.setUint32(28, h7, false);
  return out;
}

const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function bytesToBase64Url(bytes: Uint8Array): string {
  let result = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;

    result += BASE64_CHARS[b0 >> 2];
    result += BASE64_CHARS[((b0 & 0x03) << 4) | (b1 >> 4)];
    result += i + 1 < bytes.length ? BASE64_CHARS[((b1 & 0x0f) << 2) | (b2 >> 6)] : '';
    result += i + 2 < bytes.length ? BASE64_CHARS[b2 & 0x3f] : '';
  }
  return result.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function generatePkceVerifier(length = 64): string {
  const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const randomValues = new Uint8Array(length);
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(randomValues);
  } else {
    for (let i = 0; i < length; i++) {
      randomValues[i] = Math.floor(Math.random() * 256);
    }
  }
  let out = '';
  for (let i = 0; i < length; i++) {
    out += charset[randomValues[i] % charset.length];
  }
  return out;
}

export async function generatePkceChallenge(verifier: string): Promise<string> {
  if (typeof globalThis.crypto?.subtle?.digest === 'function') {
    const digest = await globalThis.crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(verifier)
    );
    return bytesToBase64Url(new Uint8Array(digest));
  }
  return bytesToBase64Url(sha256Bytes(verifier));
}

// ============================================================================
// Client ID & Redirect URI resolution
// ============================================================================

export async function getConfiguredCustomerClientId(): Promise<string> {
  if (ENV.customerAccountClientId?.trim()) {
    return ENV.customerAccountClientId.trim();
  }
  try {
    const stored = await AsyncStorage.getItem(CUSTOM_CLIENT_ID_KEY);
    return stored?.trim() || '';
  } catch {
    return '';
  }
}

export async function saveCustomCustomerClientId(clientId: string): Promise<void> {
  const trimmed = clientId.trim();
  if (!trimmed) {
    await AsyncStorage.removeItem(CUSTOM_CLIENT_ID_KEY);
    return;
  }
  await AsyncStorage.setItem(CUSTOM_CLIENT_ID_KEY, trimmed);
}

export function getOAuthRedirectUri(): string {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return ENV.customerAccountRedirectUri || 'bottleshop://auth/callback';
}

// ============================================================================
// Discovery Endpoints
// ============================================================================

let cachedOpenId: OpenIdConfig | null = null;
let cachedApiDiscovery: CustomerAccountApiDiscovery | null = null;

export async function discoverOpenIdConfig(): Promise<OpenIdConfig> {
  if (cachedOpenId) return cachedOpenId;
  const url = `https://${ENV.shopifyStoreDomain}/.well-known/openid-configuration`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Shopify OpenID discovery failed (${res.status})`);
  }
  cachedOpenId = (await res.json()) as OpenIdConfig;
  return cachedOpenId;
}

export async function discoverCustomerAccountApi(): Promise<CustomerAccountApiDiscovery> {
  if (cachedApiDiscovery) return cachedApiDiscovery;
  const url = `https://${ENV.shopifyStoreDomain}/.well-known/customer-account-api`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Shopify Customer Account API discovery failed (${res.status})`);
  }
  cachedApiDiscovery = (await res.json()) as CustomerAccountApiDiscovery;
  return cachedApiDiscovery;
}

// ============================================================================
// OAuth 2.0 + PKCE Sign In & Token Exchange (New Customer Accounts)
// ============================================================================

export async function buildShopifyOAuthUrl(
  explicitClientId?: string,
  loginHint?: string
): Promise<string> {
  const clientId = (explicitClientId?.trim() || (await getConfiguredCustomerClientId())).trim();
  if (!clientId) {
    throw new Error(
      'Missing Customer Account API Client ID. Add your Headless Client ID from Shopify Admin to connect Shopify login.'
    );
  }

  const openId = await discoverOpenIdConfig();
  const redirectUri = getOAuthRedirectUri();
  const codeVerifier = generatePkceVerifier(64);
  const codeChallenge = await generatePkceChallenge(codeVerifier);
  const state = generatePkceVerifier(24);
  const nonce = generatePkceVerifier(24);

  const pending: PendingPkceState = {
    state,
    nonce,
    codeVerifier,
    redirectUri,
    clientId,
    createdAt: Date.now(),
  };

  await AsyncStorage.setItem(PENDING_PKCE_KEY, JSON.stringify(pending));

  const params = new URLSearchParams({
    client_id: clientId,
    scope: 'openid email customer-account-api:full',
    redirect_uri: redirectUri,
    response_type: 'code',
    state,
    nonce,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  });

  if (loginHint?.trim()) {
    params.set('login_hint', loginHint.trim());
  }

  return `${openId.authorization_endpoint}?${params.toString()}`;
}

export async function completeShopifyOAuthCallback(
  callbackUrl: string
): Promise<ShopifyAuthSession | null> {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(callbackUrl);
  } catch {
    return null;
  }

  const errorParam = parsedUrl.searchParams.get('error');
  if (errorParam) {
    const desc = parsedUrl.searchParams.get('error_description') || errorParam;
    await AsyncStorage.removeItem(PENDING_PKCE_KEY);
    throw new Error(`Shopify login returned an error: ${desc}`);
  }

  const code = parsedUrl.searchParams.get('code');
  const state = parsedUrl.searchParams.get('state');
  if (!code || !state) {
    return null;
  }

  const pendingRaw = await AsyncStorage.getItem(PENDING_PKCE_KEY);
  if (!pendingRaw) {
    return null;
  }

  const pending = JSON.parse(pendingRaw) as PendingPkceState;
  await AsyncStorage.removeItem(PENDING_PKCE_KEY);

  if (pending.state !== state) {
    throw new Error('Shopify login state mismatch. Please try signing in again.');
  }

  const openId = await discoverOpenIdConfig();
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: pending.clientId,
    redirect_uri: pending.redirectUri,
    code,
    code_verifier: pending.codeVerifier,
  });

  const tokenRes = await fetch(openId.token_endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  });

  const tokenJson = await tokenRes.json();
  if (!tokenRes.ok || !tokenJson.access_token) {
    throw new Error(
      tokenJson.error_description || tokenJson.error || `Token exchange failed (${tokenRes.status})`
    );
  }

  const expiresInSec = Number(tokenJson.expires_in) || 3600;
  return {
    authMethod: 'customer-account-api',
    accessToken: tokenJson.access_token,
    refreshToken: tokenJson.refresh_token,
    idToken: tokenJson.id_token,
    expiresAt: Date.now() + expiresInSec * 1000,
  };
}

export async function refreshCustomerAccountSession(
  session: ShopifyAuthSession
): Promise<ShopifyAuthSession | null> {
  if (!session.refreshToken || session.authMethod !== 'customer-account-api') {
    return null;
  }
  const clientId = await getConfiguredCustomerClientId();
  if (!clientId) return null;

  const openId = await discoverOpenIdConfig();
  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    client_id: clientId,
    refresh_token: session.refreshToken,
  });

  const res = await fetch(openId.token_endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!res.ok) return null;
  const json = await res.json();
  if (!json.access_token) return null;

  const expiresInSec = Number(json.expires_in) || 3600;
  return {
    authMethod: 'customer-account-api',
    accessToken: json.access_token,
    refreshToken: json.refresh_token || session.refreshToken,
    idToken: json.id_token || session.idToken,
    expiresAt: Date.now() + expiresInSec * 1000,
  };
}

export async function buildShopifyLogoutUrl(idToken?: string): Promise<string | null> {
  if (!idToken) return null;
  try {
    const openId = await discoverOpenIdConfig();
    if (!openId.end_session_endpoint) return null;
    const params = new URLSearchParams({
      id_token_hint: idToken,
      post_logout_redirect_uri: getOAuthRedirectUri(),
    });
    return `${openId.end_session_endpoint}?${params.toString()}`;
  } catch {
    return null;
  }
}

// ============================================================================
// Customer Account API GraphQL (for OAuth tokens)
// ============================================================================

async function executeCustomerAccountGraphQL<T>(
  accessToken: string,
  query: string,
  variables?: Record<string, any>
): Promise<T> {
  const discovery = await discoverCustomerAccountApi();
  const res = await fetch(discovery.graphql_api, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: accessToken,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Shopify Customer Account API HTTP ${res.status}: ${txt}`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(json.errors[0].message);
  }
  return json.data as T;
}

export async function fetchCustomerAccountProfile(accessToken: string): Promise<CustomerProfile | null> {
  const query = `
    query GetCustomerProfile {
      customer {
        id
        firstName
        lastName
        displayName
        emailAddress {
          emailAddress
        }
        phoneNumber {
          phoneNumber
        }
        defaultAddress {
          id
          firstName
          lastName
          address1
          address2
          city
          zoneCode
          zip
          territoryCode
          phoneNumber
        }
        addresses(first: 10) {
          edges {
            node {
              id
              firstName
              lastName
              address1
              address2
              city
              zoneCode
              zip
              territoryCode
              phoneNumber
            }
          }
        }
      }
    }
  `;

  const data = await executeCustomerAccountGraphQL<{ customer: any }>(accessToken, query);
  const c = data?.customer;
  if (!c) return null;

  const mapAddress = (a: any): CustomerAddress => ({
    id: a.id,
    name: [a.firstName, a.lastName].filter(Boolean).join(' ') || c.displayName,
    address1: a.address1,
    address2: a.address2,
    city: a.city,
    provinceCode: a.zoneCode,
    zip: a.zip,
    country: a.territoryCode,
    phone: a.phoneNumber,
  });

  const addresses = (c.addresses?.edges || []).map((e: any) => mapAddress(e.node));

  return {
    id: c.id,
    firstName: c.firstName || '',
    lastName: c.lastName || '',
    displayName: c.displayName || [c.firstName, c.lastName].filter(Boolean).join(' ') || 'Shopify Customer',
    email: c.emailAddress?.emailAddress || '',
    phone: c.phoneNumber?.phoneNumber || null,
    defaultAddress: c.defaultAddress ? mapAddress(c.defaultAddress) : addresses[0] || null,
    addresses,
  };
}

export async function fetchCustomerAccountOrders(accessToken: string): Promise<CustomerOrder[]> {
  const query = `
    query GetCustomerOrders {
      customer {
        orders(first: 20, sortKey: PROCESSED_AT, reverse: true) {
          edges {
            node {
              id
              name
              processedAt
              financialStatus
              fulfillmentStatus
              totalPrice {
                amount
                currencyCode
              }
              lineItems(first: 10) {
                edges {
                  node {
                    id
                    title
                    quantity
                    variantTitle
                    image {
                      url
                    }
                    price {
                      amount
                      currencyCode
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

  const data = await executeCustomerAccountGraphQL<{ customer: any }>(accessToken, query);
  const edges = data?.customer?.orders?.edges || [];

  return edges.map(({ node }: any) => ({
    id: node.id,
    orderNumber: node.name || '#ORDER',
    processedAt: node.processedAt ? new Date(node.processedAt).toLocaleDateString() : '',
    financialStatus: node.financialStatus || 'PAID',
    fulfillmentStatus: node.fulfillmentStatus || 'UNFULFILLED',
    totalPrice: {
      amount: node.totalPrice?.amount || '0.00',
      currencyCode: node.totalPrice?.currencyCode || 'USD',
    },
    lineItems: (node.lineItems?.edges || []).map((li: any) => ({
      id: li.node.id,
      title: li.node.title,
      quantity: li.node.quantity,
      variantTitle: li.node.variantTitle || undefined,
      imageUrl: li.node.image?.url || undefined,
      price: li.node.price?.amount || '0.00',
    })),
  }));
}

// ============================================================================
// Storefront API Classic Customer Auth (Email + Password, if store scope permits)
// ============================================================================

async function executeStorefrontAuthGraphQL<T>(
  query: string,
  variables?: Record<string, any>
): Promise<T> {
  const endpoint = `https://${ENV.shopifyStoreDomain}/api/${ENV.shopifyApiVersion}/graphql.json`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': ENV.shopifyStorefrontToken,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Shopify Storefront HTTP ${res.status}: ${txt}`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    const first = json.errors[0];
    if (
      first?.extensions?.code === 'ACCESS_DENIED' ||
      String(first?.message || '').includes('unauthenticated_write_customers')
    ) {
      throw new Error(
        'Email/password login is disabled on this Shopify store token (requires unauthenticated_write_customers scope or Shopify New Customer Accounts OAuth).'
      );
    }
    throw new Error(first.message);
  }
  return json.data as T;
}

export async function signInWithStorefrontPassword(
  email: string,
  password: string
): Promise<ShopifyAuthSession> {
  const mutation = `
    mutation CustomerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
      customerAccessTokenCreate(input: $input) {
        customerAccessToken {
          accessToken
          expiresAt
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `;

  const data = await executeStorefrontAuthGraphQL<{
    customerAccessTokenCreate: {
      customerAccessToken: { accessToken: string; expiresAt: string } | null;
      customerUserErrors: { code: string; message: string }[];
    };
  }>(mutation, { input: { email: email.trim(), password } });

  const result = data.customerAccessTokenCreate;
  if (result.customerUserErrors?.length) {
    throw new Error(result.customerUserErrors[0].message);
  }
  if (!result.customerAccessToken?.accessToken) {
    throw new Error('Invalid email or password for your Shopify store account.');
  }

  return {
    authMethod: 'storefront',
    accessToken: result.customerAccessToken.accessToken,
    expiresAt: new Date(result.customerAccessToken.expiresAt).getTime(),
  };
}

export async function registerWithStorefrontCustomer(
  firstName: string,
  lastName: string,
  email: string,
  password: string
): Promise<ShopifyAuthSession> {
  const createMutation = `
    mutation CustomerCreate($input: CustomerCreateInput!) {
      customerCreate(input: $input) {
        customer {
          id
          email
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `;

  const data = await executeStorefrontAuthGraphQL<{
    customerCreate: {
      customer: { id: string; email: string } | null;
      customerUserErrors: { code: string; message: string }[];
    };
  }>(createMutation, {
    input: {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      password,
    },
  });

  const userErrors = data.customerCreate?.customerUserErrors;
  if (userErrors?.length) {
    throw new Error(userErrors[0].message);
  }

  return signInWithStorefrontPassword(email, password);
}

export async function fetchStorefrontCustomerProfile(
  accessToken: string
): Promise<CustomerProfile | null> {
  const query = `
    query GetStorefrontCustomer($token: String!) {
      customer(customerAccessToken: $token) {
        id
        firstName
        lastName
        displayName
        email
        phone
        defaultAddress {
          id
          name
          address1
          address2
          city
          provinceCode
          zip
          country
          phone
        }
        addresses(first: 10) {
          edges {
            node {
              id
              name
              address1
              address2
              city
              provinceCode
              zip
              country
              phone
            }
          }
        }
      }
    }
  `;

  const data = await executeStorefrontAuthGraphQL<{ customer: any }>(query, { token: accessToken });
  const c = data?.customer;
  if (!c) return null;

  return {
    id: c.id,
    firstName: c.firstName || '',
    lastName: c.lastName || '',
    displayName: c.displayName || [c.firstName, c.lastName].filter(Boolean).join(' ') || c.email,
    email: c.email || '',
    phone: c.phone || null,
    defaultAddress: c.defaultAddress || null,
    addresses: (c.addresses?.edges || []).map((e: any) => e.node),
  };
}

export async function fetchStorefrontCustomerOrders(
  accessToken: string
): Promise<CustomerOrder[]> {
  const query = `
    query GetStorefrontCustomerOrders($token: String!) {
      customer(customerAccessToken: $token) {
        orders(first: 20, sortKey: PROCESSED_AT, reverse: true) {
          edges {
            node {
              id
              orderNumber
              processedAt
              financialStatus
              fulfillmentStatus
              totalPrice {
                amount
                currencyCode
              }
              lineItems(first: 10) {
                edges {
                  node {
                    title
                    quantity
                    variant {
                      title
                      image {
                        url
                      }
                      price {
                        amount
                        currencyCode
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

  const data = await executeStorefrontAuthGraphQL<{ customer: any }>(query, { token: accessToken });
  const edges = data?.customer?.orders?.edges || [];

  return edges.map(({ node }: any) => ({
    id: node.id,
    orderNumber: `#${node.orderNumber}`,
    processedAt: node.processedAt ? new Date(node.processedAt).toLocaleDateString() : '',
    financialStatus: node.financialStatus || 'PAID',
    fulfillmentStatus: node.fulfillmentStatus || 'UNFULFILLED',
    totalPrice: {
      amount: node.totalPrice?.amount || '0.00',
      currencyCode: node.totalPrice?.currencyCode || 'USD',
    },
    lineItems: (node.lineItems?.edges || []).map((li: any, idx: number) => ({
      id: `${node.id}-li-${idx}`,
      title: li.node.title,
      quantity: li.node.quantity,
      variantTitle: li.node.variant?.title,
      imageUrl: li.node.variant?.image?.url,
      price: li.node.variant?.price?.amount || '0.00',
    })),
  }));
}
