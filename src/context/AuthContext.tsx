import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import { Linking, Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CustomerAddress,
  CustomerOrder,
  CustomerProfile,
  ShopifyAuthSession,
} from '../types/shopify';
import type { WebPortalAuthPayload } from '../components/InAppBrowserModal';
import { DEMO_CUSTOMER_PROFILE } from '../services/shopify/demoData';
import { useProviderState } from './ProviderContext';
import {
  buildShopifyLogoutUrl,
  buildShopifyOAuthUrl,
  completeShopifyOAuthCallback,
  getConfiguredCustomerClientId,
  getOAuthRedirectUri,
  refreshCustomerAccountSession,
  registerWithStorefrontCustomer,
  saveCustomCustomerClientId,
  signInWithStorefrontPassword,
} from '../services/shopify/customerAuth';

if (Platform.OS !== 'web') {
  WebBrowser.maybeCompleteAuthSession();
}

interface AuthContextType {
  user: CustomerProfile | null;
  session: ShopifyAuthSession | null;
  portalOrders: CustomerOrder[];
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
  customerClientId: string;
  clearAuthError: () => void;
  setCustomerClientId: (clientId: string) => Promise<void>;
  signInWithShopifyOAuth: (overrideClientId?: string, loginHint?: string) => Promise<void>;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  registerAccount: (
    firstName: string,
    lastName: string,
    email: string,
    password: string
  ) => Promise<void>;
  completeWebPortalSignIn: (
    payload: WebPortalAuthPayload & { fallbackEmail?: string }
  ) => Promise<void>;
  saveCustomerAddress: (
    address: Omit<CustomerAddress, 'id'> & { id?: string }
  ) => Promise<void>;
  recordCompletedOrder: (order: Partial<CustomerOrder>) => Promise<void>;
  signInDemoPatron: (email?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const SHOPIFY_SESSION_KEY = '@bottle_shop_shopify_session_v1';
const PORTAL_PROFILE_KEY = '@bottle_shop_portal_profile_v1';
const PORTAL_ORDERS_KEY = '@bottle_shop_portal_orders_v1';
const DEMO_AUTH_KEY = '@bottle_shop_demo_auth_status_v1';

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  portalOrders: [],
  isAuthenticated: false,
  isLoading: false,
  authError: null,
  customerClientId: '',
  clearAuthError: () => {},
  setCustomerClientId: async () => {},
  signInWithShopifyOAuth: async () => {},
  signInWithPassword: async () => {},
  registerAccount: async () => {},
  completeWebPortalSignIn: async () => {},
  saveCustomerAddress: async () => {},
  recordCompletedOrder: async () => {},
  signInDemoPatron: async () => {},
  signOut: async () => {},
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isDemo, activeProvider } = useProviderState();

