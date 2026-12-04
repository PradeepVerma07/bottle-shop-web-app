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
  Image,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { BRAND_CONFIG } from '../config/brandConfig';
import { ENV } from '../config/env';
import { CustomerOrder } from '../types/shopify';
import { useProviderState } from '../context/ProviderContext';
import { useAuth } from '../context/AuthContext';
import { DEMO_ORDERS } from '../services/shopify/demoData';
import { InAppBrowserModal } from '../components/InAppBrowserModal';

interface AccountScreenProps {
  onNavigateToOrderHistory: () => void;
  onNavigateToShop?: () => void;
  onNavigateToAddresses?: () => void;
  onNavigateToProfile?: () => void;
}

const CUSTOMER_PORTAL_URL = `https://${ENV.shopifyStoreDomain.replace(
  '.myshopify.com',
  '.account.myshopify.com'
)}`;

export const AccountScreen: React.FC<AccountScreenProps> = ({
  onNavigateToOrderHistory,
  onNavigateToShop,
}) => {
  const { isDemo, activeProvider } = useProviderState();
  const {
    user,
    session,
    portalOrders,
    isAuthenticated,
    isLoading,
    authError,
    customerClientId,
    clearAuthError,
    signInWithShopifyOAuth,
    completeWebPortalSignIn,
    saveCustomerAddress,
    signInDemoPatron,
    signOut,
  } = useAuth();

  // Signed-in Shopify Portal tabs ('orders' | 'profile')
  const [portalTab, setPortalTab] = useState<'orders' | 'profile'>('orders');
  const [orders, setOrders] = useState<CustomerOrder[]>(isDemo ? DEMO_ORDERS : []);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<CustomerOrder | null>(null);
  const [signOutModalVisible, setSignOutModalVisible] = useState(false);
  const [inAppUrl, setInAppUrl] = useState<string | null>(null);
  const [inAppTitle, setInAppTitle] = useState<string>('MY ACCOUNT');
  const [inAppMode, setInAppMode] = useState<'auth' | 'browser'>('browser');

  // Native Address Editor state
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | undefined>(undefined);
  const [addrName, setAddrName] = useState('');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrLine2, setAddrLine2] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrZip, setAddrZip] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrSaving, setAddrSaving] = useState(false);

  // Shopify Passwordless Sign-In flow ('email' -> 'code')
  const [loginStep, setLoginStep] = useState<'email' | 'code'>('email');
  const [inputEmail, setInputEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoginStep('email');
      setVerificationCode('');
      setFormError(null);
    }
  }, [isAuthenticated, isDemo]);

  // Fetch customer orders for the Shopify Portal "Orders" tab
  useEffect(() => {
    let isMounted = true;
    if (!isAuthenticated) {
      setOrders([]);
      return;
    }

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
      setOrdersLoading(false);
      return;
    }

    setOrdersLoading(true);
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
        console.warn('Failed to load customer orders:', err);
        if (isMounted) setOrders(portalOrders);
      })
      .finally(() => {
        if (isMounted) setOrdersLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, isDemo, portalOrders, session, activeProvider]);

  const combinedError = formError || authError;

  const handleConfirmSignOut = async () => {
    setSignOutModalVisible(false);
    await signOut();
  };

  const openAddressEditor = () => {
    const primary = user?.addresses?.[0] || user?.defaultAddress;
    setEditingAddressId(primary?.id);
    setAddrName(primary?.name || user?.displayName || '');
    setAddrLine1(primary?.address1 || '');
    setAddrLine2(primary?.address2 || '');
    setAddrCity(primary?.city || '');
    setAddrState(primary?.provinceCode || '');
    setAddrZip(primary?.zip || '');
    setAddrPhone(primary?.phone || user?.phone || '');
    setAddressModalVisible(true);
  };

  const handleSaveAddress = async () => {
    if (!addrLine1.trim() || !addrCity.trim() || !addrZip.trim()) {
      return;
    }
    setAddrSaving(true);
    try {
      await saveCustomerAddress({
        id: editingAddressId,
        name: addrName,
        address1: addrLine1,
        address2: addrLine2,
        city: addrCity,
        provinceCode: addrState,
        zip: addrZip,
        country: 'United States',
        phone: addrPhone,
      });
      setAddressModalVisible(false);
    } finally {
      setAddrSaving(false);
    }
  };

  const openInAppOrWeb = async (
    url: string,
    title: string,
    mode: 'auth' | 'browser' = 'browser'
  ) => {
    if (Platform.OS !== 'web') {
      setInAppMode(mode);
      setInAppTitle(title);
      setInAppUrl(url);
      return;
    }

    try {
      if (typeof window !== 'undefined' && window.location) {
        window.location.assign(url);
      } else {
        await Linking.openURL(url);
      }
    } catch (err) {
      console.warn('Unable to open page:', err);
      setFormError('Could not open page. Please try again.');
    }
  };

  const openCustomerPortal = async () => {
    await openInAppOrWeb(CUSTOMER_PORTAL_URL, 'SIGN IN TO THE BOTTLE SHOP', 'auth');
  };

  const handleSignInWithShop = async () => {
    setFormError(null);
    clearAuthError();
    if (isDemo) {
      await signInDemoPatron(inputEmail.trim() || undefined);
      return;
    }
    if (customerClientId) {
      await signInWithShopifyOAuth(undefined, inputEmail.trim() || undefined);
      return;
    }
    await openCustomerPortal();
  };

  const handleEmailContinue = async () => {
    setFormError(null);
    clearAuthError();
    const trimmed = inputEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setFormError('Enter a valid email address (for example, name@gmail.com).');
      return;
    }

    if (isDemo) {
      setLoginStep('code');
      return;
    }

    if (customerClientId) {
      await signInWithShopifyOAuth(undefined, trimmed);
      return;
    }

    // Seamlessly open the store's official Shopify customer account verification page
    await openCustomerPortal();
  };

  const handleVerifyCodeSubmit = async () => {
    setFormError(null);
    clearAuthError();

    if (isDemo) {
      if (verificationCode.trim().length < 6) {
        setFormError('Enter any 6-digit verification code to continue.');
        return;
      }
      setIsSubmitting(true);
      try {
        await signInDemoPatron(inputEmail.trim());
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (customerClientId) {
      await signInWithShopifyOAuth(undefined, inputEmail.trim());
      return;
    }

    await openCustomerPortal();
  };

  const handleOpenPolicy = async (path: string) => {
    const url = `https://${ENV.shopifyStoreDomain}${path}`;
    const title = path.includes('privacy') ? 'PRIVACY POLICY' : 'TERMS OF SERVICE';
    await openInAppOrWeb(url, title);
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
    session?.authMethod === 'customer-account-api' ||
    session?.authMethod === 'web-portal'
      ? 'Verified Member'
      : session?.authMethod === 'storefront'
      ? 'Member'
      : 'Member';

  const addresses = user?.addresses?.length
    ? user.addresses
    : user?.defaultAddress
    ? [user.defaultAddress]
    : [];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {isLoading && !isAuthenticated ? (
        <View style={styles.loadingCard}>
          <ActivityIndicator size="large" color={colors.gold} />
          <Text style={styles.loadingText}>Signing you in...</Text>
        </View>
      ) : isAuthenticated && user ? (
        /* ================= AUTHENTICATED CUSTOMER PORTAL (Orders | Profile) ================= */
        <View style={styles.portalContainer}>
          <View style={styles.portalHeader}>
            <View style={styles.portalUserRow}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarInitials}>{initials}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.portalStoreName}>{BRAND_CONFIG.storeName}</Text>
                <Text style={styles.portalUserEmail} numberOfLines={1}>
                  {user.email || user.displayName}
                </Text>
              </View>
              <View style={styles.verifiedPill}>
                <Text style={styles.verifiedPillText}>{authBadgeText}</Text>
              </View>
            </View>

            {/* Horizontal Portal Tabs: Orders | Profile */}
            <View style={styles.portalTabBar}>
              <TouchableOpacity
                style={[styles.portalTab, portalTab === 'orders' && styles.portalTabActive]}
                onPress={() => setPortalTab('orders')}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.portalTabText,
                    portalTab === 'orders' && styles.portalTabTextActive,
                  ]}
                >
                  Orders
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.portalTab, portalTab === 'profile' && styles.portalTabActive]}
                onPress={() => setPortalTab('profile')}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.portalTabText,
                    portalTab === 'profile' && styles.portalTabTextActive,
                  ]}
                >
                  Profile
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.portalSignOutHeaderBtn}
                onPress={() => setSignOutModalVisible(true)}
                activeOpacity={0.8}
              >
                <Ionicons name="exit-outline" size={16} color={colors.textSecondary} />
                <Text style={styles.portalSignOutHeaderText}>Sign out</Text>
              </TouchableOpacity>
            </View>
          </View>

          {portalTab === 'orders' ? (
            /* -------- PORTAL TAB 1: ORDERS -------- */
            <View style={styles.portalSection}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.portalSectionTitle}>Orders</Text>
                <TouchableOpacity onPress={onNavigateToOrderHistory}>
                  <Text style={styles.expandLink}>Full history →</Text>
                </TouchableOpacity>
              </View>

              {ordersLoading ? (
                <View style={styles.portalCardCentered}>
                  <ActivityIndicator size="small" color={colors.gold} />
                  <Text style={styles.mutedSubtext}>Loading your orders...</Text>
                </View>
              ) : orders.length === 0 ? (
                <View style={styles.portalCardCentered}>
                  <Ionicons name="bag-outline" size={40} color={colors.gold} />
                  <Text style={styles.emptyPortalTitle}>No orders yet</Text>
                  <Text style={styles.mutedSubtext}>
                    Go to store to place an order.
                  </Text>
                  {onNavigateToShop && (
                    <TouchableOpacity
                      style={styles.goToStoreBtn}
                      onPress={onNavigateToShop}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.goToStoreBtnText}>GO TO STORE</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                orders.map((item) => {
                  const firstLine = item.lineItems[0];
                  const imageUrl =
                    firstLine?.imageUrl ||
                    'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0057900055-01.png?v=1795252972';

                  return (
                    <View key={item.id} style={styles.orderCard}>
                      <View style={styles.orderTopRow}>
                        <View style={styles.statusBadge}>
                          <Ionicons name="checkmark-circle" size={13} color={colors.gold} />
                          <Text style={styles.statusBadgeText}>
                            {item.fulfillmentStatus || 'Confirmed'}
                          </Text>
                        </View>
                        <Text style={styles.orderDateText}>{item.processedAt}</Text>
                      </View>

                      <View style={styles.orderMainRow}>
                        <View style={styles.orderThumbBox}>
                          <Image
                            source={{ uri: imageUrl }}
                            style={styles.orderThumbImg}
                            resizeMode="contain"
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.orderNumberTitle}>
                            Order {item.orderNumber}
                          </Text>
                          <Text style={styles.orderItemSummary} numberOfLines={2}>
                            {firstLine
                              ? `${firstLine.title}${
                                  item.lineItems.length > 1
                                    ? ` + ${item.lineItems.length - 1} more`
                                    : ''
                                }`
                              : 'Order items'}
                          </Text>
                          <Text style={styles.orderAmountText}>
                            ${parseFloat(item.totalPrice.amount).toFixed(2)} {item.totalPrice.currencyCode}
                          </Text>
                        </View>
                      </View>

                      <TouchableOpacity
                        style={styles.viewOrderBtn}
                        onPress={() => setSelectedOrder(item)}
                        activeOpacity={0.85}
                      >
                        <Text style={styles.viewOrderBtnText}>VIEW ORDER</Text>
                      </TouchableOpacity>
                    </View>
                  );
                })
              )}
            </View>
          ) : (
            /* -------- PORTAL TAB 2: PROFILE -------- */
            <View style={styles.portalSection}>
              <Text style={styles.portalSectionTitle}>Profile</Text>

              {/* Profile Details Card */}
              <View style={styles.portalCard}>
                <Text style={styles.cardEyebrow}>CUSTOMER DETAILS</Text>
                <View style={styles.profileRow}>
                  <Text style={styles.profileField}>Name</Text>
                  <Text style={styles.profileValue}>{user.displayName || 'Customer'}</Text>
                </View>
                <View style={styles.profileRow}>
                  <Text style={styles.profileField}>Email</Text>
                  <Text style={styles.profileValue}>{user.email || '—'}</Text>
                </View>
                <View style={styles.profileRow}>
                  <Text style={styles.profileField}>Phone</Text>
                  <Text style={styles.profileValue}>{user.phone || 'Not provided'}</Text>
                </View>
                <View style={[styles.profileRow, { borderBottomWidth: 0 }]}>
                  <Text style={styles.profileField}>Age Status</Text>
                  <View style={styles.verifiedRow}>
                    <Ionicons name="shield-checkmark" size={16} color="#48BB78" />
                    <Text style={styles.verifiedText}>21+ Verified</Text>
                  </View>
                </View>
              </View>

              {/* Addresses Card */}
              <View style={styles.portalCard}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.cardEyebrow}>ADDRESSES</Text>
                  <TouchableOpacity onPress={openAddressEditor}>
                    <Text style={styles.expandLink}>
                      {addresses.length > 0 ? 'Edit address' : '+ Add address'}
                    </Text>
                  </TouchableOpacity>
                </View>

                {addresses.length > 0 ? (
                  addresses.map((addr, idx) => (
                    <View
                      key={addr.id || idx}
                      style={[
                        styles.addressItemBox,
                        idx === addresses.length - 1 && { marginBottom: 0 },
                      ]}
                    >
                      <View style={styles.addressBadgeRow}>
                        <Text style={styles.addressName}>{addr.name || user.displayName}</Text>
                        {idx === 0 && (
                          <View style={styles.defaultBadge}>
                            <Text style={styles.defaultBadgeText}>DEFAULT</Text>
                          </View>
                        )}
                      </View>
                      {addr.address1 && <Text style={styles.addressLine}>{addr.address1}</Text>}
                      {addr.address2 && <Text style={styles.addressLine}>{addr.address2}</Text>}
                      <Text style={styles.addressLine}>
                        {[addr.city, addr.provinceCode, addr.zip].filter(Boolean).join(', ')}
                      </Text>
                      {addr.phone && <Text style={styles.addressPhone}>{addr.phone}</Text>}
                    </View>
                  ))
                ) : (
                  <Text style={styles.mutedSubtext}>
                    No saved addresses yet. Addresses used at checkout will appear here.
                  </Text>
                )}
              </View>

              {/* Sign Out Button */}
              <TouchableOpacity
                style={styles.profileSignOutBtn}
                onPress={() => setSignOutModalVisible(true)}
                activeOpacity={0.85}
              >
                <Ionicons name="exit-outline" size={18} color="#FC8181" />
                <Text style={styles.profileSignOutText}>SIGN OUT</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ) : (
        /* ================= SIGNED-OUT VIEW (Clean Shopify Customer Sign-In) ================= */
        <View style={styles.loginOuter}>
          <View style={styles.loginCard}>
            <Text style={styles.loginBrandName}>{BRAND_CONFIG.storeName}</Text>

            {loginStep === 'email' ? (
              <>
                <Text style={styles.loginTitle}>Sign in</Text>
                <Text style={styles.loginSubtitle}>
                  Choose how you'd like to sign in
                </Text>

                {combinedError && (
                  <View style={styles.errorBanner}>
                    <Ionicons name="alert-circle" size={16} color="#E53E3E" />
                    <Text style={styles.errorText}>{combinedError}</Text>
                  </View>
                )}

                {/* Primary Shop Sign-In Button */}
                <TouchableOpacity
                  style={styles.shopBtn}
                  onPress={handleSignInWithShop}
                  disabled={isLoading}
                  activeOpacity={0.88}
                >
                  <Text style={styles.shopBtnWordmark}>shop</Text>
                  <Text style={styles.shopBtnLabel}>Sign in with Shop</Text>
                </TouchableOpacity>

                {/* Divider */}
                <View style={styles.orRow}>
                  <View style={styles.orLine} />
                  <Text style={styles.orText}>or</Text>
                  <View style={styles.orLine} />
                </View>

                {/* Passwordless Email Input + Continue */}
                <View style={styles.shopifyInputBox}>
                  <Ionicons
                    name="mail-outline"
                    size={18}
                    color={colors.textMuted}
                    style={{ marginRight: 8 }}
                  />
                  <TextInput
                    style={styles.shopifyInput}
                    placeholder="Email"
                    placeholderTextColor={colors.textMuted}
                    value={inputEmail}
                    onChangeText={(txt) => {
                      setInputEmail(txt);
                      if (formError) setFormError(null);
                    }}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    autoComplete="email"
                  />
                </View>

                <TouchableOpacity
                  style={styles.continueBtn}
                  onPress={handleEmailContinue}
                  disabled={isLoading}
                  activeOpacity={0.85}
                >
                  <Text style={styles.continueBtnText}>Continue</Text>
                </TouchableOpacity>

                <Text style={styles.otpHintText}>
                  We'll send a 6-digit verification code to your email — no password needed.
                </Text>
              </>
            ) : (
              /* Step 2: 6-Digit Verification Code Screen */
              <>
                <Text style={styles.loginTitle}>Enter code</Text>
                <Text style={styles.loginSubtitle}>
                  Sent to {inputEmail.trim()}
                </Text>

                {combinedError && (
                  <View style={styles.errorBanner}>
                    <Ionicons name="alert-circle" size={16} color="#E53E3E" />
                    <Text style={styles.errorText}>{combinedError}</Text>
                  </View>
                )}

                <View style={styles.shopifyInputBox}>
                  <Ionicons
                    name="keypad-outline"
                    size={18}
                    color={colors.textMuted}
                    style={{ marginRight: 8 }}
                  />
                  <TextInput
                    style={[styles.shopifyInput, styles.codeInput]}
                    placeholder="6-digit code"
                    placeholderTextColor={colors.textMuted}
                    value={verificationCode}
                    onChangeText={(txt) => {
                      setVerificationCode(txt.replace(/[^0-9]/g, ''));
                      if (formError) setFormError(null);
                    }}
                    keyboardType="number-pad"
                    maxLength={6}
                  />
                </View>

                <TouchableOpacity
                  style={styles.continueBtn}
                  onPress={handleVerifyCodeSubmit}
                  disabled={isSubmitting || isLoading}
                  activeOpacity={0.85}
                >
                  {isSubmitting ? (
                    <ActivityIndicator color={colors.textInverse} size="small" />
                  ) : (
                    <Text style={styles.continueBtnText}>Submit</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.switchEmailLink}
                  onPress={() => {
                    setLoginStep('email');
                    setVerificationCode('');
                    setFormError(null);
                  }}
                >
                  <Text style={styles.switchEmailText}>Sign in with a different email</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Clean Customer Account Benefits */}
          <View style={styles.benefitsCard}>
            <View style={styles.benefitRow}>
              <Ionicons name="receipt-outline" size={17} color={colors.gold} />
              <Text style={styles.benefitDesc}>Track orders and view digital receipts anytime.</Text>
            </View>
            <View style={styles.benefitRow}>
              <Ionicons name="location-outline" size={17} color={colors.gold} />
              <Text style={styles.benefitDesc}>Faster checkout with saved addresses & pickup options.</Text>
            </View>
            <View style={styles.benefitRow}>
              <Ionicons name="shield-checkmark-outline" size={17} color={colors.gold} />
              <Text style={styles.benefitDesc}>Protected by encrypted Shopify authentication.</Text>
            </View>
          </View>

          {/* Policy Links */}
          <View style={styles.policyLinksRow}>
            <TouchableOpacity onPress={() => handleOpenPolicy('/policies/privacy-policy')}>
              <Text style={styles.policyLinkText}>Privacy policy</Text>
            </TouchableOpacity>
            <Text style={styles.policyDot}>·</Text>
            <TouchableOpacity onPress={() => handleOpenPolicy('/policies/terms-of-service')}>
              <Text style={styles.policyLinkText}>Terms of service</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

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

      {/* Order Details Modal */}
      {selectedOrder && (
        <Modal
          visible={Boolean(selectedOrder)}
          transparent
          animationType="slide"
          onRequestClose={() => setSelectedOrder(null)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalSheet}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>ORDER {selectedOrder.orderNumber}</Text>
                  <Text style={styles.mutedSubtext}>Placed on {selectedOrder.processedAt}</Text>
                </View>
                <TouchableOpacity onPress={() => setSelectedOrder(null)}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
                {selectedOrder.lineItems.map((li) => (
                  <View key={li.id} style={styles.modalOrderLine}>
                    <Text style={styles.modalLineTitle}>{li.title}</Text>
                    <Text style={styles.modalLineSub}>
                      Qty: {li.quantity} · ${parseFloat(li.price).toFixed(2)}
                    </Text>
                  </View>
                ))}
                <View style={styles.modalTotalRow}>
                  <Text style={styles.modalTotalLabel}>Total</Text>
                  <Text style={styles.modalTotalVal}>
                    ${parseFloat(selectedOrder.totalPrice.amount).toFixed(2)}
                  </Text>
                </View>
              </ScrollView>

              <TouchableOpacity
                style={styles.modalActionBtn}
                onPress={() => setSelectedOrder(null)}
              >
                <Text style={styles.modalActionBtnText}>DONE</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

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

      {/* Native Address Editor Modal */}
      <Modal
        visible={addressModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAddressModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>DELIVERY ADDRESS</Text>
              <TouchableOpacity onPress={() => setAddressModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.addrFieldLabel}>FULL NAME</Text>
              <TextInput
                style={styles.addrInput}
                value={addrName}
                onChangeText={setAddrName}
                placeholder="Full name"
                placeholderTextColor={colors.textMuted}
              />

              <Text style={styles.addrFieldLabel}>STREET ADDRESS *</Text>
              <TextInput
                style={styles.addrInput}
                value={addrLine1}
                onChangeText={setAddrLine1}
                placeholder="694 Bliss Rd"
                placeholderTextColor={colors.textMuted}
              />

              <Text style={styles.addrFieldLabel}>APT / SUITE (OPTIONAL)</Text>
              <TextInput
                style={styles.addrInput}
                value={addrLine2}
                onChangeText={setAddrLine2}
                placeholder="Suite or apartment"
                placeholderTextColor={colors.textMuted}
              />

              <Text style={styles.addrFieldLabel}>CITY *</Text>
              <TextInput
                style={styles.addrInput}
                value={addrCity}
                onChangeText={setAddrCity}
                placeholder="Longmeadow"
                placeholderTextColor={colors.textMuted}
              />

              <View style={styles.addrSplitRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.addrFieldLabel}>STATE</Text>
                  <TextInput
                    style={styles.addrInput}
                    value={addrState}
                    onChangeText={setAddrState}
                    placeholder="MA"
                    placeholderTextColor={colors.textMuted}
                    autoCapitalize="characters"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.addrFieldLabel}>ZIP CODE *</Text>
                  <TextInput
                    style={styles.addrInput}
                    value={addrZip}
                    onChangeText={setAddrZip}
                    placeholder="01106"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="default"
                  />
                </View>
              </View>

              <Text style={styles.addrFieldLabel}>PHONE (OPTIONAL)</Text>
              <TextInput
                style={styles.addrInput}
                value={addrPhone}
                onChangeText={setAddrPhone}
                placeholder="(413) 567-5980"
                placeholderTextColor={colors.textMuted}
                keyboardType="phone-pad"
              />
            </ScrollView>

            <TouchableOpacity
              style={[
                styles.modalActionBtn,
                (!addrLine1.trim() || !addrCity.trim() || !addrZip.trim() || addrSaving) && {
                  opacity: 0.55,
                },
              ]}
              onPress={handleSaveAddress}
              disabled={!addrLine1.trim() || !addrCity.trim() || !addrZip.trim() || addrSaving}
            >
              <Text style={styles.modalActionBtnText}>
                {addrSaving ? 'SAVING...' : 'SAVE ADDRESS'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <InAppBrowserModal
        visible={Boolean(inAppUrl)}
        url={inAppUrl}
        title={inAppTitle}
        mode={inAppMode}
        onClose={() => setInAppUrl(null)}
        onBlockedStoreUrl={() => {
          setInAppUrl(null);
          onNavigateToShop?.();
        }}
        onAuthSuccess={(payload) => {
          completeWebPortalSignIn({
            ...payload,
            fallbackEmail: inputEmail.trim() || undefined,
          });
        }}
      />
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
  loadingCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    color: colors.textSecondary,
  },

  // ---------------- SIGNED-OUT LOGIN ----------------
  loginOuter: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    marginBottom: spacing.md,
  },
  loginCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 4,
  },
  loginBrandName: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 17,
    color: colors.gold,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  loginTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  loginSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  shopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#5433EB',
    paddingVertical: 14,
    borderRadius: borderRadius.sm,
  },
  shopBtnWordmark: {
    fontSize: 17,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  shopBtnLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: spacing.md,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  orText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
  shopifyInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingHorizontal: spacing.sm,
    minHeight: 48,
  },
  shopifyInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    height: '100%',
  },
  codeInput: {
    letterSpacing: 4,
    fontWeight: '700',
    fontSize: 16,
  },
  continueBtn: {
    backgroundColor: colors.gold,
    paddingVertical: 14,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  continueBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textInverse,
    letterSpacing: 0.6,
  },
  otpHintText: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 16,
    marginTop: spacing.sm,
  },
  switchEmailLink: {
    alignItems: 'center',
    marginTop: spacing.md,
    paddingVertical: 4,
  },
  switchEmailText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.gold,
    textDecorationLine: 'underline',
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
  benefitsCard: {
    backgroundColor: 'rgba(234, 223, 201, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(197, 155, 81, 0.18)',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.md,
    gap: 8,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  benefitDesc: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 17,
  },
  policyLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: spacing.md,
  },
  policyLinkText: {
    fontSize: 12,
    color: colors.textMuted,
    textDecorationLine: 'underline',
  },
  policyDot: {
    fontSize: 12,
    color: colors.textMuted,
  },

  // ---------------- AUTHENTICATED CUSTOMER PORTAL ----------------
  portalContainer: {
    marginBottom: spacing.lg,
  },
  portalHeader: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.md,
  },
  portalUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2B2118',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.gold,
  },
  avatarInitials: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 17,
    color: colors.gold,
    letterSpacing: 1,
  },
  portalStoreName: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 16,
    color: colors.textPrimary,
    letterSpacing: 1,
  },
  portalUserEmail: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  verifiedPill: {
    backgroundColor: 'rgba(197, 155, 81, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(197, 155, 81, 0.45)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: borderRadius.pill,
  },
  verifiedPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.gold,
  },
  portalTabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  portalTab: {
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  portalTabActive: {
    borderBottomColor: colors.gold,
  },
  portalTabText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textMuted,
  },
  portalTabTextActive: {
    color: colors.textPrimary,
    fontWeight: '800',
  },
  portalSignOutHeaderBtn: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 8,
  },
  portalSignOutHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  portalSection: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  portalSectionTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 22,
    color: colors.textPrimary,
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  expandLink: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.gold,
  },
  portalCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  portalCardCentered: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 36,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    gap: 8,
  },
  emptyPortalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 4,
  },
  mutedSubtext: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  goToStoreBtn: {
    backgroundColor: colors.gold,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: borderRadius.sm,
    marginTop: spacing.sm,
  },
  goToStoreBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1,
  },
  cardEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1,
    marginBottom: spacing.xs,
  },

  // Order cards inside Portal Orders tab
  orderCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  orderTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(197, 155, 81, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.gold,
    textTransform: 'uppercase',
  },
  orderDateText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  orderMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  orderThumbBox: {
    width: 64,
    height: 76,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.parchment,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderThumbImg: {
    width: '100%',
    height: '100%',
  },
  orderNumberTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  orderItemSummary: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 17,
    marginBottom: 4,
  },
  orderAmountText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.gold,
  },
  viewOrderBtn: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingVertical: 10,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
  },
  viewOrderBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1,
  },

  // Profile rows & Addresses
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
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
  addressItemBox: {
    backgroundColor: colors.surfaceElevated,
    padding: spacing.md,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  addressBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  addressName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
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
  addressLine: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  addressPhone: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  profileSignOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(155, 44, 44, 0.16)',
    borderWidth: 1,
    borderColor: '#9B2C2C',
    paddingVertical: 13,
    borderRadius: borderRadius.sm,
    marginTop: spacing.xs,
  },
  profileSignOutText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FC8181',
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
    fontSize: 20,
    fontWeight: '400',
    color: colors.textPrimary,
    letterSpacing: 0.8,
  },
  modalOrderLine: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalLineTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modalLineSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  modalTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  modalTotalLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  modalTotalVal: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.gold,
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
  addrFieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.9,
    marginBottom: 4,
    marginTop: 10,
  },
  addrInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.textPrimary,
    fontSize: 14,
  },
  addrSplitRow: {
    flexDirection: 'row',
    gap: 12,
  },
});
