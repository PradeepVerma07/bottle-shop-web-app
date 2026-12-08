import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AppState, AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  fetchLiveStorefrontSnapshot,
  getDefaultStorefrontSnapshot,
  StorefrontSnapshot,
} from '../services/shopify/shopifySections';

const STOREFRONT_CACHE_KEY = '@bottle_shop_live_sections_v1';

interface StorefrontContextType {
  snapshot: StorefrontSnapshot;
  isRefreshing: boolean;
  refreshStorefront: () => Promise<void>;
}

const StorefrontContext = createContext<StorefrontContextType>({
  snapshot: getDefaultStorefrontSnapshot(),
  isRefreshing: false,
  refreshStorefront: async () => {},
});

function snapshotContentKey(snap: StorefrontSnapshot): string {
  return JSON.stringify({
    logoUrl: snap.logoUrl,
    navItems: snap.navItems,
    sections: snap.sections,
    footer: snap.footer,
  });
}

export const StorefrontProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [snapshot, setSnapshot] = useState<StorefrontSnapshot>(getDefaultStorefrontSnapshot);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const lastContentKeyRef = useRef<string>('');
  const isMountedRef = useRef<boolean>(true);

  const applySnapshotIfChanged = useCallback(async (nextSnap: StorefrontSnapshot, persist = true) => {
    const nextKey = snapshotContentKey(nextSnap);
    if (nextKey === lastContentKeyRef.current) {
      return;
    }
    lastContentKeyRef.current = nextKey;
    if (isMountedRef.current) {
      setSnapshot(nextSnap);
    }
    if (persist && nextSnap.source === 'live') {
      try {
        await AsyncStorage.setItem(STOREFRONT_CACHE_KEY, JSON.stringify(nextSnap));
      } catch {
        // Ignore AsyncStorage write failures
      }
    }
  }, []);

  const refreshStorefront = useCallback(async () => {
    if (isMountedRef.current) setIsRefreshing(true);
    try {
      const liveSnap = await fetchLiveStorefrontSnapshot();
      if (liveSnap) {
        await applySnapshotIfChanged(liveSnap, true);
      }
    } finally {
      if (isMountedRef.current) setIsRefreshing(false);
    }
  }, [applySnapshotIfChanged]);

  useEffect(() => {
    isMountedRef.current = true;
    lastContentKeyRef.current = snapshotContentKey(snapshot);

    // 1. Hydrate last live snapshot from AsyncStorage for instant offline/startup parity
    AsyncStorage.getItem(STOREFRONT_CACHE_KEY)
      .then((raw) => {
        if (!raw) return;
        try {
          const parsed = JSON.parse(raw) as StorefrontSnapshot;
          if (parsed && Array.isArray(parsed.sections) && parsed.sections.length > 0) {
            applySnapshotIfChanged(parsed, false);
          }
        } catch {
          // Ignore invalid cache
        }
      })
      .finally(() => {
        // 2. Always fetch latest sections live from Shopify
        refreshStorefront();
      });

    // 3. Refresh automatically whenever app returns to foreground (picks up Shopify Customizer edits)
    const sub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        refreshStorefront();
      }
    });

    return () => {
      isMountedRef.current = false;
      sub.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <StorefrontContext.Provider value={{ snapshot, isRefreshing, refreshStorefront }}>
      {children}
    </StorefrontContext.Provider>
  );
};

export const useStorefront = () => useContext(StorefrontContext);
