import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { BRAND_CONFIG } from '../config/brandConfig';
import { useProviderState } from '../context/ProviderContext';
import { useAuth } from '../context/AuthContext';

interface AccountScreenProps {
  onNavigateToOrderHistory: () => void;
  onNavigateToAddresses?: () => void;
  onNavigateToProfile?: () => void;
}

export const AccountScreen: React.FC<AccountScreenProps> = ({
  onNavigateToOrderHistory,
}) => {
  const { isDemo, toggleDemoMode } = useProviderState();
  const { user, isAuthenticated, isLoading, signIn, signOut } = useAuth();

  const [addressesModalVisible, setAddressesModalVisible] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [signOutModalVisible, setSignOutModalVisible] = useState(false);

  // Sign-in form state
  const [inputEmail, setInputEmail] = useState('');
  const [inputPassword, setInputPassword] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);

  const handleSignOutPress = () => {
    setSignOutModalVisible(true);
  };

  const handleConfirmSignOut = async () => {
    setSignOutModalVisible(false);
    await signOut();
  };

  const handleFormSignIn = async () => {
    if (!inputEmail.trim()) {
      setSignInError('Please enter your email address.');
      return;
    }
    setSignInError(null);
    setIsSigningIn(true);
    try {
      await signIn(inputEmail);
      setInputEmail('');
      setInputPassword('');
    } catch (err) {
      setSignInError('Sign in failed. Please try again.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleQuickSignIn = async () => {
    setSignInError(null);
    setIsSigningIn(true);
    try {
      await signIn('patron@bottleshop.example.com', 'Bottle Shop Patron');
    } catch (err) {
      setSignInError('Sign in failed. Please try again.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const initials = user?.displayName
    ? user.displayName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'BS';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>MY ACCOUNT</Text>
        <Text style={styles.headerStar}>★</Text>
      </View>

      {isAuthenticated && user ? (
        /* ================= AUTHENTICATED ACCOUNT VIEW ================= */
        <>
          {/* Account Overview Card (Parchment background with gold avatar) */}
          <View style={styles.overviewCard}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitials}>{initials}</Text>
            </View>

            <View style={styles.overviewInfo}>
              <Text style={styles.overviewTitle}>
                {user.displayName || 'Account overview'}
              </Text>
              <Text style={styles.memberStatus}>Patron Member · Since 2024</Text>
              <Text style={styles.memberEmail}>{user.email}</Text>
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
              onPress={handleSignOutPress}
              activeOpacity={0.8}
            >
              <View style={styles.menuLeft}>
                <Ionicons name="exit-outline" size={22} color="#E53E3E" />
                <Text style={[styles.menuLabel, { color: '#E53E3E' }]}>Sign out</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
        </>
      ) : (
        /* ================= SIGNED-OUT VIEW ================= */
        <View style={styles.authContainer}>
          <View style={styles.authHeaderBox}>
            <View style={styles.authIconRing}>
              <Ionicons name="person-outline" size={32} color={colors.gold} />
            </View>
            <Text style={styles.authTitle}>SIGN IN TO YOUR ACCOUNT</Text>
            <Text style={styles.authSubtitle}>
              Access your saved orders, cellar allocations, and delivery addresses with The Bottle Shop.
            </Text>
          </View>

          {signInError && (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color="#E53E3E" />
              <Text style={styles.errorText}>{signInError}</Text>
            </View>
          )}

          {/* Sign In Inputs */}
          <View style={styles.formBox}>
            <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="patron@bottleshop.example.com"
                placeholderTextColor={colors.textMuted}
                value={inputEmail}
                onChangeText={setInputEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <Text style={[styles.inputLabel, { marginTop: spacing.md }]}>PASSWORD</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="••••••••"
                placeholderTextColor={colors.textMuted}
                value={inputPassword}
                onChangeText={setInputPassword}
                secureTextEntry
              />
            </View>

            {/* Primary Sign In Button */}
            <TouchableOpacity
              style={styles.signInBtn}
              onPress={handleFormSignIn}
              disabled={isSigningIn}
              activeOpacity={0.85}
            >
              {isSigningIn ? (
                <ActivityIndicator color={colors.textInverse} size="small" />
              ) : (
                <View style={styles.btnRow}>
                  <Text style={styles.signInBtnText}>SIGN IN</Text>
                  <Ionicons name="arrow-forward" size={16} color={colors.textInverse} />
                </View>
              )}
            </TouchableOpacity>

            {/* Quick Demo Sign In Button */}
            <TouchableOpacity
              style={styles.quickSignInBtn}
              onPress={handleQuickSignIn}
              disabled={isSigningIn}
              activeOpacity={0.85}
            >
              <Ionicons name="flash" size={16} color={colors.gold} />
              <Text style={styles.quickSignInText}>ONE-TAP SIGN IN AS PATRON</Text>
            </TouchableOpacity>
          </View>

          {/* Member Benefits */}
          <View style={styles.benefitsCard}>
            <Text style={styles.benefitsTitle}>PATRON MEMBERSHIP PERKS</Text>
            <View style={styles.benefitRow}>
              <Ionicons name="wine" size={18} color={colors.gold} />
              <Text style={styles.benefitDesc}>Early access to rare single-barrel whiskey & vintage cellar allocations.</Text>
            </View>
            <View style={styles.benefitRow}>
              <Ionicons name="receipt-outline" size={18} color={colors.gold} />
              <Text style={styles.benefitDesc}>Complete order history and instant receipt lookups.</Text>
            </View>
            <View style={styles.benefitRow}>
              <Ionicons name="car-outline" size={18} color={colors.gold} />
              <Text style={styles.benefitDesc}>Faster checkout with saved shipping and Longmeadow curbside pickup.</Text>
            </View>
          </View>
        </View>
      )}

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
              <Text style={styles.addressName}>{user?.displayName || 'Bottle Shop Patron'}</Text>
              <Text style={styles.addressLine}>923 Shaker Road</Text>
              <Text style={styles.addressLine}>Longmeadow, MA 01106</Text>
              <Text style={styles.addressPhone}>Phone: {user?.phone || '(413) 555-0123'}</Text>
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
              <Text style={styles.profileValue}>{user?.displayName || 'Bottle Shop Patron'}</Text>
            </View>
            <View style={styles.profileRow}>
              <Text style={styles.profileField}>Email</Text>
              <Text style={styles.profileValue}>{user?.email || 'patron@bottleshop.example.com'}</Text>
            </View>
            <View style={styles.profileRow}>
              <Text style={styles.profileField}>Phone</Text>
              <Text style={styles.profileValue}>{user?.phone || '(413) 555-0123'}</Text>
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
                onPress={handleConfirmSignOut}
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
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  headerTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 24,
    color: colors.textPrimary,
    letterSpacing: 2,
  },
  headerStar: {
    color: colors.gold,
    fontSize: 14,
  },

  // Overview Card (Parchment look)
  overviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.parchment,
    marginHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.parchmentBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: spacing.md,
  },
  avatarCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#3E342B',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    borderWidth: 2,
    borderColor: colors.gold,
  },
  avatarInitials: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 20,
    color: colors.gold,
    letterSpacing: 1,
  },
  overviewInfo: {
    flex: 1,
  },
  overviewTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.parchmentText,
    marginBottom: 2,
  },
  memberStatus: {
    fontSize: 12,
    color: '#655749',
    fontWeight: '600',
    marginBottom: 2,
  },
  memberEmail: {
    fontSize: 12,
    color: '#7F7061',
  },

  // Menu List
  menuContainer: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.lg,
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

  // Auth / Signed Out View
  authContainer: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.lg,
  },
  authHeaderBox: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  authIconRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(197, 155, 81, 0.1)',
    borderWidth: 1.5,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  authTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 20,
    color: colors.textPrimary,
    letterSpacing: 1.5,
    textAlign: 'center',
    marginBottom: 6,
  },
  authSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 320,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(229, 62, 62, 0.15)',
    borderWidth: 1,
    borderColor: '#E53E3E',
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.md,
  },
  errorText: {
    fontSize: 12,
    color: '#FC8181',
    fontWeight: '600',
  },
  formBox: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    minHeight: 46,
  },
  inputIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    height: '100%',
  },
  signInBtn: {
    backgroundColor: colors.gold,
    paddingVertical: 14,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  signInBtnText: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 15,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1.5,
  },
  quickSignInBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: 'rgba(197, 155, 81, 0.08)',
    marginTop: spacing.sm,
  },
  quickSignInText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1,
  },
  benefitsCard: {
    backgroundColor: 'rgba(234, 223, 201, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(197, 155, 81, 0.2)',
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  benefitsTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1.2,
    marginBottom: spacing.sm,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginVertical: 4,
  },
  benefitDesc: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 17,
  },

  // Settings Section
  settingsSection: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.lg,
  },
  settingsHeading: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 1.5,
    marginBottom: spacing.xs,
    marginLeft: 4,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  toggleSub: {
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 15,
  },
  statusIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  demoTag: {
    backgroundColor: 'rgba(214, 158, 46, 0.2)',
    borderWidth: 1,
    borderColor: '#D69E2E',
  },
  liveTag: {
    backgroundColor: 'rgba(72, 187, 120, 0.2)',
    borderWidth: 1,
    borderColor: '#48BB78',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1,
  },

  // Footer
  footer: {
    alignItems: 'center',
    marginTop: spacing.md,
  },
  footerStarDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  starLine: {
    width: 32,
    height: 1,
    backgroundColor: colors.border,
  },
  starIcon: {
    color: colors.gold,
    fontSize: 12,
  },
  footerLocation: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
    letterSpacing: 1,
  },
  footerTradition: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },

  // Modals
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.lg,
    borderTopRightRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  modalTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1,
  },
  addressCard: {
    backgroundColor: colors.surfaceElevated,
    padding: spacing.md,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  addressBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  addressLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1,
  },
  defaultBadge: {
    backgroundColor: 'rgba(197, 155, 81, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  defaultBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.gold,
  },
  addressName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  addressLine: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  addressPhone: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 6,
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
    fontWeight: '800',
    color: colors.textInverse,
    letterSpacing: 1,
  },

  // Profile Modal Rows
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  profileField: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  profileValue: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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
