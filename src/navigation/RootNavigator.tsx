import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, StatusBar, Platform } from 'react-native';
import { Header } from '../components/Header';
import { HomeScreen } from '../screens/HomeScreen';
import { CollectionsScreen } from '../screens/CollectionsScreen';
import { WishlistScreen } from '../screens/WishlistScreen';
import { CartScreen } from '../screens/CartScreen';
import { AccountScreen } from '../screens/AccountScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { ProductDetailsScreen } from '../screens/ProductDetailsScreen';
import { OrderHistoryScreen } from '../screens/OrderHistoryScreen';
import { BottomTabBar, TabKey } from './BottomTabBar';
import { colors } from '../theme/tokens';
import { Product } from '../types/shopify';
import { AgeGateModal } from '../components/AgeGateModal';
import { NavigationDrawer } from '../components/NavigationDrawer';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export const RootNavigator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [activeCollection, setActiveCollection] = useState<{ handle: string; title: string }>({
    handle: 'wine',
    title: 'WINE',
  });
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isSearchActive, setIsSearchActive] = useState<boolean>(false);
  const [isOrderHistoryActive, setIsOrderHistoryActive] = useState<boolean>(false);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);

  // Navigation handlers
  const handleNavigateToCollection = (handle: string, title?: string) => {
    setActiveCollection({ handle, title: title || handle.toUpperCase() });
    setSelectedProduct(null);
    setIsSearchActive(false);
    setActiveTab('shop');
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
  };

  const handleOpenSearch = () => {
    setIsSearchActive(true);
  };

  const handleOpenWishlist = () => {
    setSelectedProduct(null);
    setIsSearchActive(false);
    setActiveTab('saved');
  };

  const handleOpenCart = () => {
    setSelectedProduct(null);
    setIsSearchActive(false);
    setActiveTab('cart');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Persistent App Header on all screens matching Shopify 1:1 */}
      <Header
        showBack={Boolean(selectedProduct || isSearchActive || isOrderHistoryActive)}
        onBack={() => {
          if (selectedProduct) setSelectedProduct(null);
          else if (isOrderHistoryActive) setIsOrderHistoryActive(false);
          else if (isSearchActive) setIsSearchActive(false);
        }}
        onOpenWishlist={handleOpenWishlist}
        onOpenAccount={() => {
          setSelectedProduct(null);
          setIsSearchActive(false);
          setIsOrderHistoryActive(false);
          setActiveTab('account');
        }}
        onOpenCart={handleOpenCart}
        onOpenMenu={() => setIsMenuOpen(true)}
      />

      {/* Main Viewport */}
      <View style={styles.viewport}>
        {selectedProduct ? (
          <ProductDetailsScreen
            product={selectedProduct}
            onBack={() => setSelectedProduct(null)}
            onSelectRecommended={(p) => setSelectedProduct(p)}
            onNavigateToCart={() => {
              setSelectedProduct(null);
              setActiveTab('cart');
            }}
          />
        ) : isSearchActive ? (
          <SearchScreen
            onBack={() => setIsSearchActive(false)}
            onSelectProduct={(p) => {
              setIsSearchActive(false);
              setSelectedProduct(p);
            }}
          />
        ) : isOrderHistoryActive ? (
          <OrderHistoryScreen onBack={() => setIsOrderHistoryActive(false)} />
        ) : activeTab === 'home' ? (
          <HomeScreen
            onNavigateToCollection={handleNavigateToCollection}
            onSelectProduct={handleSelectProduct}
          />
        ) : activeTab === 'shop' ? (
          <CollectionsScreen
            collectionHandle={activeCollection.handle}
            collectionTitle={activeCollection.title}
            onSelectProduct={handleSelectProduct}
            onOpenSearch={handleOpenSearch}
          />
        ) : activeTab === 'saved' ? (
          <WishlistScreen
            onSelectProduct={handleSelectProduct}
            onExploreCatalog={() => {
              setActiveCollection({ handle: 'wine', title: 'WINE' });
              setActiveTab('shop');
            }}
          />
        ) : activeTab === 'cart' ? (
          <CartScreen
            onContinueShopping={() => {
              setActiveCollection({ handle: 'wine', title: 'WINE' });
              setActiveTab('shop');
            }}
          />
        ) : (
          <AccountScreen
            onNavigateToOrderHistory={() => setIsOrderHistoryActive(true)}
            onNavigateToShop={() => {
              setActiveCollection({ handle: 'wine', title: 'WINE' });
              setActiveTab('shop');
            }}
          />
        )}
      </View>

      {/* Persistent Bottom Tab Bar */}
      <BottomTabBar
        activeTab={activeTab}
        onTabPress={(tab) => {
          setSelectedProduct(null);
          setIsSearchActive(false);
          setIsOrderHistoryActive(false);
          setActiveTab(tab);
        }}
      />

      {/* Slide-out Navigation Drawer Menu */}
      <NavigationDrawer
        visible={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onNavigateToCollection={handleNavigateToCollection}
        onNavigateToAccount={() => {
          setSelectedProduct(null);
          setIsSearchActive(false);
          setIsOrderHistoryActive(false);
          setActiveTab('account');
        }}
        onNavigateToWishlist={handleOpenWishlist}
        onNavigateToCart={handleOpenCart}
        onNavigateToSearch={() => {
          setSelectedProduct(null);
          setIsOrderHistoryActive(false);
          setIsSearchActive(true);
        }}
        onNavigateToStory={() => {
          setSelectedProduct(null);
          setIsSearchActive(false);
          setIsOrderHistoryActive(false);
          setActiveTab('home');
        }}
        onNavigateToAll={() => {
          setActiveCollection({ handle: 'wine', title: 'ALL PRODUCTS' });
          setSelectedProduct(null);
          setIsSearchActive(false);
          setActiveTab('shop');
        }}
      />

      {/* Legal 21+ Age Gate Modal */}
      <AgeGateModal />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  viewport: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
