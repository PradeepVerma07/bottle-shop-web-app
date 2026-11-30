import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Product } from '../types/shopify';
import { colors, typography, borderRadius, spacing } from '../theme/tokens';
import { useWishlist } from '../context/WishlistContext';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  layout?: 'grid' | 'list';
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  layout = 'grid',
}) => {
  const { isWishlisted, toggleWishlist } = useWishlist();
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

  const handleHeartPress = (e: any) => {
    // Prevent triggering card press
    e?.stopPropagation?.();
    toggleWishlist(product);
  };

  if (layout === 'list') {
    return (
      <TouchableOpacity
        style={[styles.listCard, isSoldOut && styles.soldOutCard]}
        onPress={onPress}
        activeOpacity={0.85}
      >
        <View style={styles.listImageWrapper}>
          <Image
            source={{ uri: imageUrl }}
            style={[styles.listImage, isSoldOut && styles.dimmedImage]}
            resizeMode="contain"
          />
          {isSoldOut ? (
            <View style={styles.soldOutBadgeList}>
              <Text style={styles.soldOutText}>SOLD OUT</Text>
            </View>
          ) : isSale ? (
            <View style={styles.saleBadgeList}>
              <Text style={styles.saleText}>SALE</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.listInfo}>
          <Text style={styles.vendorText} numberOfLines={1}>
            {product.vendor}
          </Text>
          <Text style={styles.listTitle} numberOfLines={2}>
            {product.title}
          </Text>

          <View style={styles.listFooter}>
            <View style={styles.priceContainer}>
              <Text style={styles.listPriceText}>${parseFloat(priceAmount).toFixed(2)}</Text>
              {isSale && (
                <Text style={styles.comparePriceText}>
                  ${parseFloat(compareAmount!).toFixed(2)}
                </Text>
              )}
            </View>
            {product.rating && (
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={11} color={colors.goldDark} />
                <Text style={styles.ratingText}>{product.rating.formatted}</Text>
              </View>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={styles.listHeartBtn}
          onPress={handleHeartPress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons
            name={wishlisted ? 'heart' : 'heart-outline'}
            size={22}
            color={wishlisted ? colors.gold : colors.textMuted}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.gridCard, isSoldOut && styles.soldOutCard]}
      onPress={onPress}
      activeOpacity={0.88}
    >
      {/* Top badges: Sold Out / Sale */}
      {isSoldOut ? (
        <View style={styles.soldOutBadge}>
          <Text style={styles.soldOutText}>SOLD OUT</Text>
        </View>
      ) : isSale ? (
        <View style={styles.saleBadge}>
          <Text style={styles.saleText}>SALE</Text>
        </View>
      ) : null}

      {/* Top action: Heart */}
      <TouchableOpacity
        style={styles.heartBtn}
        onPress={handleHeartPress}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        accessibilityLabel={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <Ionicons
          name={wishlisted ? 'heart' : 'heart-outline'}
          size={20}
          color={wishlisted ? colors.gold : '#7A6E64'}
        />
      </TouchableOpacity>

      {/* Bottle Image with proper aspect ratio */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: imageUrl }}
          style={[styles.gridImage, isSoldOut && styles.dimmedImage]}
          resizeMode="contain"
        />
      </View>

      {/* Product Details on Parchment */}
      <View style={styles.infoContainer}>
        <Text style={styles.titleText} numberOfLines={2}>
          {product.title}
        </Text>

        <View style={styles.priceRow}>
          <View style={styles.priceContainer}>
            <Text style={styles.priceText}>${parseFloat(priceAmount).toFixed(2)}</Text>
            {isSale && (
              <Text style={styles.comparePriceText}>
                ${parseFloat(compareAmount!).toFixed(2)}
              </Text>
            )}
          </View>
          {product.rating && (
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={11} color={colors.goldDark} />
              <Text style={styles.ratingText}>{product.rating.formatted}</Text>
            </View>
          )}
        </View>

        {isSoldOut && (
          <Text style={styles.soldOutSubtext}>Currently out of stock</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  gridCard: {
    backgroundColor: colors.parchment,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.parchmentBorder,
    overflow: 'hidden',
    position: 'relative',
    padding: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  heartBtn: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    zIndex: 10,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: borderRadius.pill,
    padding: 5,
  },
  imageContainer: {
    width: '100%',
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs,
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  infoContainer: {
    marginTop: spacing.xs,
    paddingTop: spacing.xs,
  },
  titleText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.parchmentText,
    lineHeight: 17,
    minHeight: 34,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  priceText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.parchmentText,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: 'rgba(197, 155, 81, 0.15)',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.goldDark,
  },

  // List Layout
  listCard: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  listImageWrapper: {
    width: 70,
    height: 70,
    backgroundColor: colors.parchment,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  listImage: {
    width: '100%',
    height: '100%',
  },
  listInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  vendorText: {
    fontSize: 11,
    color: colors.gold,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  listTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 2,
    lineHeight: 18,
  },
  listFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    paddingRight: spacing.md,
  },
  listPriceText: {
    fontSize: 15,
    fontWeight: '900',
    color: colors.gold,
  },
  listHeartBtn: {
    padding: spacing.xs,
  },
  soldOutBadge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    zIndex: 10,
    backgroundColor: '#241D18',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
    borderColor: '#544639',
  },
  soldOutBadgeList: {
    position: 'absolute',
    bottom: 2,
    left: 2,
    right: 2,
    backgroundColor: 'rgba(36,29,24,0.9)',
    paddingVertical: 2,
    borderRadius: 2,
    alignItems: 'center',
  },
  soldOutText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#D4A373',
    letterSpacing: 0.8,
  },
  saleBadge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    zIndex: 10,
    backgroundColor: '#8C271E',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: borderRadius.pill,
  },
  saleBadgeList: {
    position: 'absolute',
    top: 2,
    left: 2,
    backgroundColor: '#8C271E',
    paddingVertical: 1,
    paddingHorizontal: 4,
    borderRadius: 2,
  },
  saleText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 0.8,
  },
  soldOutCard: {
    opacity: 0.88,
  },
  dimmedImage: {
    opacity: 0.65,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  comparePriceText: {
    fontSize: 12,
    color: '#8C7A6B',
    textDecorationLine: 'line-through',
  },
  soldOutSubtext: {
    fontSize: 10,
    color: '#9C5B42',
    fontWeight: '700',
    marginTop: 2,
    textTransform: 'uppercase',
  },
});
