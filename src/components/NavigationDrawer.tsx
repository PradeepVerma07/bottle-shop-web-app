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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { typography } from '../theme/tokens';
import { BRAND_CONFIG } from '../config/brandConfig';
import { useCart } from '../context/CartContext';

interface NavigationDrawerProps {
  visible: boolean;
  onClose: () => void;
  onNavigateToCollection: (handle: string, title?: string) => void;
  onNavigateToAccount: () => void;
  onNavigateToWishlist: () => void;
  onNavigateToCart: () => void;
  onNavigateToAll: () => void;
  onNavigateToSearch?: () => void;
  onNavigateToStory?: () => void;
}

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  visible,
  onClose,
  onNavigateToCollection,
  onNavigateToAccount,
  onNavigateToCart,
  onNavigateToAll,
  onNavigateToSearch,
  onNavigateToStory,
}) => {
  const { itemCount } = useCart();
  const insets = useSafeAreaInsets();

  // Exact 7 links from Shopify #BottleMobileMenu
  const navItems = [
    { title: 'WINE', handle: 'wine', label: 'Wine', icon: 'wine-outline' },
    { title: 'SPIRITS', handle: 'spirits', label: 'Spirits', icon: 'flask-outline' },
    { title: 'BEER', handle: 'beer', label: 'Beer', icon: 'beer-outline' },
    { title: 'READY TO DRINK', handle: 'ready-to-drink', label: 'Ready to drink', icon: 'pint-outline' },
    { title: 'GIFTS', handle: 'gifts', label: 'Gifts', icon: 'gift-outline' },
    { title: 'DEALS', handle: 'deals', label: 'Deals', icon: 'pricetag-outline' },
    { title: 'ABOUT', handle: 'story', label: 'About', icon: 'people-outline', isStory: true },
  ];

  const handleCall = () => {
    Linking.openURL('tel:+14133842154').catch((err) =>
      console.warn('Cannot open phone dialer', err)
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        {/* Left-docked Drawer Pane matching .bs-mobile-menu__drawer 1:1 */}
        <View
          style={[
            styles.drawerPane,
            {
              paddingTop: Math.max(insets.top + 10, 18),
              paddingBottom: Math.max(insets.bottom + 14, 22),
            },
          ]}
        >
          <Image
            source={{ uri: BRAND_CONFIG.mobileMenuBgUrl }}
            style={styles.drawerBgImage}
            resizeMode="cover"
          />
          <View style={styles.drawerBgShade} />

          <ScrollView
            style={styles.scrollList}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Header: Circular Seal Logo on left + X Close on right */}
            <View style={styles.headerRow}>
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  onNavigateToStory?.();
                }}
                style={styles.logoCircle}
                activeOpacity={0.85}
              >
                <Image
                  source={{ uri: BRAND_CONFIG.logoUrl }}
                  style={styles.drawerLogo}
                  resizeMode="cover"
                />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={onClose}
                style={styles.closeBtn}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                accessibilityLabel="Close menu"
              >
                <Ionicons name="close" size={24} color="#F4EBD9" />
              </TouchableOpacity>
            </View>

            {/* Rounded Pill Search Field (.bs-mobile-menu__search-field) */}
            <TouchableOpacity
              style={styles.searchPill}
              onPress={() => {
                onClose();
                onNavigateToSearch?.();
              }}
              activeOpacity={0.85}
            >
              <Ionicons name="search-outline" size={18} color="#CAA161" />
              <Text style={styles.searchPlaceholder}>Search products...</Text>
            </TouchableOpacity>

            {/* Navigation List (.bs-mobile-menu__list) */}
            <View style={styles.menuList}>
              {navItems.map((c) => (
                <TouchableOpacity
                  key={c.handle}
                  style={styles.menuItem}
                  onPress={() => {
                    onClose();
                    if (c.isStory) {
                      onNavigateToStory?.();
                    } else {
                      onNavigateToCollection(c.handle, c.label);
                    }
                  }}
                  activeOpacity={0.7}
                >
                  <View style={styles.menuIconWrap}>
                    <Ionicons name={c.icon as any} size={21} color="#CAA161" />
                  </View>
                  <Text style={styles.menuItemTitle}>{c.title}</Text>
                  <Ionicons name="chevron-forward" size={16} color="rgba(202, 161, 97, 0.85)" />
                </TouchableOpacity>
              ))}
            </View>

            {/* Quick Actions (.bs-mobile-menu__actions): My Account | Cart (0) */}
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.actionLink}
                onPress={() => {
                  onClose();
                  onNavigateToAccount();
                }}
                activeOpacity={0.75}
              >
                <Ionicons name="person-outline" size={18} color="#CAA161" />
                <Text style={styles.actionLinkText}>My Account</Text>
              </TouchableOpacity>

              <View style={styles.actionDivider} />

              <TouchableOpacity
                style={styles.actionLink}
                onPress={() => {
                  onClose();
                  onNavigateToCart();
                }}
                activeOpacity={0.75}
              >
                <Ionicons name="bag-outline" size={18} color="#CAA161" />
                <Text style={styles.actionLinkText}>Cart ({itemCount})</Text>
              </TouchableOpacity>
            </View>

            {/* Store Info (.bs-mobile-menu__store) */}
            <View style={styles.storeBlock}>
              <View style={styles.storeItem}>
                <Ionicons name="location-outline" size={18} color="#CAA161" style={styles.storeIcon} />
                <View>
                  <Text style={styles.storeHeading}>OUR STORE</Text>
                  <Text style={styles.storeText}>923 Shaker Road,{'\n'}Longmeadow, MA 01106</Text>
                </View>
              </View>

              <View style={styles.storeItem}>
                <Ionicons name="time-outline" size={18} color="#CAA161" style={styles.storeIcon} />
                <Text style={styles.storeText}>Mon – Sat: 9AM – 9PM{'\n'}Sun: 10AM – 6PM</Text>
              </View>

              <TouchableOpacity style={styles.storeItem} onPress={handleCall} activeOpacity={0.75}>
                <Ionicons name="call-outline" size={18} color="#CAA161" style={styles.storeIcon} />
                <Text style={styles.storeText}>+1 (413) 384-2154</Text>
              </TouchableOpacity>
            </View>

            {/* Full-Width Gold CTA (.bs-mobile-menu__cta) */}
            <TouchableOpacity
              style={styles.shopAllCta}
              onPress={() => {
                onClose();
                onNavigateToAll();
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.shopAllCtaText}>SHOP ALL PRODUCTS</Text>
              <Ionicons name="arrow-forward" size={17} color="#15110D" />
            </TouchableOpacity>

            {/* Legal Footer (.bs-mobile-menu__footer) */}
            <View style={styles.footerLegalRow}>
              <View style={styles.legalLine} />
              <Text style={styles.legalText}>Please enjoy responsibly. 21+ Only.</Text>
              <View style={styles.legalLine} />
            </View>
          </ScrollView>
        </View>

        {/* Right Backdrop */}
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
  },
  backdrop: {
    flex: 1,
  },
  drawerPane: {
    width: 340,
    maxWidth: '88%',
    backgroundColor: '#120E0A',
    position: 'relative',
    overflow: 'hidden',
    paddingHorizontal: 20,
  },
  drawerBgImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    opacity: 0.45,
  },
  drawerBgShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18, 14, 10, 0.55)',
  },
  scrollList: {
    flex: 1,
    zIndex: 2,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(214, 173, 116, 0.35)',
    overflow: 'hidden',
    backgroundColor: '#15120E',
  },
  drawerLogo: {
    width: '100%',
    height: '100%',
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(214, 173, 116, 0.38)',
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginTop: 6,
    marginBottom: 14,
  },
  searchPlaceholder: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 13.5,
    color: 'rgba(244, 235, 217, 0.65)',
  },
  menuList: {
    marginBottom: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(214, 173, 116, 0.22)',
  },
  menuIconWrap: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuItemTitle: {
    flex: 1,
    marginLeft: 12,
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 14,
    color: '#F4EBD9',
    letterSpacing: 0.9,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(214, 173, 116, 0.22)',
    marginBottom: 18,
  },
  actionLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionLinkText: {
    fontFamily: typography.fontFamilyBodyMedium,
    fontSize: 13.5,
    color: '#F4EBD9',
  },
  actionDivider: {
    width: 1,
    height: 18,
    backgroundColor: 'rgba(214, 173, 116, 0.35)',
  },
  storeBlock: {
    gap: 12,
    marginBottom: 20,
  },
  storeItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  storeIcon: {
    marginTop: 2,
  },
  storeHeading: {
    fontFamily: typography.fontFamilyBodyExtraBold,
    fontSize: 12.5,
    letterSpacing: 1,
    color: '#CAA161',
    marginBottom: 3,
  },
  storeText: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 12.5,
    lineHeight: 18,
    color: '#E5DED3',
  },
  shopAllCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    paddingVertical: 13,
    paddingHorizontal: 18,
    backgroundColor: '#D6AD74',
    borderRadius: 6,
    marginBottom: 18,
  },
  shopAllCtaText: {
    fontFamily: typography.fontFamilyBodyExtraBold,
    fontSize: 13,
    letterSpacing: 1,
    color: '#15110D',
  },
  footerLegalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 'auto',
    paddingTop: 6,
  },
  legalLine: {
    width: 22,
    height: 1,
    backgroundColor: 'rgba(202, 161, 97, 0.4)',
  },
  legalText: {
    fontFamily: typography.fontFamilySerif,
    fontStyle: 'italic',
    fontSize: 11.5,
    color: '#CAA161',
  },
});
