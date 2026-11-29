import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { BRAND_CONFIG } from '../config/brandConfig';

interface HomeScreenProps {
  onNavigateToCollection: (handle: string, title?: string) => void;
  onNavigateToProduct: (handle: string) => void;
}

const { width } = Dimensions.get('window');
const GRID_ITEM_WIDTH = (width - spacing.md * 2 - spacing.md) / 2;

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigateToCollection,
  onNavigateToProduct,
}) => {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. HERO BANNER */}
      <View style={styles.heroCard}>
        <Image
          source={{ uri: BRAND_CONFIG.heroBanner.imageUrl }}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <View style={styles.heroOverlay}>
          <Text style={styles.heroTitle}>{BRAND_CONFIG.heroBanner.title}</Text>
          <View style={styles.heroDivider} />

          <TouchableOpacity
            style={styles.heroCta}
            onPress={() =>
              onNavigateToCollection(
                BRAND_CONFIG.heroBanner.categoryTarget,
                'Spirits'
              )
            }
            activeOpacity={0.85}
          >
            <Text style={styles.heroCtaText}>{BRAND_CONFIG.heroBanner.ctaText}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. "SHOP BY COLLECTION" HEADING */}
      <View style={styles.headingRow}>
        <View style={styles.headingLine} />
        <Text style={styles.sectionHeading}>SHOP BY COLLECTION</Text>
        <View style={styles.headingLine} />
      </View>

      {/* 3. 2x2 COLLECTION GRID */}
      <View style={styles.collectionGrid}>
        {BRAND_CONFIG.collectionGrid.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.gridItem}
            onPress={() => onNavigateToCollection(item.handle, item.title)}
            activeOpacity={0.88}
          >
            <Image source={{ uri: item.imageUrl }} style={styles.gridImage} resizeMode="cover" />
            <View style={styles.gridOverlay}>
              <Text style={styles.gridTitle}>{item.title}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* 4. PILL BUTTONS: GIFTS & DEALS */}
      <View style={styles.pillsRow}>
        <TouchableOpacity
          style={styles.pillBtn}
          onPress={() =>
            onNavigateToCollection(BRAND_CONFIG.pills.gifts.handle, 'Gifts & Baskets')
          }
          activeOpacity={0.85}
        >
          <Ionicons
            name={BRAND_CONFIG.pills.gifts.icon as any}
            size={18}
            color={colors.goldLight}
          />
          <Text style={styles.pillText}>{BRAND_CONFIG.pills.gifts.title}</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.pillBtn}
          onPress={() =>
            onNavigateToCollection(BRAND_CONFIG.pills.deals.handle, 'Deals & Specials')
          }
          activeOpacity={0.85}
        >
          <Ionicons
            name={BRAND_CONFIG.pills.deals.icon as any}
            size={18}
            color={colors.goldLight}
          />
          <Text style={styles.pillText}>{BRAND_CONFIG.pills.deals.title}</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* 5. HERITAGE STORY SECTION */}
      <View style={styles.heritageSection}>
        <View style={styles.heritageHeader}>
          <Text style={styles.heritageHeadline}>
            {BRAND_CONFIG.heritageStory.headline}
          </Text>
          <Text style={styles.heritageCaption}>
            {BRAND_CONFIG.heritageStory.caption}
          </Text>
        </View>

        <Text style={styles.heritageBody}>
          {BRAND_CONFIG.heritageStory.body}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  heroCard: {
    width: '100%',
    height: 380,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18, 14, 11, 0.45)',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: spacing.lg,
    paddingLeft: spacing.xl,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 2,
    textAlign: 'right',
    lineHeight: 34,
    textShadowColor: 'rgba(0,0,0,0.85)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  heroDivider: {
    width: 80,
    height: 2,
    backgroundColor: colors.gold,
    marginVertical: spacing.md,
    alignSelf: 'flex-end',
  },
  heroCta: {
    backgroundColor: colors.gold,
    paddingVertical: 12,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
    elevation: 4,
  },
  heroCtaText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1.2,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.lg,
    justifyContent: 'center',
  },
  headingLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.goldMuted,
  },
  sectionHeading: {
    fontSize: typography.fontSizes.md,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 2,
    marginHorizontal: spacing.md,
    textAlign: 'center',
  },
  collectionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  gridItem: {
    width: GRID_ITEM_WIDTH,
    height: 140,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: colors.border,
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18, 14, 11, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.sm,
  },
  gridTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 2,
    textAlign: 'center',
    textShadowColor: '#000',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  pillsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  pillBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
  },
  pillText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1.5,
  },
  heritageSection: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heritageHeader: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  heritageHeadline: {
    fontSize: typography.fontSizes.base,
    fontWeight: '900',
    color: colors.gold,
    letterSpacing: 1.5,
  },
  heritageCaption: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    fontStyle: 'italic',
    marginTop: 2,
  },
  heritageBody: {
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
    lineHeight: 20,
    textAlign: 'center',
  },
});
