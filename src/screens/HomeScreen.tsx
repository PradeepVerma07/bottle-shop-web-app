import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Linking,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { BRAND_CONFIG } from '../config/brandConfig';
import { ProductCard } from '../components/ProductCard';
import { Product } from '../types/shopify';
import { useProviderState } from '../context/ProviderContext';

interface HomeScreenProps {
  onNavigateToCollection: (handle: string, title?: string) => void;
  onSelectProduct: (product: Product) => void;
}

const { width } = Dimensions.get('window');
const GRID_ITEM_WIDTH = (width - spacing.md * 2 - spacing.md) / 2;

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigateToCollection,
  onSelectProduct,
}) => {
  const { activeProvider } = useProviderState();
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [newsletterEmail, setNewsletterEmail] = useState<string>('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState<boolean>(false);

  const handleNewsletterSubscribe = () => {
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address to join our cellar list.');
      return;
    }
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
    setTimeout(() => setNewsletterSubscribed(false), 5000);
  };

  useEffect(() => {
    let isMounted = true;
    const fetchHomeCatalog = async () => {
      try {
        const response = await activeProvider.getProducts({ first: 16 });
        if (isMounted && response?.products?.length > 0) {
          // Top 4 as New Arrivals, next 4 as Featured Cellar
          setNewArrivals(response.products.slice(0, 4));
          setFeaturedProducts(response.products.slice(4, 8));
        }
      } catch (err) {
        console.warn('Failed to load home products from Shopify Storefront', err);
      } finally {
        if (isMounted) setLoadingProducts(false);
      }
    };

    fetchHomeCatalog();
    return () => {
      isMounted = false;
    };
  }, [activeProvider]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. HERO BANNER */}
      <View style={styles.heroCard}>
        <Image
          source={{ uri: BRAND_CONFIG.heroBanner.imageUrl }}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <View style={styles.heroOverlay}>
          <Text style={styles.heroEyebrow}>THIS MONTH'S FEATURED BOTTLE</Text>
          <Text style={styles.heroTitle}>
            {"BLANTON'S\nSINGLE\nBARREL"}
          </Text>
          <Text style={styles.heroSub}>Bold Heritage. Exceptional Taste. · Kentucky, USA</Text>
          <View style={styles.heroDivider} />

          <TouchableOpacity
            style={styles.heroCta}
            onPress={() =>
              onNavigateToCollection(
                BRAND_CONFIG.heroBanner.categoryTarget,
                'Spirits'
              )
            }
            activeOpacity={0.85}
          >
            <Text style={styles.heroCtaText}>{BRAND_CONFIG.heroBanner.ctaText}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. "EXPLORE OUR COLLECTION" HEADING */}
      <View style={styles.headingRow}>
        <View style={styles.headingLine} />
        <Text style={styles.sectionHeading}>EXPLORE OUR COLLECTION</Text>
        <View style={styles.headingLine} />
      </View>

      {/* 3. 2x2 COLLECTION GRID (Real store imagery) */}
      <View style={styles.collectionGrid}>
        {BRAND_CONFIG.collectionGrid.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.gridItem}
            onPress={() => onNavigateToCollection(item.handle, item.title.replace('\n', ' '))}
            activeOpacity={0.88}
          >
            <View style={styles.gridImageCol}>
              <Image source={{ uri: item.imageUrl }} style={styles.gridImage} resizeMode="contain" />
            </View>
            <View style={styles.gridTitleCol}>
              <Text style={styles.gridTitle}>{item.title}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* 4. PILL BUTTONS: GIFTS & DEALS */}
      <View style={styles.pillsRow}>
        <TouchableOpacity
          style={styles.pillBtn}
          onPress={() =>
            onNavigateToCollection(BRAND_CONFIG.pills.gifts.handle, 'Gifts & Baskets')
          }
          activeOpacity={0.85}
        >
          <View style={styles.pillLeft}>
            <Ionicons
              name={BRAND_CONFIG.pills.gifts.icon as any}
              size={18}
              color={colors.goldLight}
            />
            <Text style={styles.pillText}>{BRAND_CONFIG.pills.gifts.title}</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.pillBtn}
          onPress={() =>
            onNavigateToCollection(BRAND_CONFIG.pills.deals.handle, 'Deals & Specials')
          }
          activeOpacity={0.85}
        >
          <View style={styles.pillLeft}>
            <Ionicons
              name={BRAND_CONFIG.pills.deals.icon as any}
              size={18}
              color={colors.goldLight}
            />
            <Text style={styles.pillText}>{BRAND_CONFIG.pills.deals.title}</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* 3. OUR STORY SECTION (bs-story from live Shopify store theme) */}
      <View style={styles.heritageCard}>
        <View style={styles.headingRow}>
          <View style={styles.headingLine} />
          <Text style={styles.sectionHeading}>OUR STORY</Text>
          <View style={styles.headingLine} />
        </View>

        <Image
          source={{ uri: BRAND_CONFIG.heritageStory.imageUrl }}
          style={styles.heritageImage}
          resizeMode="cover"
        />

        <View style={styles.heritageContent}>
          <Text style={styles.heritageHeadline}>
            {BRAND_CONFIG.heritageStory.headline}
          </Text>
          <Text style={styles.heritageCaption}>
            {BRAND_CONFIG.heritageStory.caption}
          </Text>
          <Text style={styles.heritageBody}>
            {BRAND_CONFIG.heritageStory.body}
          </Text>
        </View>
      </View>

      {/* 4. GATHERING SECTION (bs-gathering from live Shopify store theme) */}
      <View style={styles.gatheringCard}>
        <Image
          source={{
            uri: 'https://eazf8k-q9.myshopify.com/cdn/shop/t/2/assets/bs-gathering.png?v=21997490975334755551795086168',
          }}
          style={styles.gatheringImage}
          resizeMode="cover"
        />
        <View style={styles.gatheringOverlay}>
          <Text style={styles.gatheringHeadline}>GOOD DRINKS BRING PEOPLE TOGETHER.</Text>
          <Text style={styles.gatheringSub}>
            Cold craft brews, vintage cellar reserves, and rare small-batch spirits.
          </Text>
        </View>
      </View>

      {/* 5. REAL SHOPIFY "NEW ARRIVALS" SECTION */}
      <View style={styles.headingRow}>
        <View style={styles.headingLine} />
        <Text style={styles.sectionHeading}>NEW ARRIVALS</Text>
        <View style={styles.headingLine} />
      </View>

      {loadingProducts ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="small" color={colors.gold} />
          <Text style={styles.loadingText}>Loading fresh arrivals from cellar...</Text>
        </View>
      ) : newArrivals.length > 0 ? (
        <View style={styles.productsGrid}>
          {newArrivals.map((product) => (
            <View key={product.id} style={styles.productCol}>
              <ProductCard
                product={product}
                onPress={() => onSelectProduct(product)}
              />
            </View>
          ))}
        </View>
      ) : null}

      {/* 6. REAL SHOPIFY "FEATURED CELLAR PICKS" SECTION */}
      {featuredProducts.length > 0 && (
        <>
          <View style={styles.headingRow}>
            <View style={styles.headingLine} />
            <Text style={styles.sectionHeading}>FEATURED CELLAR PICKS</Text>
            <View style={styles.headingLine} />
          </View>

          <View style={styles.productsGrid}>
            {featuredProducts.map((product) => (
              <View key={product.id} style={styles.productCol}>
                <ProductCard
                  product={product}
                  onPress={() => onSelectProduct(product)}
                />
              </View>
            ))}
          </View>
        </>
      )}

      {/* 7. VISIT OUR CELLAR / STORE SHOWCASE (bs-store from live Shopify store theme) */}
      <View style={styles.storeFeatureCard}>
        <Image
          source={{
            uri: 'https://eazf8k-q9.myshopify.com/cdn/shop/t/2/assets/bs-store.png?v=149653049372403487461795086171',
          }}
          style={styles.storePhoto}
          resizeMode="cover"
        />
        <View style={styles.storeFeatureContent}>
          <Text style={styles.storeFeatureEyebrow}>VISIT OUR CELLAR</Text>
          <Text style={styles.storeFeatureTitle}>THE BOTTLE SHOP</Text>
          <Text style={styles.storeFeatureAddress}>923 Shaker Road, Longmeadow, MA 01106</Text>
          <Text style={styles.storeFeatureHours}>Mon–Sat: 9:00 AM – 9:00 PM · Sun: 10:00 AM – 6:00 PM</Text>

          <View style={styles.storeBtnRow}>
            <TouchableOpacity
              style={styles.storePrimaryBtn}
              onPress={() => Linking.openURL('tel:+14133842154')}
              activeOpacity={0.8}
            >
              <Ionicons name="call" size={16} color={colors.textInverse} />
              <Text style={styles.storePrimaryBtnText}>CALL (413) 384-2154</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.storeSecondaryBtn}
              onPress={() => {
                const q = encodeURIComponent('The Bottle Shop, 923 Shaker Road, Longmeadow, MA 01106');
                Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${q}`);
              }}
              activeOpacity={0.8}
            >
              <Ionicons name="navigate-outline" size={16} color={colors.gold} />
              <Text style={styles.storeSecondaryBtnText}>GET DIRECTIONS</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 8. NEWSLETTER CARD: STAY IN THE POUR (bs-newsletter from live Shopify store theme) */}
      <View style={styles.newsletterCard}>
        <Text style={styles.newsletterEyebrow}>JOIN OUR CELLAR LIST</Text>
        <Text style={styles.newsletterTitle}>STAY IN THE POUR</Text>
        <Text style={styles.newsletterSubtitle}>
          Get the latest rare releases, special offers and local Pioneer Valley tasting events.
        </Text>

        {newsletterSubscribed ? (
          <View style={styles.subscribedBox}>
            <Ionicons name="checkmark-circle" size={20} color={colors.gold} />
            <Text style={styles.subscribedText}>You're on the cellar list! Welcome to The Bottle Shop.</Text>
          </View>
        ) : (
          <View style={styles.newsletterInputRow}>
            <TextInput
              style={styles.emailInput}
              placeholder="Enter your email address"
              placeholderTextColor={colors.textMuted}
              value={newsletterEmail}
              onChangeText={setNewsletterEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              style={styles.subscribeBtn}
              onPress={handleNewsletterSubscribe}
              activeOpacity={0.85}
            >
              <Text style={styles.subscribeBtnText}>JOIN</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* 9. APP BOTTOM BRANDING */}
      <View style={styles.appFooter}>
        <View style={styles.footerStarRow}>
          <View style={styles.starLine} />
          <Text style={styles.footerStar}>★</Text>
          <View style={styles.starLine} />
        </View>
        <Text style={styles.footerStoreTitle}>THE BOTTLE SHOP</Text>
        <Text style={styles.footerStoreAddress}>923 Shaker Road, Longmeadow, MA 01106</Text>
        <Text style={styles.footerStoreHours}>Mon–Sat: 9:00 AM – 9:00 PM · Sun: 10:00 AM – 6:00 PM</Text>
        <TouchableOpacity onPress={() => Linking.openURL('tel:+14133842154')}>
          <Text style={styles.footerStorePhone}>Call: (413) 384-2154</Text>
        </TouchableOpacity>
        <Text style={styles.footerCompliance}>• Please Drink Responsibly · 21+ Only •</Text>
        <Text style={styles.footerMotto}>Support Local. Drink Better.</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  heroCard: {
    width: '100%',
    height: 380,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1.5,
    borderColor: '#3D2F24',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18, 14, 11, 0.35)',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: spacing.lg,
  },
  heroEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  heroTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 26,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 2,
    textAlign: 'right',
    lineHeight: 32,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  heroSub: {
    fontSize: 11,
    color: '#D4A373',
    textAlign: 'right',
    marginTop: 4,
    maxWidth: 180,
  },
  heroDivider: {
    width: 65,
    height: 2,
    backgroundColor: colors.gold,
    marginVertical: spacing.md,
  },
  heroCta: {
    backgroundColor: colors.gold,
    paddingVertical: 10,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.pill,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
    elevation: 4,
  },
  heroCtaText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1.2,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.lg,
    justifyContent: 'center',
  },
  headingLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.goldMuted,
  },
  sectionHeading: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: typography.fontSizes.md,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 2,
    marginHorizontal: spacing.md,
    textAlign: 'center',
  },
  collectionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
    height: 100,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: '#3D2F24',
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.xs,
    overflow: 'hidden',
  },
  gridImageCol: {
    width: '45%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridImage: {
    width: '100%',
    height: '85%',
  },
  gridTitleCol: {
    flex: 1,
    paddingLeft: 4,
    justifyContent: 'center',
  },
  gridTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1.5,
    lineHeight: 18,
  },
  pillsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  pillBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.pill,
    borderWidth: 1.5,
    borderColor: '#3D2F24',
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
  },
  pillLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pillText: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 13,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1.5,
  },
  loadingBox: {
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  productCol: {
    width: '48%',
    marginBottom: spacing.xs,
  },
  heritageCard: {
    marginTop: spacing.xl,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: '#3D2F24',
    overflow: 'hidden',
    paddingBottom: spacing.md,
  },
  heritageImage: {
    width: '100%',
    height: 190,
  },
  heritageContent: {
    padding: spacing.md,
    alignItems: 'center',
  },
  heritageHeadline: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 16,
    fontWeight: '900',
    color: colors.gold,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  heritageCaption: {
    fontSize: 12,
    color: colors.textSecondary,
    fontStyle: 'italic',
    marginTop: 4,
    textAlign: 'center',
  },
  heritageBody: {
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  gatheringCard: {
    marginTop: spacing.xl,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    position: 'relative',
    height: 190,
    borderWidth: 1.5,
    borderColor: '#3D2F24',
  },
  gatheringImage: {
    width: '100%',
    height: '100%',
  },
  gatheringOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18, 14, 11, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  gatheringHeadline: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 16,
    fontWeight: '900',
    color: colors.goldLight,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  gatheringSub: {
    fontSize: 12,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: spacing.xs,
    lineHeight: 18,
  },
  storeFeatureCard: {
    marginTop: spacing.xl,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#3D2F24',
  },
  storePhoto: {
    width: '100%',
    height: 190,
  },
  storeFeatureContent: {
    padding: spacing.md,
  },
  storeFeatureEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 2,
  },
  storeFeatureTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1.5,
    marginTop: 2,
  },
  storeFeatureAddress: {
    fontSize: 13,
    color: colors.textPrimary,
    marginTop: 4,
  },
  storeFeatureHours: {
    fontSize: 12,
    color: colors.goldLight,
    marginTop: 3,
    fontWeight: '600',
  },
  storeBtnRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  storePrimaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gold,
    paddingVertical: 10,
    borderRadius: borderRadius.sm,
    gap: 6,
  },
  storePrimaryBtnText: {
    fontSize: 11,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 0.8,
  },
  storeSecondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    paddingVertical: 10,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.goldMuted,
    gap: 6,
  },
  storeSecondaryBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 0.8,
  },
  newsletterCard: {
    marginTop: spacing.xl,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: '#3D2F24',
    padding: spacing.lg,
    alignItems: 'center',
  },
  newsletterEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 2,
    marginBottom: 4,
  },
  newsletterTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  newsletterSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 17,
  },
  subscribedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(197, 155, 81, 0.12)',
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: borderRadius.sm,
    marginTop: spacing.md,
  },
  subscribedText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.goldLight,
  },
  newsletterInputRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    width: '100%',
  },
  emailInput: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 13,
    color: colors.textPrimary,
  },
  subscribeBtn: {
    backgroundColor: colors.gold,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subscribeBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1,
  },
  appFooter: {
    marginTop: spacing.xxl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: 'center',
  },
  footerStarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '60%',
    marginBottom: spacing.md,
  },
  starLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.goldMuted,
  },
  footerStar: {
    fontSize: 14,
    color: colors.gold,
    marginHorizontal: spacing.sm,
  },
  footerStoreTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1.5,
  },
  footerStoreAddress: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  footerStoreHours: {
    fontSize: 12,
    color: colors.goldLight,
    marginTop: 2,
    fontWeight: '500',
  },
  footerStorePhone: {
    fontSize: 12,
    color: colors.gold,
    marginTop: 4,
    fontWeight: '700',
  },
  footerCompliance: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
  footerMotto: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 13,
    color: colors.gold,
    marginTop: 4,
    fontStyle: 'italic',
  },
});
