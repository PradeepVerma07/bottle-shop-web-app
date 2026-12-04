import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { useWishlist } from '../context/WishlistContext';
import { Product } from '../types/shopify';

interface WishlistScreenProps {
  onSelectProduct: (product: Product) => void;
  onExploreCatalog: () => void;
}

export const WishlistScreen: React.FC<WishlistScreenProps> = ({
  onSelectProduct,
  onExploreCatalog,
}) => {
  const { wishlistProducts, wishlistCount, removeFromWishlist } = useWishlist();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>WISHLIST</Text>
        <Text style={styles.headerCount}>
          {wishlistCount} {wishlistCount === 1 ? 'saved item' : 'saved items'}
        </Text>
      </View>

      {/* Content */}
      {wishlistProducts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="heart-dislike-outline" size={56} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>Your Wishlist is Empty</Text>
          <Text style={styles.emptySubtitle}>
            Save your favorite cellar releases, fine wines, and craft spirits for quick access later.
          </Text>
          <TouchableOpacity
            style={styles.exploreBtn}
            onPress={onExploreCatalog}
            activeOpacity={0.85}
          >
            <Text style={styles.exploreBtnText}>EXPLORE CATALOG</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={wishlistProducts}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const price = parseFloat(item.variants[0]?.price.amount || '0').toFixed(2);
            const bottleSize = item.bottleSizes?.[0] || item.variants[0]?.bottleSize || '750 mL';
            const imageUrl =
              item.featuredImage?.url ||
              item.images[0]?.url ||
              'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0057900055-01.png?v=1795252972';

            return (
              <View style={styles.wishlistCard}>
                {/* Left: Parchment Bottle Image Container */}
                <TouchableOpacity
                  style={styles.imageBox}
                  onPress={() => onSelectProduct(item)}
                  activeOpacity={0.85}
                >
                  <Image
                    source={{ uri: imageUrl }}
                    style={styles.bottleImage}
                    resizeMode="contain"
                  />
                </TouchableOpacity>

                {/* Right: Info & Actions */}
                <View style={styles.infoCol}>
                  <View style={styles.titleRow}>
                    <TouchableOpacity
                      style={{ flex: 1 }}
                      onPress={() => onSelectProduct(item)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.productTitle} numberOfLines={2}>
                        {item.title.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => removeFromWishlist(item.id)}
                      hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                      accessibilityLabel="Remove from wishlist"
                    >
                      <Ionicons name="heart" size={22} color={colors.gold} />
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.priceText}>${price}</Text>
                  <Text style={styles.sizeText}>{bottleSize}</Text>

                  <TouchableOpacity
                    style={styles.viewBottleBtn}
                    onPress={() => onSelectProduct(item)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.viewBottleText}>View bottle</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  headerTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 30,
    fontWeight: '400',
    color: colors.textPrimary,
    letterSpacing: 0.8,
  },
  headerCount: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  wishlistCard: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    padding: spacing.sm,
  },
  imageBox: {
    width: 96,
    height: 116,
    backgroundColor: '#211B13',
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  bottleImage: {
    width: '100%',
    height: '100%',
  },
  infoCol: {
    flex: 1,
    marginLeft: spacing.md,
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  productTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
    lineHeight: 18,
    marginRight: spacing.sm,
  },
  priceText: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.textPrimary,
    marginTop: 2,
  },
  sizeText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  viewBottleBtn: {
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: borderRadius.sm,
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  viewBottleText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.gold,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: spacing.md,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
    marginBottom: spacing.xl,
  },
  exploreBtn: {
    backgroundColor: colors.gold,
    paddingVertical: 14,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.sm,
  },
  exploreBtnText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1.2,
  },
});
