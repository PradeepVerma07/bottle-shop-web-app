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

  const soldOutLines =
    cart?.lines.filter(
      (item) => item.variant?.availableForSale === false || item.product?.availableForSale === false
    ) || [];
  const hasSoldOut = soldOutLines.length > 0;

  const handleRemoveAllSoldOut = async () => {
    for (const item of soldOutLines) {
      await removeFromCart(item.id);
    }
  };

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
          <Ionicons name="bag-handle-outline" size={64} color={colors.gold} />
          <Text style={styles.emptyTitle}>YOUR NEXT GREAT POUR AWAITS.</Text>
          <Text style={styles.emptySubtitle}>
            Explore curated wines, craft spirits, and cold beer to complete your collection.
          </Text>
          <TouchableOpacity
            style={styles.continueBtn}
            onPress={onContinueShopping}
            activeOpacity={0.85}
          >
            <Text style={styles.continueBtnText}>CONTINUE SHOPPING</Text>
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

              const itemIsSoldOut =
                item.variant?.availableForSale === false || item.product?.availableForSale === false;

              return (
                <View style={[styles.cartCard, itemIsSoldOut && styles.cartCardSoldOut]}>
                  {/* Left: Parchment bottle photo */}
                  <View style={styles.imageBox}>
                    <Image
                      source={{ uri: imageUrl }}
                      style={[styles.bottleImage, itemIsSoldOut && styles.dimmedImage]}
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

                    {itemIsSoldOut && (
                      <View style={styles.soldOutBadgeInline}>
                        <Ionicons name="alert-circle" size={12} color="#E53E3E" />
                        <Text style={styles.soldOutBadgeInlineText}>SOLD OUT IN STORE</Text>
                      </View>
                    )}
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
            {hasSoldOut && (
              <View style={styles.soldOutAlertBox}>
                <View style={styles.soldOutAlertHeader}>
                  <Ionicons name="warning-outline" size={18} color="#E53E3E" />
                  <Text style={styles.soldOutAlertTitle}>Item(s) Out of Stock</Text>
                </View>
                <Text style={styles.soldOutAlertDesc}>
                  {soldOutLines.length} item(s) in your cart are currently sold out and cannot be ordered.
                </Text>
                <TouchableOpacity
                  style={styles.removeSoldOutBtn}
                  onPress={handleRemoveAllSoldOut}
                  activeOpacity={0.85}
                >
                  <Text style={styles.removeSoldOutBtnText}>Remove Sold Out Items</Text>
                </TouchableOpacity>
              </View>
            )}

            <View style={styles.subtotalRow}>
              <Text style={styles.subtotalLabel}>Subtotal</Text>
              <Text style={styles.subtotalValue}>${subtotal}</Text>
            </View>

            <Text style={styles.taxesNotice}>Taxes calculated at checkout</Text>

            <TouchableOpacity
              style={[styles.checkoutBtn, hasSoldOut && styles.disabledCheckoutBtn]}
              onPress={() => {
                if (hasSoldOut) return;
                setIsCheckoutModalVisible(true);
              }}
              activeOpacity={hasSoldOut ? 1 : 0.85}
            >
              <Text style={[styles.checkoutBtnText, hasSoldOut && styles.disabledCheckoutBtnText]}>
                {hasSoldOut ? 'Remove sold out items to checkout' : 'Checkout'}
              </Text>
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
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 30,
    fontWeight: '400',
    color: colors.textPrimary,
    letterSpacing: 0.8,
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
    height: 94,
    backgroundColor: '#211A11',
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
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
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 24,
    fontWeight: '400',
    color: colors.textPrimary,
    marginTop: spacing.md,
    textAlign: 'center',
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
  cartCardSoldOut: {
    borderColor: 'rgba(229, 62, 62, 0.4)',
    backgroundColor: '#1E1813',
  },
  dimmedImage: {
    opacity: 0.55,
  },
  soldOutBadgeInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(229, 62, 62, 0.15)',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: borderRadius.pill,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  soldOutBadgeInlineText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#E53E3E',
    letterSpacing: 0.5,
  },
  soldOutAlertBox: {
    backgroundColor: 'rgba(229, 62, 62, 0.1)',
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: 'rgba(229, 62, 62, 0.3)',
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  soldOutAlertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  soldOutAlertTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#E53E3E',
  },
  soldOutAlertDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
    marginBottom: spacing.sm,
  },
  removeSoldOutBtn: {
    backgroundColor: '#8C271E',
    paddingVertical: 8,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
  },
  removeSoldOutBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  disabledCheckoutBtn: {
    backgroundColor: '#352B23',
    borderWidth: 1,
    borderColor: '#4E3E32',
  },
  disabledCheckoutBtnText: {
    color: '#8A7665',
    fontSize: 13,
  },
});
