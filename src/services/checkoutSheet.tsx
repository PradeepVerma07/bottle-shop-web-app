import React, { createContext, useContext, useMemo, ReactNode } from 'react';

export interface CheckoutCompletedPayload {
  orderDetails?: {
    id?: string;
    email?: string;
  };
}

export interface CheckoutErrorPayload {
  message?: string;
}

export type CheckoutSheetEventName = 'close' | 'completed' | 'error';

export interface CheckoutSheetSubscription {
  remove: () => void;
}

export interface CheckoutSheetBridgeValue {
  isNativeSheetAvailable: boolean;
  preload: (checkoutUrl: string) => void;
  present: (checkoutUrl: string) => boolean;
  dismiss: () => void;
  invalidate: () => void;
  addEventListener: (
    eventName: CheckoutSheetEventName,
    callback: (payload?: any) => void
  ) => CheckoutSheetSubscription | undefined;
  removeEventListeners: (eventName: CheckoutSheetEventName) => void;
}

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

export const CheckoutSheetBridgeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const value = useMemo(() => NOOP_CONTEXT, []);
  return (
    <CheckoutSheetBridgeContext.Provider value={value}>
      {children}
    </CheckoutSheetBridgeContext.Provider>
  );
};

export const useCheckoutSheet = (): CheckoutSheetBridgeValue => {
  return useContext(CheckoutSheetBridgeContext);
};
