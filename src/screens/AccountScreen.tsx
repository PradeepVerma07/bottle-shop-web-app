import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { BRAND_CONFIG } from '../config/brandConfig';
import { ENV } from '../config/env';
import { useProviderState } from '../context/ProviderContext';
import { useAuth } from '../context/AuthContext';
import { getOAuthRedirectUri } from '../services/shopify/customerAuth';

interface AccountScreenProps {
  onNavigateToOrderHistory: () => void;
  onNavigateToAddresses?: () => void;
  onNavigateToProfile?: () => void;
}

export const AccountScreen: React.FC<AccountScreenProps> = ({
  onNavigateToOrderHistory,
}) => {
  const { isDemo, toggleDemoMode } = useProviderState();
  const {
    user,
    session,
    isAuthenticated,
    isLoading,
    authError,
    customerClientId,
    clearAuthError,
    setCustomerClientId,
    signInWithShopifyOAuth,
    signInWithPassword,
    registerAccount,
    signInDemoPatron,
    signOut,
  } = useAuth();

  const [addressesModalVisible, setAddressesModalVisible] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [signOutModalVisible, setSignOutModalVisible] = useState(false);

  // Email/password form & register mode state
  const [authTab, setAuthTab] = useState<'signin' | 'register'>('signin');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [inputEmail, setInputEmail] = useState('');
  const [inputPassword, setInputPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Customer Account API Client ID setup state
  const [showOAuthSetup, setShowOAuthSetup] = useState(false);
  const [clientIdDraft, setClientIdDraft] = useState(customerClientId);
  const [clientIdSavedNotice, setClientIdSavedNotice] = useState(false);

  useEffect(() => {
    setClientIdDraft(customerClientId);
  }, [customerClientId]);

  const redirectUri = getOAuthRedirectUri();
  const combinedError = formError || authError;

  const handleConfirmSignOut = async () => {
    setSignOutModalVisible(false);
    await signOut();
  };

  const handleShopifyOAuthPress = async () => {
    setFormError(null);
    clearAuthError();
    if (!customerClientId) {
      setShowOAuthSetup(true);
      setFormError(
        'Enter your Shopify Headless Customer Account Client ID below to sign in with Gmail / 6-digit Shopify code.'
      );
      return;
    }
    await signInWithShopifyOAuth();
  };

  const handleSaveClientIdAndConnect = async () => {
    if (!clientIdDraft.trim()) {
      setFormError('Paste your Customer Account API Client ID from Shopify Admin.');
      return;
    }
    setFormError(null);
    clearAuthError();
    await setCustomerClientId(clientIdDraft.trim());
    setClientIdSavedNotice(true);
    setTimeout(() => setClientIdSavedNotice(false), 2500);
    await signInWithShopifyOAuth(clientIdDraft.trim());
  };

  const handlePasswordSubmit = async () => {
    setFormError(null);
    clearAuthError();
    if (!inputEmail.trim() || !inputPassword) {
      setFormError('Please enter both your email address and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (authTab === 'register') {
        await registerAccount(firstName, lastName, inputEmail, inputPassword);
      } else {
        await signInWithPassword(inputEmail, inputPassword);
      }
      setInputPassword('');
    } catch (err: any) {
      setFormError(err?.message || 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenShopifyAccountPortal = async () => {
    const portalUrl = `https://${ENV.shopifyStoreDomain.replace('.myshopify.com', '.account.myshopify.com')}`;
    try {
      await Linking.openURL(portalUrl);
    } catch (err) {
      console.warn('Unable to open Shopify account portal:', err);
    }
  };

  const initials = user?.displayName
    ? user.displayName
        .split(' ')
        .filter(Boolean)
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'BS';

  const authBadgeText =
    session?.authMethod === 'customer-account-api'
      ? 'Shopify Customer Account · Verified'
      : session?.authMethod === 'storefront'
      ? 'Shopify Storefront Member'
      : 'Demo Patron Mode';

  const addresses = user?.addresses?.length
    ? user.addresses
    : user?.defaultAddress
    ? [user.defaultAddress]
    : [];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>MY ACCOUNT</Text>
        <Text style={styles.headerStar}>★</Text>
      </View>

      {isLoading && !isAuthenticated ? (
        <View style={styles.loadingCard}>
          <ActivityIndicator size="large" color={colors.gold} />
          <Text style={styles.loadingText}>Connecting to Shopify Account...</Text>
        </View>
      ) : isAuthenticated && user ? (
        /* ================= AUTHENTICATED ACCOUNT VIEW ================= */
        <>
          <View style={styles.overviewCard}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitials}>{initials}</Text>
            </View>

            <View style={styles.overviewInfo}>
              <Text style={styles.overviewTitle}>
                {user.displayName || 'Account overview'}
              </Text>
              <Text style={styles.memberStatus}>{authBadgeText}</Text>
              <Text style={styles.memberEmail}>{user.email}</Text>
            </View>
          </View>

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
              onPress={() => setSignOutModalVisible(true)}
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
              <Ionicons name="shield-checkmark-outline" size={30} color={colors.gold} />
            </View>
            <Text style={styles.authTitle}>SIGN IN WITH SHOPIFY</Text>
            <Text style={styles.authSubtitle}>
              {isDemo
                ? 'Demo Mode active — sign in with any email or use one-tap demo access.'
                : 'Sign in with your real Bottle Shop Shopify customer account to view your orders, saved addresses, and faster checkout.'}
            </Text>
          </View>

          {combinedError && (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color="#E53E3E" />
              <Text style={styles.errorText}>{combinedError}</Text>
            </View>
          )}

          {/* Live Shopify New Customer Accounts (Gmail / 6-digit code / OAuth PKCE) */}
          {!isDemo && (
            <View style={styles.oauthCard}>
              <TouchableOpacity
                style={styles.oauthPrimaryBtn}
                onPress={handleShopifyOAuthPress}
                disabled={isLoading}
                activeOpacity={0.85}
              >
                <Ionicons name="mail-open-outline" size={18} color={colors.textInverse} />
                <Text style={styles.oauthPrimaryBtnText}>
                  CONTINUE WITH SHOPIFY (GMAIL / CODE)
                </Text>
              </TouchableOpacity>

              <View style={styles.oauthMetaRow}>
                <TouchableOpacity
                  onPress={() => setShowOAuthSetup((prev) => !prev)}
                  style={styles.oauthSetupLinkBtn}
                >
                  <Ionicons name="key-outline" size={13} color={colors.gold} />
                  <Text style={styles.oauthSetupLinkText}>
                    {customerClientId
                      ? 'Customer Account Client ID Configured'
                      : 'Setup Customer Account Client ID'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleOpenShopifyAccountPortal}>
                  <Text style={styles.portalLinkText}>Web Portal ↗</Text>
                </TouchableOpacity>
              </View>

              {showOAuthSetup && (
                <View style={styles.oauthSetupBox}>
                  <Text style={styles.oauthSetupTitle}>
                    SHOPIFY CUSTOMER ACCOUNT OAUTH SETUP
                  </Text>
                  <Text style={styles.oauthSetupDesc}>
                    1. In Shopify Admin ({ENV.shopifyStoreDomain}) go to Headless / Customer Account API settings.{'\n'}
                    2. Add Callback URI: {redirectUri}{'\n'}
                    3. Paste your Customer Account API Client ID below:
                  </Text>

                  <View style={styles.inputWrapper}>
                    <Ionicons name="key-outline" size={16} color={colors.textMuted} style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="shp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                      placeholderTextColor={colors.textMuted}
                      value={clientIdDraft}
                      onChangeText={setClientIdDraft}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>

                  <TouchableOpacity
                    style={styles.saveClientIdBtn}
                    onPress={handleSaveClientIdAndConnect}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.saveClientIdBtnText}>
                      {clientIdSavedNotice ? 'SAVED — REDIRECTING...' : 'SAVE CLIENT ID & SIGN IN'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          {/* Email & Password Form (Shopify Storefront API in Live mode / Local in Demo mode) */}
          <View style={styles.formBox}>
            <View style={styles.tabRow}>
              <TouchableOpacity
                style={[styles.tabBtn, authTab === 'signin' && styles.tabBtnActive]}
                onPress={() => {
                  setAuthTab('signin');
                  setFormError(null);
                }}
              >
                <Text style={[styles.tabText, authTab === 'signin' && styles.tabTextActive]}>
                  EMAIL & PASSWORD
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tabBtn, authTab === 'register' && styles.tabBtnActive]}
                onPress={() => {
                  setAuthTab('register');
                  setFormError(null);
                }}
              >
                <Text style={[styles.tabText, authTab === 'register' && styles.tabTextActive]}>
                  CREATE ACCOUNT
                </Text>
              </TouchableOpacity>
            </View>

            {authTab === 'register' && (
              <View style={styles.nameRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>FIRST NAME</Text>
                  <View style={styles.inputWrapper}>
                    <TextInput
                      style={styles.textInput}
                      placeholder="First"
                      placeholderTextColor={colors.textMuted}
                      value={firstName}
                      onChangeText={setFirstName}
                    />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>LAST NAME</Text>
                  <View style={styles.inputWrapper}>
                    <TextInput
                      style={styles.textInput}
                      placeholder="Last"
                      placeholderTextColor={colors.textMuted}
                      value={lastName}
                      onChangeText={setLastName}
                    />
                  </View>
                </View>
              </View>
            )}

            <Text style={[styles.inputLabel, authTab === 'register' && { marginTop: spacing.md }]}>
              EMAIL ADDRESS
            </Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="you@gmail.com"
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

            <TouchableOpacity
              style={styles.signInBtn}
              onPress={handlePasswordSubmit}
              disabled={isSubmitting}
              activeOpacity={0.85}
            >
              {isSubmitting ? (
                <ActivityIndicator color={colors.textInverse} size="small" />
              ) : (
                <View style={styles.btnRow}>
                  <Text style={styles.signInBtnText}>
                    {authTab === 'register' ? 'CREATE SHOPIFY ACCOUNT' : 'SIGN IN WITH EMAIL'}
                  </Text>
                  <Ionicons name="arrow-forward" size={16} color={colors.textInverse} />
                </View>
              )}
            </TouchableOpacity>

            {/* Demo Patron shortcut only shown when explicitly in Demo Mode */}
            {isDemo && (
              <TouchableOpacity
                style={styles.quickSignInBtn}
                onPress={signInDemoPatron}
                activeOpacity={0.85}
              >
                <Ionicons name="flash" size={16} color={colors.gold} />
                <Text style={styles.quickSignInText}>ONE-TAP DEMO PATRON SIGN IN</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Member Benefits */}
          <View style={styles.benefitsCard}>
            <Text style={styles.benefitsTitle}>SHOPIFY ACCOUNT BENEFITS</Text>
            <View style={styles.benefitRow}>
              <Ionicons name="wine" size={18} color={colors.gold} />
              <Text style={styles.benefitDesc}>Synced profile & allocations from eazf8k-q9.myshopify.com.</Text>
            </View>
            <View style={styles.benefitRow}>
              <Ionicons name="receipt-outline" size={18} color={colors.gold} />
              <Text style={styles.benefitDesc}>Live Shopify order history and fulfillment status.</Text>
            </View>
            <View style={styles.benefitRow}>
              <Ionicons name="car-outline" size={18} color={colors.gold} />
              <Text style={styles.benefitDesc}>Saved shipping addresses and faster checkout.</Text>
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
                ? 'Using local synthetic catalog & demo patron account.'
                : 'Connected to eazf8k-q9.myshopify.com Shopify Auth & Storefront API.'}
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

            {addresses.length > 0 ? (
              addresses.map((addr, idx) => (
                <View key={addr.id || idx} style={styles.addressCard}>
                  <View style={styles.addressBadgeRow}>
                    <Text style={styles.addressLabel}>
                      {idx === 0 ? 'PRIMARY ADDRESS' : `ADDRESS ${idx + 1}`}
                    </Text>
                    {idx === 0 && (
                      <View style={styles.defaultBadge}>
                        <Text style={styles.defaultBadgeText}>DEFAULT</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.addressName}>{addr.name || user?.displayName}</Text>
                  {addr.address1 && <Text style={styles.addressLine}>{addr.address1}</Text>}
                  {addr.address2 && <Text style={styles.addressLine}>{addr.address2}</Text>}
                  <Text style={styles.addressLine}>
                    {[addr.city, addr.provinceCode, addr.zip].filter(Boolean).join(', ')}
                  </Text>
                  {addr.phone && <Text style={styles.addressPhone}>Phone: {addr.phone}</Text>}
                </View>
              ))
            ) : isDemo ? (
              <View style={styles.addressCard}>
                <View style={styles.addressBadgeRow}>
                  <Text style={styles.addressLabel}>DEMO ADDRESS</Text>
                  <View style={styles.defaultBadge}>
                    <Text style={styles.defaultBadgeText}>DEFAULT</Text>
                  </View>
                </View>
                <Text style={styles.addressName}>{user?.displayName || 'Bottle Shop Patron'}</Text>
                <Text style={styles.addressLine}>923 Shaker Road</Text>
                <Text style={styles.addressLine}>Longmeadow, MA 01106</Text>
                <Text style={styles.addressPhone}>Phone: {user?.phone || '(413) 555-0123'}</Text>
              </View>
            ) : (
              <View style={styles.addressCard}>
                <Text style={styles.addressLine}>
                  No saved addresses on your Shopify customer profile yet. Add one during checkout or in your Shopify customer portal.
                </Text>
              </View>
            )}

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
              <Text style={styles.profileValue}>{user?.displayName || 'Customer'}</Text>
            </View>
            <View style={styles.profileRow}>
              <Text style={styles.profileField}>Email</Text>
              <Text style={styles.profileValue}>{user?.email || '—'}</Text>
            </View>
            <View style={styles.profileRow}>
              <Text style={styles.profileField}>Phone</Text>
              <Text style={styles.profileValue}>{user?.phone || 'Not provided'}</Text>
            </View>
            <View style={styles.profileRow}>
              <Text style={styles.profileField}>Auth Source</Text>
              <Text style={styles.profileValue}>{authBadgeText}</Text>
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
  loadingCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    color: colors.textSecondary,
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
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: 'rgba(229, 62, 62, 0.15)',
    borderWidth: 1,
    borderColor: '#E53E3E',
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.md,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    color: '#FC8181',
    fontWeight: '600',
    lineHeight: 17,
  },
  oauthCard: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(197, 155, 81, 0.4)',
    marginBottom: spacing.md,
  },
  oauthPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.gold,
    paddingVertical: 14,
    borderRadius: borderRadius.sm,
  },
  oauthPrimaryBtnText: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 14,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1,
  },
  oauthMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  oauthSetupLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  oauthSetupLinkText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.gold,
    textDecorationLine: 'underline',
  },
  portalLinkText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
    textDecorationLine: 'underline',
  },
  oauthSetupBox: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  oauthSetupTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1,
    marginBottom: 4,
  },
  oauthSetupDesc: {
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 16,
    marginBottom: 10,
  },
  saveClientIdBtn: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.gold,
    paddingVertical: 10,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    marginTop: 8,
  },
  saveClientIdBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1,
  },
  formBox: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: spacing.md,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  tabBtnActive: {
    borderColor: colors.gold,
    backgroundColor: 'rgba(197, 155, 81, 0.14)',
  },
  tabText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.8,
  },
  tabTextActive: {
    color: colors.gold,
  },
  nameRow: {
    flexDirection: 'row',
    gap: spacing.sm,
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
    minHeight: 44,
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
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.gold,
    paddingVertical: 13,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  signInBtnText: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 14,
    fontWeight: '900',
    color: colors.gold,
    letterSpacing: 1.2,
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
