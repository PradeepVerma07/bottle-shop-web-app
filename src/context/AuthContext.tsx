import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CustomerProfile } from '../types/shopify';
import { DEMO_CUSTOMER_PROFILE } from '../services/shopify/demoData';

interface AuthContextType {
  user: CustomerProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (email?: string, name?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AUTH_STATUS_KEY = '@bottle_shop_auth_status';
const USER_PROFILE_KEY = '@bottle_shop_user_profile';

const AuthContext = createContext<AuthContextType>({
  user: DEMO_CUSTOMER_PROFILE,
  isAuthenticated: true,
  isLoading: false,
  signIn: async () => {},
  signOut: async () => {},
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<CustomerProfile | null>(DEMO_CUSTOMER_PROFILE);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadAuthStatus = async () => {
      try {
        const storedStatus = await AsyncStorage.getItem(AUTH_STATUS_KEY);
        if (storedStatus === 'unauthenticated') {
          setIsAuthenticated(false);
          setUser(null);
        } else {
          const storedUser = await AsyncStorage.getItem(USER_PROFILE_KEY);
          if (storedUser) {
            setUser(JSON.parse(storedUser));
          } else {
            setUser(DEMO_CUSTOMER_PROFILE);
          }
          setIsAuthenticated(true);
        }
      } catch (err) {
        console.warn('Failed to load auth status from storage', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadAuthStatus();
  }, []);

  const signIn = async (email?: string, name?: string) => {
    setIsLoading(true);
    try {
      const emailVal = email?.trim() || 'patron@bottleshop.example.com';
      const nameVal = name?.trim() || 'Bottle Shop Member';
      const parts = nameVal.split(' ');
      const firstName = parts[0] || 'Bottle';
      const lastName = parts.slice(1).join(' ') || 'Shop';

      const newUser: CustomerProfile = {
        id: `cust-${Date.now()}`,
        firstName,
        lastName,
        displayName: nameVal,
        email: emailVal,
        phone: '(413) 555-0123',
      };

      await AsyncStorage.setItem(AUTH_STATUS_KEY, 'authenticated');
      await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(newUser));
      setUser(newUser);
      setIsAuthenticated(true);
    } catch (err) {
      console.warn('Sign in storage failed', err);
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    setIsLoading(true);
    try {
      await AsyncStorage.setItem(AUTH_STATUS_KEY, 'unauthenticated');
      await AsyncStorage.removeItem(USER_PROFILE_KEY);
      setUser(null);
      setIsAuthenticated(false);
    } catch (err) {
      console.warn('Sign out storage failed', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
