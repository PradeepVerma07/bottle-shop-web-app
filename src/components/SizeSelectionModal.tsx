import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TouchableWithoutFeedback } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ProductVariant } from '../types/shopify';
import { colors, typography, borderRadius, spacing } from '../theme/tokens';

interface SizeSelectionModalProps {
  visible: boolean;
  onClose: () => void;
  productTitle: string;
  variants: ProductVariant[];
  selectedVariantId: string;
  onSelectVariant: (variant: ProductVariant) => void;
}

export const SizeSelectionModal: React.FC<SizeSelectionModalProps> = ({
  visible,
  onClose,
  productTitle,
  variants,
  selectedVariantId,
  onSelectVariant,
}) => {
  const [currentId, setCurrentId] = React.useState<string>(selectedVariantId);

  React.useEffect(() => {
    setCurrentId(selectedVariantId);
  }, [selectedVariantId, visible]);

  const handleConfirm = () => {
    const chosen = variants.find((v) => v.id === currentId);
    if (chosen) {
      onSelectVariant(chosen);
    }
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View style={styles.sheetContainer}>
              {/* Drag Handle */}
              <View style={styles.dragHandle} />

              {/* Header */}
              <View style={styles.headerRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>SELECT BOTTLE SIZE</Text>
                  <Text style={styles.productSubtitle} numberOfLines={1}>
                    {productTitle}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={onClose}
                  style={styles.closeBtn}
                  hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                >
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              {/* Variants Radio List */}
              <View style={styles.optionsList}>
                {variants.map((v) => {
                  const isSelected = v.id === currentId;
                  const sizeMatch = productTitle.match(/\b(\d+(\.\d+)?\s*(ml|l|fl\s*oz))\b/i);
                  const label =
                    v.bottleSize ||
                    (v.title !== 'Default Title' ? v.title : null) ||
                    (sizeMatch ? sizeMatch[0] : 'Standard Bottle (750 mL)');
                  const price = parseFloat(v.price.amount).toFixed(2);

                  return (
                    <TouchableOpacity
                      key={v.id}
                      style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                      onPress={() => setCurrentId(v.id)}
                      activeOpacity={0.8}
                    >
                      <View style={styles.radioContainer}>
                        <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                          {isSelected && <View style={styles.radioInner} />}
                        </View>
                        <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
                          {label}
                        </Text>
                      </View>

                      <Text style={[styles.optionPrice, isSelected && styles.optionPriceSelected]}>
                        ${price}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Confirm Button */}
              <TouchableOpacity
                style={styles.confirmBtn}
                onPress={handleConfirm}
                activeOpacity={0.85}
              >
                <Text style={styles.confirmBtnText}>Confirm size</Text>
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
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: colors.surfaceElevated,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl + 10,
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#4A3B30',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  modalTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1.2,
  },
  productSubtitle: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    padding: spacing.xs,
  },
  optionsList: {
    marginVertical: spacing.md,
    gap: spacing.sm,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionRowSelected: {
    borderColor: colors.gold,
    backgroundColor: colors.surfaceHighlight,
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: colors.gold,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.gold,
  },
  optionLabel: {
    fontSize: typography.fontSizes.base,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  optionLabelSelected: {
    color: colors.goldLight,
    fontWeight: '700',
  },
  optionPrice: {
    fontSize: typography.fontSizes.base,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  optionPriceSelected: {
    color: colors.textPrimary,
    fontWeight: '800',
  },
  confirmBtn: {
    backgroundColor: colors.gold,
    paddingVertical: 14,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  confirmBtnText: {
    fontSize: typography.fontSizes.base,
    fontWeight: '800',
    color: colors.textInverse,
    letterSpacing: 0.5,
  },
});
