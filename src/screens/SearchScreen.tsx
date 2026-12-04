import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { ProductCard } from '../components/ProductCard';
import { FilterDrawer } from '../components/FilterDrawer';
import { Product, CatalogFilterState } from '../types/shopify';
import { useProviderState } from '../context/ProviderContext';

interface SearchScreenProps {
  onSelectProduct: (product: Product) => void;
  onBack: () => void;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({
  onSelectProduct,
  onBack,
}) => {
  const { activeProvider } = useProviderState();
  const [query, setQuery] = useState<string>('');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [isFilterDrawerVisible, setIsFilterDrawerVisible] = useState<boolean>(false);
  const [filters, setFilters] = useState<CatalogFilterState>({});

  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  const executeSearch = async (text: string, currentFilters: CatalogFilterState) => {
    if (!text.trim()) {
      setResults([]);
      setHasSearched(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    setHasSearched(true);
    try {
      const data = await activeProvider.searchProducts(text, currentFilters);
      setResults(data);
    } catch (err) {
      console.warn('Search failed', err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    debounceTimeout.current = setTimeout(() => {
      executeSearch(query, filters);
    }, 300);

    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, [query, filters, activeProvider]);

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setHasSearched(false);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn} accessibilityLabel="Back">
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>SEARCH</Text>
          <TouchableOpacity
            onPress={() => setIsFilterDrawerVisible(true)}
            style={styles.filterBtn}
            accessibilityLabel="Filter"
          >
            <Ionicons name="options-outline" size={22} color={colors.gold} />
          </TouchableOpacity>
        </View>

        {/* Search Bar Input */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search wine, spirits, beer..."
            placeholderTextColor={colors.textMuted}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            onSubmitEditing={() => Keyboard.dismiss()}
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={handleClear} style={styles.clearIconBtn}>
              <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Active Filters Bar if any */}
        {(filters.wineType || filters.bottleSize || filters.priceRange) && (
          <View style={styles.activeFiltersRow}>
            {filters.wineType && (
              <View style={styles.filterChip}>
                <Text style={styles.filterChipText}>{filters.wineType}</Text>
                <TouchableOpacity onPress={() => setFilters({ ...filters, wineType: undefined })}>
                  <Ionicons name="close" size={14} color={colors.textInverse} />
                </TouchableOpacity>
              </View>
            )}
            {filters.bottleSize && (
              <View style={styles.filterChip}>
                <Text style={styles.filterChipText}>{filters.bottleSize}</Text>
                <TouchableOpacity onPress={() => setFilters({ ...filters, bottleSize: undefined })}>
                  <Ionicons name="close" size={14} color={colors.textInverse} />
                </TouchableOpacity>
              </View>
            )}
            {filters.priceRange && (
              <View style={styles.filterChip}>
                <Text style={styles.filterChipText}>
                  ${filters.priceRange[0]}–${filters.priceRange[1]}
                </Text>
                <TouchableOpacity onPress={() => setFilters({ ...filters, priceRange: undefined })}>
                  <Ionicons name="close" size={14} color={colors.textInverse} />
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </View>

      {/* Results Content */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.gold} />
          <Text style={styles.statusText}>Searching cellar inventory...</Text>
        </View>
      ) : hasSearched && results.length === 0 ? (
        <View style={styles.centerContainer}>
          <Ionicons name="search-outline" size={48} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>No matching bottles found</Text>
          <Text style={styles.emptySubtitle}>
            Check your spelling or try searching for another varietal like "Cabernet", "Bourbon", or "Prosecco".
          </Text>
        </View>
      ) : !hasSearched && !query ? (
        <View style={styles.centerContainer}>
          <Ionicons name="wine-outline" size={48} color={colors.textMuted} />
          <Text style={styles.promptTitle}>Discover The Collection</Text>
          <Text style={styles.promptSubtitle}>
            Search by brand, region, grape, or bottle size.
          </Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.resultsList}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              layout="list"
              onPress={() => onSelectProduct(item)}
            />
          )}
        />
      )}

      {/* Filter Drawer */}
      <FilterDrawer
        visible={isFilterDrawerVisible}
        onClose={() => setIsFilterDrawerVisible(false)}
        filters={filters}
        onApplyFilters={(f) => setFilters(f)}
        onClearFilters={() => setFilters({})}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  backBtn: {
    padding: spacing.xs,
  },
  headerTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 26,
    fontWeight: '400',
    color: colors.textPrimary,
    letterSpacing: 0.8,
  },
  filterBtn: {
    padding: spacing.xs,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 44,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.fontSizes.base,
    height: '100%',
  },
  clearIconBtn: {
    padding: 4,
  },
  activeFiltersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.gold,
    borderRadius: borderRadius.pill,
    paddingVertical: 4,
    paddingHorizontal: spacing.sm,
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textInverse,
  },
  resultsList: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  statusText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: spacing.md,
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
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
  promptTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: spacing.md,
  },
  promptSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
});
