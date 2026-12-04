import React, { useEffect } from 'react';
import { Linking } from 'react-native';

export interface WebPortalOrderSummary {
  id: string;
  orderNumber: string;
  processedAt: string;
  totalPrice: string;
  financialStatus: string;
  fulfillmentStatus: string;
  statusUrl?: string;
  itemsSummary?: string;
}

export interface WebPortalAddressSummary {
  id?: string;
  firstName?: string;
  lastName?: string;
  address1: string;
  address2?: string;
  city: string;
  province?: string;
  zip: string;
  country: string;
  phone?: string;
}

export interface WebPortalAuthPayload {
  email?: string;
  firstName?: string;
  lastName?: string;
  displayName?: string;
  orders?: WebPortalOrderSummary[];
  addresses?: WebPortalAddressSummary[];
}

export interface InAppBrowserModalProps {
  visible: boolean;
  url: string | null;
  title?: string;
  mode?: 'auth' | 'checkout' | 'browser';
  onClose: () => void;
  onUrlChange?: (nextUrl: string) => void;
  onBlockedStoreUrl?: (blockedUrl: string) => void;
  onAuthSuccess?: (payload: WebPortalAuthPayload) => void;
}

/**
 * Web/fallback adapter: navigates in the same browser tab when triggered on Web
 * instead of spawning popup tabs, keeping the shopping flow seamless.
 */
export const InAppBrowserModal: React.FC<InAppBrowserModalProps> = ({
  visible,
  url,
  onClose,
}) => {
  useEffect(() => {
    if (!visible || !url) return;

    if (typeof window !== 'undefined' && window.location) {
      window.location.assign(url);
    } else {
      Linking.openURL(url).catch((err) => console.warn('Failed to open URL:', err));
    }
    onClose();
  }, [visible, url, onClose]);

  return null;
};
