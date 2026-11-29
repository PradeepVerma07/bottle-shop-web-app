import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AGE_STORAGE_KEY = '@bottle_shop_age_verified_v1';

interface AgeGateContextValue {
  isAgeVerified: boolean;
  isLoading: boolean;
  confirmAge: () => Promise<void>;
  resetAgeGate: () => Promise<void>;
}

const AgeGateContext = createContext<AgeGateContextValue>({
  isAgeVerified: false,
  isLoading: true,
  confirmAge: async () => {},
  resetAgeGate: async () => {},
});

export const AgeGateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAgeVerified, setIsAgeVerified] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    AsyncStorage.getItem(AGE_STORAGE_KEY)
      .then((val) => {
        if (val === 'true') {
          setIsAgeVerified(true);
        }
      })
      .catch((err) => {
        console.warn('Failed to read age gate state from storage', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const confirmAge = async () => {
    setIsAgeVerified(true);
    try {
      await AsyncStorage.setItem(AGE_STORAGE_KEY, 'true');
    } catch (e) {
      console.warn('Failed to save age gate verification', e);
    }
  };

  const resetAgeGate = async () => {
    setIsAgeVerified(false);
    try {
      await AsyncStorage.removeItem(AGE_STORAGE_KEY);
    } catch (e) {
      console.warn('Failed to clear age gate state', e);
    }
  };

  return (
    <AgeGateContext.Provider
      value={{
        isAgeVerified,
        isLoading,
        confirmAge,
        resetAgeGate,
      }}
    >
      {children}
    </AgeGateContext.Provider>
  );
};

export const useAgeGate = () => useContext(AgeGateContext);
