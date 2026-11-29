import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, ActivityIndicator, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { useCart } from '../context/CartContext';
import { useProviderState } from '../context/ProviderContext';

interface CheckoutModalProps {
  visible: boolean;
  onClose: () => void;
  onOrderCompleted?: (orderNumber: string) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  visible,
  onClose,
  onOrderCompleted,
}) => {
  const { cart, subtotal, clearCart, checkoutUrl } = useCart();
  const { isDemo } = useProviderState();
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [completedOrderNumber, setCompletedOrderNumber] = useState<string | null>(null);

  const estimatedTax = (parseFloat(subtotal) * 0.0625).toFixed(2); // Massachusetts state tax 6.25%
  const shippingCost = parseFloat(subtotal) >= 99 ? '0.00' : '9.99';
  const orderTotal = (
    parseFloat(subtotal) +
    parseFloat(estimatedTax) +
    parseFloat(shippingCost)
  ).toFixed(2);

  const handleOpenLiveShopifyCheckout = async () => {
    if (checkoutUrl) {
      try {
        await Linking.openURL(checkoutUrl);
      } catch (err) {
        console.warn('Could not open Shopify checkout URL', err);
      }
    }
  };

  const handlePlaceSimulatedOrder = async () => {
    setIsProcessing(true);

    setTimeout(async () => {
      const generatedOrderNum = `BS-${Math.floor(1000 + Math.random() * 9000)}`;
      setCompletedOrderNumber(generatedOrderNum);
      setIsProcessing(false);
      await clearCart();
      if (onOrderCompleted) {
        onOrderCompleted(generatedOrderNum);
      }
    }, 1000);
  };

  const handleDismiss = () => {
    setCompletedOrderNumber(null);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleDismiss}
    >
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          {completedOrderNumber ? (
            /* Order Success View */
            <View style={styles.successContainer}>
              <View style={styles.successIcon}>
                <Ionicons name="checkmark-circle" size={54} color={colors.gold} />
              </View>

              <Text style={styles.successTitle}>ORDER CONFIRMED!</Text>
              <Text style={styles.orderNumberText}>Order #{completedOrderNumber}</Text>

              <Text style={styles.successMessage}>
                Thank you for your order with The Bottle Shop. A confirmation receipt has been sent to your email.
              </Text>

              <View style={styles.demoNotice}>
                <Text style={styles.demoNoticeText}>
                  • Safe simulated order completed without real credit card charge.
                </Text>
              </View>

              <TouchableOpacity
                style={styles.doneBtn}
                onPress={handleDismiss}
                activeOpacity={0.85}
              >
                <Text style={styles.doneBtnText}>CONTINUE SHOPPING</Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* Checkout Review View */
            <View style={styles.content}>
              <View style={styles.headerRow}>
                <View>
                  <Text style={styles.modalTitle}>SHOPIFY CHECKOUT</Text>
                  <Text style={styles.modeSubtitle}>
                    STORE: eazf8k-q9.myshopify.com
                  </Text>
                </View>
                <TouchableOpacity onPress={handleDismiss} style={styles.closeBtn}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.scrollList} showsVerticalScrollIndicator={false}>
                {/* Delivery Address */}
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionHeading}>DELIVERY ADDRESS</Text>
                  <Text style={styles.addressName}>The Bottle Shop Patron</Text>
                  <Text style={styles.addressLine}>923 Shaker Road</Text>
                  <Text style={styles.addressLine}>Longmeadow, MA 01106</Text>
                </View>

                {/* Items Summary */}
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionHeading}>ORDER ITEMS ({cart.lines.length})</Text>
                  {cart.lines.map((l) => {
                    const sizeMatch = l.product.title.match(/\b(\d+(\.\d+)?\s*(ml|l|fl\s*oz(\s*,\s*\d+-pack)?))\b/i);
                    const bottleSize =
                      l.variant.bottleSize && l.variant.bottleSize !== 'Default Title'
                        ? l.variant.bottleSize
                        : l.variant.title && l.variant.title !== 'Default Title'
                        ? l.variant.title
                        : sizeMatch ? sizeMatch[0] : '750 mL';

                    return (
                      <View key={l.id} style={styles.lineRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.lineTitle} numberOfLines={1}>
                            {l.product.title}
                          </Text>
                          <Text style={styles.lineDetail}>
                            Qty: {l.quantity} · {bottleSize}
                          </Text>
                        </View>
                        <Text style={styles.lineCost}>
                          ${parseFloat(l.cost.totalAmount.amount).toFixed(2)}
                        </Text>
                      </View>
                    );
                  })}
                </View>

                {/* Price Breakdown */}
                <View style={styles.sectionCard}>
                  <View style={styles.costRow}>
                    <Text style={styles.costLabel}>Items Subtotal</Text>
                    <Text style={styles.costVal}>${subtotal}</Text>
                  </View>
                  <View style={styles.costRow}>
                    <Text style={styles.costLabel}>Estimated Tax (MA 6.25%)</Text>
                    <Text style={styles.costVal}>${estimatedTax}</Text>
                  </View>
                  <View style={styles.costRow}>
                    <Text style={styles.costLabel}>Standard Shipping</Text>
                    <Text style={styles.costVal}>
                      {shippingCost === '0.00' ? 'FREE' : `$${shippingCost}`}
                    </Text>
                  </View>
                  <View style={[styles.costRow, styles.totalRow]}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalVal}>${orderTotal}</Text>
                  </View>
                </View>

                {/* Live Shopify Checkout Link */}
                <TouchableOpacity
                  style={styles.liveCheckoutBtn}
                  onPress={handleOpenLiveShopifyCheckout}
                  activeOpacity={0.85}
                >
                  <Ionicons name="open-outline" size={18} color="#241708" />
                  <Text style={styles.liveCheckoutBtnText}>
                    GO TO LIVE SHOPIFY CHECKOUT
                  </Text>
                </TouchableOpacity>

                {/* Notice */}
                <View style={styles.disclaimerBox}>
                  <Ionicons name="shield-checkmark-outline" size={16} color={colors.gold} />
                  <Text style={styles.disclaimerText}>
                    Connected to Shopify Storefront API on eazf8k-q9.myshopify.com.
                  </Text>
                </View>
              </ScrollView>

              {/* Action Button: In-App Simulated Order */}
              <TouchableOpacity
                style={styles.payBtn}
                onPress={handlePlaceSimulatedOrder}
                disabled={isProcessing}
                activeOpacity={0.85}
              >
                {isProcessing ? (
                  <ActivityIndicator color={colors.textInverse} />
                ) : (
                  <Text style={styles.payBtnText}>SIMULATE IN-APP ORDER</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  dialog: {
    backgroundColor: colors.surfaceElevated,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl + 10,
    maxHeight: '88%',
  },
  content: {
    maxHeight: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.md,
    marginBottom: spacing.md,
  },
  modalTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1.2,
  },
  modeSubtitle: {
    fontSize: 11,
    color: colors.gold,
    fontWeight: '700',
    marginTop: 2,
  },
  closeBtn: {
    padding: spacing.xs,
  },
  scrollList: {
    maxHeight: 380,
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  sectionHeading: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  addressName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  addressLine: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  lineTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  lineDetail: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  lineCost: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  costLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  costVal: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    marginTop: spacing.xs,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  totalVal: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.gold,
  },
  liveCheckoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#E2C07D',
    borderRadius: borderRadius.sm,
    paddingVertical: 12,
    marginBottom: spacing.md,
  },
  liveCheckoutBtnText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#241708',
    letterSpacing: 0.5,
  },
  disclaimerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(197, 155, 81, 0.08)',
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 15,
  },
  payBtn: {
    backgroundColor: colors.gold,
    paddingVertical: 14,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  payBtnText: {
    fontSize: typography.fontSizes.base,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1,
  },

  // Success view
  successContainer: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  successIcon: {
    marginBottom: spacing.md,
  },
  successTitle: {
    fontSize: typography.fontSizes.xl,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1.5,
  },
  orderNumberText: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.gold,
    marginTop: 4,
    marginBottom: spacing.md,
  },
  successMessage: {
    fontSize: typography.fontSizes.base,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  demoNotice: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xl,
  },
  demoNoticeText: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
  doneBtn: {
    width: '100%',
    backgroundColor: colors.gold,
    paddingVertical: 14,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBtnText: {
    fontSize: typography.fontSizes.base,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1,
  },
});
