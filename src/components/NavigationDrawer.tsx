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

interface NavigationDrawerProps {
  visible: boolean;
  onClose: () => void;
  onNavigateToCollection: (handle: string, title?: string) => void;
  onNavigateToAccount: () => void;
  onNavigateToWishlist: () => void;
  onNavigateToCart: () => void;
  onNavigateToAll: () => void;
}

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  visible,
  onClose,
  onNavigateToCollection,
  onNavigateToAccount,
  onNavigateToWishlist,
  onNavigateToCart,
  onNavigateToAll,
}) => {
  const collections = [
    { title: 'Wine', handle: 'wine', icon: 'wine-outline' },
    { title: 'Spirits', handle: 'spirits', icon: 'flame-outline' },
    { title: 'Beer', handle: 'beer', icon: 'beer-outline' },
    { title: 'Ready to Drink', handle: 'ready-to-drink', icon: 'cafe-outline' },
    { title: 'Gifts & Baskets', handle: 'gifts', icon: 'gift-outline' },
    { title: 'Deals & Specials', handle: 'deals', icon: 'pricetag-outline' },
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
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />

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

          <ScrollView style={styles.scrollList} showsVerticalScrollIndicator={false}>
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

            {/* Collection Navigation Section */}
            <Text style={styles.sectionHeader}>SHOP COLLECTIONS</Text>
            {collections.map((c) => (
              <TouchableOpacity
                key={c.handle}
                style={styles.menuItem}
                onPress={() => {
                  onClose();
                  onNavigateToCollection(c.handle, c.title);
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
    borderLeftWidth: 1,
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
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  headerTextCol: {
    marginLeft: spacing.sm,
    flex: 1,
  },
  drawerBrandTitle: {
    fontSize: typography.fontSizes.sm,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1.5,
  },
  drawerLocationSubtitle: {
    fontSize: 10,
    color: colors.goldLight,
    marginTop: 2,
  },
  closeBtn: {
    padding: spacing.xs,
  },
  scrollList: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  quickActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.surfaceElevated,
    paddingVertical: 10,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickActionText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  sectionHeader: {
    fontSize: typography.fontSizes.xs,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1.5,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  allProductsItem: {
    borderBottomWidth: 1,
    borderBottomColor: colors.goldMuted,
    marginTop: 4,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  menuItemText: {
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  storeCard: {
    marginTop: spacing.lg,
    backgroundColor: colors.surfaceElevated,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  storeCardHeading: {
    fontSize: typography.fontSizes.xs,
    fontWeight: '900',
    color: colors.gold,
    letterSpacing: 1.5,
    marginBottom: spacing.xs,
  },
  storeAddressText: {
    fontSize: typography.fontSizes.xs,
    color: colors.textPrimary,
    lineHeight: 18,
  },
  hoursBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  hoursLabel: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
  },
  hoursValue: {
    fontSize: typography.fontSizes.xs,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  actionButtonsRow: {
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gold,
    paddingVertical: 10,
    borderRadius: borderRadius.sm,
    gap: 6,
  },
  callBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textInverse,
    letterSpacing: 1,
  },
  directionsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    paddingVertical: 8,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.goldMuted,
    gap: 6,
  },
  directionsBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1,
  },
  drawerFooter: {
    marginTop: spacing.xl,
    paddingBottom: spacing.lg,
    alignItems: 'center',
  },
  complianceText: {
    fontSize: 10,
    color: colors.textMuted,
    letterSpacing: 1,
  },
  supportLocalText: {
    fontSize: 11,
    color: colors.goldLight,
    fontWeight: '700',
    marginTop: 4,
    fontStyle: 'italic',
  },
});
