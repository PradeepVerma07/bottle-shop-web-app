import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, BackHandler } from 'react-native';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { useAgeGate } from '../context/AgeGateContext';

export const AgeGateModal: React.FC = () => {
  const { isAgeVerified, isLoading, confirmAge } = useAgeGate();

  if (isLoading || isAgeVerified) {
    return null;
  }

  const handleExit = () => {
    // If user indicates they are under 21, minimize / exit
    if (BackHandler && BackHandler.exitApp) {
      BackHandler.exitApp();
    }
  };

  return (
    <Modal
      visible={!isAgeVerified}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          {/* Badge */}
          <View style={styles.badgeSeal}>
            <Text style={styles.badgeText}>21+</Text>
          </View>

          <Text style={styles.title}>WELCOME TO{'\n'}THE BOTTLE SHOP</Text>
          <Text style={styles.location}>LONGMEADOW, MA</Text>

          <View style={styles.divider} />

          <Text style={styles.disclaimer}>
            You must be at least 21 years of age to browse our catalog of fine wines, rare spirits, and craft beers.
          </Text>

          <Text style={styles.subDisclaimer}>
            By entering, you confirm you are of legal drinking age in your jurisdiction.
          </Text>

          <TouchableOpacity
            style={styles.confirmBtn}
            onPress={confirmAge}
            activeOpacity={0.85}
          >
            <Text style={styles.confirmBtnText}>I AM 21 OR OLDER</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.exitBtn}
            onPress={handleExit}
            activeOpacity={0.7}
          >
            <Text style={styles.exitBtnText}>Exit</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 7, 5, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  dialog: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    borderColor: colors.goldDark,
    padding: spacing.xl,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.6,
    shadowRadius: 15,
    elevation: 10,
  },
  badgeSeal: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.gold,
    borderWidth: 2,
    borderColor: '#E8DEC8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  badgeText: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.textInverse,
  },
  title: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 28,
    fontWeight: '400',
    color: colors.textPrimary,
    textAlign: 'center',
    letterSpacing: 0.8,
    lineHeight: 32,
  },
  location: {
    fontSize: typography.fontSizes.xs,
    color: colors.gold,
    letterSpacing: 2,
    marginTop: 4,
    fontWeight: '600',
  },
  divider: {
    width: 60,
    height: 2,
    backgroundColor: colors.goldDark,
    marginVertical: spacing.md,
  },
  disclaimer: {
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  subDisclaimer: {
    fontSize: typography.fontSizes.xs,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: spacing.lg,
  },
  confirmBtn: {
    width: '100%',
    backgroundColor: colors.gold,
    paddingVertical: 14,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  confirmBtnText: {
    fontSize: typography.fontSizes.base,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1,
  },
  exitBtn: {
    paddingVertical: 8,
  },
  exitBtnText: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
    textDecorationLine: 'underline',
  },
});
