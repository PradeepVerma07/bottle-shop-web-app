import React, { useEffect } from 'react';
import { StyleSheet, View, Text, Platform, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ProviderStateProvider } from './src/context/ProviderContext';
import { WishlistProvider } from './src/context/WishlistContext';
import { CartProvider } from './src/context/CartContext';
import { AgeGateProvider } from './src/context/AgeGateContext';
import { AuthProvider } from './src/context/AuthContext';
import { StorefrontProvider } from './src/context/StorefrontContext';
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
  const [fontsLoaded, fontError] = useFonts({
    // Preload the Ionicons glyph font (keys match Ionicons.js 'ionicons' and Android native assets/fonts/ionicons.ttf)
    ionicons: require('./assets/fonts/ionicons.ttf'),
    Anton: require('./assets/fonts/Anton.ttf'),
    'Montserrat-Regular': require('./assets/fonts/Montserrat-Regular.ttf'),
    'Montserrat-Medium': require('./assets/fonts/Montserrat-Medium.ttf'),
    'Montserrat-SemiBold': require('./assets/fonts/Montserrat-SemiBold.ttf'),
    'Montserrat-Bold': require('./assets/fonts/Montserrat-Bold.ttf'),
    'Montserrat-ExtraBold': require('./assets/fonts/Montserrat-ExtraBold.ttf'),
  });

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const fontId = 'google-fonts-anton-montserrat';
      if (!document.getElementById(fontId)) {
        const link = document.createElement('link');
        link.id = fontId;
        link.rel = 'stylesheet';
        link.href =
          'https://fonts.googleapis.com/css2?family=Anton&family=Montserrat:ital,wght@0,400;0,500;0,600;0,700;0,800;0,900;1,400;1,700&display=swap';
        document.head.appendChild(link);
      }
    }
  }, []);

  if (!fontsLoaded && !fontError) {
    return (
      <View style={styles.loadingScreen}>
        <StatusBar style="light" backgroundColor="#15120E" />
        <ActivityIndicator size="small" color={colors.gold} />
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <StorefrontProvider>
          <ProviderStateProvider>
            <WishlistProvider>
              <CartProvider>
                <AgeGateProvider>
                  <AuthProvider>
                    <CheckoutSheetBridgeProvider>
                      <View style={styles.rootWrapper}>
                        <View style={styles.container}>
                          <StatusBar style="light" backgroundColor="#15120E" translucent={false} />
                          <RootNavigator />
                        </View>
                      </View>
                    </CheckoutSheetBridgeProvider>
                  </AuthProvider>
                </AgeGateProvider>
              </CartProvider>
            </WishlistProvider>
          </ProviderStateProvider>
        </StorefrontProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    backgroundColor: '#15120E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rootWrapper: {
    flex: 1,
    backgroundColor: '#0A0806',
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: colors.background,
    ...Platform.select({
      web: {
        maxWidth: 480,
        boxShadow: '0px 0px 24px rgba(0, 0, 0, 0.8)',
      } as any,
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
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: colors.error,
    textAlign: 'center',
  },
});
