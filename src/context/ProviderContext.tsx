import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CatalogProvider } from '../services/shopify/types';
import { getProvider } from '../services/shopify';
import { ENV } from '../config/env';

const PROVIDER_MODE_KEY = '@bottle_shop_provider_mode_v1';

interface ProviderContextValue {
  isDemo: boolean;
  activeProvider: CatalogProvider;
  setDemoMode: (enableDemo: boolean) => Promise<void>;
  toggleDemoMode: () => Promise<void>;
}

const ProviderContext = createContext<ProviderContextValue>({
  isDemo: false,
  activeProvider: getProvider(false),
  setDemoMode: async () => {},
  toggleDemoMode: async () => {},
});

export const ProviderStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initial state from env, with persistent override
  const [isDemo, setIsDemo] = useState<boolean>(ENV.useDemoData);

  useEffect(() => {
    AsyncStorage.getItem(PROVIDER_MODE_KEY)
      .then((val) => {
        if (val !== null) {
          setIsDemo(val === 'true');
        }
      })
      .catch((err) => {
        console.warn('Failed to read provider mode', err);
      });
  }, []);

  const setDemoMode = async (enable: boolean) => {
    setIsDemo(enable);
    try {
      await AsyncStorage.setItem(PROVIDER_MODE_KEY, enable ? 'true' : 'false');
    } catch (e) {
      console.warn('Failed to save provider mode', e);
    }
  };

  const toggleDemoMode = async () => {
    await setDemoMode(!isDemo);
  };

  const activeProvider = getProvider(isDemo);

  return (
    <ProviderContext.Provider
      value={{
        isDemo,
        activeProvider,
        setDemoMode,
        toggleDemoMode,
      }}
    >
      {children}
    </ProviderContext.Provider>
  );
};

export const useProviderState = () => useContext(ProviderContext);
