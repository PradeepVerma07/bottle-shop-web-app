import React, { createContext, useContext, useState } from 'react';
import { CatalogProvider } from '../services/shopify/types';
import { getProvider } from '../services/shopify';
import { ENV } from '../config/env';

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
  const [isDemo, setIsDemo] = useState<boolean>(ENV.useDemoData);

  const setDemoMode = async (enable: boolean) => {
    setIsDemo(enable);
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
