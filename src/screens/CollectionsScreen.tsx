import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { BRAND_CONFIG } from '../config/brandConfig';
import { ProductCard } from '../components/ProductCard';
import { FilterDrawer } from '../components/FilterDrawer';
import { Product, ViewMode, CatalogFilterState } from '../types/shopify';
import { useProviderState } from '../context/ProviderContext';

interface CollectionsScreenProps {
  collectionHandle?: string;
  collectionTitle?: string;
  onSelectCollection?: (handle: string, title?: string) => void;
  onNavigateHome?: () => void;
  onSelectProduct: (product: Product) => void;
  onOpenSearch: () => void;
}

const SHOP_CATEGORIES = [
  { handle: 'all', label: 'All products' },
  { handle: 'wine', label: 'Wine' },
  { handle: 'spirits', label: 'Spirits' },
  { handle: 'beer', label: 'Beer' },
  { handle: 'ready-to-drink', label: 'Ready to drink' },
  { handle: 'gifts', label: 'Gifts' },
  { handle: 'deals', label: 'Deals' },
];

export const CollectionsScreen: React.FC<CollectionsScreenProps> = ({
  collectionHandle = 'wine',
  collectionTitle = 'Wine',
  onSelectCollection,
  onNavigateHome,
  onSelectProduct,
}) => {
  const { activeProvider } = useProviderState();
  const [products, setProducts] = useState<Product[]>([]);
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [isFilterDrawerVisible, setIsFilterDrawerVisible] = useState<boolean>(false);
  const [activeFilters, setActiveFilters] = useState<CatalogFilterState>({});

  const loadCatalog = async () => {
    setError(null);
    try {
      const result = await activeProvider.getProducts({
        collectionHandle,
        first: 50,
        filters: activeFilters,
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
  }, [collectionHandle, activeFilters, activeProvider]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadCatalog();
  };

  const handleApplyFilters = (filters: CatalogFilterState) => {
    setActiveFilters(filters);
  };

  const handleClearFilters = () => {
    setActiveFilters({});
    setSearchFilter('');
  };

  const activeFilterCount =
    (activeFilters.wineType ? 1 : 0) +
    (activeFilters.bottleSize ? 1 : 0) +
    (activeFilters.priceRange ? 1 : 0);

  const displayedProducts = searchFilter.trim()
    ? products.filter((p) => {
        const q = searchFilter.trim().toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          (p.vendor || '').toLowerCase().includes(q) ||
          (p.productType || '').toLowerCase().includes(q)
        );
      })
    : products;

  const renderListHeader = () => (
    <View>
      {/* 1. Collection Hero Banner (.bs-shop-banner matching Shopify 1:1) */}
      <View style={styles.shopBanner}>
        <Image
          source={{ uri: BRAND_CONFIG.collectionBannerUrl }}
          style={styles.bannerBg}
          resizeMode="cover"
        />
        <View style={styles.bannerShadeLeft} />
        <View style={styles.bannerShadeOverall} />

        <View style={styles.bannerInner}>
          {/* Breadcrumbs: Home / Wine ────── */}
          <View style={styles.bannerBreadcrumbs}>
            <TouchableOpacity onPress={onNavigateHome} activeOpacity={0.75}>
              <Text style={styles.bannerBreadcrumbHome}>Home</Text>
            </TouchableOpacity>
            <Text style={styles.bannerBreadcrumbSlash}>/</Text>
            <Text style={styles.bannerBreadcrumbCurrent}>{collectionTitle}</Text>
            <View style={styles.bannerBreadcrumbLine} />
          </View>

          <Text style={styles.bannerHeading}>{collectionTitle.toUpperCase()}</Text>
          <Text style={styles.bannerCopy}>
            Explore curated wines, spirits, beers, ready-to-drink favourites and giftable picks.
          </Text>
        </View>
      </View>

      {/* 2. Mobile Catalog Bar (.bs-mobile-catalog-bar matching bottle-product-ui.css 1:1) */}
      <View style={styles.catalogToolbarWrap}>
        {/* Horizontal Category Tabs (.bs-shop-tabs) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryTabsRow}
        >
          {SHOP_CATEGORIES.map((cat) => {
            const isActive = collectionHandle.toLowerCase() === cat.handle;
            return (
              <TouchableOpacity
                key={cat.handle}
                style={[styles.categoryPill, isActive && styles.categoryPillActive]}
                onPress={() => onSelectCollection?.(cat.handle, cat.label)}
                activeOpacity={0.8}
              >
                <Text style={[styles.categoryPillText, isActive && styles.categoryPillTextActive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Rounded Search Bar (.bs-mobile-shop-search) */}
        <View style={styles.mobileSearchPill}>
          <View style={styles.searchIconBox}>
            <Ionicons name="search-outline" size={20} color="#F4EBD9" />
          </View>
          <TextInput
            style={styles.mobileSearchInput}
            placeholder="Search products…"
            placeholderTextColor="rgba(244, 235, 217, 0.6)"
            value={searchFilter}
            onChangeText={setSearchFilter}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchFilter.length > 0 && (
            <TouchableOpacity
              style={styles.searchIconBox}
              onPress={() => setSearchFilter('')}
              accessibilityLabel="Clear search"
            >
              <Ionicons name="close" size={19} color="#F4EBD9" />
            </TouchableOpacity>
          )}
        </View>

        {/* Breadcrumb + Grid / List / Funnel Row (.bs-mobile-catalog-row) */}
        <View style={styles.mobileCatalogRow}>
          <View style={styles.catalogSubBreadcrumb}>
            <TouchableOpacity
              onPress={() => onSelectCollection?.('all', 'All products')}
              activeOpacity={0.75}
            >
              <Text style={styles.catalogCrumbShop}>Shop</Text>
            </TouchableOpacity>
            <Text style={styles.catalogCrumbSep}>›</Text>
            <Text style={styles.catalogCrumbActive}>{collectionTitle}</Text>
          </View>

          <View style={styles.catalogActionsRow}>
            <TouchableOpacity
              style={[styles.catalogIconBtn, viewMode === 'grid' && styles.catalogIconBtnActive]}
              onPress={() => setViewMode('grid')}
              accessibilityLabel="Grid view"
            >
              <Ionicons
                name="grid-outline"
                size={19}
                color={viewMode === 'grid' ? '#D6AD74' : '#F4EBD9'}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.catalogIconBtn, viewMode === 'list' && styles.catalogIconBtnActive]}
              onPress={() => setViewMode('list')}
              accessibilityLabel="List view"
            >
              <Ionicons
                name="list-outline"
                size={21}
                color={viewMode === 'list' ? '#D6AD74' : '#F4EBD9'}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.catalogIconBtn,
                activeFilterCount > 0 && styles.catalogIconBtnActive,
              ]}
              onPress={() => setIsFilterDrawerVisible(true)}
              accessibilityLabel="Filters"
            >
              <Ionicons name="funnel" size={18} color="#F4EBD9" />
              {activeFilterCount > 0 && (
                <View style={styles.filterCountDot}>
                  <Text style={styles.filterCountText}>{activeFilterCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: BRAND_CONFIG.storeShowcase.woodBackgroundUrl }}
        style={styles.woodBgOverlay}
        resizeMode="repeat"
      />

      {loading ? (
        <View style={styles.flexFill}>
          {renderListHeader()}
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={colors.gold} />
            <Text style={styles.loadingText}>Loading curated selection...</Text>
          </View>
        </View>
      ) : error ? (
        <View style={styles.flexFill}>
          {renderListHeader()}
          <View style={styles.centerContainer}>
            <Ionicons name="alert-circle-outline" size={44} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={loadCatalog}>
              <Text style={styles.retryBtnText}>RETRY</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : displayedProducts.length === 0 ? (
        <View style={styles.flexFill}>
          {renderListHeader()}
          <View style={styles.centerContainer}>
            <Ionicons name="wine-outline" size={50} color={colors.gold} />
            <Text style={styles.emptyTitle}>NO BOTTLES FOUND</Text>
            <Text style={styles.emptySubtitle}>
              Try clearing your filters or explore all products in our cellar.
            </Text>
            <View style={styles.emptyBtnRow}>
              {(searchFilter || activeFilterCount > 0) && (
                <TouchableOpacity style={styles.clearBtn} onPress={handleClearFilters}>
                  <Text style={styles.clearBtnText}>CLEAR FILTERS</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={styles.retryBtn}
                onPress={() => onSelectCollection?.('all', 'All products')}
              >
                <Text style={styles.retryBtnText}>SHOP ALL PRODUCTS</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ) : (
        <FlatList
          key={viewMode}
          data={displayedProducts}
          keyExtractor={(item) => item.id}
          numColumns={viewMode === 'grid' ? 2 : 1}
          ListHeaderComponent={renderListHeader}
          columnWrapperStyle={viewMode === 'grid' ? styles.gridRow : undefined}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={() => <View style={{ height: 28 }} />}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.gold}
            />
          }
          renderItem={({ item }) => (
            <View style={viewMode === 'grid' ? styles.gridCol : styles.listCol}>
              <ProductCard
                product={item}
                layout={viewMode}
                onPress={() => onSelectProduct(item)}
              />
            </View>
          )}
        />
      )}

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
    backgroundColor: '#15120E',
    position: 'relative',
  },
  flexFill: {
    flex: 1,
  },
  woodBgOverlay: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    opacity: 0.1,
  },

  // 1. Banner (.bs-shop-banner)
  shopBanner: {
    width: '100%',
    minHeight: 205,
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(214, 173, 116, 0.25)',
    backgroundColor: '#100D09',
  },
  bannerBg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  bannerShadeLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '65%',
    backgroundColor: 'rgba(16, 13, 9, 0.65)',
  },
  bannerShadeOverall: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(16, 13, 9, 0.25)',
  },
  bannerInner: {
    paddingHorizontal: 18,
    paddingVertical: 22,
    zIndex: 2,
  },
  bannerBreadcrumbs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 10,
  },
  bannerBreadcrumbHome: {
    fontFamily: typography.fontFamilyBodySemiBold,
    fontSize: 13,
    color: '#D6AD74',
  },
  bannerBreadcrumbSlash: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 13,
    color: '#F4EBD9',
  },
  bannerBreadcrumbCurrent: {
    fontFamily: typography.fontFamilyBodySemiBold,
    fontSize: 13,
    color: '#F4EBD9',
  },
  bannerBreadcrumbLine: {
    width: 72,
    height: 1,
    backgroundColor: '#D6AD74',
    marginLeft: 8,
  },
  bannerHeading: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 40,
    lineHeight: 42,
    color: '#F4EBD9',
    textTransform: 'uppercase',
    maxWidth: '88%',
  },
  bannerCopy: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 13,
    lineHeight: 18,
    color: '#F4EBD9',
    marginTop: 8,
    maxWidth: '92%',
  },

  // 2. Catalog Toolbar (.bs-mobile-catalog-bar)
  catalogToolbarWrap: {
    paddingTop: 14,
    paddingBottom: 14,
  },
  categoryTabsRow: {
    paddingHorizontal: 14,
    paddingBottom: 12,
    gap: 8,
  },
  categoryPill: {
    minHeight: 36,
    paddingVertical: 7,
    paddingHorizontal: 15,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(234, 223, 201, 0.65)',
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryPillActive: {
    backgroundColor: '#D6AD74',
    borderColor: '#D6AD74',
  },
  categoryPillText: {
    fontFamily: typography.fontFamilyBodySemiBold,
    fontSize: 12,
    color: '#F4EBD9',
  },
  categoryPillTextActive: {
    fontFamily: typography.fontFamilyBodyBold,
    color: '#15120E',
  },
  mobileSearchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 46,
    marginHorizontal: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(214, 173, 116, 0.53)',
    borderRadius: 30,
    backgroundColor: '#15120E',
    overflow: 'hidden',
  },
  searchIconBox: {
    width: 42,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileSearchInput: {
    flex: 1,
    fontFamily: typography.fontFamilyBody,
    fontSize: 14.5,
    color: '#F4EBD9',
    paddingVertical: 8,
    paddingRight: 8,
  },
  mobileCatalogRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  catalogSubBreadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  catalogCrumbShop: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 13,
    color: '#F4EBD9',
  },
  catalogCrumbSep: {
    fontSize: 13,
    color: 'rgba(244, 235, 217, 0.7)',
  },
  catalogCrumbActive: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 13,
    color: '#F4EBD9',
  },
  catalogActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  catalogIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  catalogIconBtnActive: {
    backgroundColor: 'rgba(214, 173, 116, 0.14)',
  },
  filterCountDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: '#D6AD74',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  filterCountText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 9,
    color: '#15120E',
  },

  // 3. Grid / List Content
  listContent: {
    paddingBottom: 24,
  },
  gridRow: {
    paddingHorizontal: 14,
    gap: 12,
    marginBottom: 12,
  },
  gridCol: {
    flex: 1,
  },
  listCol: {
    paddingHorizontal: 14,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  loadingText: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 13.5,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  errorText: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 13.5,
    color: colors.error,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  emptyBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: spacing.md,
  },
  retryBtn: {
    backgroundColor: '#D6AD74',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: borderRadius.xs,
  },
  retryBtnText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 12,
    letterSpacing: 0.8,
    color: '#15120E',
  },
  emptyTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 24,
    color: '#F4EBD9',
    marginTop: spacing.md,
  },
  emptySubtitle: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  clearBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#D6AD74',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: borderRadius.xs,
  },
  clearBtnText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 12,
    color: '#D6AD74',
  },
});
