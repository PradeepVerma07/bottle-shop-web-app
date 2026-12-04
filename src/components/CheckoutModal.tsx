import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Linking,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { useCart } from '../context/CartContext';
import { useProviderState } from '../context/ProviderContext';
import { useAuth } from '../context/AuthContext';
import {
  CheckoutCompletedPayload,
  CheckoutErrorPayload,
  useCheckoutSheet,
} from '../services/checkoutSheet';
import { InAppBrowserModal } from './InAppBrowserModal';

function formatCheckoutOrderId(rawId?: string): string {
  if (!rawId) {
    return `BS-${Math.floor(1000 + Math.random() * 9000)}`;
  }
  const clean = rawId.includes('/') ? rawId.split('/').pop() || rawId : rawId;
  return clean.replace(/^#/, '');
}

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
  const { user, recordCompletedOrder } = useAuth();
  const checkoutSheet = useCheckoutSheet();

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isSheetPresented, setIsSheetPresented] = useState<boolean>(false);
  const [inAppCheckoutUrl, setInAppCheckoutUrl] = useState<string | null>(null);
  const [completedOrderNumber, setCompletedOrderNumber] = useState<string | null>(null);
  const [isSimulatedOrder, setIsSimulatedOrder] = useState<boolean>(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const presentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hasSoldOut = cart.lines.some(
    (l) => l.variant?.availableForSale === false || l.product?.availableForSale === false
  );

  const isLiveCheckoutUrl = Boolean(
    checkoutUrl &&
      !checkoutUrl.includes('simulated') &&
      /^https?:\/\//i.test(checkoutUrl)
  );

  const canUseNativeCheckoutSheet = Boolean(
    checkoutSheet.isNativeSheetAvailable && !isDemo && isLiveCheckoutUrl
  );

  // Preload checkout and subscribe to native Checkout Sheet Kit lifecycle events
  useEffect(() => {
    if (!visible || !canUseNativeCheckoutSheet) {
      return;
    }

    checkoutSheet.preload(checkoutUrl);

    const completedSub = checkoutSheet.addEventListener(
      'completed',
      async (event?: CheckoutCompletedPayload) => {
        const orderNumber = formatCheckoutOrderId(event?.orderDetails?.id);
        setIsSheetPresented(false);
        setIsProcessing(false);
        setCheckoutError(null);
        setIsSimulatedOrder(false);
        setCompletedOrderNumber(orderNumber);
        await recordCompletedOrder({
          orderNumber: `#${orderNumber}`,
          processedAt: new Date().toISOString(),
          financialStatus: 'PAID',
          fulfillmentStatus: 'UNFULFILLED',
          totalPrice: { amount: orderTotal, currencyCode: 'USD' },
          lineItems: cart.lines.map((line) => ({
            id: line.id,
            title: line.product.title,
            quantity: line.quantity,
            variantTitle: line.variant?.title,
            imageUrl: line.product.featuredImage?.url,
            price: line.variant?.price?.amount || '0.00',
          })),
        });
        await clearCart();
        onOrderCompleted?.(orderNumber);
      }
    );

    const closeSub = checkoutSheet.addEventListener('close', () => {
      setIsSheetPresented(false);
      setIsProcessing(false);
    });

    const errorSub = checkoutSheet.addEventListener(
      'error',
      (error?: CheckoutErrorPayload) => {
        setIsSheetPresented(false);
        setIsProcessing(false);
        setCheckoutError(
          error?.message || 'Unable to complete Shopify checkout. Please try again.'
        );
      }
    );

    return () => {
      completedSub?.remove();
      closeSub?.remove();
      errorSub?.remove();
    };
  }, [
    visible,
    canUseNativeCheckoutSheet,
    checkoutUrl,
    checkoutSheet,
    clearCart,
    onOrderCompleted,
  ]);

  useEffect(() => {
    return () => {
      if (presentTimerRef.current) {
        clearTimeout(presentTimerRef.current);
      }
    };
  }, []);

  const estimatedTax = (parseFloat(subtotal) * 0.0625).toFixed(2); // Massachusetts state tax 6.25%
  const shippingCost = parseFloat(subtotal) >= 99 ? '0.00' : '9.99';
  const orderTotal = (
    parseFloat(subtotal) +
    parseFloat(estimatedTax) +
    parseFloat(shippingCost)
  ).toFixed(2);

  const handleOpenLiveShopifyCheckout = async () => {
    if (!checkoutUrl) {
      setCheckoutError('Checkout URL is unavailable. Please try again.');
      return;
    }

    setCheckoutError(null);

    if (canUseNativeCheckoutSheet) {
      setIsProcessing(true);
      // Temporarily hide RN Modal on iOS so UIKit presents Shopify's native sheet cleanly
      if (Platform.OS === 'ios') {
        setIsSheetPresented(true);
        presentTimerRef.current = setTimeout(() => {
          const launched = checkoutSheet.present(checkoutUrl);
          if (!launched) {
            setIsSheetPresented(false);
            setIsProcessing(false);
          }
        }, 150);
      } else {
        const launched = checkoutSheet.present(checkoutUrl);
        if (!launched) {
          setIsProcessing(false);
        }
      }
      return;
    }

    if (Platform.OS !== 'web') {
      setInAppCheckoutUrl(checkoutUrl);
      return;
    }

    try {
      if (typeof window !== 'undefined' && window.location) {
        window.location.assign(checkoutUrl);
      } else {
        await Linking.openURL(checkoutUrl);
      }
    } catch (err) {
      console.warn('Could not open Shopify checkout URL', err);
      setCheckoutError('Could not open Shopify checkout URL.');
    }
  };

  const handlePlaceSimulatedOrder = async () => {
    setCheckoutError(null);
    setIsProcessing(true);

    setTimeout(async () => {
      const generatedOrderNum = `BS-${Math.floor(1000 + Math.random() * 9000)}`;
      setIsSimulatedOrder(true);
      setCompletedOrderNumber(generatedOrderNum);
      setIsProcessing(false);
      await clearCart();
      if (onOrderCompleted) {
        onOrderCompleted(generatedOrderNum);
      }
    }, 1000);
  };

  const handleDismiss = () => {
    if (presentTimerRef.current) {
      clearTimeout(presentTimerRef.current);
      presentTimerRef.current = null;
    }
    setIsSheetPresented(false);
    setInAppCheckoutUrl(null);
    setIsProcessing(false);
    setCheckoutError(null);
    setIsSimulatedOrder(false);
    setCompletedOrderNumber(null);
    onClose();
  };

  const handleInAppCheckoutUrlChange = async (nextUrl: string) => {
    if (/\/thank_you\b|\/post_purchase\b/i.test(nextUrl)) {
      const orderMatch = nextUrl.match(/orders\/([a-zA-Z0-9_-]+)/i);
      const orderNum = formatCheckoutOrderId(orderMatch?.[1]);
      setInAppCheckoutUrl(null);
      setIsSimulatedOrder(false);
      setCompletedOrderNumber(orderNum);
      await recordCompletedOrder({
        orderNumber: `#${orderNum}`,
        processedAt: new Date().toISOString(),
        financialStatus: 'PAID',
        fulfillmentStatus: 'UNFULFILLED',
        totalPrice: { amount: orderTotal, currencyCode: 'USD' },
        lineItems: cart.lines.map((line) => ({
          id: line.id,
          title: line.product.title,
          quantity: line.quantity,
          variantTitle: line.variant?.title,
          imageUrl: line.product.featuredImage?.url,
          price: line.variant?.price?.amount || '0.00',
        })),
      });
      await clearCart();
      onOrderCompleted?.(orderNum);
    }
  };

  return (
    <>
      <Modal
        visible={visible && !isSheetPresented && !inAppCheckoutUrl}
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
                  {isSimulatedOrder
                    ? '• Safe simulated order completed without real credit card charge.'
                    : '• Order securely processed via in-app Shopify Checkout.'}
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
                  <Text style={styles.modalTitle}>ORDER SUMMARY</Text>
                  <Text style={styles.modeSubtitle}>
                    THE BOTTLE SHOP · LONGMEADOW, MA
                  </Text>
                </View>
                <TouchableOpacity onPress={handleDismiss} style={styles.closeBtn}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.scrollList} showsVerticalScrollIndicator={false}>
                {/* Delivery / Pickup Summary */}
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionHeading}>
                    {user?.defaultAddress ? 'DELIVERY ADDRESS' : 'SHIPPING & PICKUP'}
                  </Text>
                  {user?.defaultAddress ? (
                    <>
                      <Text style={styles.addressName}>
                        {user.defaultAddress.name || user.displayName}
                      </Text>
                      {user.defaultAddress.address1 && (
                        <Text style={styles.addressLine}>{user.defaultAddress.address1}</Text>
                      )}
                      <Text style={styles.addressLine}>
                        {[
                          user.defaultAddress.city,
                          user.defaultAddress.provinceCode,
                          user.defaultAddress.zip,
                        ]
                          .filter(Boolean)
                          .join(', ')}
                      </Text>
                    </>
                  ) : (
                    <Text style={styles.addressLine}>
                      Delivery address, local Longmeadow store pickup, and 21+ age verification are confirmed on the next step.
                    </Text>
                  )}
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
                    <Text style={styles.costLabel}>Standard Delivery / Pickup</Text>
                    <Text style={styles.costVal}>
                      {shippingCost === '0.00' ? 'FREE' : `$${shippingCost}`}
                    </Text>
                  </View>
                  <View style={[styles.costRow, styles.totalRow]}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalVal}>${orderTotal}</Text>
                  </View>
                </View>

                {/* Shopify Security Guarantee Badge */}
                <View style={styles.disclaimerBox}>
                  <Ionicons name="shield-checkmark" size={18} color={colors.gold} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.disclaimerTitle}>
                      Shopify 256-Bit SSL Encrypted Checkout
                    </Text>
                    <Text style={styles.disclaimerText}>
                      {canUseNativeCheckoutSheet
                        ? 'Payment details, applicable taxes, shipping, and 21+ age verification open securely in-app.'
                        : 'Payment details, applicable taxes, shipping, and 21+ age verification are securely processed via Shopify 256-Bit SSL Checkout.'}
                    </Text>
                  </View>
                </View>
              </ScrollView>

                {/* Primary Action Button: Production Shopify Checkout */}
                {hasSoldOut && (
                  <View style={styles.soldOutModalAlert}>
                    <Ionicons name="alert-circle" size={18} color="#E53E3E" />
                    <Text style={styles.soldOutModalAlertText}>
                      Some items are out of stock. Please return to cart to remove them before checkout.
                    </Text>
                  </View>
                )}

                {checkoutError && !hasSoldOut && (
                  <View style={styles.soldOutModalAlert}>
                    <Ionicons name="alert-circle" size={18} color="#E53E3E" />
                    <Text style={styles.soldOutModalAlertText}>{checkoutError}</Text>
                  </View>
                )}

                <TouchableOpacity
                  style={[styles.payBtn, hasSoldOut && styles.disabledPayBtn]}
                  onPress={hasSoldOut ? handleDismiss : handleOpenLiveShopifyCheckout}
                  disabled={isProcessing}
                  activeOpacity={0.85}
                >
                  {isProcessing ? (
                    <ActivityIndicator color={colors.textInverse} size="small" />
                  ) : (
                    <View style={styles.payBtnContent}>
                      <Ionicons
                        name={hasSoldOut ? 'arrow-back' : 'lock-closed'}
                        size={18}
                        color={hasSoldOut ? '#FFFFFF' : colors.textInverse}
                      />
                      <Text
                        style={[styles.payBtnText, hasSoldOut && styles.disabledPayBtnText]}
                      >
                        {hasSoldOut ? 'RETURN TO CART' : 'PROCEED TO SHOPIFY CHECKOUT'}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>

              {/* Developer Demo simulation only visible if explicitly in Demo mode */}
              {isDemo && (
                <TouchableOpacity
                  style={styles.demoSimulateBtn}
                  onPress={handlePlaceSimulatedOrder}
                  activeOpacity={0.7}
                >
                  <Text style={styles.demoSimulateText}>
                    • Developer Testing: Simulate Demo Order •
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </View>
    </Modal>

    <InAppBrowserModal
      visible={Boolean(inAppCheckoutUrl)}
      url={inAppCheckoutUrl}
      title="SECURE CHECKOUT"
      mode="checkout"
      onClose={() => setInAppCheckoutUrl(null)}
      onBlockedStoreUrl={() => setInAppCheckoutUrl(null)}
      onUrlChange={handleInAppCheckoutUrlChange}
    />
    </>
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
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 22,
    fontWeight: '400',
    color: colors.textPrimary,
    letterSpacing: 0.8,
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
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: 'rgba(197, 155, 81, 0.08)',
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: 'rgba(197, 155, 81, 0.2)',
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  disclaimerTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.goldLight,
    marginBottom: 2,
  },
  disclaimerText: {
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  soldOutModalAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(229, 62, 62, 0.12)',
    borderWidth: 1,
    borderColor: '#E53E3E',
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  soldOutModalAlertText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '700',
    color: '#FC8181',
    lineHeight: 15,
  },
  disabledPayBtn: {
    backgroundColor: '#3D342B',
  },
  disabledPayBtnText: {
    color: '#FFFFFF',
  },
  payBtn: {
    backgroundColor: colors.gold,
    paddingVertical: 14,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
    elevation: 4,
  },
  payBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  payBtnText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1.2,
  },
  demoSimulateBtn: {
    alignItems: 'center',
    paddingVertical: 10,
    marginTop: 4,
  },
  demoSimulateText: {
    fontSize: 11,
    color: colors.textMuted,
    textDecorationLine: 'underline',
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
