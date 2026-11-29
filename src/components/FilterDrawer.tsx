import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TouchableWithoutFeedback, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, borderRadius, spacing } from '../theme/tokens';
import { CatalogFilterState } from '../types/shopify';

interface FilterDrawerProps {
  visible: boolean;
  onClose: () => void;
  filters: CatalogFilterState;
  onApplyFilters: (filters: CatalogFilterState) => void;
  onClearFilters: () => void;
}

export const FilterDrawer: React.FC<FilterDrawerProps> = ({
  visible,
  onClose,
  filters,
  onApplyFilters,
  onClearFilters,
}) => {
  const [draftFilters, setDraftFilters] = useState<CatalogFilterState>(filters);

  React.useEffect(() => {
    setDraftFilters(filters);
  }, [filters, visible]);

  const handleToggleWineType = (type: string) => {
    setDraftFilters((prev) => ({
      ...prev,
      wineType: prev.wineType === type ? undefined : type,
    }));
  };

  const handleToggleSize = (size: string) => {
    setDraftFilters((prev) => ({
      ...prev,
      bottleSize: prev.bottleSize === size ? undefined : size,
    }));
  };

  const handleTogglePrice = (range: [number, number], label: string) => {
    const isSame =
      draftFilters.priceRange &&
      draftFilters.priceRange[0] === range[0] &&
      draftFilters.priceRange[1] === range[1];
    setDraftFilters((prev) => ({
      ...prev,
      priceRange: isSame ? undefined : range,
    }));
  };

  const handleApply = () => {
    onApplyFilters(draftFilters);
    onClose();
  };

  const handleClear = () => {
    setDraftFilters({});
    onClearFilters();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View style={styles.sheetContainer}>
              {/* Header */}
              <View style={styles.headerRow}>
                <Text style={styles.headerTitle}>FILTERS</Text>
                <View style={styles.headerRight}>
                  <TouchableOpacity onPress={handleClear} style={styles.clearBtn}>
                    <Text style={styles.clearBtnText}>Clear all</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={onClose}
                    style={styles.closeBtn}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                  >
                    <Ionicons name="close" size={24} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Filter 1: Wine type */}
                <View style={styles.filterSection}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Wine type</Text>
                    <Ionicons name="chevron-down" size={18} color={colors.textSecondary} />
                  </View>
                  <View style={styles.pillsRow}>
                    {['Red', 'White', 'Sparkling'].map((type) => {
                      const isActive = draftFilters.wineType === type;
                      return (
                        <TouchableOpacity
                          key={type}
                          style={[styles.pill, isActive && styles.pillActive]}
                          onPress={() => handleToggleWineType(type)}
                        >
                          <Text style={[styles.pillText, isActive && styles.pillTextActive]}>
                            {type} {isActive ? '✕' : ''}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Filter 2: Bottle size */}
                <View style={styles.filterSection}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Bottle size</Text>
                    <Ionicons name="chevron-down" size={18} color={colors.textSecondary} />
                  </View>
                  <View style={styles.pillsRow}>
                    {['375 mL', '750 mL', '1.5 L'].map((size) => {
                      const isActive = draftFilters.bottleSize === size;
                      return (
                        <TouchableOpacity
                          key={size}
                          style={[styles.pill, isActive && styles.pillActive]}
                          onPress={() => handleToggleSize(size)}
                        >
                          <Text style={[styles.pillText, isActive && styles.pillTextActive]}>
                            {size} {isActive ? '✕' : ''}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Filter 3: Price */}
                <View style={styles.filterSection}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Price</Text>
                    <Ionicons name="chevron-down" size={18} color={colors.textSecondary} />
                  </View>
                  <View style={styles.pillsRow}>
                    {[
                      { label: 'Under $25', range: [0, 25] as [number, number] },
                      { label: '$25–$50', range: [25, 50] as [number, number] },
                      { label: '$50+', range: [50, 999] as [number, number] },
                    ].map((item) => {
                      const isActive =
                        draftFilters.priceRange &&
                        draftFilters.priceRange[0] === item.range[0] &&
                        draftFilters.priceRange[1] === item.range[1];
                      return (
                        <TouchableOpacity
                          key={item.label}
                          style={[styles.pill, isActive && styles.pillActive]}
                          onPress={() => handleTogglePrice(item.range, item.label)}
                        >
                          <Text style={[styles.pillText, isActive && styles.pillTextActive]}>
                            {item.label} {isActive ? '✕' : ''}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </ScrollView>

              {/* Action Button: SHOW RESULTS */}
              <TouchableOpacity
                style={styles.showResultsBtn}
                onPress={handleApply}
                activeOpacity={0.85}
              >
                <Text style={styles.showResultsText}>SHOW RESULTS</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: colors.surfaceElevated,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl + 12,
    maxHeight: '75%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: spacing.md,
  },
  headerTitle: {
    fontSize: typography.fontSizes.xl,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  clearBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  clearBtnText: {
    fontSize: typography.fontSizes.sm,
    color: colors.gold,
    fontWeight: '600',
  },
  closeBtn: {
    padding: spacing.xs,
  },
  filterSection: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.fontSizes.base,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: 4,
  },
  pill: {
    backgroundColor: colors.tagPill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 7,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.pill,
  },
  pillActive: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  pillText: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  pillTextActive: {
    color: colors.textInverse,
    fontWeight: '800',
  },
  showResultsBtn: {
    backgroundColor: colors.gold,
    paddingVertical: 15,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  showResultsText: {
    fontSize: typography.fontSizes.base,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1,
  },
});
