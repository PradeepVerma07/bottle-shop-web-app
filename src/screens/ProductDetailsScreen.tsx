import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../theme/tokens';
import { Product, ProductVariant } from '../types/shopify';
import { TrustBadges } from '../components/TrustBadges';
import { ProductCard } from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useProviderState } from '../context/ProviderContext';
import { ENV } from '../config/env';

interface ProductDetailsScreenProps {
  product: Product;
  onBack: () => void;
  onNavigateToCart: () => void;
  onSelectRecommended?: (product: Product) => void;
  onNavigateToCollection?: (handle: string, title?: string) => void;
}

export const ProductDetailsScreen: React.FC<ProductDetailsScreenProps> = ({
  product,
  onNavigateToCart,
  onSelectRecommended,
}) => {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { activeProvider } = useProviderState();
  const scrollRef = useRef<ScrollView>(null);
  const recScrollRef = useRef<ScrollView>(null);
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    product.variants[0] || {
      id: 'var-default',
      title: '750 mL',
      price: { amount: '0.00', currencyCode: 'USD' },
      availableForSale: false,
      selectedOptions: [],
      bottleSize: '750 mL',
    }
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [addedMessage, setAddedMessage] = useState<boolean>(false);

  // Reset state & scroll to the top of the product / Add-to-Cart page when switching products
  useEffect(() => {
    setSelectedVariant(
      product.variants[0] || {
        id: 'var-default',
        title: '750 mL',
        price: { amount: '0.00', currencyCode: 'USD' },
        availableForSale: false,
        selectedOptions: [],
        bottleSize: '750 mL',
      }
    );
    setActiveImageIndex(0);
    setQuantity(1);
    setAddedMessage(false);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    recScrollRef.current?.scrollTo({ x: 0, animated: false });
  }, [product.id]);

  useEffect(() => {
    let isMounted = true;
    activeProvider
      .getProducts({ first: 20 })
      .then((res) => {
        if (!isMounted || !res?.products) return;
        const candidates = res.products.filter((p) => p.id !== product.id);
        const typeKey = (product.productType || '').toLowerCase();
        const sameType = typeKey
          ? candidates.filter((p) => (p.productType || '').toLowerCase() === typeKey)
          : [];
        const rest = typeKey
          ? candidates.filter((p) => (p.productType || '').toLowerCase() !== typeKey)
          : candidates;
        setRecommendations([...sameType, ...rest].slice(0, 6));
      })
      .catch(() => {
        if (isMounted) setRecommendations([]);
      });
    return () => {
      isMounted = false;
    };
  }, [product.id, product.productType, activeProvider]);

  const wishlisted = isWishlisted(product.id);
  const isSoldOut =
    selectedVariant.availableForSale === false || product.availableForSale === false;
  const priceAmount = parseFloat(selectedVariant.price.amount || '0').toFixed(2);
  const compareAmount = selectedVariant.compareAtPrice?.amount;
  const isSale = Boolean(
    compareAmount && parseFloat(compareAmount) > parseFloat(selectedVariant.price.amount || '0')
  );

  const extractSizeFromTitle = (title: string): string | null => {
    const match = title.match(/\b(\d+(\.\d+)?\s*(ml|l|fl\s*oz))\b/i);
    return match ? match[0] : null;
  };

  const getVariantLabel = (v: ProductVariant): string => {
    const raw = v.bottleSize || v.title;
    if (raw && raw !== 'Default Title') return raw;
    return extractSizeFromTitle(product.title) || product.bottleSizes?.[0] || '750 mL';
  };

  const sizeLabel = getVariantLabel(selectedVariant);

  const galleryImages =
    product.images && product.images.length > 0
      ? product.images
      : product.featuredImage
      ? [product.featuredImage]
      : [
          {
            url: 'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0057900055-01.png?v=1795252972',
          },
        ];

  const mainImageUrl =
    galleryImages[activeImageIndex]?.url ||
    selectedVariant.image?.url ||
    galleryImages[0].url;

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

  const handleShare = async () => {
    const shareUrl = `https://${ENV.shopifyStoreDomain}/products/${product.handle}`;
    try {
      await Share.share({
        title: product.title,
        message: `${product.title} — ${shareUrl}`,
        url: shareUrl,
      });
    } catch {
      // Ignore share cancellation
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* 1. Square Bottle Media Gallery (.bs-product-media-gallery --ratio: 1.0) */}
        <View style={styles.galleryWrapper}>
          <View style={styles.mediaSquare}>
            <Image
              source={{ uri: mainImageUrl }}
              style={styles.heroBottleImage}
              resizeMode="contain"
            />

            {/* Top-Right Wishlist Circle (.bs-wishlist-heart) */}
            <TouchableOpacity
              style={styles.galleryHeartBtn}
              onPress={() => toggleWishlist(product)}
              activeOpacity={0.8}
              accessibilityLabel={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Ionicons
                name={wishlisted ? 'heart' : 'heart-outline'}
                size={22}
                color={wishlisted ? '#E0B571' : '#F4EBD9'}
              />
            </TouchableOpacity>
          </View>

          {/* Thumbnail Strip when multiple product images exist */}
          {galleryImages.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbnailRow}
            >
              {galleryImages.map((img, idx) => {
                const isActive = idx === activeImageIndex;
                return (
                  <TouchableOpacity
                    key={`${img.url}-${idx}`}
                    style={[styles.thumbBox, isActive && styles.thumbBoxActive]}
                    onPress={() => setActiveImageIndex(idx)}
                    activeOpacity={0.85}
                  >
                    <Image
                      source={{ uri: img.url }}
                      style={styles.thumbImg}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </View>

        {/* 2. Product Info Container (#MainContent[data-template=product] .product__info-container) */}
        <View style={styles.infoPanel}>
          {/* Vendor caption (My Store / Vendor) */}
          <Text style={styles.vendorCaption}>
            {(product.vendor || 'My Store').toUpperCase()}
          </Text>

          {/* Anton H1 Product Title */}
          <Text style={styles.productTitle}>{product.title.toUpperCase()}</Text>

          {/* Glass Price & Review Card (.bs-price-review-card matching Shopify 1:1) */}
          <View style={styles.priceReviewCard}>
            <View style={styles.priceCardLeft}>
              {isSale && compareAmount && (
                <Text style={styles.comparePriceStrike}>
                  ${parseFloat(compareAmount).toFixed(2)}
                </Text>
              )}
              <Text style={styles.priceCardAmount}>${priceAmount} USD</Text>
            </View>

            {product.rating ? (
              <>
                <View style={styles.priceCardDivider} />
                <View style={styles.priceCardRight}>
                  <Text style={styles.priceCardStars}>★★★★★</Text>
                  <Text style={styles.priceCardCount}>
                    {product.rating.formatted}
                    {product.rating.reviewCount ? ` (${product.rating.reviewCount})` : ''}
                  </Text>
                </View>
              </>
            ) : null}
          </View>

          <Text style={styles.taxesCaption}>Taxes included.</Text>

          {/* Size Variant Pills (.bs-product-size-options) */}
          <View style={styles.sizeSection}>
            <Text style={styles.sizeLegend}>
              Size: <Text style={styles.sizeSelectedValue}>{sizeLabel}</Text>
            </Text>
            <View style={styles.sizePillsWrap}>
              {(product.variants.length > 0 ? product.variants : [selectedVariant]).map((v) => {
                const label = getVariantLabel(v);
                const selected = v.id === selectedVariant.id;
                const unavailable = v.availableForSale === false;
                return (
                  <TouchableOpacity
                    key={v.id}
                    style={[
                      styles.sizePill,
                      selected && styles.sizePillSelected,
                      unavailable && styles.sizePillUnavailable,
                    ]}
                    onPress={() => setSelectedVariant(v)}
                    activeOpacity={0.85}
                  >
                    <Text
                      style={[
                        styles.sizePillText,
                        selected && styles.sizePillTextSelected,
                        unavailable && !selected && styles.sizePillTextUnavailable,
                      ]}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Shopify Buy Box (.bs-product-buy-box): Qty Pill + Add To Cart Pill + Buy Now */}
          <View style={styles.buyBoxRow}>
            {/* Left Pill Stepper (.bs-qty-pill) */}
            <View style={styles.qtyPill}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
                accessibilityLabel="Decrease quantity"
              >
                <Text style={styles.qtyBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyValueText}>{quantity}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setQuantity(quantity + 1)}
                accessibilityLabel="Increase quantity"
              >
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>

            {/* Right Add to Cart / Sold Out Pill (.bs-add-to-cart-pill) */}
            <TouchableOpacity
              style={[
                styles.addToCartPill,
                isSoldOut && styles.addToCartPillDisabled,
                addedMessage && styles.addToCartPillAdded,
              ]}
              onPress={handleAddToCart}
              disabled={isAdding || isSoldOut}
              activeOpacity={0.85}
            >
              <Ionicons
                name="cart-outline"
                size={18}
                color={isSoldOut ? '#8C8172' : '#FFFFFF'}
              />
              <Text
                style={[
                  styles.addToCartPillText,
                  isSoldOut && styles.addToCartPillTextDisabled,
                ]}
              >
                {isSoldOut
                  ? 'SOLD OUT'
                  : addedMessage
                  ? 'ADDED TO CART'
                  : 'ADD TO CART'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Gold Buy It Now Button (.bs-buy-now-fallback-btn) */}
          {!isSoldOut && (
            <TouchableOpacity
              style={styles.buyNowBtn}
              onPress={handleBuyNow}
              activeOpacity={0.88}
            >
              <Ionicons name="flash" size={16} color="#15120E" />
              <Text style={styles.buyNowBtnText}>BUY IT NOW</Text>
            </TouchableOpacity>
          )}

          {/* 3-Column Trust Badges (.bs-trust-badges) */}
          <TrustBadges />

          {/* Tasting Notes (when metafield present) */}
          {product.tastingNotes && (
            <View style={styles.tastingNotesCard}>
              <Ionicons name="wine-outline" size={24} color="#D6AD74" />
              <View style={{ flex: 1 }}>
                <Text style={styles.tastingNotesHeading}>TASTING NOTES</Text>
                <Text style={styles.tastingNotesBody}>{product.tastingNotes}</Text>
              </View>
            </View>
          )}

          {/* Product Description (.product__description.rte) */}
          {product.description ? (
            <View style={styles.descriptionBlock}>
              <Text style={styles.descriptionText}>{product.description}</Text>
            </View>
          ) : null}

          {/* Share Button matching Shopify PDP */}
          <TouchableOpacity
            style={styles.shareLinkRow}
            onPress={handleShare}
            activeOpacity={0.75}
          >
            <Ionicons name="share-outline" size={16} color="#F4EBD9" />
            <Text style={styles.shareLinkText}>Share</Text>
          </TouchableOpacity>

          {/* Related Products Carousel (.bs-recommendations--mobile-carousel) */}
          {recommendations.length > 0 && (
            <View style={styles.recommendationsSection}>
              <View style={styles.recEyebrowRow}>
                <Text style={styles.recEyebrow}>ONE MORE GOOD POUR</Text>
                <View style={styles.recEyebrowLine} />
              </View>
              <Text style={styles.recHeading}>YOU MAY ALSO LIKE</Text>

              <ScrollView
                ref={recScrollRef}
                horizontal
                nestedScrollEnabled
                keyboardShouldPersistTaps="handled"
                showsHorizontalScrollIndicator={false}
                snapToInterval={256}
                decelerationRate="fast"
                contentContainerStyle={styles.recCarouselTrack}
              >
                {recommendations.map((rec) => (
                  <View key={rec.id} style={styles.recCardWrap}>
                    <ProductCard
                      product={rec}
                      carouselMode
                      onPress={() => {
                        scrollRef.current?.scrollTo({ y: 0, animated: false });
                        onSelectRecommended?.(rec);
                      }}
                    />
                  </View>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#15120E',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },

  // 1. Media Gallery
  galleryWrapper: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  mediaSquare: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#18120A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(214, 173, 116, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    position: 'relative',
  },
  heroBottleImage: {
    width: '100%',
    height: '100%',
  },
  galleryHeartBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(21, 18, 14, 0.86)',
    borderWidth: 1,
    borderColor: 'rgba(214, 173, 116, 0.47)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnailRow: {
    gap: 10,
    paddingTop: 10,
  },
  thumbBox: {
    width: 68,
    height: 68,
    borderRadius: 8,
    backgroundColor: '#18120A',
    borderWidth: 1,
    borderColor: 'rgba(214, 173, 116, 0.25)',
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbBoxActive: {
    borderColor: '#D6AD74',
    borderWidth: 2,
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },

  // 2. Product Info
  infoPanel: {
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  vendorCaption: {
    fontFamily: typography.fontFamilyBodySemiBold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: 'rgba(244, 235, 217, 0.72)',
    marginBottom: 6,
  },
  productTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 32,
    lineHeight: 39,
    paddingTop: 2,
    includeFontPadding: true,
    color: '#F4EBD9',
    textTransform: 'uppercase',
  },

  // Price & Review Card (.bs-price-review-card)
  priceReviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingVertical: 15,
    paddingHorizontal: 18,
    backgroundColor: 'rgba(26, 21, 14, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(214, 173, 116, 0.35)',
    borderRadius: 14,
    marginTop: 14,
    marginBottom: 8,
  },
  priceCardLeft: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  comparePriceStrike: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 17,
    color: '#A09789',
    textDecorationLine: 'line-through',
  },
  priceCardAmount: {
    fontFamily: typography.fontFamilyBodyExtraBold,
    fontSize: 26,
    color: '#FFFFFF',
  },
  priceCardDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(214, 173, 116, 0.35)',
    marginHorizontal: 16,
  },
  priceCardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 'auto',
  },
  priceCardStars: {
    fontSize: 14,
    color: '#D6AD74',
    letterSpacing: 1.5,
  },
  priceCardCount: {
    fontFamily: typography.fontFamilyBodyMedium,
    fontSize: 13,
    color: '#C5BCAC',
  },
  taxesCaption: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 12,
    color: 'rgba(244, 235, 217, 0.72)',
    marginBottom: 16,
  },

  // Size Variant Pills
  sizeSection: {
    marginBottom: 18,
  },
  sizeLegend: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 13,
    color: 'rgba(244, 235, 217, 0.8)',
    marginBottom: 8,
  },
  sizeSelectedValue: {
    fontFamily: typography.fontFamilyBodyBold,
    color: '#F4EBD9',
  },
  sizePillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sizePill: {
    paddingVertical: 9,
    paddingHorizontal: 18,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: 'rgba(214, 173, 116, 0.5)',
    backgroundColor: '#15120E',
  },
  sizePillSelected: {
    backgroundColor: '#F4EBD9',
    borderColor: '#F4EBD9',
  },
  sizePillUnavailable: {
    opacity: 0.75,
  },
  sizePillText: {
    fontFamily: typography.fontFamilyBodySemiBold,
    fontSize: 13,
    color: '#F4EBD9',
  },
  sizePillTextSelected: {
    color: '#15120E',
    fontFamily: typography.fontFamilyBodyBold,
  },
  sizePillTextUnavailable: {
    textDecorationLine: 'line-through',
  },

  // Buy Box (.bs-buy-box__row)
  buyBoxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  qtyPill: {
    width: 112,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    backgroundColor: '#15120E',
    borderWidth: 1.5,
    borderColor: 'rgba(214, 173, 116, 0.45)',
    borderRadius: 9999,
  },
  qtyBtn: {
    width: 30,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: {
    fontFamily: typography.fontFamilyBodySemiBold,
    fontSize: 19,
    color: '#F4EBD9',
  },
  qtyValueText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  addToCartPill: {
    flex: 1,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#15120E',
    borderWidth: 1.5,
    borderColor: '#D6AD74',
    borderRadius: 9999,
    paddingHorizontal: 12,
  },
  addToCartPillAdded: {
    backgroundColor: 'rgba(90, 138, 98, 0.28)',
    borderColor: colors.success,
  },
  addToCartPillDisabled: {
    backgroundColor: '#231C15',
    borderColor: '#3D3429',
  },
  addToCartPillText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 12,
    letterSpacing: 1.1,
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
  addToCartPillTextDisabled: {
    color: '#8C8172',
  },
  buyNowBtn: {
    width: '100%',
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#D6AD74',
    borderRadius: 12,
    marginBottom: 8,
  },
  buyNowBtnText: {
    fontFamily: typography.fontFamilyBodyExtraBold,
    fontSize: 13.5,
    letterSpacing: 1.2,
    color: '#15120E',
    textTransform: 'uppercase',
  },

  // Tasting Notes & Description
  tastingNotesCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#1C1610',
    borderWidth: 1,
    borderColor: 'rgba(214, 173, 116, 0.35)',
    borderRadius: 10,
    padding: 14,
    marginTop: 18,
  },
  tastingNotesHeading: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 10.5,
    letterSpacing: 1.2,
    color: '#D6AD74',
    marginBottom: 2,
  },
  tastingNotesBody: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 12.5,
    lineHeight: 18,
    color: '#F4EBD9',
  },
  descriptionBlock: {
    marginTop: 20,
  },
  descriptionText: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 14,
    lineHeight: 21,
    color: 'rgba(244, 235, 217, 0.85)',
  },
  shareLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    marginTop: 16,
    paddingVertical: 4,
  },
  shareLinkText: {
    fontFamily: typography.fontFamilyBodyMedium,
    fontSize: 13,
    color: '#F4EBD9',
  },

  // Recommendations Carousel
  recommendationsSection: {
    marginTop: 28,
    paddingTop: 22,
    borderTopWidth: 1,
    borderTopColor: 'rgba(214, 173, 116, 0.25)',
  },
  recEyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  recEyebrow: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 10,
    letterSpacing: 1.3,
    color: '#D6AD74',
  },
  recEyebrowLine: {
    width: 36,
    height: 1,
    backgroundColor: '#D6AD74',
    opacity: 0.65,
  },
  recHeading: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 28,
    lineHeight: 34,
    paddingTop: 2,
    includeFontPadding: true,
    color: '#F4EBD9',
    textTransform: 'uppercase',
    marginBottom: 14,
  },
  recCarouselTrack: {
    paddingRight: 18,
    paddingBottom: 6,
    gap: 12,
  },
  recCardWrap: {
    width: 244,
  },
});
