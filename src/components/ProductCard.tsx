import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Product } from '../types/shopify';
import { colors, typography } from '../theme/tokens';
import { BRAND_CONFIG } from '../config/brandConfig';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  layout?: 'grid' | 'list';
  badgeLabel?: string;
  carouselMode?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  layout = 'grid',
  badgeLabel,
  carouselMode = false,
}) => {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const primaryVariant = product.variants[0];
  const priceAmount = primaryVariant?.price?.amount || '0.00';
  const compareAmount = primaryVariant?.compareAtPrice?.amount;
  const isSale = Boolean(
    compareAmount && parseFloat(compareAmount) > parseFloat(priceAmount)
  );
  const isSoldOut =
    product.availableForSale === false ||
    (product.variants.length > 0 && product.variants.every((v) => v.availableForSale === false));

  const imageUrl =
    product.featuredImage?.url ||
    product.images[0]?.url ||
    'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0057900055-01.png?v=1795252972';

  const categoryText = (product.vendor || product.productType || 'My Store').toUpperCase();
  const cleanSnippet = (product.description || '')
    .replace(/\s+/g, ' ')
    .trim();

  const resolvedBadge = badgeLabel || (isSale ? 'SALE' : undefined);

  const handleHeartPress = (e: any) => {
    e?.stopPropagation?.();
    toggleWishlist(product);
  };

  const handleQuickAdd = async (e: any) => {
    e?.stopPropagation?.();
    if (isSoldOut || !primaryVariant) return;
    try {
      await addToCart(primaryVariant, product, 1);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1400);
    } catch {
      onPress();
    }
  };

  // 1:1 Shopify List Layout (bottle-catalog[data-bs-mobile-layout=list] .bs-product-card)
  if (layout === 'list') {
    return (
      <TouchableOpacity
        style={styles.listCard}
        onPress={onPress}
        activeOpacity={0.88}
      >
        <Image
          source={{ uri: BRAND_CONFIG.heritageStory.parchmentBackgroundUrl }}
          style={styles.parchmentTexture}
          resizeMode="cover"
        />

        {/* Left 40% Dark Bottle Stage */}
        <View style={styles.listMediaStage}>
          <Image
            source={{ uri: imageUrl }}
            style={styles.stageImage}
            resizeMode="contain"
          />
          {resolvedBadge && (
            <View style={[styles.badgePill, isSale && !badgeLabel && styles.saleBadgePill]}>
              <Text style={[styles.badgePillText, isSale && !badgeLabel && styles.saleBadgePillText]}>
                {resolvedBadge}
              </Text>
            </View>
          )}
          <TouchableOpacity
            style={styles.heartCircleBtn}
            onPress={handleHeartPress}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Ionicons
              name={wishlisted ? 'heart' : 'heart-outline'}
              size={16}
              color={wishlisted ? '#E0B571' : '#F4EBD9'}
            />
          </TouchableOpacity>
        </View>

        {/* Right 60% Parchment Info */}
        <View style={styles.listInfoBody}>
          <View>
            <Text style={styles.listCategoryText} numberOfLines={1}>
              {categoryText}
            </Text>
            <Text style={styles.listTitleText} numberOfLines={1}>
              {product.title}
            </Text>
            {cleanSnippet ? (
              <Text style={styles.listDescText} numberOfLines={2}>
                {cleanSnippet}
              </Text>
            ) : null}
          </View>

          <View style={styles.cardFooterRow}>
            <View style={styles.priceGroup}>
              <Text style={styles.priceAnton}>${parseFloat(priceAmount).toFixed(2)}</Text>
              {isSale && compareAmount && (
                <Text style={styles.comparePrice}>${parseFloat(compareAmount).toFixed(2)}</Text>
              )}
            </View>

            {isSoldOut ? (
              <View style={styles.soldOutBtn}>
                <Text style={styles.soldOutBtnText}>Sold out</Text>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.addBtn}
                onPress={handleQuickAdd}
                activeOpacity={0.85}
              >
                <Text style={styles.addBtnText}>{justAdded ? '✓ Added' : 'Add to cart'}</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  // 1:1 Shopify Grid / Carousel Card (.bs-product-card)
  return (
    <TouchableOpacity
      style={[styles.gridCard, carouselMode && styles.carouselCard]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <Image
        source={{ uri: BRAND_CONFIG.heritageStory.parchmentBackgroundUrl }}
        style={styles.parchmentTexture}
        resizeMode="cover"
      />

      {/* Top Square 1:1 Dark Bottle Media Stage (#18120A) */}
      <View style={styles.mediaStage}>
        <Image
          source={{ uri: imageUrl }}
          style={styles.stageImage}
          resizeMode="contain"
        />

        {resolvedBadge && (
          <View style={[styles.badgePill, isSale && !badgeLabel && styles.saleBadgePill]}>
            <Text style={[styles.badgePillText, isSale && !badgeLabel && styles.saleBadgePillText]}>
              {resolvedBadge}
            </Text>
          </View>
        )}

        {product.rating && (
          <View style={styles.ratingImageChip}>
            <Ionicons name="star" size={11} color="#D6AD74" />
            <Text style={styles.ratingImageChipText}>{product.rating.formatted}</Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.heartCircleBtn}
          onPress={handleHeartPress}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Ionicons
            name={wishlisted ? 'heart' : 'heart-outline'}
            size={17}
            color={wishlisted ? '#E0B571' : '#F4EBD9'}
          />
        </TouchableOpacity>
      </View>

      {/* Bottom Warm Parchment Info (.bs-product-card__info) */}
      <View style={[styles.infoBody, carouselMode && styles.carouselInfoBody]}>
        <Text style={styles.categoryText} numberOfLines={1}>
          {categoryText}
        </Text>

        <Text
          style={[styles.titleAnton, carouselMode && styles.carouselTitleAnton]}
          numberOfLines={1}
        >
          {product.title}
        </Text>

        <Text style={styles.descSnippet} numberOfLines={3}>
          {cleanSnippet || `${product.productType || 'Fine selection'} · ${product.bottleSizes?.[0] || '750 mL'}`}
        </Text>

        <View style={styles.cardFooterRow}>
          <View style={styles.priceGroup}>
            <Text style={[styles.priceAnton, carouselMode && styles.carouselPriceAnton]}>
              ${parseFloat(priceAmount).toFixed(2)}
            </Text>
            {isSale && compareAmount && (
              <Text style={styles.comparePrice}>${parseFloat(compareAmount).toFixed(2)}</Text>
            )}
          </View>

          {isSoldOut ? (
            <View style={[styles.soldOutBtn, carouselMode && styles.carouselCtaBtn]}>
              <Text style={styles.soldOutBtnText}>Sold out</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.addBtn, carouselMode && styles.carouselCtaBtn]}
              onPress={handleQuickAdd}
              activeOpacity={0.85}
            >
              <Text style={styles.addBtnText}>{justAdded ? '✓ Added' : 'Add to cart'}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  gridCard: {
    backgroundColor: '#EDDFC5', // --bs-card-bg
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 4,
  },
  carouselCard: {
    borderRadius: 18,
  },
  parchmentTexture: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    opacity: 0.55,
  },
  mediaStage: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#18120A', // .bs-product-card__image
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
    overflow: 'hidden',
    position: 'relative',
  },
  stageImage: {
    width: '100%',
    height: '100%',
  },
  badgePill: {
    position: 'absolute',
    bottom: 10, // .bs-product-card__media .bs-product-badge { top: auto; bottom: 10px }
    left: 10,
    zIndex: 4,
    backgroundColor: '#D6AD74',
    paddingVertical: 3,
    paddingHorizontal: 9,
    borderRadius: 3,
  },
  saleBadgePill: {
    backgroundColor: '#9C351B',
  },
  badgePillText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 9.5,
    letterSpacing: 1,
    color: '#15120E',
    textTransform: 'uppercase',
  },
  saleBadgePillText: {
    color: '#F4EEDD',
  },
  ratingImageChip: {
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(21, 18, 14, 0.86)',
    borderWidth: 1,
    borderColor: 'rgba(214, 173, 116, 0.4)',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  ratingImageChipText: {
    fontFamily: typography.fontFamilyBodySemiBold,
    fontSize: 10.5,
    color: '#F4EBD9',
  },
  heartCircleBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 4,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(21, 18, 14, 0.86)',
    borderWidth: 1,
    borderColor: 'rgba(214, 173, 116, 0.47)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoBody: {
    paddingTop: 10,
    paddingHorizontal: 9,
    paddingBottom: 12,
    alignItems: 'center',
    zIndex: 2,
  },
  carouselInfoBody: {
    paddingTop: 14,
    paddingHorizontal: 14,
    paddingBottom: 16,
  },
  categoryText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 9.5,
    letterSpacing: 0.9,
    color: '#9C351B',
    textTransform: 'uppercase',
    textAlign: 'center',
    marginBottom: 3,
  },
  titleAnton: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 15.5,
    lineHeight: 19,
    color: '#15110D',
    textTransform: 'uppercase',
    textAlign: 'center',
    width: '100%',
    marginBottom: 4,
  },
  carouselTitleAnton: {
    fontSize: 17,
    lineHeight: 21,
    marginBottom: 5,
  },
  descSnippet: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 10.5,
    lineHeight: 14,
    color: '#42382F',
    textAlign: 'center',
    minHeight: 42,
    marginBottom: 8,
    width: '96%',
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingTop: 4,
    gap: 6,
  },
  priceGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    flexShrink: 0,
  },
  priceAnton: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 16,
    lineHeight: 19,
    color: '#15110D',
  },
  carouselPriceAnton: {
    fontSize: 18.5,
    lineHeight: 21,
  },
  comparePrice: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 11,
    color: '#63523F',
    textDecorationLine: 'line-through',
  },
  soldOutBtn: {
    backgroundColor: '#D6BF9F',
    borderRadius: 6,
    minHeight: 29,
    paddingVertical: 5,
    paddingHorizontal: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  soldOutBtnText: {
    fontFamily: typography.fontFamilyBodySemiBold,
    fontSize: 10.5,
    color: '#63523F',
  },
  addBtn: {
    backgroundColor: '#1F1812',
    borderRadius: 6,
    minHeight: 29,
    paddingVertical: 5,
    paddingHorizontal: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  carouselCtaBtn: {
    minHeight: 33,
    paddingHorizontal: 12,
  },
  addBtnText: {
    fontFamily: typography.fontFamilyBodySemiBold,
    fontSize: 10.5,
    color: '#F4EEDD',
  },

  // List Card (40% / 60% split matching bottle-product-ui.css)
  listCard: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: '#EDDFC5',
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 12,
    position: 'relative',
    minHeight: 154,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  listMediaStage: {
    width: '40%',
    backgroundColor: '#18120A',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
    overflow: 'hidden',
    position: 'relative',
  },
  listInfoBody: {
    width: '60%',
    paddingVertical: 11,
    paddingHorizontal: 12,
    justifyContent: 'space-between',
    zIndex: 2,
  },
  listCategoryText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 9.5,
    letterSpacing: 0.8,
    color: '#9C351B',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  listTitleText: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 16,
    lineHeight: 19,
    color: '#15110D',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  listDescText: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 10.5,
    lineHeight: 14,
    color: '#42382F',
    marginBottom: 6,
  },
});
