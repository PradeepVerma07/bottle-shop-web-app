import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';

interface FooterProps {
  onNavigateToCollection?: (handle: string, title?: string) => void;
  onNavigateToAll?: () => void;
  onNavigateToStory?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateToCollection,
  onNavigateToAll,
  onNavigateToStory,
}) => {
  const [email, setEmail] = useState<string>('');
  const [subscribed, setSubscribed] = useState<boolean>(false);

  const handleSubscribe = () => {
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address to subscribe.');
      return;
    }
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 4000);
  };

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
    <View style={styles.footerContainer}>
      {/* 1. Newsletter Card: Stay In The Pour */}
      <View style={styles.newsletterCard}>
        <Text style={styles.newsletterEyebrow}>JOIN OUR CELLAR LIST</Text>
        <Text style={styles.newsletterTitle}>STAY IN THE POUR</Text>
        <Text style={styles.newsletterSubtitle}>
          Get the latest rare releases, special offers and local Pioneer Valley tasting events.
        </Text>

        {subscribed ? (
          <View style={styles.subscribedBox}>
            <Ionicons name="checkmark-circle" size={20} color={colors.gold} />
            <Text style={styles.subscribedText}>You're on the list! Welcome to The Bottle Shop.</Text>
          </View>
        ) : (
          <View style={styles.inputRow}>
            <TextInput
              style={styles.emailInput}
              placeholder="Enter your email address"
              placeholderTextColor={colors.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              style={styles.subscribeBtn}
              onPress={handleSubscribe}
              activeOpacity={0.85}
            >
              <Text style={styles.subscribeBtnText}>JOIN</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* 2. Brand Identity Header */}
      <View style={styles.brandRow}>
        <Image
          source={{
            uri: 'https://eazf8k-q9.myshopify.com/cdn/shop/files/ChatGPT_Image_Sep_28_2026_03_28_33_PM.png?v=1795090848&width=300',
          }}
          style={styles.footerLogo}
          resizeMode="contain"
        />
        <View style={styles.brandTextCol}>
          <Text style={styles.brandTitle}>THE BOTTLE SHOP</Text>
          <Text style={styles.brandTagline}>Support Local. Drink Better.</Text>
          <Text style={styles.brandLocation}>Longmeadow, Massachusetts · Est. 1963</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* 3. Three-Column Navigation Grid matching Shopify Theme */}
      <View style={styles.columnsGrid}>
        {/* Column 1: Shop */}
        <View style={styles.footerCol}>
          <Text style={styles.colHeading}>SHOP</Text>
          <TouchableOpacity onPress={() => onNavigateToCollection?.('wine', 'Wine')}>
            <Text style={styles.colLink}>Wine</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onNavigateToCollection?.('spirits', 'Spirits')}>
            <Text style={styles.colLink}>Spirits</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onNavigateToCollection?.('beer', 'Beer')}>
            <Text style={styles.colLink}>Beer</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onNavigateToCollection?.('ready-to-drink', 'Ready to Drink')}>
            <Text style={styles.colLink}>Ready to Drink</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onNavigateToCollection?.('gifts', 'Gifts & Baskets')}>
            <Text style={styles.colLink}>Gifts & Deals</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onNavigateToAll}>
            <Text style={[styles.colLink, { color: colors.goldLight, fontWeight: '700' }]}>
              Shop All
            </Text>
          </TouchableOpacity>
        </View>

        {/* Column 2: About */}
        <View style={styles.footerCol}>
          <Text style={styles.colHeading}>ABOUT</Text>
          <TouchableOpacity onPress={onNavigateToStory}>
            <Text style={styles.colLink}>Our Story</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDirections}>
            <Text style={styles.colLink}>Visit Us</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onNavigateToStory}>
            <Text style={styles.colLink}>Events</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleCall}>
            <Text style={styles.colLink}>Contact</Text>
          </TouchableOpacity>
        </View>

        {/* Column 3: Store & Hours */}
        <View style={[styles.footerCol, { flex: 1.2 }]}>
          <Text style={styles.colHeading}>OUR STORE</Text>
          <Text style={styles.storeText}>923 Shaker Road</Text>
          <Text style={styles.storeText}>Longmeadow, MA 01106</Text>
          <Text style={[styles.storeText, { marginTop: 6, color: colors.goldLight, fontWeight: '600' }]}>
            Hours:
          </Text>
          <Text style={styles.storeSubText}>Mon–Sat: 9AM – 9PM</Text>
          <Text style={styles.storeSubText}>Sunday: 10AM – 6PM</Text>

          <TouchableOpacity onPress={handleCall} style={styles.phoneLink}>
            <Ionicons name="call-outline" size={13} color={colors.gold} />
            <Text style={styles.phoneLinkText}>+1 (413) 384-2154</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.divider} />

      {/* 4. Bottom Legal & Age Verification */}
      <View style={styles.bottomLegal}>
        <Text style={styles.mottoText}>Good drinks bring people together.</Text>
        <Text style={styles.ageWarning}>Drink responsibly. 21+ only.</Text>
        <Text style={styles.copyrightText}>
          © 2026 The Bottle Shop. All rights reserved.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  footerContainer: {
    backgroundColor: '#0E0B08',
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    paddingHorizontal: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  newsletterCard: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  newsletterEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 2,
  },
  newsletterTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1.5,
    marginTop: 2,
  },
  newsletterSubtitle: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  inputRow: {
    flexDirection: 'row',
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  emailInput: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    color: colors.textPrimary,
    fontSize: typography.fontSizes.sm,
  },
  subscribeBtn: {
    backgroundColor: colors.gold,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subscribeBtnText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1.2,
  },
  subscribedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: spacing.md,
    padding: spacing.sm,
    backgroundColor: 'rgba(197, 155, 81, 0.15)',
    borderRadius: borderRadius.sm,
  },
  subscribedText: {
    fontSize: typography.fontSizes.xs,
    color: colors.goldLight,
    fontWeight: '600',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  footerLogo: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  brandTextCol: {
    flex: 1,
  },
  brandTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1.5,
  },
  brandTagline: {
    fontSize: typography.fontSizes.xs,
    color: colors.goldLight,
    fontWeight: '600',
    marginTop: 2,
  },
  brandLocation: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  columnsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  footerCol: {
    flex: 1,
  },
  colHeading: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1.5,
    marginBottom: spacing.sm,
  },
  colLink: {
    fontSize: typography.fontSizes.xs,
    color: colors.textPrimary,
    paddingVertical: 5,
  },
  storeText: {
    fontSize: typography.fontSizes.xs,
    color: colors.textPrimary,
    lineHeight: 18,
  },
  storeSubText: {
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  phoneLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  phoneLinkText: {
    fontSize: 11,
    color: colors.gold,
    fontWeight: '700',
  },
  bottomLegal: {
    alignItems: 'center',
    paddingTop: spacing.xs,
  },
  mottoText: {
    fontSize: typography.fontSizes.xs,
    color: colors.textPrimary,
    fontWeight: '700',
    fontStyle: 'italic',
  },
  ageWarning: {
    fontSize: 10,
    color: colors.textMuted,
    letterSpacing: 1,
    marginTop: 4,
  },
  copyrightText: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 4,
  },
});
