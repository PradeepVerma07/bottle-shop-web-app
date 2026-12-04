import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { typography } from '../theme/tokens';

// Matches Shopify #MainContent[data-template=product] .bs-trust-badges 1:1
export const TrustBadges: React.FC = () => {
  return (
    <View style={styles.container}>
      <View style={styles.badgeItem}>
        <Ionicons name="car-outline" size={22} color="#D6AD74" />
        <Text style={styles.badgeTitle}>Free Shipping</Text>
        <Text style={styles.badgeSub}>On Orders $100+</Text>
      </View>

      <View style={styles.badgeItem}>
        <Ionicons name="shield-checkmark-outline" size={22} color="#D6AD74" />
        <Text style={styles.badgeTitle}>Secure Payment</Text>
        <Text style={styles.badgeSub}>&amp; Checkout</Text>
      </View>

      <View style={styles.badgeItem}>
        <Ionicons name="gift-outline" size={22} color="#D6AD74" />
        <Text style={styles.badgeTitle}>Premium</Text>
        <Text style={styles.badgeSub}>Packaging</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 18,
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(214, 173, 116, 0.18)',
  },
  badgeItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 4,
  },
  badgeTitle: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 11,
    color: '#F4EBD9',
    textAlign: 'center',
  },
  badgeSub: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 10,
    color: '#A09789',
    textAlign: 'center',
  },
});
