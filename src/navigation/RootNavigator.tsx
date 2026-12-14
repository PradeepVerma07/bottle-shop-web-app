import React, { useState } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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

const COLLECTION_TITLES: Record<string, string> = {
  all: 'All products',
  wine: 'Wine',
  spirits: 'Spirits',
  beer: 'Beer',
  'ready-to-drink': 'Ready to drink',
  gifts: 'Gifts',
  deals: 'Deals',
};

export const RootNavigator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [activeCollection, setActiveCollection] = useState<{ handle: string; title: string }>({
    handle: 'wine',
    title: 'Wine',
  });
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isSearchActive, setIsSearchActive] = useState<boolean>(false);
  const [isOrderHistoryActive, setIsOrderHistoryActive] = useState<boolean>(false);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [homeScrollTarget, setHomeScrollTarget] = useState<{
    section: 'story' | 'store' | 'newsletter';
    nonce: number;
  } | null>(null);

  const handleNavigateToCollection = (handle: string, title?: string) => {
    const cleanHandle = handle.toLowerCase();
    const resolvedTitle = title || COLLECTION_TITLES[cleanHandle] || handle;
    setActiveCollection({ handle: cleanHandle, title: resolvedTitle });
    setSelectedProduct(null);
    setIsSearchActive(false);
    setIsOrderHistoryActive(false);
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
    setIsOrderHistoryActive(false);
    setActiveTab('saved');
  };

  const handleOpenCart = () => {
    setSelectedProduct(null);
    setIsSearchActive(false);
    setIsOrderHistoryActive(false);
    setActiveTab('cart');
  };

  const handleGoHome = () => {
    setSelectedProduct(null);
    setIsSearchActive(false);
    setIsOrderHistoryActive(false);
    setActiveTab('home');
  };

  const handleGoToStory = () => {
    setSelectedProduct(null);
    setIsSearchActive(false);
    setIsOrderHistoryActive(false);
    setActiveTab('home');
    setHomeScrollTarget({ section: 'story', nonce: Date.now() });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} translucent={false} />

      {/* Persistent App Header on all screens matching Shopify bottle_header 1:1 */}
      <Header
        showBack={Boolean(selectedProduct || isSearchActive || isOrderHistoryActive)}
        onBack={() => {
          if (selectedProduct) setSelectedProduct(null);
          else if (isOrderHistoryActive) setIsOrderHistoryActive(false);
          else if (isSearchActive) setIsSearchActive(false);
        }}
        onLogoPress={handleGoHome}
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
            key={selectedProduct.id}
            product={selectedProduct}
            onBack={() => setSelectedProduct(null)}
            onSelectRecommended={(p) => setSelectedProduct(p)}
            onNavigateToCollection={handleNavigateToCollection}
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
            scrollToTarget={homeScrollTarget}
          />
        ) : activeTab === 'shop' ? (
          <CollectionsScreen
            collectionHandle={activeCollection.handle}
            collectionTitle={activeCollection.title}
            onSelectCollection={handleNavigateToCollection}
            onNavigateHome={handleGoHome}
            onSelectProduct={handleSelectProduct}
            onOpenSearch={handleOpenSearch}
          />
        ) : activeTab === 'saved' ? (
          <WishlistScreen
            onSelectProduct={handleSelectProduct}
            onExploreCatalog={() => handleNavigateToCollection('all', 'All products')}
          />
        ) : activeTab === 'cart' ? (
          <CartScreen
            onContinueShopping={() => handleNavigateToCollection('all', 'All products')}
          />
        ) : (
          <AccountScreen
            onNavigateToOrderHistory={() => setIsOrderHistoryActive(true)}
            onNavigateToShop={() => handleNavigateToCollection('all', 'All products')}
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

      {/* Slide-out Navigation Drawer Menu (1:1 Shopify BottleMobileMenu) */}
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
        onNavigateToStory={handleGoToStory}
        onNavigateToAll={() => handleNavigateToCollection('all', 'All products')}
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
