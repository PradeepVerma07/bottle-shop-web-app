import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing } from '../theme/tokens';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useProviderState } from '../context/ProviderContext';

interface HeaderProps {
  showBack?: boolean;
  onBack?: () => void;
  onOpenSearch?: () => void;
  onOpenWishlist?: () => void;
  onOpenCart?: () => void;
  onOpenMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  showBack = false,
  onBack,
  onOpenSearch,
  onOpenWishlist,
  onOpenCart,
  onOpenMenu,
}) => {
  const { wishlistCount } = useWishlist();
  const { itemCount } = useCart();
  const { isDemo, toggleDemoMode } = useProviderState();

  return (
    <View style={styles.container}>
      {/* Provider Status Pill (top strip) */}
      <TouchableOpacity
        style={[styles.providerBanner, isDemo ? styles.demoBanner : styles.liveBanner]}
        onPress={toggleDemoMode}
        activeOpacity={0.7}
      >
        <Text style={styles.providerText}>
          {isDemo ? '• DEMO MODE (Tap to switch to Live Storefront)' : '• LIVE SHOPIFY STOREFRONT (Tap to switch to Demo)'}
        </Text>
      </TouchableOpacity>

      <View style={styles.mainRow}>
        {/* Left Action: Hamburger or Back */}
        <View style={styles.sideCol}>
          {showBack ? (
            <TouchableOpacity
              onPress={onBack}
              style={styles.iconBtn}
              accessibilityLabel="Go back"
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={onOpenMenu}
              style={styles.iconBtn}
              accessibilityLabel="Open menu"
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Ionicons name="menu-outline" size={26} color={colors.textPrimary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Center: Vintage Fluted Bottle Cap Seal */}
        <View style={styles.centerCol}>
          <View style={styles.sealBadge}>
            <View style={styles.sealInner}>
              <Text style={styles.sealStars}>★ ★ ★</Text>
              <Text style={styles.sealBrandTop}>THE</Text>
              <Text style={styles.sealBrandMain}>BOTTLE</Text>
              <Text style={styles.sealBrandBottom}>SHOP</Text>
            </View>
          </View>
          <Text style={styles.locationSubtitle}>Longmeadow, MA</Text>
        </View>

        {/* Right Actions: Search, Wishlist, Cart */}
        <View style={[styles.sideCol, styles.rightCol]}>
          {onOpenSearch && (
            <TouchableOpacity
              onPress={onOpenSearch}
              style={styles.iconBtn}
              accessibilityLabel="Search catalog"
              hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
            >
              <Ionicons name="search-outline" size={22} color={colors.textPrimary} />
            </TouchableOpacity>
          )}

          {onOpenWishlist && (
            <TouchableOpacity
              onPress={onOpenWishlist}
              style={styles.iconBtn}
              accessibilityLabel="Saved items"
              hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
            >
              <Ionicons name="heart-outline" size={22} color={colors.textPrimary} />
              {wishlistCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{wishlistCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          )}

          {onOpenCart && (
            <TouchableOpacity
              onPress={onOpenCart}
              style={styles.iconBtn}
              accessibilityLabel="Shopping cart"
              hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
            >
              <Ionicons name="cart-outline" size={22} color={colors.textPrimary} />
              {itemCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{itemCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingTop: Platform.OS === 'ios' ? 0 : 4,
    paddingBottom: spacing.sm,
  },
  providerBanner: {
    paddingVertical: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  demoBanner: {
    backgroundColor: '#8F6C2E',
  },
  liveBanner: {
    backgroundColor: '#2D4C34',
  },
  providerText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
  },
  sideCol: {
    width: 72,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightCol: {
    justifyContent: 'flex-end',
    gap: 12,
  },
  centerCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sealBadge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#A0783B',
    borderWidth: 2,
    borderColor: '#E8DEC8',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 3,
    elevation: 4,
  },
  sealInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#C59B51',
    borderWidth: 1.5,
    borderColor: '#73521E',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  sealStars: {
    fontSize: 6,
    color: '#3A270E',
    letterSpacing: 1.5,
    marginBottom: -1,
  },
  sealBrandTop: {
    fontSize: 7,
    fontWeight: '800',
    color: '#281907',
    letterSpacing: 1,
    lineHeight: 8,
  },
  sealBrandMain: {
    fontSize: 10,
    fontWeight: '900',
    color: '#1A0E03',
    letterSpacing: 1.2,
    lineHeight: 12,
  },
  sealBrandBottom: {
    fontSize: 8,
    fontWeight: '800',
    color: '#281907',
    letterSpacing: 1.5,
    lineHeight: 9,
  },
  locationSubtitle: {
    fontSize: typography.fontSizes.xs,
    color: colors.gold,
    letterSpacing: 1,
    marginTop: 3,
    fontWeight: '500',
  },
  iconBtn: {
    padding: spacing.xs,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -4,
    backgroundColor: colors.gold,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: colors.textInverse,
  },
});
