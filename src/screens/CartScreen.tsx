import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { useCart } from '../context/CartContext';
import { CheckoutModal } from '../components/CheckoutModal';

interface CartScreenProps {
  onContinueShopping: () => void;
  onNavigateToProduct?: (handle: string) => void;
}

export const CartScreen: React.FC<CartScreenProps> = ({
  onContinueShopping,
}) => {
  const { cart, subtotal, updateQuantity, removeFromCart, itemCount } = useCart();
  const [isCheckoutModalVisible, setIsCheckoutModalVisible] = useState<boolean>(false);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>YOUR CART</Text>
        <Text style={styles.headerStar}>★</Text>
      </View>

      {/* Cart Content */}
      {cart.lines.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="cart-outline" size={64} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
          <Text style={styles.emptySubtitle}>
            Add fine wines, craft spirits, or seasonal beers to begin your checkout.
          </Text>
          <TouchableOpacity
            style={styles.continueBtn}
            onPress={onContinueShopping}
            activeOpacity={0.85}
          >
            <Text style={styles.continueBtnText}>START SHOPPING</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.filledContainer}>
          <FlatList
            data={cart.lines}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const price = parseFloat(item.variant.price.amount).toFixed(2);
              const imageUrl =
                item.product.featuredImage?.url ||
                'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0057900055-01.png?v=1795252972';

              const sizeMatch = item.product.title.match(/\b(\d+(\.\d+)?\s*(ml|l|fl\s*oz(\s*,\s*\d+-pack)?))\b/i);
              const bottleSize =
                item.variant.bottleSize && item.variant.bottleSize !== 'Default Title'
                  ? item.variant.bottleSize
                  : item.variant.title && item.variant.title !== 'Default Title'
                  ? item.variant.title
                  : sizeMatch ? sizeMatch[0] : '750 mL';

              return (
                <View style={styles.cartCard}>
                  {/* Left: Parchment bottle photo */}
                  <View style={styles.imageBox}>
                    <Image
                      source={{ uri: imageUrl }}
                      style={styles.bottleImage}
                      resizeMode="contain"
                    />
                  </View>

                  {/* Center: Details */}
                  <View style={styles.infoCol}>
                    <Text style={styles.itemTitle} numberOfLines={2}>
                      {item.product.title}
                    </Text>
                    <Text style={styles.itemSize}>
                      {bottleSize}
                    </Text>
                    <Text style={styles.itemPrice}>${price}</Text>
                  </View>

                  {/* Right: Quantity Stepper */}
                  <View style={styles.stepperCol}>
                    <View style={styles.stepperPill}>
                      <TouchableOpacity
                        style={styles.stepperBtn}
                        onPress={() => updateQuantity(item.id, item.quantity - 1)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons name="remove" size={14} color={colors.textPrimary} />
                      </TouchableOpacity>

                      <Text style={styles.stepperQty}>{item.quantity}</Text>

                      <TouchableOpacity
                        style={styles.stepperBtn}
                        onPress={() => updateQuantity(item.id, item.quantity + 1)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons name="add" size={14} color={colors.textPrimary} />
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                      onPress={() => removeFromCart(item.id)}
                      style={styles.removeBtn}
                    >
                      <Text style={styles.removeText}>Remove</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            }}
          />

          {/* Footer Subtotal & Checkout Button */}
          <View style={styles.footerArea}>
            <View style={styles.subtotalRow}>
              <Text style={styles.subtotalLabel}>Subtotal</Text>
              <Text style={styles.subtotalValue}>${subtotal}</Text>
            </View>

            <Text style={styles.taxesNotice}>Taxes calculated at checkout</Text>

            <TouchableOpacity
              style={styles.checkoutBtn}
              onPress={() => setIsCheckoutModalVisible(true)}
              activeOpacity={0.85}
            >
              <Text style={styles.checkoutBtnText}>Checkout</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.continueLink}
              onPress={onContinueShopping}
            >
              <Text style={styles.continueLinkText}>Continue shopping</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Checkout Modal */}
      <CheckoutModal
        visible={isCheckoutModalVisible}
        onClose={() => setIsCheckoutModalVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 2,
  },
  headerStar: {
    fontSize: 12,
    color: colors.gold,
    marginTop: 2,
  },
  filledContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: 160,
    gap: spacing.md,
  },
  cartCard: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    alignItems: 'center',
  },
  imageBox: {
    width: 76,
    height: 90,
    backgroundColor: colors.parchment,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  bottleImage: {
    width: '100%',
    height: '100%',
  },
  infoCol: {
    flex: 1,
    marginLeft: spacing.md,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 18,
  },
  itemSize: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: '900',
    color: colors.textPrimary,
    marginTop: 4,
  },
  stepperCol: {
    alignItems: 'flex-end',
    marginLeft: spacing.sm,
  },
  stepperPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  stepperBtn: {
    padding: 6,
  },
  stepperQty: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textPrimary,
    paddingHorizontal: 8,
  },
  removeBtn: {
    marginTop: 6,
    paddingHorizontal: 4,
  },
  removeText: {
    fontSize: 10,
    color: colors.textMuted,
  },
  footerArea: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subtotalLabel: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  subtotalValue: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.textPrimary,
  },
  taxesNotice: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  checkoutBtn: {
    backgroundColor: colors.gold,
    paddingVertical: 15,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkoutBtnText: {
    fontSize: typography.fontSizes.base,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 0.5,
  },
  continueLink: {
    alignSelf: 'center',
    marginTop: spacing.md,
    paddingVertical: 4,
  },
  continueLinkText: {
    fontSize: 13,
    color: colors.textSecondary,
    textDecorationLine: 'underline',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: spacing.md,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
    marginBottom: spacing.xl,
  },
  continueBtn: {
    backgroundColor: colors.gold,
    paddingVertical: 14,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.sm,
  },
  continueBtnText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1.2,
  },
});
