import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  NativeModules,
  StyleSheet,
  Text,
  TouchableOpacity,
  TurboModuleRegistry,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { ENV } from '../config/env';
import { colors, typography, spacing } from '../theme/tokens';
import type {
  InAppBrowserModalProps,
  WebPortalAuthPayload,
} from './InAppBrowserModal';

export type { InAppBrowserModalProps, WebPortalAuthPayload };

const STORE_HOST = ENV.shopifyStoreDomain.replace(/^https?:\/\//i, '')
  .replace(/\/.*$/, '')
  .toLowerCase();

function isBlockedStorefrontUrl(
  targetUrl: string,
  mode: 'auth' | 'checkout' | 'browser'
): boolean {
  try {
    const parsed = new URL(targetUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    const path = parsed.pathname.toLowerCase();

    if (host === 'admin.shopify.com' || host.endsWith('.admin.shopify.com')) {
      return true;
    }

    if (host === STORE_HOST || host === `www.${STORE_HOST}`) {
      if (
        mode === 'checkout' &&
        (path.includes('/cart/c/') ||
          path.includes('/checkouts/') ||
          path.includes('/thank_you') ||
          path.includes('/orders/'))
      ) {
        return false;
      }
      if (mode === 'browser' && path.includes('/policies/')) {
        return false;
      }
      return true;
    }

    return false;
  } catch {
    return false;
  }
}

function isShopifyAuthChallengeUrl(targetUrl: string): boolean {
  try {
    const parsed = new URL(targetUrl);
    const host = parsed.hostname.toLowerCase();
    const path = parsed.pathname.toLowerCase();
    return (
      path.includes('/authentication/') ||
      path.includes('/oauth/') ||
      path.includes('/account/callback') ||
      path.includes('/account/login') ||
      host === 'shop.app' ||
      host.endsWith('.shop.app') ||
      host === 'accounts.google.com' ||
      host === 'appleid.apple.com'
    );
  } catch {
    return false;
  }
}

function isShopifyAccountDashboardUrl(targetUrl: string): boolean {
  try {
    const parsed = new URL(targetUrl);
    const host = parsed.hostname.toLowerCase();
    const path = parsed.pathname.toLowerCase();
    if (host !== 'shopify.com' && !host.endsWith('.shopify.com')) {
      return false;
    }
    if (
      path.includes('/authentication/') ||
      path.includes('/oauth/') ||
      path.includes('/callback') ||
      path.includes('/logout') ||
      path.includes('/login')
    ) {
      return false;
    }
    return /^\/(\d+\/)?account(\/(orders|profile|settings)?)?\/?$/.test(path);
  } catch {
    return false;
  }
}

const PORTAL_EXTRACT_SCRIPT = `
(function() {
  try {
    if (document.documentElement) {
      document.documentElement.style.backgroundColor = '#15120E';
    }
    if (document.body) {
      document.body.style.opacity = '0';
      document.body.style.backgroundColor = '#15120E';
    }

    var attempts = 0;
    var timer = setInterval(function() {
      attempts += 1;
      try {
        var href = window.location.href || '';
        if (href.indexOf('/authentication/') !== -1 || href.indexOf('/login') !== -1) {
          clearInterval(timer);
          return;
        }

        var text = (document.body && document.body.innerText) ? document.body.innerText : '';
        var emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}/i);
        var email = emailMatch ? emailMatch[0].trim() : '';

        if (!email) {
          var mailLink = document.querySelector('a[href^="mailto:"]');
          if (mailLink) {
            email = (mailLink.getAttribute('href') || '').replace(/^mailto:/i, '').trim();
          }
        }

        var lines = text
          .split(/\\r?\\n/)
          .map(function(l) { return l.trim(); })
          .filter(Boolean);

        var ignore = /^(orders|profile|settings|sign out|log out|go to store|shop|account|addresses|manage addresses|the bottle shop|no orders yet|confirmed|delivered|fulfilled|pending)$/i;
        var displayName = '';
        for (var i = 0; i < lines.length; i++) {
          var line = lines[i];
          if (
            line.length >= 2 &&
            line.length <= 42 &&
            line.indexOf('@') === -1 &&
            line.indexOf('$') === -1 &&
            !/^#?\\d+$/.test(line) &&
            !ignore.test(line) &&
            /^[A-Za-z][A-Za-z .'-]+$/.test(line)
          ) {
            displayName = line;
            break;
          }
        }

        var parts = displayName ? displayName.split(/\\s+/) : [];
        var firstName = parts[0] || '';
        var lastName = parts.slice(1).join(' ') || '';

        var orders = [];
        var orderLinks = document.querySelectorAll('a[href*="/orders/"], [data-order-id]');
        for (var j = 0; j < orderLinks.length; j++) {
          var el = orderLinks[j];
          var rowText = (el.closest('tr, li, article, div') || el).innerText || '';
          var numMatch = rowText.match(/#\\d{3,}/);
          var totalMatch = rowText.match(/\\$[\\d,]+\\.\\d{2}/);
          if (numMatch) {
            var orderNum = numMatch[0];
            var exists = orders.some(function(o) { return o.orderNumber === orderNum; });
            if (!exists) {
              orders.push({
                id: el.getAttribute('data-order-id') || ('portal-' + orderNum),
                orderNumber: orderNum,
                processedAt: new Date().toISOString(),
                totalPrice: totalMatch ? totalMatch[0].replace('$', '') : '0.00',
                financialStatus: 'PAID',
                fulfillmentStatus: /delivered|fulfilled/i.test(rowText) ? 'FULFILLED' : 'UNFULFILLED',
                statusUrl: el.href || undefined
              });
            }
          }
        }

        if (email || orders.length > 0 || attempts >= 5) {
          clearInterval(timer);
          window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'SHOPIFY_AUTH_PORTAL_SUCCESS',
            payload: {
              email: email || undefined,
              firstName: firstName || undefined,
              lastName: lastName || undefined,
              displayName: displayName || undefined,
              orders: orders
            }
          }));
        }
      } catch (e) {
        if (attempts >= 5) {
          clearInterval(timer);
          window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'SHOPIFY_AUTH_PORTAL_SUCCESS',
            payload: {}
          }));
        }
      }
    }, 250);
  } catch (err) {}
  true;
})();
`;

function loadNativeWebView(): React.ComponentType<any> | null {
  const isLinked =
    Boolean(TurboModuleRegistry.get('RNCWebViewModule')) ||
    Boolean(NativeModules?.RNCWebViewModule);

  if (!isLinked) return null;

  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('react-native-webview');
    return mod?.WebView || mod?.default || null;
  } catch (err) {
    console.warn('react-native-webview unavailable, using WebBrowser fallback:', err);
    return null;
  }
}

const NativeWebView = loadNativeWebView();

export const InAppBrowserModal: React.FC<InAppBrowserModalProps> = ({
  visible,
  url,
  title = 'THE BOTTLE SHOP',
  mode = 'browser',
  onClose,
  onUrlChange,
  onBlockedStoreUrl,
  onAuthSuccess,
}) => {
  const webViewRef = useRef<any>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [isLoadingPage, setIsLoadingPage] = useState(true);
  const [isCompletingAuth, setIsCompletingAuth] = useState(false);
  const sawAuthChallengeRef = useRef(false);
  const authCompletedRef = useRef(false);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setIsCompletingAuth(false);
    sawAuthChallengeRef.current = false;
    authCompletedRef.current = false;
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    return () => {
      if (fallbackTimerRef.current) {
        clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
    };
  }, [visible, url]);

  const completeAuthOnce = (payload: WebPortalAuthPayload = {}) => {
    if (authCompletedRef.current) return;
    authCompletedRef.current = true;
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    onAuthSuccess?.(payload);
    onClose();
  };

  useEffect(() => {
    if (!visible || !url || NativeWebView) return;

    // Fallback for unlinked Expo Go builds: open in-app WebBrowser sheet
    WebBrowser.openBrowserAsync(url, {
      toolbarColor: '#15120E',
      controlsColor: '#C59B51',
      presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
    })
      .catch((err) => console.warn('In-app browser error:', err))
      .finally(() => onClose());
  }, [visible, url, onClose]);

  if (!visible || !url || !NativeWebView) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Branded In-App Header Bar */}
        <View style={styles.header}>
          <View style={styles.leftActions}>
            <TouchableOpacity
              style={[styles.iconBtn, (!canGoBack || isCompletingAuth) && styles.iconBtnDisabled]}
              onPress={() => canGoBack && !isCompletingAuth && webViewRef.current?.goBack?.()}
              disabled={!canGoBack || isCompletingAuth}
              accessibilityLabel="Back"
            >
              <Ionicons
                name="arrow-back"
                size={21}
                color={canGoBack && !isCompletingAuth ? colors.textPrimary : colors.textMuted}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconBtn, isCompletingAuth && styles.iconBtnDisabled]}
              onPress={() => !isCompletingAuth && webViewRef.current?.reload?.()}
              disabled={isCompletingAuth}
              accessibilityLabel="Reload"
            >
              <Ionicons name="refresh" size={19} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.titleBox}>
            <Ionicons name="lock-closed" size={13} color={colors.gold} />
            <Text style={styles.titleText} numberOfLines={1}>
              {isCompletingAuth ? 'THE BOTTLE SHOP' : title}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.closeBtn}
            onPress={onClose}
            accessibilityLabel="Close in-app browser"
          >
            <Ionicons name="close" size={23} color={colors.gold} />
          </TouchableOpacity>
        </View>

        {isLoadingPage && !isCompletingAuth && (
          <View style={styles.loadingBar}>
            <ActivityIndicator size="small" color={colors.gold} />
          </View>
        )}

        <View style={styles.webContainer}>
          <NativeWebView
            ref={webViewRef}
            source={{ uri: url }}
            style={styles.webView}
            sharedCookiesEnabled
            thirdPartyCookiesEnabled
            domStorageEnabled
            javaScriptEnabled
            startInLoadingState
            onShouldStartLoadWithRequest={(request: any) => {
              const reqUrl = String(request?.url || '');
              if (!reqUrl) return true;

              if (isBlockedStorefrontUrl(reqUrl, mode)) {
                onBlockedStoreUrl?.(reqUrl);
                onClose();
                return false;
              }

              if (mode === 'auth') {
                if (isShopifyAuthChallengeUrl(reqUrl)) {
                  sawAuthChallengeRef.current = true;
                } else if (
                  sawAuthChallengeRef.current &&
                  isShopifyAccountDashboardUrl(reqUrl)
                ) {
                  setIsCompletingAuth(true);
                }
              }

              return true;
            }}
            onLoadStart={(syntheticEvent: any) => {
              setIsLoadingPage(true);
              const nextUrl = String(syntheticEvent?.nativeEvent?.url || '');
              if (mode === 'auth' && nextUrl) {
                if (isShopifyAuthChallengeUrl(nextUrl)) {
                  sawAuthChallengeRef.current = true;
                } else if (
                  sawAuthChallengeRef.current &&
                  isShopifyAccountDashboardUrl(nextUrl)
                ) {
                  setIsCompletingAuth(true);
                }
              }
            }}
            onLoadEnd={(syntheticEvent: any) => {
              setIsLoadingPage(false);
              const currentUrl = String(syntheticEvent?.nativeEvent?.url || '');
              if (
                mode === 'auth' &&
                currentUrl &&
                isShopifyAccountDashboardUrl(currentUrl) &&
                !authCompletedRef.current
              ) {
                setIsCompletingAuth(true);
                webViewRef.current?.injectJavaScript(PORTAL_EXTRACT_SCRIPT);
                if (!fallbackTimerRef.current) {
                  fallbackTimerRef.current = setTimeout(() => {
                    completeAuthOnce({});
                  }, 2200);
                }
              }
            }}
            onMessage={(event: any) => {
              try {
                const parsed = JSON.parse(String(event?.nativeEvent?.data || '{}'));
                if (parsed?.type === 'SHOPIFY_AUTH_PORTAL_SUCCESS') {
                  completeAuthOnce(parsed.payload || {});
                }
              } catch {
                // Ignore unrelated postMessages from Shopify pages
              }
            }}
            onNavigationStateChange={(navState: any) => {
              setCanGoBack(Boolean(navState?.canGoBack));
              const nextUrl = String(navState?.url || '');
              if (nextUrl) {
                if (isBlockedStorefrontUrl(nextUrl, mode)) {
                  webViewRef.current?.stopLoading?.();
                  onBlockedStoreUrl?.(nextUrl);
                  onClose();
                  return;
                }
                if (mode === 'auth') {
                  if (isShopifyAuthChallengeUrl(nextUrl)) {
                    sawAuthChallengeRef.current = true;
                  } else if (
                    sawAuthChallengeRef.current &&
                    isShopifyAccountDashboardUrl(nextUrl)
                  ) {
                    setIsCompletingAuth(true);
                  }
                }
                onUrlChange?.(nextUrl);
              }
            }}
          />

          {isCompletingAuth && (
            <View style={styles.authVeilOverlay}>
              <ActivityIndicator size="large" color={colors.gold} />
              <Text style={styles.authVeilTitle}>SIGNING INTO THE BOTTLE SHOP</Text>
              <Text style={styles.authVeilSubtitle}>
                Opening your native Orders &amp; Profile dashboard...
              </Text>
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#15120E',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#15120E',
    borderBottomWidth: 1,
    borderBottomColor: '#33271F',
    paddingHorizontal: spacing.sm,
    paddingVertical: 10,
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    width: 72,
  },
  iconBtn: {
    padding: 6,
    borderRadius: 6,
  },
  iconBtnDisabled: {
    opacity: 0.4,
  },
  titleBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  titleText: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 15,
    color: colors.textPrimary,
    letterSpacing: 1,
  },
  closeBtn: {
    width: 72,
    alignItems: 'flex-end',
    padding: 6,
  },
  loadingBar: {
    position: 'absolute',
    top: 58,
    right: 14,
    zIndex: 20,
  },
  webContainer: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#15120E',
  },
  webView: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  authVeilOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#15120E',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: 14,
    zIndex: 50,
  },
  authVeilTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 18,
    color: colors.gold,
    letterSpacing: 1.4,
    textAlign: 'center',
    marginTop: 6,
  },
  authVeilSubtitle: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
