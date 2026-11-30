import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { Product, ProductVariant } from '../types/shopify';
import { SizeSelectionModal } from '../components/SizeSelectionModal';
import { TrustBadges } from '../components/TrustBadges';
import { ProductCard } from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useProviderState } from '../context/ProviderContext';

interface ProductDetailsScreenProps {
  product: Product;
  onBack: () => void;
  onNavigateToCart: () => void;
  onSelectRecommended?: (product: Product) => void;
}

const { width } = Dimensions.get('window');

export const ProductDetailsScreen: React.FC<ProductDetailsScreenProps> = ({
  product,
  onBack,
  onNavigateToCart,
  onSelectRecommended,
}) => {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { activeProvider } = useProviderState();
  const [recommendations, setRecommendations] = useState<Product[]>([]);

  useEffect(() => {
    let isMounted = true;
    activeProvider.getProducts({ first: 8 }).then((res) => {
      if (isMounted && res?.products) {
        setRecommendations(res.products.filter((p) => p.id !== product.id).slice(0, 4));
      }
    });
    return () => {
      isMounted = false;
    };
  }, [product.id, activeProvider]);

  // Selected variant state
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    product.variants[0] || {
      id: 'var-default',
      title: '750 mL',
      price: { amount: '49.99', currencyCode: 'USD' },
      availableForSale: true,
      selectedOptions: [],
      bottleSize: '750 mL',
    }
  );

  const [quantity, setQuantity] = useState<number>(1);
  const [isSizeModalVisible, setIsSizeModalVisible] = useState<boolean>(false);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [addedMessage, setAddedMessage] = useState<boolean>(false);

  const wishlisted = isWishlisted(product.id);
  const isSoldOut =
    selectedVariant.availableForSale === false || product.availableForSale === false;
  const priceAmount = parseFloat(selectedVariant.price.amount).toFixed(2);
  // Extract size label: prefer explicit variant bottle size, or extract from product title if 'Default Title'
  const extractSizeFromTitle = (title: string): string | null => {
    const match = title.match(/\b(\d+(\.\d+)?\s*(ml|l|fl\s*oz))\b/i);
    return match ? match[0] : null;
  };

  const rawSize = selectedVariant.bottleSize || selectedVariant.title;
  const sizeLabel =
    rawSize && rawSize !== 'Default Title'
      ? rawSize
      : extractSizeFromTitle(product.title) || product.bottleSizes?.[0] || '750 mL';

  const mainImageUrl =
    selectedVariant.image?.url ||
    product.featuredImage?.url ||
    product.images[0]?.url ||
    'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0057900055-01.png?v=1795252972';

  const handleAddToCart = async () => {
    if (isSoldOut) return;
    setIsAdding(true);
    try {
      const variantWithCleanSize: ProductVariant = {
        ...selectedVariant,
        title: selectedVariant.title !== 'Default Title' ? selectedVariant.title : sizeLabel,
        bottleSize: sizeLabel,
      };
      await addToCart(variantWithCleanSize, product, quantity);
      setAddedMessage(true);
      setTimeout(() => setAddedMessage(false), 2000);
    } catch (e) {
      console.warn('Add to cart failed', e);
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (isSoldOut) return;
    const variantWithCleanSize: ProductVariant = {
      ...selectedVariant,
      title: selectedVariant.title !== 'Default Title' ? selectedVariant.title : sizeLabel,
      bottleSize: sizeLabel,
    };
    await addToCart(variantWithCleanSize, product, quantity);
    onNavigateToCart();
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Bottle Hero Image Showcase */}
        <View style={styles.imageShowcase}>
          <Image
            source={{ uri: mainImageUrl }}
            style={styles.heroBottleImage}
            resizeMode="contain"
          />
        </View>

        {/* 2. Product Information Panel */}
        <View style={styles.infoPanel}>
          {/* Breadcrumb & Vendor matching Shopify */}
          <View style={styles.breadcrumbRow}>
            <Text style={styles.breadcrumbLink}>Shop</Text>
            <Text style={styles.breadcrumbSep}>›</Text>
            <Text style={styles.breadcrumbCurrent}>{product.productType || 'Cellar'}</Text>
          </View>

          <Text style={styles.vendorLabel}>
            {(product.vendor || 'THE BOTTLE SHOP').toUpperCase()}
          </Text>

          {/* Title */}
          <Text style={styles.productTitle}>{product.title.toUpperCase()}</Text>

          {/* Price & Rating Row (Price left, Rating right per Section E - Phase 5) */}
          <View style={styles.priceRatingRow}>
            <View>
              <Text style={styles.priceValue}>${priceAmount}</Text>
              <Text style={styles.regionSubtitle}>
                {product.region || `${product.vendor} · ${product.productType || 'Fine Beverage'}`}
              </Text>
            </View>

            {product.rating && (
              <View style={styles.ratingBadgeContainer}>
                <Ionicons name="star" size={14} color={colors.ratingStar} />
                <Text style={styles.ratingScore}>{product.rating.formatted}</Text>
                {product.rating.reviewCount && (
                  <Text style={styles.ratingCount}>({product.rating.reviewCount})</Text>
                )}
              </View>
            )}
          </View>

          {/* Shopify Stock Status Indicator */}
          <View style={styles.stockStatusRow}>
            <View
              style={[
                styles.stockDot,
                isSoldOut ? styles.stockDotSoldOut : styles.stockDotInStock,
              ]}
            />
            <Text
              style={[
                styles.stockStatusText,
                isSoldOut ? styles.stockStatusTextSoldOut : styles.stockStatusTextInStock,
              ]}
            >
              {isSoldOut ? 'Sold out in store' : 'In stock · Ready for local pickup or shipping'}
            </Text>
          </View>

          {/* 3. Bottle Size Selector Dropdown Box */}
          <TouchableOpacity
            style={styles.sizePickerBox}
            onPress={() => setIsSizeModalVisible(true)}
            activeOpacity={0.8}
            accessibilityLabel={`Bottle size, currently ${sizeLabel}. Tap to change.`}
          >
            <Text style={styles.sizePickerText}>{sizeLabel}</Text>
            <Ionicons name="chevron-down" size={18} color={colors.textPrimary} />
          </TouchableOpacity>

          {/* 4. Tasting Notes Card */}
          {product.tastingNotes && (
            <View style={styles.tastingNotesCard}>
              <View style={styles.glassIconContainer}>
                <Ionicons name="wine-outline" size={26} color={colors.gold} />
              </View>
              <View style={styles.tastingNotesContent}>
                <Text style={styles.tastingNotesHeading}>TASTING NOTES</Text>
                <Text style={styles.tastingNotesBody}>{product.tastingNotes}</Text>
              </View>
            </View>
          )}

          {/* Description */}
          {product.description && (
            <View style={styles.descriptionSection}>
              <Text style={styles.sectionTitle}>ABOUT THIS BOTTLE</Text>
              <Text style={styles.descriptionBody}>{product.description}</Text>
            </View>
          )}

          {/* Trust Badges: Free Shipping, Secure Payment, Premium Packaging */}
          <TrustBadges />

          {/* Quantity and Actions Bar */}
          {!isSoldOut && (
            <View style={styles.quantityRow}>
              <Text style={styles.quantityLabel}>Quantity</Text>
              <View style={styles.stepperContainer}>
                <TouchableOpacity
                  style={styles.stepperBtn}
                  onPress={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Ionicons name="remove" size={16} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.quantityNumber}>{quantity}</Text>
                <TouchableOpacity
                  style={styles.stepperBtn}
                  onPress={() => setQuantity(quantity + 1)}
                >
                  <Ionicons name="add" size={16} color={colors.textPrimary} />
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Action Buttons: Add to Cart + Wishlist Heart */}
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[
                styles.addToCartBtn,
                isSoldOut && styles.soldOutBtn,
                addedMessage && styles.addedBtn,
              ]}
              onPress={handleAddToCart}
              disabled={isAdding || isSoldOut}
              activeOpacity={0.85}
            >
              <Text style={[styles.addToCartText, isSoldOut && styles.soldOutBtnText]}>
                {isSoldOut ? 'SOLD OUT' : addedMessage ? '✓ ADDED TO CART' : 'Add to cart'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.heartBtn, wishlisted && styles.heartBtnActive]}
              onPress={() => toggleWishlist(product)}
              activeOpacity={0.8}
              accessibilityLabel="Save to wishlist"
            >
              <Ionicons
                name={wishlisted ? 'heart' : 'heart-outline'}
                size={24}
                color={wishlisted ? colors.gold : colors.textPrimary}
              />
            </TouchableOpacity>
          </View>

          {/* Buy Now Button (Only available when in stock) */}
          {!isSoldOut && (
            <TouchableOpacity
              style={styles.buyNowBtn}
              onPress={handleBuyNow}
              activeOpacity={0.85}
            >
              <Text style={styles.buyNowText}>BUY NOW</Text>
            </TouchableOpacity>
          )}

          {isSoldOut && (
            <View style={styles.soldOutNoticeCard}>
              <Ionicons name="information-circle-outline" size={20} color="#D4A373" />
              <Text style={styles.soldOutNoticeText}>
                This bottle is currently out of stock in our Shopify store inventory. Please check back soon or browse our other cellar selections.
              </Text>
            </View>
          )}

          {/* Recommended Products: One more good pour */}
          {recommendations.length > 0 && (
            <View style={styles.recommendationsSection}>
              <View style={styles.recHeaderBox}>
                <Text style={styles.recEyebrow}>ONE MORE GOOD POUR</Text>
                <Text style={styles.recTitle}>YOU MAY ALSO LIKE</Text>
              </View>

              <View style={styles.recGrid}>
                {recommendations.map((rec) => (
                  <View key={rec.id} style={styles.recCol}>
                    <ProductCard
                      product={rec}
                      onPress={() => onSelectRecommended?.(rec)}
                    />
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* Bottle Size Selection Modal */}
      <SizeSelectionModal
        visible={isSizeModalVisible}
        onClose={() => setIsSizeModalVisible(false)}
        productTitle={product.title}
        variants={product.variants}
        selectedVariantId={selectedVariant.id}
        onSelectVariant={(v) => setSelectedVariant(v)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topBarTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  iconBtn: {
    padding: spacing.xs,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.hero,
  },
  imageShowcase: {
    width: '100%',
    height: 340,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  heroBottleImage: {
    width: '100%',
    height: '100%',
  },
  infoPanel: {
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  productTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 22,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1.2,
    lineHeight: 28,
  },
  priceRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  priceValue: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.gold,
  },
  regionSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  ratingBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ratingScore: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  ratingCount: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  sizePickerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  sizePickerText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  tastingNotesCard: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.goldDark,
    padding: spacing.md,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  glassIconContainer: {
    marginRight: spacing.md,
  },
  tastingNotesContent: {
    flex: 1,
  },
  tastingNotesHeading: {
    fontSize: 11,
    fontWeight: '900',
    color: colors.gold,
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  tastingNotesBody: {
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 18,
  },
  descriptionSection: {
    marginVertical: spacing.sm,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textSecondary,
    letterSpacing: 1,
    marginBottom: 4,
  },
  descriptionBody: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: spacing.md,
  },
  quantityLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepperBtn: {
    padding: spacing.sm,
  },
  quantityNumber: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    paddingHorizontal: spacing.md,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  addToCartBtn: {
    flex: 1,
    backgroundColor: colors.gold,
    paddingVertical: 14,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addedBtn: {
    backgroundColor: colors.success,
  },
  addToCartText: {
    fontSize: typography.fontSizes.base,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 0.5,
  },
  heartBtn: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartBtnActive: {
    borderColor: colors.gold,
  },
  buyNowBtn: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.gold,
    paddingVertical: 12,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  buyNowText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1.5,
  },
  stockStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    marginBottom: 4,
  },
  stockDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stockDotInStock: {
    backgroundColor: '#48BB78',
  },
  stockDotSoldOut: {
    backgroundColor: '#E53E3E',
  },
  stockStatusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  stockStatusTextInStock: {
    color: '#48BB78',
  },
  stockStatusTextSoldOut: {
    color: '#E53E3E',
  },
  soldOutBtn: {
    backgroundColor: '#2D231B',
    borderWidth: 1,
    borderColor: '#4A3B2E',
  },
  soldOutBtnText: {
    color: '#8C7765',
    letterSpacing: 1.2,
  },
  soldOutNoticeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(212, 163, 115, 0.12)',
    padding: spacing.md,
    borderRadius: borderRadius.sm,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(212, 163, 115, 0.25)',
  },
  soldOutNoticeText: {
    flex: 1,
    fontSize: 12,
    color: '#D4A373',
    lineHeight: 18,
  },
  breadcrumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  breadcrumbLink: {
    fontSize: 11,
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  breadcrumbSep: {
    fontSize: 11,
    color: colors.textMuted,
  },
  breadcrumbCurrent: {
    fontSize: 11,
    color: colors.gold,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  vendorLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  recommendationsSection: {
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  recHeaderBox: {
    marginBottom: spacing.md,
  },
  recEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 1.5,
  },
  recTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1.5,
    marginTop: 2,
  },
  recGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  recCol: {
    width: '48%',
    marginBottom: spacing.sm,
  },
});
