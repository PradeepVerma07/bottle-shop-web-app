import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Modal,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { CustomerOrder } from '../types/shopify';
import { useProviderState } from '../context/ProviderContext';
import { useAuth } from '../context/AuthContext';
import { DEMO_ORDERS } from '../services/shopify/demoData';

interface OrderHistoryScreenProps {
  onBack: () => void;
}

export const OrderHistoryScreen: React.FC<OrderHistoryScreenProps> = ({ onBack }) => {
  const { activeProvider, isDemo } = useProviderState();
  const { session, portalOrders } = useAuth();
  const [orders, setOrders] = useState<CustomerOrder[]>(isDemo ? DEMO_ORDERS : []);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedOrder, setSelectedOrder] = useState<CustomerOrder | null>(null);

  useEffect(() => {
    let isMounted = true;
    if (isDemo) {
      setOrders(DEMO_ORDERS);
      return;
    }

    if (!session?.accessToken) {
      setOrders([]);
      return;
    }

    if (session.authMethod === 'web-portal') {
      setOrders(portalOrders);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    activeProvider
      .getCustomerOrders(session.accessToken, session.authMethod)
      .then((data) => {
        if (isMounted) {
          const apiOrders = Array.isArray(data) ? data : [];
          const seen = new Set(apiOrders.map((o) => o.orderNumber));
          setOrders([
            ...apiOrders,
            ...portalOrders.filter((o) => !seen.has(o.orderNumber)),
          ]);
        }
      })
      .catch((err) => {
        console.warn('Failed to load Shopify orders:', err);
        if (isMounted) setOrders(portalOrders);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [activeProvider, isDemo, portalOrders, session]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backBtn}
          accessibilityLabel="Back to account"
        >
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.headerTitleBox}>
          <Text style={styles.headerTitle}>ORDER HISTORY</Text>
          <Text style={styles.headerStar}>★</Text>
        </View>

        <View style={{ width: 40 }} />
      </View>

      {/* Orders List */}
      {isLoading ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={colors.gold} />
          <Text style={styles.emptySubtitle}>Loading your Shopify order history...</Text>
        </View>
      ) : (
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={48} color={colors.gold} />
            <Text style={styles.emptyTitle}>NO ORDERS YET</Text>
            <Text style={styles.emptySubtitle}>
              Orders placed under your customer account will appear here.
            </Text>
            <TouchableOpacity style={styles.exploreBtn} onPress={onBack}>
              <Text style={styles.exploreBtnText}>BACK TO ACCOUNT</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => {
          const firstLine = item.lineItems[0];
          const imageUrl =
            firstLine?.imageUrl ||
            'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0057900055-01.png?v=1795252972';

          return (
            <View style={styles.orderCard}>
              {/* Left: Bottle thumbnail on parchment background */}
              <View style={styles.thumbnailBox}>
                <Image
                  source={{ uri: imageUrl }}
                  style={styles.bottleImage}
                  resizeMode="contain"
                />
              </View>

              {/* Right: Order Details */}
              <View style={styles.infoCol}>
                <Text style={styles.orderNumber}>Order {item.orderNumber}</Text>
                <Text style={styles.orderDate}>{item.processedAt}</Text>

                {/* Status Badge */}
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>{item.fulfillmentStatus}</Text>
                </View>

                {/* Bottom Row: Total & Action */}
                <View style={styles.bottomRow}>
                  <Text style={styles.totalPrice}>
                    ${parseFloat(item.totalPrice.amount).toFixed(2)}
                  </Text>

                  <TouchableOpacity
                    style={styles.viewOrderBtn}
                    onPress={() => setSelectedOrder(item)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.viewOrderBtnText}>View order</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        }}
      />
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <Modal
          visible={Boolean(selectedOrder)}
          transparent
          animationType="slide"
          onRequestClose={() => setSelectedOrder(null)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalOrderNumber}>Order {selectedOrder.orderNumber}</Text>
                  <Text style={styles.modalDate}>Placed on {selectedOrder.processedAt}</Text>
                </View>
                <TouchableOpacity onPress={() => setSelectedOrder(null)}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.modalSectionTitle}>ITEMS ORDERED</Text>
                {selectedOrder.lineItems.map((li) => (
                  <View key={li.id} style={styles.modalItemRow}>
                    <Text style={styles.modalItemTitle}>{li.title}</Text>
                    <Text style={styles.modalItemQty}>
                      Qty: {li.quantity} · ${li.price}
                    </Text>
                  </View>
                ))}

                <View style={styles.modalTotalRow}>
                  <Text style={styles.modalTotalLabel}>Order Total</Text>
                  <Text style={styles.modalTotalValue}>
                    ${parseFloat(selectedOrder.totalPrice.amount).toFixed(2)}
                  </Text>
                </View>
              </ScrollView>

              <TouchableOpacity
                style={styles.closeModalBtn}
                onPress={() => setSelectedOrder(null)}
              >
                <Text style={styles.closeModalBtnText}>CLOSE</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: {
    padding: spacing.xs,
  },
  headerTitleBox: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 2,
  },
  headerStar: {
    fontSize: 12,
    color: colors.gold,
    marginTop: 2,
  },
  listContent: {
    padding: spacing.md,
    gap: spacing.md,
  },
  orderCard: {
    flexDirection: 'row',
    backgroundColor: colors.parchment,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.parchmentBorder,
    padding: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  thumbnailBox: {
    width: 80,
    height: 100,
    backgroundColor: '#FFF',
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
    borderWidth: 1,
    borderColor: '#EFE6D6',
  },
  bottleImage: {
    width: '100%',
    height: '100%',
  },
  infoCol: {
    flex: 1,
    marginLeft: spacing.md,
    justifyContent: 'space-between',
  },
  orderNumber: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.parchmentText,
  },
  orderDate: {
    fontSize: 12,
    color: '#7A6D61',
    marginTop: 1,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#E2ECE3',
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: borderRadius.pill,
    marginTop: 6,
    marginBottom: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#386341',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalPrice: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.parchmentText,
  },
  viewOrderBtn: {
    backgroundColor: '#D1AC66',
    borderRadius: borderRadius.pill,
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
  },
  viewOrderBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#241708',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: colors.surfaceElevated,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.lg,
    maxHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.md,
    marginBottom: spacing.md,
  },
  modalOrderNumber: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary,
  },
  modalDate: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  modalSectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  modalItemRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  modalItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modalItemQty: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  modalTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  modalTotalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  modalTotalValue: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.gold,
  },
  closeModalBtn: {
    backgroundColor: colors.gold,
    paddingVertical: 12,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  closeModalBtnText: {
    fontSize: 13,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1.5,
    marginTop: spacing.md,
  },
  emptySubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    lineHeight: 18,
  },
  exploreBtn: {
    backgroundColor: colors.gold,
    paddingVertical: 12,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.sm,
    marginTop: spacing.lg,
  },
  exploreBtnText: {
    fontSize: 13,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1,
  },
});
