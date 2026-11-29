import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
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

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out of The Bottle Shop?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => {} },
    ]);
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
          onPress={() =>
            Alert.alert(
              'Saved Addresses',
              'Primary Address:\n923 Shaker Road\nLongmeadow, MA 01106'
            )
          }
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
          onPress={() =>
            Alert.alert(
              'Profile Details',
              'Name: Bottle Shop Patron\nPhone: (413) 567-0000\nAge: 21+ Verified'
            )
          }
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
});
