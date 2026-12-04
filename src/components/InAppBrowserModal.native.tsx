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
import { colors, typography, spacing } from '../theme/tokens';
import type { InAppBrowserModalProps } from './InAppBrowserModal';

export type { InAppBrowserModalProps };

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
  onClose,
  onUrlChange,
}) => {
  const webViewRef = useRef<any>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [isLoadingPage, setIsLoadingPage] = useState(true);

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
              style={[styles.iconBtn, !canGoBack && styles.iconBtnDisabled]}
              onPress={() => canGoBack && webViewRef.current?.goBack?.()}
              disabled={!canGoBack}
              accessibilityLabel="Back"
            >
              <Ionicons
                name="arrow-back"
                size={21}
                color={canGoBack ? colors.textPrimary : colors.textMuted}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => webViewRef.current?.reload?.()}
              accessibilityLabel="Reload"
            >
              <Ionicons name="refresh" size={19} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.titleBox}>
            <Ionicons name="lock-closed" size={13} color={colors.gold} />
            <Text style={styles.titleText} numberOfLines={1}>
              {title}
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

        {isLoadingPage && (
          <View style={styles.loadingBar}>
            <ActivityIndicator size="small" color={colors.gold} />
          </View>
        )}

        <NativeWebView
          ref={webViewRef}
          source={{ uri: url }}
          style={styles.webView}
          sharedCookiesEnabled
          thirdPartyCookiesEnabled
          domStorageEnabled
          javaScriptEnabled
          startInLoadingState
          onLoadStart={() => setIsLoadingPage(true)}
          onLoadEnd={() => setIsLoadingPage(false)}
          onNavigationStateChange={(navState: any) => {
            setCanGoBack(Boolean(navState?.canGoBack));
            if (navState?.url) {
              onUrlChange?.(navState.url);
            }
          }}
        />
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
  webView: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});
