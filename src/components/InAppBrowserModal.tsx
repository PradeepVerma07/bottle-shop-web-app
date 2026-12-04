import React, { useEffect } from 'react';
import { Linking } from 'react-native';

export interface InAppBrowserModalProps {
  visible: boolean;
  url: string | null;
  title?: string;
  onClose: () => void;
  onUrlChange?: (nextUrl: string) => void;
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
