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
import { CustomerProfile, ShopifyAuthSession } from '../types/shopify';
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
  signInDemoPatron: (email?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const SHOPIFY_SESSION_KEY = '@bottle_shop_shopify_session_v1';
const DEMO_AUTH_KEY = '@bottle_shop_demo_auth_status_v1';

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  isAuthenticated: false,
  isLoading: false,
  authError: null,
  customerClientId: '',
  clearAuthError: () => {},
  setCustomerClientId: async () => {},
  signInWithShopifyOAuth: async () => {},
  signInWithPassword: async () => {},
  registerAccount: async () => {},
  signInDemoPatron: async () => {},
  signOut: async () => {},
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isDemo, activeProvider } = useProviderState();

  const [user, setUser] = useState<CustomerProfile | null>(null);
  const [session, setSession] = useState<ShopifyAuthSession | null>(null);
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
        isAuthenticated: Boolean(user && session),
        isLoading,
        authError,
        customerClientId,
        clearAuthError,
        setCustomerClientId,
        signInWithShopifyOAuth,
        signInWithPassword,
        registerAccount,
        signInDemoPatron,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
