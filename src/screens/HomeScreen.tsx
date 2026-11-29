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
          <Text style={styles.heroTitle}>
            {"BLANTON'S\nSINGLE\nBARREL"}
          </Text>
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
        <Text style={styles.sectionHeading}>SHOP BY COLLECTION</Text>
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

      {/* 7. APP BOTTOM BRANDING */}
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
    width: GRID_ITEM_WIDTH,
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
    height: '100%',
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
    width: GRID_ITEM_WIDTH,
    marginBottom: spacing.xs,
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
