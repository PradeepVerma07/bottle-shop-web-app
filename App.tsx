import React, { useEffect } from 'react';
import { StyleSheet, View, Text, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { ProviderStateProvider } from './src/context/ProviderContext';
import { WishlistProvider } from './src/context/WishlistContext';
import { CartProvider } from './src/context/CartContext';
import { AgeGateProvider } from './src/context/AgeGateContext';
import { AuthProvider } from './src/context/AuthContext';
import { CheckoutSheetBridgeProvider } from './src/services/checkoutSheet';
import { RootNavigator } from './src/navigation/RootNavigator';
import { colors } from './src/theme/tokens';

// Robust Error Boundary component for crash prevention
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('App ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Something went wrong</Text>
          <Text style={styles.errorMessage}>{this.state.error?.message}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const fontId = 'google-fonts-anton-montserrat';
      if (!document.getElementById(fontId)) {
        const link = document.createElement('link');
        link.id = fontId;
        link.rel = 'stylesheet';
        link.href =
          'https://fonts.googleapis.com/css2?family=Anton&family=Montserrat:ital,wght@0,400;0,600;0,700;0,800;0,900;1,400;1,700&display=swap';
        document.head.appendChild(link);
      }
    }
  }, []);

  return (
    <ErrorBoundary>
      <ProviderStateProvider>
        <WishlistProvider>
          <CartProvider>
            <AgeGateProvider>
              <AuthProvider>
                <CheckoutSheetBridgeProvider>
                  <View style={styles.rootWrapper}>
                    <View style={styles.container}>
                      <StatusBar style="light" />
                      <RootNavigator />
                    </View>
                  </View>
                </CheckoutSheetBridgeProvider>
              </AuthProvider>
            </AgeGateProvider>
          </CartProvider>
        </WishlistProvider>
      </ProviderStateProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  rootWrapper: {
    flex: 1,
    backgroundColor: '#0A0806',
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 480, // Crisp mobile viewport frame
    backgroundColor: colors.background,
    ...Platform.select({
      web: {
        boxShadow: '0px 0px 24px rgba(0, 0, 0, 0.8)',
      },
      default: {},
    }),
  },
  errorContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: colors.error,
    textAlign: 'center',
  },
});
