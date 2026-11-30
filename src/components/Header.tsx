import React from 'react';
import { View, StyleSheet, TouchableOpacity, Image, Platform, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/tokens';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';

interface HeaderProps {
  showBack?: boolean;
  onBack?: () => void;
  onOpenWishlist?: () => void;
  onOpenAccount?: () => void;
  onOpenCart?: () => void;
  onOpenMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  showBack = false,
  onBack,
  onOpenWishlist,
  onOpenAccount,
  onOpenCart,
  onOpenMenu,
}) => {
  const { wishlistCount } = useWishlist();
  const { itemCount } = useCart();

  return (
    <View style={styles.container}>
      <View style={styles.mainRow}>
        {/* Left Side: Hamburger menu (or Back button when in nested view) */}
        <View style={styles.leftCol}>
          {showBack ? (
            <TouchableOpacity
              onPress={onBack}
              style={styles.iconBtn}
              accessibilityLabel="Go back"
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Ionicons name="arrow-back" size={26} color="#F4EBD9" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={onOpenMenu}
              style={styles.iconBtn}
              accessibilityLabel="Main navigation"
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Ionicons name="menu-outline" size={28} color="#F4EBD9" />
            </TouchableOpacity>
          )}
        </View>

        {/* Center: The Bottle Shop Official Vintage Seal Logo (Exact 1:1 match with Shopify, NO subtitle) */}
        <View style={styles.centerCol}>
          <Image
            source={{
              uri: 'https://eazf8k-q9.myshopify.com/cdn/shop/files/ChatGPT_Image_Sep_28_2026_03_28_33_PM.png?v=1795090848&width=2400',
            }}
            style={styles.realHeaderLogo}
            resizeMode="contain"
          />
        </View>

        {/* Right Side Actions: 1. Wishlist Heart, 2. Account, 3. Cart with gold badge (Exact Shopify order) */}
        <View style={styles.rightActionsRow}>
          {onOpenWishlist && (
            <TouchableOpacity
              onPress={onOpenWishlist}
              style={styles.iconBtn}
              accessibilityLabel="View wishlist"
              hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
            >
              <Ionicons name="heart-outline" size={23} color="#F4EBD9" />
              {wishlistCount > 0 && (
                <View style={styles.badgeDot} />
              )}
            </TouchableOpacity>
          )}

          {onOpenAccount && (
            <TouchableOpacity
              onPress={onOpenAccount}
              style={styles.iconBtn}
              accessibilityLabel="Your account"
              hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
            >
              <Ionicons name="person-outline" size={23} color="#F4EBD9" />
            </TouchableOpacity>
          )}

          {onOpenCart && (
            <TouchableOpacity
              onPress={onOpenCart}
              style={styles.iconBtn}
              accessibilityLabel="Your shopping bag"
              hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
            >
              <Ionicons name="cart-outline" size={23} color="#F4EBD9" />
              <View style={styles.cartCountBadge}>
                <Text style={styles.cartCountText}>{itemCount}</Text>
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
    borderBottomColor: 'rgba(189, 162, 118, 0.33)',
    paddingTop: Platform.OS === 'ios' ? 6 : 4,
    zIndex: 100,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    height: 82,
  },
  leftCol: {
    width: 60,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  centerCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  realHeaderLogo: {
    width: 84,
    height: 72,
  },
  rightActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    minWidth: 90,
  },
  iconBtn: {
    width: 34,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badgeDot: {
    position: 'absolute',
    top: 6,
    right: 4,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#D6AD74',
  },
  cartCountBadge: {
    position: 'absolute',
    top: 3,
    right: 0,
    minWidth: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: '#D6AD74',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  cartCountText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#15120E',
    textAlign: 'center',
  },
});
