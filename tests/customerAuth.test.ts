import crypto from 'crypto';

jest.mock('react-native', () => ({
  Platform: { OS: 'ios' },
}));

const mockStore: Record<string, string> = {};
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => mockStore[key] ?? null),
    setItem: jest.fn(async (key: string, val: string) => {
      mockStore[key] = val;
    }),
    removeItem: jest.fn(async (key: string) => {
      delete mockStore[key];
    }),
  },
}));

import {
  bytesToBase64Url,
  sha256Bytes,
  buildShopifyOAuthUrl,
  completeShopifyOAuthCallback,
  signInWithStorefrontPassword,
} from '../src/services/shopify/customerAuth';

describe('customerAuth — PKCE & Shopify Customer Auth', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    Object.keys(mockStore).forEach((k) => delete mockStore[k]);
  });

  it('computes exact RFC 7636 S256 PKCE code_challenge without subtle crypto', () => {
    // Standard RFC 7636 Appendix B test vector
    const verifier = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
    const expected = crypto
      .createHash('sha256')
      .update(verifier)
      .digest('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    expect(expected).toBe('E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
    expect(bytesToBase64Url(sha256Bytes(verifier))).toBe(expected);
  });

  it('throws clear error when Customer Account Client ID is missing', async () => {
    await expect(buildShopifyOAuthUrl('')).rejects.toThrow(/Client ID/i);
  });

  it('builds PKCE OAuth authorization URL and exchanges callback code', async () => {
    global.fetch = jest.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('.well-known/openid-configuration')) {
        return {
          ok: true,
          json: async () => ({
            authorization_endpoint: 'https://shopify.com/authentication/76238258269/oauth/authorize',
            token_endpoint: 'https://shopify.com/authentication/76238258269/oauth/token',
          }),
        } as Response;
      }
      if (url.includes('/oauth/token')) {
        return {
          ok: true,
          json: async () => ({
            access_token: 'shcat_live_test_token',
            refresh_token: 'shcrt_refresh_test',
            id_token: 'eyJ.test.id',
            expires_in: 3600,
          }),
        } as Response;
      }
      throw new Error(`Unexpected fetch: ${url}`);
    }) as typeof fetch;

    const authUrl = await buildShopifyOAuthUrl('shp_test_client_123');
    const parsed = new URL(authUrl);
    expect(parsed.origin + parsed.pathname).toBe(
      'https://shopify.com/authentication/76238258269/oauth/authorize'
    );
    expect(parsed.searchParams.get('client_id')).toBe('shp_test_client_123');
    expect(parsed.searchParams.get('code_challenge_method')).toBe('S256');
    const state = parsed.searchParams.get('state');
    expect(state).toBeTruthy();

    const session = await completeShopifyOAuthCallback(
      `bottleshop://auth/callback?code=auth_code_999&state=${state}`
    );
    expect(session).not.toBeNull();
    expect(session?.authMethod).toBe('customer-account-api');
    expect(session?.accessToken).toBe('shcat_live_test_token');
    expect(session?.refreshToken).toBe('shcrt_refresh_test');
  });

  it('surfaces real Shopify ACCESS_DENIED instead of faking local login', async () => {
    global.fetch = jest.fn(async () => ({
      ok: true,
      json: async () => ({
        errors: [
          {
            message: 'Access denied for customerAccessTokenCreate field. Required access: `unauthenticated_write_customers` access scope.',
            extensions: { code: 'ACCESS_DENIED' },
          },
        ],
        data: { customerAccessTokenCreate: null },
      }),
    })) as unknown as typeof fetch;

    await expect(
      signInWithStorefrontPassword('user@gmail.com', 'secret123')
    ).rejects.toThrow(/unauthenticated_write_customers/i);
  });
});
