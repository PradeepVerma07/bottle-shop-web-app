import React from 'react';
import { View, StyleSheet, TouchableOpacity, Image, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { typography } from '../theme/tokens';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useStorefront } from '../context/StorefrontContext';

interface HeaderProps {
  showBack?: boolean;
  onBack?: () => void;
  onLogoPress?: () => void;
  onOpenWishlist?: () => void;
  onOpenAccount?: () => void;
  onOpenCart?: () => void;
  onOpenMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  showBack = false,
  onBack,
  onLogoPress,
  onOpenWishlist,
  onOpenAccount,
  onOpenCart,
  onOpenMenu,
}) => {
  const { wishlistCount } = useWishlist();
  const { itemCount } = useCart();
  const { snapshot } = useStorefront();

  return (
    <View style={styles.container}>
      <View style={styles.mainRow}>
        {/* Left: Hamburger menu (or Back button when in nested view) */}
        <View style={styles.leftCol}>
          {showBack ? (
            <TouchableOpacity
              onPress={onBack}
              style={styles.menuBtn}
              accessibilityLabel="Go back"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="arrow-back" size={26} color="#F4EBD9" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={onOpenMenu}
              style={styles.menuBtn}
              accessibilityLabel="Main navigation"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="menu-outline" size={29} color="#F4EBD9" />
            </TouchableOpacity>
          )}
        </View>

        {/* Center: Exact Shopify 84px Vintage Seal Logo */}
        <TouchableOpacity
          style={styles.centerLogoWrap}
          onPress={onLogoPress}
          activeOpacity={0.85}
          accessibilityLabel="The Bottle Shop Home"
        >
          <Image
            source={{ uri: snapshot.logoUrl }}
            style={styles.realHeaderLogo}
            resizeMode="contain"
          />
        </TouchableOpacity>

        {/* Right: 1. Wishlist Heart, 2. Account, 3. Cart with gold count bubble */}
        <View style={styles.rightActionsRow}>
          {onOpenWishlist && (
            <TouchableOpacity
              onPress={onOpenWishlist}
              style={styles.iconBtn}
              accessibilityLabel="View wishlist"
              hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
            >
              <Ionicons name="heart-outline" size={22} color="#F4EBD9" />
              {wishlistCount > 0 && (
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{wishlistCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          )}

          {onOpenAccount && (
            <TouchableOpacity
              onPress={onOpenAccount}
              style={styles.iconBtn}
              accessibilityLabel="Your account"
              hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
            >
              <Ionicons name="person-outline" size={22} color="#F4EBD9" />
            </TouchableOpacity>
          )}

          {onOpenCart && (
            <TouchableOpacity
              onPress={onOpenCart}
              style={styles.iconBtn}
              accessibilityLabel={`Your shopping bag (${itemCount})`}
              hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
            >
              <Ionicons name="cart-outline" size={22} color="#F4EBD9" />
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>{itemCount}</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#15120E',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(189, 162, 118, 0.33)', // #bda27655
    zIndex: 100,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    height: 92, // 84px logo + 4px top + 4px bottom matching Shopify mobile header
    position: 'relative',
  },
  leftCol: {
    width: 102,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  menuBtn: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLogoWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  realHeaderLogo: {
    width: 84,
    height: 76,
  },
  rightActionsRow: {
    width: 102,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 2,
  },
  iconBtn: {
    width: 33,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  countBadge: {
    position: 'absolute',
    top: 3,
    right: -1,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#D6AD74',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  countBadgeText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 9.5,
    color: '#15120E',
    textAlign: 'center',
    lineHeight: 11,
  },
});
