import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { ProductCard } from '../components/ProductCard';
import { FilterDrawer } from '../components/FilterDrawer';
import { Product, ViewMode, CatalogFilterState } from '../types/shopify';
import { useProviderState } from '../context/ProviderContext';

interface CollectionsScreenProps {
  collectionHandle?: string;
  collectionTitle?: string;
  onSelectProduct: (product: Product) => void;
  onOpenSearch: () => void;
}

const { width } = Dimensions.get('window');
const GRID_CARD_WIDTH = (width - spacing.md * 2 - spacing.md) / 2;

export const CollectionsScreen: React.FC<CollectionsScreenProps> = ({
  collectionHandle = 'wine',
  collectionTitle = 'WINE',
  onSelectProduct,
  onOpenSearch,
}) => {
  const { activeProvider, isDemo } = useProviderState();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Sub-category pill selection
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('All');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [isFilterDrawerVisible, setIsFilterDrawerVisible] = useState<boolean>(false);
  const [activeFilters, setActiveFilters] = useState<CatalogFilterState>({});

  const subCategories =
    collectionHandle.toLowerCase() === 'wine'
      ? ['All wine', 'Red', 'White', 'Sparkling']
      : collectionHandle.toLowerCase() === 'spirits'
      ? ['All spirits', 'Tequila', 'Scotch', 'Liqueur']
      : collectionHandle.toLowerCase() === 'beer'
      ? ['All beer', 'Lager', 'IPA', 'Cider']
      : collectionHandle.toLowerCase() === 'ready-to-drink'
      ? ['All drinks', 'Seltzer', 'Cocktail']
      : ['All items'];

  const loadCatalog = async () => {
    setError(null);
    try {
      const mergedFilters: CatalogFilterState = {
        ...activeFilters,
        wineType:
          selectedSubCategory !== 'All' &&
          selectedSubCategory !== 'All wine' &&
          selectedSubCategory !== 'All spirits' &&
          selectedSubCategory !== 'All beer'
            ? selectedSubCategory
            : undefined,
      };

      const result = await activeProvider.getProducts({
        collectionHandle,
        filters: mergedFilters,
      });

      setProducts(result.products);
    } catch (err: any) {
      console.warn('Failed to load products', err);
      setError(err?.message || 'Failed to load catalog');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadCatalog();
  }, [collectionHandle, selectedSubCategory, activeFilters, activeProvider]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadCatalog();
  };

  const handleApplyFilters = (filters: CatalogFilterState) => {
    setActiveFilters(filters);
  };

  const handleClearFilters = () => {
    setActiveFilters({});
    setSelectedSubCategory('All wine');
  };

  return (
    <View style={styles.container}>
      {/* 1. Header Section */}
      <View style={styles.headerArea}>
        <Text style={styles.collectionHeading}>{collectionTitle.toUpperCase()}</Text>
        <View style={styles.goldBar} />

        {/* View Mode & Filter Controls */}
        <View style={styles.controlsRow}>
          {/* Sub-category Pills */}
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={subCategories}
            keyExtractor={(item) => item}
            contentContainerStyle={styles.pillsContainer}
            renderItem={({ item }) => {
              const isActive =
                selectedSubCategory === item ||
                (selectedSubCategory === 'All' && item.startsWith('All'));
              return (
                <TouchableOpacity
                  style={[styles.subPill, isActive && styles.subPillActive]}
                  onPress={() => setSelectedSubCategory(item)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.subPillText, isActive && styles.subPillTextActive]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />

          {/* Filter & View Mode Actions */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => setIsFilterDrawerVisible(true)}
              accessibilityLabel="Open filters"
            >
              <Ionicons name="options-outline" size={20} color={colors.gold} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              accessibilityLabel="Switch layout"
            >
              <Ionicons
                name={viewMode === 'grid' ? 'list-outline' : 'grid-outline'}
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 2. Products List / Grid */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.gold} />
          <Text style={styles.loadingText}>Loading curated selection...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={loadCatalog}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : products.length === 0 ? (
        <View style={styles.centerContainer}>
          <Ionicons name="wine-outline" size={48} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>No bottles found</Text>
          <Text style={styles.emptySubtitle}>Try adjusting your active filters.</Text>
          <TouchableOpacity style={styles.clearBtn} onPress={handleClearFilters}>
            <Text style={styles.clearBtnText}>Clear Filters</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          key={viewMode} // Re-render when layout switches between grid and list
          data={products}
          keyExtractor={(item) => item.id}
          numColumns={viewMode === 'grid' ? 2 : 1}
          columnWrapperStyle={viewMode === 'grid' ? styles.gridRow : undefined}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={() => <View style={{ height: 32 }} />}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.gold}
            />
          }
          renderItem={({ item }) => (
            <View style={viewMode === 'grid' ? styles.gridCol : undefined}>
              <ProductCard
                product={item}
                layout={viewMode}
                onPress={() => onSelectProduct(item)}
              />
            </View>
          )}
        />
      )}

      {/* Filter Drawer */}
      <FilterDrawer
        visible={isFilterDrawerVisible}
        onClose={() => setIsFilterDrawerVisible(false)}
        filters={activeFilters}
        onApplyFilters={handleApplyFilters}
        onClearFilters={handleClearFilters}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerArea: {
    paddingTop: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  collectionHeading: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 32,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 3,
    textAlign: 'center',
  },
  goldBar: {
    width: 60,
    height: 2,
    backgroundColor: colors.gold,
    alignSelf: 'center',
    marginVertical: spacing.sm,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  pillsContainer: {
    gap: spacing.sm,
    paddingRight: spacing.sm,
  },
  subPill: {
    paddingVertical: 7,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  subPillActive: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  subPillText: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  subPillTextActive: {
    color: colors.textInverse,
    fontWeight: '800',
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  actionBtn: {
    padding: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  gridCol: {
    width: '48%',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  loadingText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  errorText: {
    fontSize: 14,
    color: colors.error,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  retryBtn: {
    backgroundColor: colors.gold,
    paddingVertical: 10,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.sm,
  },
  retryBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textInverse,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: spacing.md,
  },
  emptySubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  clearBtn: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.gold,
    paddingVertical: 8,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.sm,
    marginTop: spacing.md,
  },
  clearBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.gold,
  },
});
