import React, { createContext, useContext, useMemo, ReactNode } from 'react';
import { NativeModules, Platform, TurboModuleRegistry } from 'react-native';
import type {
  CheckoutCompletedPayload,
  CheckoutErrorPayload,
  CheckoutSheetBridgeValue,
  CheckoutSheetEventName,
  CheckoutSheetSubscription,
} from './checkoutSheet';

export type {
  CheckoutCompletedPayload,
  CheckoutErrorPayload,
  CheckoutSheetBridgeValue,
  CheckoutSheetEventName,
  CheckoutSheetSubscription,
};

const NOOP_CONTEXT: CheckoutSheetBridgeValue = {
  isNativeSheetAvailable: false,
  preload: () => {},
  present: () => false,
  dismiss: () => {},
  invalidate: () => {},
  addEventListener: () => undefined,
  removeEventListeners: () => {},
};

const CheckoutSheetBridgeContext = createContext<CheckoutSheetBridgeValue>(NOOP_CONTEXT);

// Guard against Expo Go or unlinked native environments where requiring
// @shopify/checkout-sheet-kit would immediately throw LINKING_ERROR.
function loadCheckoutSheetKit(): any | null {
  if (Platform.OS === 'web') return null;

  const isLinked =
    Boolean(TurboModuleRegistry.get('ShopifyCheckoutSheetKit')) ||
    Boolean(NativeModules?.ShopifyCheckoutSheetKit);

  if (!isLinked) {
    return null;
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require('@shopify/checkout-sheet-kit');
  } catch (err) {
    console.warn('Failed to load @shopify/checkout-sheet-kit native module:', err);
    return null;
  }
}

const checkoutSheetKit = loadCheckoutSheetKit();

const NativeCheckoutSheetAdapter: React.FC<{ children: ReactNode }> = ({ children }) => {
  const sdk = checkoutSheetKit.useShopifyCheckoutSheet();

  const value = useMemo<CheckoutSheetBridgeValue>(
    () => ({
      isNativeSheetAvailable: true,
      preload: (checkoutUrl: string) => {
        if (checkoutUrl) {
          sdk.preload(checkoutUrl);
        }
      },
      present: (checkoutUrl: string) => {
        if (!checkoutUrl) return false;
        sdk.present(checkoutUrl);
        return true;
      },
      dismiss: () => {
        sdk.dismiss();
      },
      invalidate: () => {
        sdk.invalidate();
      },
      addEventListener: (
        eventName: CheckoutSheetEventName,
        callback: (payload?: any) => void
      ) => {
        return sdk.addEventListener(eventName, callback);
      },
      removeEventListeners: (eventName: CheckoutSheetEventName) => {
        sdk.removeEventListeners(eventName);
      },
    }),
    [sdk]
  );

  return (
    <CheckoutSheetBridgeContext.Provider value={value}>
      {children}
    </CheckoutSheetBridgeContext.Provider>
  );
};

export const CheckoutSheetBridgeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const configuration = useMemo(() => {
    if (!checkoutSheetKit) return undefined;
    const { ColorScheme, LogLevel } = checkoutSheetKit;
    return {
      colorScheme: ColorScheme?.dark ?? 'dark',
      preloading: true,
      logLevel: LogLevel?.error ?? 'error',
      colors: {
        ios: {
          backgroundColor: '#15120E',
          tintColor: '#C59B51',
          closeButtonColor: '#C59B51',
        },
        android: {
          backgroundColor: '#15120E',
          progressIndicator: '#C59B51',
          headerBackgroundColor: '#15120E',
          headerTextColor: '#F4EBD9',
          closeButtonColor: '#C59B51',
        },
      },
    };
  }, []);

  if (!checkoutSheetKit?.ShopifyCheckoutSheetProvider) {
    return (
      <CheckoutSheetBridgeContext.Provider value={NOOP_CONTEXT}>
        {children}
      </CheckoutSheetBridgeContext.Provider>
    );
  }

  const NativeProvider = checkoutSheetKit.ShopifyCheckoutSheetProvider;

  return (
    <NativeProvider configuration={configuration}>
      <NativeCheckoutSheetAdapter>{children}</NativeCheckoutSheetAdapter>
    </NativeProvider>
  );
};

export const useCheckoutSheet = (): CheckoutSheetBridgeValue => {
  return useContext(CheckoutSheetBridgeContext);
};