  const [user, setUser] = useState<CustomerProfile | null>(null);
  const [session, setSession] = useState<ShopifyAuthSession | null>(null);
  const [portalOrders, setPortalOrders] = useState<CustomerOrder[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [customerClientId, setClientIdState] = useState<string>('');

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const persistLiveSession = useCallback(
    async (nextSession: ShopifyAuthSession, nextProfile: CustomerProfile) => {
      await AsyncStorage.setItem(SHOPIFY_SESSION_KEY, JSON.stringify(nextSession));
      setSession(nextSession);
      setUser(nextProfile);
    },
    []
  );

  const handleOAuthUrl = useCallback(
    async (url: string) => {
      if (!url || (!url.includes('code=') && !url.includes('error='))) {
        return false;
      }
      setIsLoading(true);
      setAuthError(null);
      try {
        const nextSession = await completeShopifyOAuthCallback(url);
        if (!nextSession) return false;

        const profile = await activeProvider.getCustomerProfile(
          nextSession.accessToken,
          nextSession.authMethod
        );
        if (!profile) {
          throw new Error('Signed in with Shopify, but could not load your customer profile.');
        }

        await persistLiveSession(nextSession, profile);

        // Clean ?code=&state= query params on Web so reloads don't replay OAuth code
        if (Platform.OS === 'web' && typeof window !== 'undefined' && window.history?.replaceState) {
          window.history.replaceState({}, document.title, window.location.pathname);
        }
        return true;
      } catch (err: any) {
        setAuthError(err?.message || 'Shopify login could not be completed.');
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [activeProvider, persistLiveSession]
  );

  // Initialize Auth state whenever Live vs Demo mode changes
  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      setIsLoading(true);
      setAuthError(null);

      try {
        const configuredId = await getConfiguredCustomerClientId();
        if (isMounted) setClientIdState(configuredId);

        if (isDemo) {
          const demoFlag = await AsyncStorage.getItem(DEMO_AUTH_KEY);
          if (demoFlag === 'unauthenticated') {
            if (isMounted) {
              setSession(null);
              setUser(null);
            }
          } else {
            if (isMounted) {
              setSession({
                authMethod: 'demo',
                accessToken: 'demo-token',
                expiresAt: Date.now() + 86400000,
              });
              setUser(DEMO_CUSTOMER_PROFILE);
            }
          }
          return;
        }

        // Live Shopify Mode: first check for returning OAuth callback URL
        if (Platform.OS === 'web' && typeof window !== 'undefined') {
          if (window.location.search.includes('code=') || window.location.search.includes('error=')) {
            const handled = await handleOAuthUrl(window.location.href);
            if (handled) return;
          }
        } else {
          const initialUrl = await Linking.getInitialURL();
          if (initialUrl && (initialUrl.includes('code=') || initialUrl.includes('error='))) {
            const handled = await handleOAuthUrl(initialUrl);
            if (handled) return;
          }
        }

        // Load cached native/portal orders for this device
        const rawOrders = await AsyncStorage.getItem(PORTAL_ORDERS_KEY);
        if (rawOrders && isMounted) {
          try {
            const parsedOrders = JSON.parse(rawOrders) as CustomerOrder[];
            if (Array.isArray(parsedOrders)) {
              setPortalOrders(parsedOrders);
            }
          } catch {
            // Ignore corrupt order cache
          }
        }

        // Otherwise restore existing live Shopify session if valid
        const rawSession = await AsyncStorage.getItem(SHOPIFY_SESSION_KEY);
        if (!rawSession) {
          if (isMounted) {
            setSession(null);
            setUser(null);
          }
          return;
        }

        let storedSession = JSON.parse(rawSession) as ShopifyAuthSession;

        if (storedSession.authMethod === 'web-portal') {
          if (storedSession.expiresAt && storedSession.expiresAt <= Date.now()) {
            await AsyncStorage.removeItem(SHOPIFY_SESSION_KEY);
            await AsyncStorage.removeItem(PORTAL_PROFILE_KEY);
            if (isMounted) {
              setSession(null);
              setUser(null);
            }
            return;
          }

          const rawProfile = await AsyncStorage.getItem(PORTAL_PROFILE_KEY);
          const restoredProfile: CustomerProfile = rawProfile
            ? (JSON.parse(rawProfile) as CustomerProfile)
            : {
                id: 'portal-member',
                firstName: 'Bottle Shop',
                lastName: 'Member',
                displayName: 'Bottle Shop Member',
                email: '',
                addresses: [],
                defaultAddress: null,
              };

          if (isMounted) {
            setSession(storedSession);
            setUser(restoredProfile);
          }
          return;
        }

        if (storedSession.expiresAt && storedSession.expiresAt <= Date.now() + 60000) {
          const refreshed = await refreshCustomerAccountSession(storedSession);
          if (refreshed) {
            storedSession = refreshed;
            await AsyncStorage.setItem(SHOPIFY_SESSION_KEY, JSON.stringify(storedSession));
          } else {
            await AsyncStorage.removeItem(SHOPIFY_SESSION_KEY);
            if (isMounted) {
              setSession(null);
              setUser(null);
            }
            return;
          }
        }

        const profile = await activeProvider.getCustomerProfile(
          storedSession.accessToken,
          storedSession.authMethod
        );
        if (profile && isMounted) {
          setSession(storedSession);
          setUser(profile);
        } else {
          await AsyncStorage.removeItem(SHOPIFY_SESSION_KEY);
          if (isMounted) {
            setSession(null);
            setUser(null);
          }
        }
      } catch (err) {
        console.warn('Auth initialization warning:', err);
        if (isMounted) {
          setSession(null);
          setUser(null);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    init();

    return () => {
      isMounted = false;
    };
  }, [isDemo, activeProvider, handleOAuthUrl]);

  // Listen for native deep link OAuth callbacks (bottleshop://auth/callback?code=...)
  useEffect(() => {
    if (Platform.OS === 'web' || isDemo) return;
    const sub = Linking.addEventListener('url', ({ url }) => {
      handleOAuthUrl(url);
    });
    return () => sub.remove();
  }, [handleOAuthUrl, isDemo]);

  const setCustomerClientId = useCallback(async (clientId: string) => {
    await saveCustomCustomerClientId(clientId);
    setClientIdState(clientId.trim());
  }, []);

  const signInWithShopifyOAuth = useCallback(
    async (overrideClientId?: string, loginHint?: string) => {
      setAuthError(null);
      setIsLoading(true);
      try {
        const url = await buildShopifyOAuthUrl(
          overrideClientId || customerClientId,
          loginHint
        );
        if (Platform.OS === 'web' && typeof window !== 'undefined') {
          window.location.assign(url);
          return;
        }

        const redirectUri = getOAuthRedirectUri();
        const result = await WebBrowser.openAuthSessionAsync(url, redirectUri);
        if (result.type === 'success' && result.url) {
          await handleOAuthUrl(result.url);
        } else {
          setIsLoading(false);
        }
      } catch (err: any) {
        setAuthError(
          err?.message || 'Unable to start Shopify Customer Account login.'
        );
        setIsLoading(false);
      }
    },
    [customerClientId, handleOAuthUrl]
  );

  const signInWithPassword = useCallback(
    async (email: string, password: string) => {
      setAuthError(null);
      if (!email.trim() || !password) {
        throw new Error('Please enter both your email address and password.');
      }

      setIsLoading(true);
      try {
        if (isDemo) {
          const demoUser: CustomerProfile = {
            ...DEMO_CUSTOMER_PROFILE,
            email: email.trim(),
          };
          await AsyncStorage.setItem(DEMO_AUTH_KEY, 'authenticated');
          setSession({
            authMethod: 'demo',
            accessToken: 'demo-token',
            expiresAt: Date.now() + 86400000,
          });
          setUser(demoUser);
          return;
        }

        // Real Shopify Storefront API customerAccessTokenCreate
        const nextSession = await signInWithStorefrontPassword(email, password);
        const profile = await activeProvider.getCustomerProfile(
          nextSession.accessToken,
          nextSession.authMethod
        );
        if (!profile) {
          throw new Error('Signed in, but failed to load customer details from Shopify.');
        }
        await persistLiveSession(nextSession, profile);
      } catch (err: any) {
        const message = err?.message || 'Shopify sign in failed.';
        setAuthError(message);
        throw new Error(message);
      } finally {
        setIsLoading(false);
      }
    },
    [isDemo, activeProvider, persistLiveSession]
  );

  const registerAccount = useCallback(
    async (firstName: string, lastName: string, email: string, password: string) => {
      setAuthError(null);
      if (!email.trim() || !password) {
        throw new Error('Email and password are required to create an account.');
      }

      setIsLoading(true);
      try {
        if (isDemo) {
          const demoUser: CustomerProfile = {
            ...DEMO_CUSTOMER_PROFILE,
            firstName: firstName.trim() || 'Bottle',
            lastName: lastName.trim() || 'Patron',
            displayName: [firstName.trim(), lastName.trim()].filter(Boolean).join(' ') || 'Bottle Shop Patron',
            email: email.trim(),
          };
          await AsyncStorage.setItem(DEMO_AUTH_KEY, 'authenticated');
          setSession({
            authMethod: 'demo',
            accessToken: 'demo-token',
            expiresAt: Date.now() + 86400000,
          });
          setUser(demoUser);
          return;
        }

        const nextSession = await registerWithStorefrontCustomer(
          firstName,
          lastName,
          email,
          password
        );
        const profile = await activeProvider.getCustomerProfile(
          nextSession.accessToken,
          nextSession.authMethod
        );
        if (!profile) {
          throw new Error('Account created, but failed to load profile from Shopify.');
        }
        await persistLiveSession(nextSession, profile);
      } catch (err: any) {
        const message = err?.message || 'Could not create Shopify customer account.';
        setAuthError(message);
        throw new Error(message);
      } finally {
        setIsLoading(false);
      }
    },
    [isDemo, activeProvider, persistLiveSession]
  );

  const completeWebPortalSignIn = useCallback(
    async (payload: WebPortalAuthPayload & { fallbackEmail?: string }) => {
      setIsLoading(true);
      setAuthError(null);
      try {
        const email = (payload.email || payload.fallbackEmail || '').trim();
        let existingProfile: CustomerProfile | null = null;
        try {
          const rawExisting = await AsyncStorage.getItem(PORTAL_PROFILE_KEY);
          if (rawExisting) {
            const parsed = JSON.parse(rawExisting) as CustomerProfile;
            if (!email || !parsed.email || parsed.email.toLowerCase() === email.toLowerCase()) {
              existingProfile = parsed;
            }
          }
        } catch {
          existingProfile = null;
        }

        const emailHandle = email ? email.split('@')[0].replace(/[._-]+/g, ' ') : '';
        const formattedHandle = emailHandle
          ? emailHandle.replace(/\b\w/g, (c) => c.toUpperCase())
          : 'Bottle Shop Member';

        const displayName =
          payload.displayName?.trim() ||
          [payload.firstName, payload.lastName].filter(Boolean).join(' ').trim() ||
          existingProfile?.displayName ||
          formattedHandle;

        const nameParts = displayName.split(/\s+/).filter(Boolean);
        const firstName =
          payload.firstName?.trim() ||
          existingProfile?.firstName ||
          nameParts[0] ||
          'Bottle Shop';
        const lastName =
          payload.lastName?.trim() ||
          existingProfile?.lastName ||
          nameParts.slice(1).join(' ') ||
          '';

        const incomingAddresses: CustomerAddress[] = (payload.addresses || []).map(
          (addr, idx) => ({
            id: addr.id || `portal-addr-${idx + 1}`,
            name:
              [addr.firstName || firstName, addr.lastName || lastName]
                .filter(Boolean)
                .join(' ') || displayName,
            address1: addr.address1,
            address2: addr.address2 || null,
            city: addr.city,
            provinceCode: addr.province || '',
            zip: addr.zip,
            country: addr.country || 'United States',
            phone: addr.phone || null,
          })
        );

        const mergedAddresses =
          existingProfile?.addresses && existingProfile.addresses.length > 0
            ? existingProfile.addresses
            : incomingAddresses;

        const nextProfile: CustomerProfile = {
          id: existingProfile?.id || `portal-${email || Date.now()}`,
          firstName,
          lastName,
          displayName,
          email: email || existingProfile?.email || '',
          phone: existingProfile?.phone || null,
          addresses: mergedAddresses,
          defaultAddress:
            existingProfile?.defaultAddress || mergedAddresses[0] || null,
        };

        const nextSession: ShopifyAuthSession = {
          authMethod: 'web-portal',
          accessToken: 'web-portal-authenticated',
          expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
        };

        if (payload.orders && payload.orders.length > 0) {
          const incomingOrders: CustomerOrder[] = payload.orders.map((ord, idx) => ({
            id: ord.id,
            orderNumber: ord.orderNumber.startsWith('#')
              ? ord.orderNumber
              : `#${ord.orderNumber}`,
            processedAt: ord.processedAt || new Date().toISOString(),
            financialStatus: ord.financialStatus || 'PAID',
            fulfillmentStatus: ord.fulfillmentStatus || 'UNFULFILLED',
            totalPrice: {
              amount: ord.totalPrice || '0.00',
              currencyCode: 'USD',
            },
            lineItems: ord.itemsSummary
              ? [
                  {
                    id: `${ord.id}-line-${idx + 1}`,
                    title: ord.itemsSummary,
                    quantity: 1,
                    price: ord.totalPrice || '0.00',
                  },
                ]
              : [],
          }));

          setPortalOrders((prev) => {
            const seen = new Set(prev.map((o) => o.orderNumber));
            const merged = [
              ...incomingOrders.filter((o) => !seen.has(o.orderNumber)),
              ...prev,
            ];
            AsyncStorage.setItem(PORTAL_ORDERS_KEY, JSON.stringify(merged)).catch(() => {});
            return merged;
          });
        }

        await AsyncStorage.setItem(PORTAL_PROFILE_KEY, JSON.stringify(nextProfile));
        await persistLiveSession(nextSession, nextProfile);
      } catch (err) {
        console.warn('Web portal session sync warning:', err);
      } finally {
        setIsLoading(false);
      }
    },
    [persistLiveSession]
  );

  const saveCustomerAddress = useCallback(
    async (addressInput: Omit<CustomerAddress, 'id'> & { id?: string }) => {
      if (!user) return;
      const savedAddress: CustomerAddress = {
        id: addressInput.id || `addr-${Date.now()}`,
        name:
          addressInput.name?.trim() ||
          [user.firstName, user.lastName].filter(Boolean).join(' ') ||
          user.displayName,
        address1: addressInput.address1?.trim() || '',
        address2: addressInput.address2?.trim() || null,
        city: addressInput.city?.trim() || '',
        provinceCode: addressInput.provinceCode?.trim() || '',
        zip: addressInput.zip?.trim() || '',
        country: addressInput.country?.trim() || 'United States',
        phone: addressInput.phone?.trim() || null,
      };

      const existing = user.addresses || [];
      const idx = existing.findIndex((a) => a.id === savedAddress.id);
      const nextAddresses =
        idx >= 0
          ? existing.map((a) => (a.id === savedAddress.id ? savedAddress : a))
          : [savedAddress, ...existing];

      const updatedProfile: CustomerProfile = {
        ...user,
        addresses: nextAddresses,
        defaultAddress: savedAddress,
      };
      setUser(updatedProfile);
      await AsyncStorage.setItem(PORTAL_PROFILE_KEY, JSON.stringify(updatedProfile));
    },
    [user]
  );

  const recordCompletedOrder = useCallback(async (orderInput: Partial<CustomerOrder>) => {
    const newOrder: CustomerOrder = {
      id: orderInput.id || `order-${Date.now()}`,
      orderNumber:
        orderInput.orderNumber || `#BS-${String(Date.now()).slice(-5)}`,
      processedAt: orderInput.processedAt || new Date().toISOString(),
      financialStatus: orderInput.financialStatus || 'PAID',
      fulfillmentStatus: orderInput.fulfillmentStatus || 'UNFULFILLED',
      totalPrice: orderInput.totalPrice || { amount: '0.00', currencyCode: 'USD' },
      lineItems: orderInput.lineItems || [],
    };

    setPortalOrders((prev) => {
      const filtered = prev.filter((o) => o.orderNumber !== newOrder.orderNumber);
      const next = [newOrder, ...filtered];
      AsyncStorage.setItem(PORTAL_ORDERS_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const signInDemoPatron = useCallback(
    async (email?: string) => {
      if (!isDemo) return;
      await AsyncStorage.setItem(DEMO_AUTH_KEY, 'authenticated');
      setSession({
        authMethod: 'demo',
        accessToken: 'demo-token',
        expiresAt: Date.now() + 86400000,
      });
      setUser({
        ...DEMO_CUSTOMER_PROFILE,
        email: email?.trim() || DEMO_CUSTOMER_PROFILE.email,
      });
    },
    [isDemo]
  );

  const signOut = useCallback(async () => {
    setIsLoading(true);
    setAuthError(null);
    const idToken = session?.idToken;
    const authMethod = session?.authMethod;

    try {
      if (isDemo) {
        await AsyncStorage.setItem(DEMO_AUTH_KEY, 'unauthenticated');
      } else {
        await AsyncStorage.removeItem(SHOPIFY_SESSION_KEY);
        await AsyncStorage.removeItem(PORTAL_PROFILE_KEY);
      }
      setSession(null);
      setUser(null);

      if (authMethod === 'customer-account-api' && idToken) {
        const logoutUrl = await buildShopifyLogoutUrl(idToken);
        if (logoutUrl) {
          if (Platform.OS === 'web' && typeof window !== 'undefined') {
            window.location.assign(logoutUrl);
          } else {
            await WebBrowser.openAuthSessionAsync(logoutUrl, getOAuthRedirectUri());
          }
        }
      }
    } catch (err) {
      console.warn('Sign out cleanup warning:', err);
    } finally {
      setIsLoading(false);
    }
  }, [isDemo, session]);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        portalOrders,
        isAuthenticated: Boolean(user && session),
        isLoading,
        authError,
        customerClientId,
        clearAuthError,
        setCustomerClientId,
        signInWithShopifyOAuth,
        signInWithPassword,
        registerAccount,
        completeWebPortalSignIn,
        saveCustomerAddress,
        recordCompletedOrder,
        signInDemoPatron,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
