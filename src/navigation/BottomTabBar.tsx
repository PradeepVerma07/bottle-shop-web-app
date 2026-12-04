import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, typography } from '../theme/tokens';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export type TabKey = 'home' | 'shop' | 'saved' | 'cart' | 'account';

interface BottomTabBarProps {
  activeTab: TabKey;
  onTabPress: (tab: TabKey) => void;
}

interface TabDefinition {
  key: TabKey;
  label: string;
  iconActive: keyof typeof Ionicons.glyphMap;
  iconInactive: keyof typeof Ionicons.glyphMap;
}

const TABS: TabDefinition[] = [
  {
    key: 'home',
    label: 'Home',
    iconActive: 'home',
    iconInactive: 'home-outline',
  },
  {
    key: 'shop',
    label: 'Shop',
    iconActive: 'wine',
    iconInactive: 'wine-outline',
  },
  {
    key: 'saved',
    label: 'Saved',
    iconActive: 'heart',
    iconInactive: 'heart-outline',
  },
  {
    key: 'cart',
    label: 'Cart',
    iconActive: 'cart',
    iconInactive: 'cart-outline',
  },
  {
    key: 'account',
    label: 'Account',
    iconActive: 'person',
    iconInactive: 'person-outline',
  },
];

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activeTab,
  onTabPress,
}) => {
  const { itemCount } = useCart();
  const { wishlistCount } = useWishlist();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, Platform.OS === 'ios' ? 16 : 8);

  return (
    <View style={[styles.container, { paddingBottom: bottomPad }]}>
      {TABS.map((tab) => {
        const isActive = activeTab === tab.key;
        const iconName = isActive ? tab.iconActive : tab.iconInactive;
        const iconColor = isActive ? colors.gold : colors.textSecondary;

        const badgeCount =
          tab.key === 'cart'
            ? itemCount
            : tab.key === 'saved'
            ? wishlistCount
            : 0;

        return (
          <TouchableOpacity
            key={tab.key}
            style={styles.tabBtn}
            onPress={() => onTabPress(tab.key)}
            activeOpacity={0.7}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`${tab.label} tab`}
          >
            <View style={styles.iconWrapper}>
              <Ionicons name={iconName} size={21} color={iconColor} />
              {badgeCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {badgeCount > 99 ? '99+' : badgeCount}
                  </Text>
                </View>
              )}
            </View>

            <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
              {tab.label}
            </Text>

            {isActive && <View style={styles.activeIndicator} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#15120E',
    borderTopWidth: 1,
    borderTopColor: 'rgba(214, 173, 116, 0.28)',
    paddingTop: 8,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
    position: 'relative',
  },
  iconWrapper: {
    position: 'relative',
  },
  tabLabel: {
    fontFamily: typography.fontFamilyBodySemiBold,
    fontSize: 10.5,
    color: colors.textSecondary,
    marginTop: 3,
  },
  tabLabelActive: {
    fontFamily: typography.fontFamilyBodyBold,
    color: colors.gold,
  },
  activeIndicator: {
    position: 'absolute',
    bottom: -4,
    width: 22,
    height: 2,
    backgroundColor: colors.gold,
    borderRadius: 1,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -9,
    backgroundColor: colors.gold,
    borderRadius: 8,
    minWidth: 15,
    height: 15,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 9,
    color: '#15120E',
  },
});
