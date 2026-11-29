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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { BRAND_CONFIG } from '../config/brandConfig';
import { ProductCard } from '../components/ProductCard';
import { Footer } from '../components/Footer';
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
          <Text style={styles.heroEyebrow}>{BRAND_CONFIG.heroBanner.eyebrow}</Text>
          <Text style={styles.heroTitle}>{BRAND_CONFIG.heroBanner.title}</Text>
          <Text style={styles.heroSubtitle}>{BRAND_CONFIG.heroBanner.subtitle}</Text>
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

      {/* 2. "SHOP BY COLLECTION" HEADING */}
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
            onPress={() => onNavigateToCollection(item.handle, item.title)}
            activeOpacity={0.88}
          >
            <Image source={{ uri: item.imageUrl }} style={styles.gridImage} resizeMode="cover" />
            <View style={styles.gridOverlay}>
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
          <Ionicons
            name={BRAND_CONFIG.pills.gifts.icon as any}
            size={18}
            color={colors.goldLight}
          />
          <Text style={styles.pillText}>{BRAND_CONFIG.pills.gifts.title}</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.pillBtn}
          onPress={() =>
            onNavigateToCollection(BRAND_CONFIG.pills.deals.handle, 'Deals & Specials')
          }
          activeOpacity={0.85}
        >
          <Ionicons
            name={BRAND_CONFIG.pills.deals.icon as any}
            size={18}
            color={colors.goldLight}
          />
          <Text style={styles.pillText}>{BRAND_CONFIG.pills.deals.title}</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
        </TouchableOpacity>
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

      {/* 7. HERITAGE STORY SECTION */}
      <View style={styles.heritageSection}>
        <View style={styles.heritageHeader}>
          <Text style={styles.heritageHeadline}>
            {BRAND_CONFIG.heritageStory.headline}
          </Text>
          <Text style={styles.heritageCaption}>
            {BRAND_CONFIG.heritageStory.caption}
          </Text>
        </View>

        <Image
          source={{ uri: BRAND_CONFIG.heritageStory.imageUrl }}
          style={styles.heritageImage}
          resizeMode="cover"
        />

        <Text style={styles.heritageBody}>
          {BRAND_CONFIG.heritageStory.body}
        </Text>
      </View>

      {/* 8. GATHERING SECTION: Good drinks bring people together */}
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

      {/* 9. REAL STORE SHOWCASE */}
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

      {/* 10. REAL STORE BOTTOM FOOTER */}
      <Footer
        onNavigateToCollection={onNavigateToCollection}
        onNavigateToAll={() => onNavigateToCollection('wine', 'All Wine')}
        onNavigateToStory={() => onNavigateToCollection('wine', 'Wine')}
      />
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
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18, 14, 11, 0.45)',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: spacing.lg,
    paddingLeft: spacing.xl,
  },
  heroEyebrow: {
    fontSize: typography.fontSizes.xs,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 2,
    marginBottom: spacing.xs,
    textAlign: 'right',
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 2,
    textAlign: 'right',
    lineHeight: 34,
    textShadowColor: 'rgba(0,0,0,0.85)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  heroSubtitle: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    textAlign: 'right',
    marginTop: spacing.xs,
    maxWidth: 240,
  },
  heroDivider: {
    width: 80,
    height: 2,
    backgroundColor: colors.gold,
    marginVertical: spacing.md,
    alignSelf: 'flex-end',
  },
  heroCta: {
    backgroundColor: colors.gold,
    paddingVertical: 12,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
    elevation: 4,
  },
  heroCtaText: {
    fontSize: typography.fontSizes.sm,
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
    width: GRID_ITEM_WIDTH,
    height: 140,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: colors.border,
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18, 14, 11, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.sm,
  },
  gridTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 2,
    textAlign: 'center',
    textShadowColor: '#000',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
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
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
  },
  pillText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1.5,
  },
  heritageSection: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heritageHeader: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  heritageHeadline: {
    fontSize: typography.fontSizes.base,
    fontWeight: '900',
    color: colors.gold,
    letterSpacing: 1.5,
  },
  heritageCaption: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    fontStyle: 'italic',
    marginTop: 2,
  },
  heritageBody: {
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
    lineHeight: 20,
    textAlign: 'center',
    marginVertical: spacing.sm,
  },
  heritageImage: {
    width: '100%',
    height: 180,
    borderRadius: borderRadius.sm,
    marginVertical: spacing.sm,
  },
  storeLocationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.sm,
  },
  storeAddressTitle: {
    fontSize: typography.fontSizes.sm,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1,
  },
  storeAddressLine: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  storeHoursLine: {
    fontSize: typography.fontSizes.xs,
    color: colors.gold,
    marginTop: 2,
    fontWeight: '600',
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
    width: GRID_ITEM_WIDTH,
    marginBottom: spacing.xs,
  },
  gatheringCard: {
    marginTop: spacing.xl,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    position: 'relative',
    height: 180,
    borderWidth: 1,
    borderColor: colors.border,
  },
  gatheringImage: {
    width: '100%',
    height: '100%',
  },
  gatheringOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18, 14, 11, 0.65)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  gatheringHeadline: {
    fontSize: typography.fontSizes.base,
    fontWeight: '900',
    color: colors.goldLight,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  gatheringSub: {
    fontSize: typography.fontSizes.xs,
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
    borderWidth: 1,
    borderColor: colors.border,
  },
  storePhoto: {
    width: '100%',
    height: 200,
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
    fontSize: typography.fontSizes.lg,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1.5,
    marginTop: 2,
  },
  storeFeatureAddress: {
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
    marginTop: 4,
  },
  storeFeatureHours: {
    fontSize: typography.fontSizes.xs,
    color: colors.goldLight,
    marginTop: 4,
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
    fontWeight: '800',
    color: colors.textInverse,
    letterSpacing: 1,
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
    letterSpacing: 1,
  },
});
