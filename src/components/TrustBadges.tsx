import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';

export const TrustBadges: React.FC = () => {
  return (
    <View style={styles.container}>
      {/* Badge 1: Free Shipping */}
      <View style={styles.badgeItem}>
        <Ionicons name="cube-outline" size={20} color={colors.gold} />
        <Text style={styles.badgeTitle}>Free Shipping</Text>
        <Text style={styles.badgeSub}>Over $99</Text>
      </View>

      <View style={styles.divider} />

      {/* Badge 2: Secure Payment */}
      <View style={styles.badgeItem}>
        <Ionicons name="shield-checkmark-outline" size={20} color={colors.gold} />
        <Text style={styles.badgeTitle}>Secure Payment</Text>
        <Text style={styles.badgeSub}>Shopify SSL</Text>
      </View>

      <View style={styles.divider} />

      {/* Badge 3: Premium Packaging */}
      <View style={styles.badgeItem}>
        <Ionicons name="sparkles-outline" size={20} color={colors.gold} />
        <Text style={styles.badgeTitle}>Premium Pack</Text>
        <Text style={styles.badgeSub}>Safe Bottle Box</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    marginVertical: spacing.md,
  },
  badgeItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    width: 1,
    height: 30,
    backgroundColor: colors.border,
  },
  badgeTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 4,
    textAlign: 'center',
  },
  badgeSub: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 1,
    textAlign: 'center',
  },
});
