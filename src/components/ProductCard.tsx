import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Product } from '../types/shopify';
import { typography } from '../theme/tokens';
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
  const cleanSnippet = (product.description || '').replace(/\s+/g, ' ').trim();
  const resolvedBadge = badgeLabel || (isSale ? 'SALE' : undefined);

  const handleHeartPress = () => {
    toggleWishlist(product);
  };

  const handleQuickAdd = async () => {
    if (isSoldOut || !primaryVariant) {
      onPress();
      return;
    }
    try {
      await addToCart(primaryVariant, product, 1);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1400);
    } catch {
      onPress();
    }
  };

  // 1:1 Shopify List Layout — outer View avoids nested TouchableOpacity bugs on Android
  if (layout === 'list') {
    return (
      <View style={styles.listCard}>
        <Image
          source={{ uri: BRAND_CONFIG.heritageStory.parchmentBackgroundUrl }}
          style={styles.parchmentTexture}
          resizeMode="cover"
        />

        {/* Left Dark Bottle Stage */}
        <View style={styles.listMediaStage}>
          <TouchableOpacity
            style={styles.listTouchFill}
            onPress={onPress}
            activeOpacity={0.88}
          >
            <Image
              source={{ uri: imageUrl }}
              style={styles.listStageImage}
              resizeMode="contain"
            />
          </TouchableOpacity>

          {resolvedBadge && (
            <View style={[styles.badgePill, isSale && !badgeLabel && styles.saleBadgePill]} pointerEvents="none">
              <Text style={[styles.badgePillText, isSale && !badgeLabel && styles.saleBadgePillText]}>
                {resolvedBadge}
              </Text>
            </View>
          )}

          {product.rating && (
            <View style={styles.ratingImageChip} pointerEvents="none">
              <Ionicons name="star" size={11} color="#D6AD74" />
              <Text style={styles.ratingImageChipText}>{product.rating.formatted}</Text>
            </View>
          )}

          {/* Sibling Heart Button (never nested in outer TouchableOpacity) */}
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

        {/* Right Parchment Info */}
        <View style={styles.listInfoBody}>
          <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
            <Text style={styles.listCategoryText} numberOfLines={1}>
              {categoryText}
            </Text>
            <Text style={styles.listTitleText} numberOfLines={2}>
              {product.title}
            </Text>
            {cleanSnippet ? (
              <Text style={styles.listDescText} numberOfLines={2}>
                {cleanSnippet}
              </Text>
            ) : null}
          </TouchableOpacity>

          <View style={styles.cardFooterRow}>
            <TouchableOpacity style={styles.priceGroup} onPress={onPress} activeOpacity={0.8}>
              <Text style={styles.priceAnton}>${parseFloat(priceAmount).toFixed(2)}</Text>
              {isSale && compareAmount && (
                <Text style={styles.comparePrice}>${parseFloat(compareAmount).toFixed(2)}</Text>
              )}
            </TouchableOpacity>

            {isSoldOut ? (
              <TouchableOpacity style={styles.soldOutBtn} onPress={onPress} activeOpacity={0.85}>
                <Text style={styles.soldOutBtnText}>Sold out</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.addBtn, justAdded && styles.addBtnAdded]}
                onPress={handleQuickAdd}
                activeOpacity={0.85}
              >
                <Text style={styles.addBtnText}>{justAdded ? '✓ Added' : 'Add to cart'}</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  }

  // 1:1 Shopify Grid / Carousel Card — outer View avoids nested TouchableOpacity bugs on Android
  return (
    <View style={[styles.gridCard, carouselMode && styles.carouselCard]}>
      <Image
        source={{ uri: BRAND_CONFIG.heritageStory.parchmentBackgroundUrl }}
        style={styles.parchmentTexture}
        resizeMode="cover"
      />

      {/* Top Square 1:1 Dark Bottle Media Stage (#18120A) */}
      <View style={styles.mediaStage}>
        <TouchableOpacity
          style={styles.mediaTouchFill}
          onPress={onPress}
          activeOpacity={0.88}
        >
          <Image
            source={{ uri: imageUrl }}
            style={styles.stageImage}
            resizeMode="contain"
          />
        </TouchableOpacity>

        {resolvedBadge && (
          <View style={[styles.badgePill, isSale && !badgeLabel && styles.saleBadgePill]} pointerEvents="none">
            <Text style={[styles.badgePillText, isSale && !badgeLabel && styles.saleBadgePillText]}>
              {resolvedBadge}
            </Text>
          </View>
        )}

        {product.rating && (
          <View style={styles.ratingImageChip} pointerEvents="none">
            <Ionicons name="star" size={11} color="#D6AD74" />
            <Text style={styles.ratingImageChipText}>{product.rating.formatted}</Text>
          </View>
        )}

        {/* Sibling Heart Button — clean isolated touch target on Android */}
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
        <TouchableOpacity
          style={styles.infoTapArea}
          onPress={onPress}
          activeOpacity={0.85}
        >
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
        </TouchableOpacity>

        <View style={styles.cardFooterRow}>
          <TouchableOpacity style={styles.priceGroup} onPress={onPress} activeOpacity={0.8}>
            <Text style={[styles.priceAnton, carouselMode && styles.carouselPriceAnton]}>
              ${parseFloat(priceAmount).toFixed(2)}
            </Text>
            {isSale && compareAmount && (
              <Text style={styles.comparePrice}>${parseFloat(compareAmount).toFixed(2)}</Text>
            )}
          </TouchableOpacity>

          {isSoldOut ? (
            <TouchableOpacity
              style={[styles.soldOutBtn, carouselMode && styles.carouselCtaBtn]}
              onPress={onPress}
              activeOpacity={0.85}
            >
              <Text style={styles.soldOutBtnText}>Sold out</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[
                styles.addBtn,
                carouselMode && styles.carouselCtaBtn,
                justAdded && styles.addBtnAdded,
              ]}
              onPress={handleQuickAdd}
              activeOpacity={0.85}
            >
              <Text style={styles.addBtnText}>{justAdded ? '✓ Added' : 'Add to cart'}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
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
    opacity: 0.55,
  },
  mediaStage: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#18120A', // .bs-product-card__image
    overflow: 'hidden',
    position: 'relative',
  },
  mediaTouchFill: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageImage: {
    width: '100%',
    height: '100%',
  },
  badgePill: {
    position: 'absolute',
    bottom: 10,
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
    zIndex: 10,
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
  infoTapArea: {
    width: '100%',
    alignItems: 'center',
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
    lineHeight: 20,
    paddingTop: 2,
    includeFontPadding: true,
    color: '#15110D',
    textTransform: 'uppercase',
    textAlign: 'center',
    width: '100%',
    marginBottom: 4,
  },
  carouselTitleAnton: {
    fontSize: 17,
    lineHeight: 22,
    paddingTop: 2,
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
    lineHeight: 21,
    paddingTop: 2,
    includeFontPadding: true,
    color: '#15110D',
  },
  carouselPriceAnton: {
    fontSize: 18.5,
    lineHeight: 23,
    paddingTop: 2,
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
  addBtnAdded: {
    backgroundColor: '#5A8A62',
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

  // List Card (compact 38% / 62% horizontal split matching bottle-product-ui.css)
  listCard: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: '#EDDFC5',
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 12,
    position: 'relative',
    height: 168,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  listMediaStage: {
    width: '38%',
    height: 168,
    backgroundColor: '#18120A',
    overflow: 'hidden',
    position: 'relative',
  },
  listTouchFill: {
    flex: 1,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listStageImage: {
    width: '100%',
    height: '100%',
  },
  listInfoBody: {
    width: '62%',
    height: 168,
    paddingVertical: 10,
    paddingHorizontal: 11,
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
    fontSize: 15.5,
    lineHeight: 20,
    paddingTop: 2,
    includeFontPadding: true,
    color: '#15110D',
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  listDescText: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 10.5,
    lineHeight: 14,
    color: '#42382F',
    marginBottom: 4,
  },
});
