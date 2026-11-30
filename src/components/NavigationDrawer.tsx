import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Image,
  Linking,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { useProviderState } from '../context/ProviderContext';

interface NavigationDrawerProps {
  visible: boolean;
  onClose: () => void;
  onNavigateToCollection: (handle: string, title?: string) => void;
  onNavigateToAccount: () => void;
  onNavigateToWishlist: () => void;
  onNavigateToCart: () => void;
  onNavigateToAll: () => void;
  onNavigateToSearch?: () => void;
  onNavigateToStory?: () => void;
}

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  visible,
  onClose,
  onNavigateToCollection,
  onNavigateToAccount,
  onNavigateToWishlist,
  onNavigateToCart,
  onNavigateToAll,
  onNavigateToSearch,
  onNavigateToStory,
}) => {
  const { isDemo, toggleDemoMode } = useProviderState();

  const navItems = [
    { title: 'WINE', handle: 'wine', icon: 'wine-outline' },
    { title: 'SPIRITS', handle: 'spirits', icon: 'flame-outline' },
    { title: 'BEER', handle: 'beer', icon: 'beer-outline' },
    { title: 'READY TO DRINK', handle: 'ready-to-drink', icon: 'cafe-outline' },
    { title: 'GIFTS', handle: 'gifts', icon: 'gift-outline' },
    { title: 'DEALS', handle: 'deals', icon: 'pricetag-outline' },
    { title: 'ABOUT', handle: 'story', icon: 'book-outline', isStory: true },
  ];

  const handleCall = () => {
    Linking.openURL('tel:+14133842154').catch((err) =>
      console.warn('Cannot open phone dialer', err)
    );
  };

  const handleDirections = () => {
    const query = encodeURIComponent('The Bottle Shop, 923 Shaker Road, Longmeadow, MA 01106');
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`).catch((err) =>
      console.warn('Cannot open maps', err)
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        {/* Left-docked Drawer Pane */}
        <View style={styles.drawerPane}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.logoBadgeContainer}>
              <Image
                source={{
                  uri: 'https://eazf8k-q9.myshopify.com/cdn/shop/files/ChatGPT_Image_Sep_28_2026_03_28_33_PM.png?v=1795090848&width=300',
                }}
                style={styles.drawerLogo}
                resizeMode="contain"
              />
              <View style={styles.headerTextCol}>
                <Text style={styles.drawerBrandTitle}>THE BOTTLE SHOP</Text>
                <Text style={styles.drawerLocationSubtitle}>Longmeadow, MA · Est. 1963</Text>
              </View>
            </View>

            <TouchableOpacity onPress={onClose} style={styles.closeBtn} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Search Bar matching Shopify Mobile Drawer */}
          <TouchableOpacity
            style={styles.searchBarBtn}
            onPress={() => {
              onClose();
              onNavigateToSearch?.();
            }}
            activeOpacity={0.85}
          >
            <Ionicons name="search-outline" size={18} color={colors.gold} />
            <Text style={styles.searchBarPlaceholder}>Search products...</Text>
          </TouchableOpacity>

          <ScrollView style={styles.scrollList} showsVerticalScrollIndicator={false}>
            {/* Collection Navigation Section */}
            <Text style={styles.sectionHeader}>EXPLORE OUR COLLECTION</Text>
            {navItems.map((c) => (
              <TouchableOpacity
                key={c.handle}
                style={styles.menuItem}
                onPress={() => {
                  onClose();
                  if (c.isStory) {
                    onNavigateToStory?.();
                  } else {
                    onNavigateToCollection(c.handle, c.title);
                  }
                }}
                activeOpacity={0.7}
              >
                <View style={styles.menuItemLeft}>
                  <Ionicons name={c.icon as any} size={20} color={colors.gold} />
                  <Text style={styles.menuItemText}>{c.title}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[styles.menuItem, styles.allProductsItem]}
              onPress={() => {
                onClose();
                onNavigateToAll();
              }}
              activeOpacity={0.7}
            >
              <View style={styles.menuItemLeft}>
                <Ionicons name="grid-outline" size={20} color={colors.goldLight} />
                <Text style={[styles.menuItemText, { color: colors.goldLight, fontWeight: '800' }]}>
                  SHOP ALL PRODUCTS
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.goldLight} />
            </TouchableOpacity>

            {/* Quick Actions Row */}
            <View style={styles.quickActionsRow}>
              <TouchableOpacity
                style={styles.quickActionBtn}
                onPress={() => {
                  onClose();
                  onNavigateToCart();
                }}
              >
                <Ionicons name="cart-outline" size={18} color={colors.gold} />
                <Text style={styles.quickActionText}>Cart</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.quickActionBtn}
                onPress={() => {
                  onClose();
                  onNavigateToWishlist();
                }}
              >
                <Ionicons name="heart-outline" size={18} color={colors.gold} />
                <Text style={styles.quickActionText}>Saved</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.quickActionBtn}
                onPress={() => {
                  onClose();
                  onNavigateToAccount();
                }}
              >
                <Ionicons name="person-outline" size={18} color={colors.gold} />
                <Text style={styles.quickActionText}>Account</Text>
              </TouchableOpacity>
            </View>

            {/* Integration Mode Switch */}
            <View style={styles.providerCard}>
              <Text style={styles.providerCardTitle}>STORE INTEGRATION</Text>
              <TouchableOpacity
                style={styles.providerToggleBtn}
                onPress={toggleDemoMode}
                activeOpacity={0.8}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.providerToggleText}>
                    {isDemo ? 'Demo Mode' : 'Live Shopify Storefront'}
                  </Text>
                  <Text style={styles.providerToggleSub}>
                    {isDemo ? 'Tap to switch to Live Storefront' : 'eazf8k-q9.myshopify.com'}
                  </Text>
                </View>
                <View style={[styles.statusTag, isDemo ? styles.demoTag : styles.liveTag]}>
                  <Text style={styles.statusTagText}>{isDemo ? 'DEMO' : 'LIVE'}</Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Store Information Section */}
            <View style={styles.storeCard}>
              <Text style={styles.storeCardHeading}>OUR STORE</Text>
              <Text style={styles.storeAddressText}>923 Shaker Road</Text>
              <Text style={styles.storeAddressText}>Longmeadow, MA 01106</Text>

              <View style={styles.hoursBox}>
                <Text style={styles.hoursLabel}>Mon – Sat:</Text>
                <Text style={styles.hoursValue}>9:00 AM – 9:00 PM</Text>
              </View>
              <View style={styles.hoursBox}>
                <Text style={styles.hoursLabel}>Sunday:</Text>
                <Text style={styles.hoursValue}>10:00 AM – 6:00 PM</Text>
              </View>

              <View style={styles.actionButtonsRow}>
                <TouchableOpacity style={styles.callBtn} onPress={handleCall} activeOpacity={0.8}>
                  <Ionicons name="call" size={16} color={colors.textInverse} />
                  <Text style={styles.callBtnText}>CALL (413) 384-2154</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.directionsBtn} onPress={handleDirections} activeOpacity={0.8}>
                  <Ionicons name="navigate-outline" size={16} color={colors.gold} />
                  <Text style={styles.directionsBtnText}>DIRECTIONS</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Footer Compliance Notice */}
            <View style={styles.drawerFooter}>
              <Text style={styles.complianceText}>• Please enjoy responsibly. 21+ Only •</Text>
              <Text style={styles.supportLocalText}>Support Local. Drink Better.</Text>
            </View>
          </ScrollView>
        </View>

        {/* Right Backdrop */}
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  backdrop: {
    flex: 1,
  },
  drawerPane: {
    width: 320,
    maxWidth: '85%',
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderColor: colors.border,
    paddingTop: Platform.OS === 'ios' ? 44 : 20,
    paddingBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  logoBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  drawerLogo: {
    width: 48,
    height: 48,
  },
  headerTextCol: {
    marginLeft: spacing.sm,
    flex: 1,
  },
  drawerBrandTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1.2,
  },
  drawerLocationSubtitle: {
    fontSize: 11,
    color: colors.gold,
    marginTop: 2,
  },
  closeBtn: {
    padding: spacing.xs,
  },
  searchBarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
  },
  searchBarPlaceholder: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  scrollList: {
    flex: 1,
  },
  quickActionsRow: {
    flexDirection: 'row',
    padding: spacing.md,
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  quickActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
    paddingVertical: 10,
    borderRadius: borderRadius.sm,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  sectionHeader: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 12,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1.5,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.base,
    paddingBottom: spacing.xs,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuItemText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  allProductsItem: {
    backgroundColor: 'rgba(197, 155, 81, 0.08)',
    marginTop: spacing.xs,
  },
  providerCard: {
    margin: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  providerCardTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  providerToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  providerToggleText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  providerToggleSub: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  demoTag: {
    backgroundColor: '#8F6C2E',
  },
  liveTag: {
    backgroundColor: '#2D4C34',
  },
  statusTagText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  storeCard: {
    margin: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  storeCardHeading: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 13,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1.5,
    marginBottom: spacing.xs,
  },
  storeAddressText: {
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 18,
  },
  hoursBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  hoursLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  hoursValue: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  callBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gold,
    paddingVertical: 8,
    borderRadius: borderRadius.sm,
    gap: 4,
  },
  callBtnText: {
    fontSize: 11,
    fontWeight: '900',
    color: colors.textInverse,
  },
  directionsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.gold,
    paddingVertical: 8,
    borderRadius: borderRadius.sm,
    gap: 4,
  },
  directionsBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.gold,
  },
  drawerFooter: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  complianceText: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
  },
  supportLocalText: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 13,
    color: colors.gold,
    marginTop: 4,
    fontStyle: 'italic',
  },
});
