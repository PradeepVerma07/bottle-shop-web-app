import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { BRAND_CONFIG } from '../config/brandConfig';
import { useProviderState } from '../context/ProviderContext';

interface AccountScreenProps {
  onNavigateToOrderHistory: () => void;
  onNavigateToAddresses?: () => void;
  onNavigateToProfile?: () => void;
}

export const AccountScreen: React.FC<AccountScreenProps> = ({
  onNavigateToOrderHistory,
}) => {
  const { isDemo, toggleDemoMode } = useProviderState();
  const [addressesModalVisible, setAddressesModalVisible] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [signOutModalVisible, setSignOutModalVisible] = useState(false);

  const handleSignOut = () => {
    setSignOutModalVisible(true);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>MY ACCOUNT</Text>
        <Text style={styles.headerStar}>★</Text>
      </View>

      {/* Account Overview Card (Parchment background with gold avatar) */}
      <View style={styles.overviewCard}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarInitials}>BS</Text>
        </View>

        <View style={styles.overviewInfo}>
          <Text style={styles.overviewTitle}>Account overview</Text>
          <Text style={styles.memberStatus}>Patron Member · Since 2024</Text>
          <Text style={styles.memberEmail}>patron@bottleshop.example.com</Text>
        </View>
      </View>

      {/* Account Navigation Links */}
      <View style={styles.menuContainer}>
        {/* 1. Order History */}
        <TouchableOpacity
          style={styles.menuItem}
          onPress={onNavigateToOrderHistory}
          activeOpacity={0.8}
        >
          <View style={styles.menuLeft}>
            <Ionicons name="time-outline" size={22} color={colors.textSecondary} />
            <Text style={styles.menuLabel}>Order history</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </TouchableOpacity>

        {/* 2. Saved Addresses */}
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => setAddressesModalVisible(true)}
          activeOpacity={0.8}
        >
          <View style={styles.menuLeft}>
            <Ionicons name="location-outline" size={22} color={colors.textSecondary} />
            <Text style={styles.menuLabel}>Saved addresses</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </TouchableOpacity>

        {/* 3. Profile Details */}
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => setProfileModalVisible(true)}
          activeOpacity={0.8}
        >
          <View style={styles.menuLeft}>
            <Ionicons name="person-outline" size={22} color={colors.textSecondary} />
            <Text style={styles.menuLabel}>Profile details</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </TouchableOpacity>

        {/* 4. Sign Out */}
        <TouchableOpacity
          style={[styles.menuItem, styles.signOutItem]}
          onPress={handleSignOut}
          activeOpacity={0.8}
        >
          <View style={styles.menuLeft}>
            <Ionicons name="exit-outline" size={22} color={colors.textSecondary} />
            <Text style={styles.menuLabel}>Sign out</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      {/* Provider Toggle Option in Account */}
      <View style={styles.settingsSection}>
        <Text style={styles.settingsHeading}>APP INTEGRATION MODE</Text>
        <TouchableOpacity
          style={styles.toggleRow}
          onPress={toggleDemoMode}
          activeOpacity={0.8}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.toggleTitle}>
              {isDemo ? 'Demo Fixtures Mode' : 'Live Shopify Storefront API'}
            </Text>
            <Text style={styles.toggleSub}>
              {isDemo
                ? 'Using local synthetic catalog & simulated checkout.'
                : 'Connected to eazf8k-q9.myshopify.com Storefront API.'}
            </Text>
          </View>
          <View style={[styles.statusIndicator, isDemo ? styles.demoTag : styles.liveTag]}>
            <Text style={styles.statusText}>{isDemo ? 'DEMO' : 'LIVE'}</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Footer Location & Heritage */}
      <View style={styles.footer}>
        <View style={styles.footerStarDivider}>
          <View style={styles.starLine} />
          <Text style={styles.starIcon}>★</Text>
          <View style={styles.starLine} />
        </View>
        <Text style={styles.footerLocation}>{BRAND_CONFIG.location}</Text>
        <Text style={styles.footerTradition}>Est. {BRAND_CONFIG.establishedYear}</Text>
      </View>

      <View style={{ height: 24 }} />

      {/* Saved Addresses Modal */}
      <Modal
        visible={addressesModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAddressesModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>SAVED ADDRESSES</Text>
              <TouchableOpacity onPress={() => setAddressesModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.addressCard}>
              <View style={styles.addressBadgeRow}>
                <Text style={styles.addressLabel}>PRIMARY ADDRESS</Text>
                <View style={styles.defaultBadge}>
                  <Text style={styles.defaultBadgeText}>DEFAULT</Text>
                </View>
              </View>
              <Text style={styles.addressName}>Bottle Shop Patron</Text>
              <Text style={styles.addressLine}>923 Shaker Road</Text>
              <Text style={styles.addressLine}>Longmeadow, MA 01106</Text>
              <Text style={styles.addressPhone}>Phone: (413) 384-2154</Text>
            </View>

            <TouchableOpacity
              style={styles.modalActionBtn}
              onPress={() => setAddressesModalVisible(false)}
            >
              <Text style={styles.modalActionBtnText}>DONE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Profile Details Modal */}
      <Modal
        visible={profileModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setProfileModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>PROFILE DETAILS</Text>
              <TouchableOpacity onPress={() => setProfileModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.profileRow}>
              <Text style={styles.profileField}>Name</Text>
              <Text style={styles.profileValue}>Bottle Shop Patron</Text>
            </View>
            <View style={styles.profileRow}>
              <Text style={styles.profileField}>Email</Text>
              <Text style={styles.profileValue}>patron@bottleshop.example.com</Text>
            </View>
            <View style={styles.profileRow}>
              <Text style={styles.profileField}>Phone</Text>
              <Text style={styles.profileValue}>(413) 384-2154</Text>
            </View>
            <View style={styles.profileRow}>
              <Text style={styles.profileField}>Membership</Text>
              <Text style={styles.profileValue}>Patron Member · Est. 2024</Text>
            </View>
            <View style={styles.profileRow}>
              <Text style={styles.profileField}>Age Verification</Text>
              <View style={styles.verifiedRow}>
                <Ionicons name="shield-checkmark" size={16} color="#48BB78" />
                <Text style={styles.verifiedText}>21+ Verified</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.modalActionBtn}
              onPress={() => setProfileModalVisible(false)}
            >
              <Text style={styles.modalActionBtnText}>CLOSE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Sign Out Confirmation Modal */}
      <Modal
        visible={signOutModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSignOutModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { paddingBottom: spacing.lg }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>SIGN OUT</Text>
              <TouchableOpacity onPress={() => setSignOutModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.signOutText}>
              Are you sure you want to sign out of The Bottle Shop?
            </Text>

            <View style={styles.signOutBtnRow}>
              <TouchableOpacity
                style={styles.signOutCancelBtn}
                onPress={() => setSignOutModalVisible(false)}
              >
                <Text style={styles.signOutCancelText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.signOutConfirmBtn}
                onPress={() => setSignOutModalVisible(false)}
              >
                <Text style={styles.signOutConfirmText}>SIGN OUT</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.xxl,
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
  overviewCard: {
    margin: spacing.md,
    backgroundColor: colors.parchment,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.parchmentBorder,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#73521E',
  },
  avatarInitials: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1,
  },
  overviewInfo: {
    marginLeft: spacing.md,
    flex: 1,
  },
  overviewTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.parchmentText,
  },
  memberStatus: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.goldDark,
    marginTop: 2,
  },
  memberEmail: {
    fontSize: 11,
    color: '#6E5D4F',
    marginTop: 1,
  },
  menuContainer: {
    marginHorizontal: spacing.md,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  signOutItem: {
    borderBottomWidth: 0,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  settingsSection: {
    margin: spacing.md,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  settingsHeading: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  toggleSub: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statusIndicator: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
  },
  demoTag: {
    backgroundColor: '#8F6C2E',
  },
  liveTag: {
    backgroundColor: '#2D4C34',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFF',
  },
  footer: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  footerStarDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 140,
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  starLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  starIcon: {
    fontSize: 12,
    color: colors.gold,
    marginHorizontal: spacing.sm,
  },
  footerLocation: {
    fontSize: 13,
    color: colors.gold,
    fontStyle: 'italic',
    letterSpacing: 1,
  },
  footerTradition: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.surfaceElevated,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.md,
    marginBottom: spacing.md,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1.5,
  },
  addressCard: {
    backgroundColor: colors.parchment,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.parchmentBorder,
    marginBottom: spacing.md,
  },
  addressBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  addressLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.goldDark,
    letterSpacing: 1,
  },
  defaultBadge: {
    backgroundColor: '#386341',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: borderRadius.pill,
  },
  defaultBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFF',
  },
  addressName: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.parchmentText,
    marginBottom: 2,
  },
  addressLine: {
    fontSize: 13,
    color: '#55473B',
    lineHeight: 18,
  },
  addressPhone: {
    fontSize: 12,
    color: '#7A6D61',
    marginTop: 4,
  },
  modalActionBtn: {
    backgroundColor: colors.gold,
    paddingVertical: 12,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  modalActionBtnText: {
    fontSize: 13,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  profileField: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  profileValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  verifiedText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#48BB78',
  },
  signOutText: {
    fontSize: 15,
    color: colors.textPrimary,
    lineHeight: 22,
    marginVertical: spacing.md,
  },
  signOutBtnRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  signOutCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  signOutCancelText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textSecondary,
    letterSpacing: 1,
  },
  signOutConfirmBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    backgroundColor: '#9B2C2C',
  },
  signOutConfirmText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 1,
  },
});
