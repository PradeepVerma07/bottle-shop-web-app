import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Platform } from 'react-native';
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

  return (
    <View style={styles.container}>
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

        {/* Center: Real Bottle Shop Vintage Seal Logo */}
        <View style={styles.centerCol}>
          <Image
            source={{
              uri: 'https://eazf8k-q9.myshopify.com/cdn/shop/files/ChatGPT_Image_Sep_28_2026_03_28_33_PM.png?v=1795090848&width=300',
            }}
            style={styles.realHeaderLogo}
            resizeMode="contain"
          />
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
    paddingTop: Platform.OS === 'ios' ? 4 : 8,
    paddingBottom: spacing.sm,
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
  realHeaderLogo: {
    width: 66,
    height: 66,
  },
  locationSubtitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 12,
    color: colors.goldLight,
    letterSpacing: 1.2,
    marginTop: 2,
    fontWeight: '600',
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
