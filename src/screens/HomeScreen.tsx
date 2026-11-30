import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Linking,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../theme/tokens';
import { BRAND_CONFIG, HeroSlideConfig } from '../config/brandConfig';
import { ProductCard } from '../components/ProductCard';
import { Product } from '../types/shopify';
import { useProviderState } from '../context/ProviderContext';

interface HomeScreenProps {
  onNavigateToCollection: (handle: string, title?: string) => void;
  onSelectProduct: (product: Product) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigateToCollection,
  onSelectProduct,
}) => {
  const { activeProvider } = useProviderState();
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [newsletterEmail, setNewsletterEmail] = useState<string>('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState<boolean>(false);

  // Auto-advance hero slides every 6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % BRAND_CONFIG.heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handleNewsletterSubscribe = () => {
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address to join our cellar list.');
      return;
    }
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
    setTimeout(() => setNewsletterSubscribed(false), 5000);
  };

  useEffect(() => {
    let isMounted = true;
    const fetchHomeCatalog = async () => {
      try {
        const response = await activeProvider.getProducts({ first: 16 });
        if (isMounted && response?.products?.length > 0) {
          // Top 4 as New Arrivals, next 4 as Featured Cellar
          setNewArrivals(response.products.slice(0, 4));
          setFeaturedProducts(response.products.slice(4, 8));
        }
      } catch (err) {
        console.warn('Failed to load home products from Shopify Storefront', err);
      } finally {
        if (isMounted) setLoadingProducts(false);
      }
    };

    fetchHomeCatalog();
    return () => {
      isMounted = false;
    };
  }, [activeProvider]);

  const currentSlide: HeroSlideConfig = BRAND_CONFIG.heroSlides[activeSlide] || BRAND_CONFIG.heroSlides[0];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. HERO SLIDESHOW (Matches eazf8k-q9.myshopify.com 1:1) */}
      <View style={styles.heroCard}>
        <Image
          source={{ uri: currentSlide.imageUrl }}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <View style={styles.heroGradientOverlay} />

        {/* Slide 1 Vintage Top-Right Signature */}
        {currentSlide.id === 'slide-1' && (
          <View style={styles.heroSignatureBox}>
            <Text style={styles.heroSignatureScript}>
              Bold Heritage.{'\n'}Exceptional Taste.
            </Text>
            <Text style={styles.heroSignatureSub}>KENTUCKY, USA</Text>
          </View>
        )}

        <View style={styles.heroOverlayContent}>
          {/* Eyebrow with horizontal accent line */}
          {currentSlide.eyebrow.includes('\n') ? (
            <View style={styles.heroEyebrowCol}>
              <Text style={styles.heroEyebrowLine1}>
                {currentSlide.eyebrow.split('\n')[0]}
              </Text>
              <View style={styles.heroEyebrowLine2Row}>
                <Text style={styles.heroEyebrow}>
                  {currentSlide.eyebrow.split('\n')[1]}
                </Text>
                <View style={styles.heroEyebrowLine} />
              </View>
            </View>
          ) : (
            <View style={styles.heroEyebrowLine2Row}>
              <Text style={styles.heroEyebrow}>{currentSlide.eyebrow}</Text>
              <View style={styles.heroEyebrowLine} />
            </View>
          )}

          {/* Big editorial headlines */}
          <Text style={styles.heroTitleWhite}>{currentSlide.titleWhite}</Text>
          <Text style={styles.heroTitleGold}>{currentSlide.titleGold}</Text>

          {/* Slide Description */}
          <Text style={styles.heroDescription}>{currentSlide.description}</Text>

          {/* CTA Button */}
          <TouchableOpacity
            style={styles.heroCta}
            onPress={() =>
              onNavigateToCollection(
                currentSlide.categoryTarget,
                currentSlide.categoryLabel
              )
            }
            activeOpacity={0.85}
          >
            <Text style={styles.heroCtaText}>{currentSlide.ctaText}</Text>
            <Ionicons name="arrow-forward" size={14} color="#15120E" />
          </TouchableOpacity>

          {/* Slide Navigation Controls: 01 / 03 + Dot Pagination */}
          <View style={styles.heroControlsRow}>
            <Text style={styles.heroSlideCounter}>
              <Text style={styles.heroCounterCurrent}>
                {currentSlide.counter.split('/')[0].trim()}
              </Text>
              <Text style={styles.heroCounterTotal}>
                {' '}/ {currentSlide.counter.split('/')[1]?.trim() || '03'}
              </Text>
            </Text>
            <View style={styles.heroDotsContainer}>
              {BRAND_CONFIG.heroSlides.map((slide, idx) => (
                <TouchableOpacity
                  key={slide.id}
                  onPress={() => setActiveSlide(idx)}
                  style={[
                    styles.heroDot,
                    activeSlide === idx ? styles.heroDotActive : styles.heroDotInactive,
                  ]}
                  hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
                />
              ))}
            </View>
          </View>
        </View>
      </View>

      {/* 2. "EXPLORE OUR COLLECTION" SECTION */}
      <View style={styles.collectionSection}>
        <View style={styles.headingRow}>
          <View style={styles.headingLine} />
          <Text style={styles.sectionHeading}>EXPLORE OUR COLLECTION</Text>
          <View style={styles.headingLine} />
        </View>

        {/* 3x2 COLLECTION GRID (6 Cards: Wine, Spirits, Beer, Ready to Drink, Gifts, Deals) */}
        <View style={styles.collectionGrid3x2}>
          {BRAND_CONFIG.collectionGrid.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.gridCard3x2}
              onPress={() => onNavigateToCollection(item.handle, item.title)}
              activeOpacity={0.88}
            >
              <Image
                source={{ uri: item.imageUrl }}
                style={styles.gridCardImage}
                resizeMode="cover"
              />
              <View style={styles.gridCardOverlay} />
              <View style={styles.gridCardContent}>
                <Text style={styles.gridCardTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                <Ionicons name="arrow-forward" size={12} color="#F4EBD9" />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 4. HERITAGE / OUR STORY SECTION (bs-story split parchment layout matching Shopify 1:1) */}
      <View style={styles.heritageCard}>
        <Image
          source={{ uri: BRAND_CONFIG.heritageStory.parchmentBackgroundUrl }}
          style={styles.heritageParchmentBg}
          resizeMode="cover"
        />
        {/* Subtle Watermark Seal */}
        <View style={styles.heritageSealBadge}>
          <Text style={styles.heritageSealText}>GOOD DRINKS{'\n'}★{'\n'}GREAT PEOPLE</Text>
        </View>

        <View style={styles.heritageInner}>
          {/* Eyebrow spanning top */}
          <Text style={styles.heritageEyebrow}>
            {BRAND_CONFIG.heritageStory.eyebrow}
          </Text>

          {/* 2-Column Side-by-Side Split: 42% text / 58% vintage photo */}
          <View style={styles.heritageSplitRow}>
            {/* Left Column: Heading, Body, Outline Button */}
            <View style={styles.heritageLeftCol}>
              <Text style={styles.heritageHeadline}>
                ROOTED IN{'\n'}LONGMEADOW{'\n'}SINCE 1963.
              </Text>
              <Text style={styles.heritageBody}>
                {BRAND_CONFIG.heritageStory.body}
              </Text>
              <TouchableOpacity
                style={styles.storyBtn}
                onPress={() => onNavigateToCollection('all', 'All Products')}
                activeOpacity={0.85}
              >
                <Text style={styles.storyBtnText}>{BRAND_CONFIG.heritageStory.ctaText}</Text>
                <Ionicons name="arrow-forward" size={11} color="#15120E" />
              </TouchableOpacity>
            </View>

            {/* Right Column: Polaroid framed photo with italic caption */}
            <View style={styles.heritageRightCol}>
              <View style={styles.polaroidFrame}>
                <Image
                  source={{ uri: BRAND_CONFIG.heritageStory.imageUrl }}
                  style={styles.polaroidImage}
                  resizeMode="cover"
                />
                <Text style={styles.polaroidCaption}>
                  {BRAND_CONFIG.heritageStory.caption}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* 5. GATHERING BANNER (bs-gathering from live Shopify store theme) */}
      <View style={styles.gatheringCard}>
        <Image
          source={{ uri: BRAND_CONFIG.gatheringBanner.imageUrl }}
          style={styles.gatheringImage}
          resizeMode="cover"
        />
        <View style={styles.gatheringOverlay}>
          <Text style={styles.gatheringHeadline}>
            {BRAND_CONFIG.gatheringBanner.headline}
          </Text>
          <Text style={styles.gatheringSub}>
            {BRAND_CONFIG.gatheringBanner.body}
          </Text>

          <TouchableOpacity
            style={styles.gatheringCta}
            onPress={() => onNavigateToCollection('all', 'All Products')}
            activeOpacity={0.85}
          >
            <Text style={styles.gatheringCtaText}>
              {BRAND_CONFIG.gatheringBanner.ctaText}
            </Text>
            <Ionicons name="arrow-forward" size={15} color={colors.textInverse} />
          </TouchableOpacity>
        </View>
      </View>

      {/* 6. SHOPIFY "NEW ARRIVALS" SECTION */}
      <View style={styles.productsSection}>
        <View style={styles.headingRow}>
          <View style={styles.headingLine} />
          <View style={{ alignItems: 'center' }}>
            <Text style={styles.sectionEyebrow}>FRESH POURS & RARE FINDS</Text>
            <Text style={styles.sectionHeading}>NEW ARRIVALS</Text>
          </View>
          <View style={styles.headingLine} />
        </View>

        {loadingProducts ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" color={colors.gold} />
            <Text style={styles.loadingText}>Loading fresh arrivals from cellar...</Text>
          </View>
        ) : newArrivals.length > 0 ? (
          <View style={styles.productsGrid}>
            {newArrivals.map((product) => (
              <View key={product.id} style={styles.productCol}>
                <ProductCard
                  product={product}
                  onPress={() => onSelectProduct(product)}
                />
              </View>
            ))}
          </View>
        ) : null}

        {/* 7. SHOPIFY "FEATURED CELLAR PICKS" SECTION */}
        {featuredProducts.length > 0 && (
          <>
            <View style={styles.headingRow}>
              <View style={styles.headingLine} />
              <Text style={styles.sectionHeading}>FEATURED CELLAR PICKS</Text>
              <View style={styles.headingLine} />
            </View>

            <View style={styles.productsGrid}>
              {featuredProducts.map((product) => (
                <View key={product.id} style={styles.productCol}>
                  <ProductCard
                    product={product}
                    onPress={() => onSelectProduct(product)}
                  />
                </View>
              ))}
            </View>
          </>
        )}
      </View>

      {/* 8. VISIT OUR STORE SHOWCASE (bs-store split layout matching Shopify 1:1) */}
      <View style={styles.storeFeatureCard}>
        {/* Left Panel: Authentic Wood Planks with Store Details */}
        <View style={styles.storeLeftPanel}>
          <Image
            source={{ uri: BRAND_CONFIG.storeShowcase.woodBackgroundUrl }}
            style={styles.storeWoodBg}
            resizeMode="cover"
          />
          <View style={styles.storeWoodOverlay} />

          <View style={styles.storeContentContainer}>
            {/* Eyebrow with horizontal accent line */}
            <View style={styles.storeEyebrowRow}>
              <Text style={styles.storeFeatureEyebrow}>
                {BRAND_CONFIG.storeShowcase.eyebrow}
              </Text>
              <View style={styles.storeEyebrowLine} />
            </View>

            {/* Split Anton Headings: Cream / Gold */}
            <Text style={styles.storeHeadingMain}>
              {BRAND_CONFIG.storeShowcase.headlineMain}
            </Text>
            <Text style={styles.storeHeadingAccent}>
              {BRAND_CONFIG.storeShowcase.headlineAccent}
            </Text>

            {/* Body */}
            <Text style={styles.storeFeatureBody}>
              {BRAND_CONFIG.storeShowcase.body}
            </Text>

            {/* Details with Circular Outline Badges */}
            <View style={styles.storeDetailsList}>
              <View style={styles.storeDetailItem}>
                <View style={styles.storeDetailIconCircle}>
                  <Ionicons name="location-outline" size={10} color="#D6AD74" />
                </View>
                <Text style={styles.storeDetailText}>
                  {BRAND_CONFIG.storeShowcase.location}
                </Text>
              </View>

              <View style={styles.storeDetailItem}>
                <View style={styles.storeDetailIconCircle}>
                  <Ionicons name="time-outline" size={10} color="#D6AD74" />
                </View>
                <View>
                  <Text style={styles.storeDetailText}>
                    {BRAND_CONFIG.storeShowcase.hoursLine1}
                  </Text>
                  <Text style={styles.storeDetailText}>
                    {BRAND_CONFIG.storeShowcase.hoursLine2}
                  </Text>
                </View>
              </View>

              <View style={styles.storeDetailItem}>
                <View style={styles.storeDetailIconCircle}>
                  <Ionicons name="call-outline" size={10} color="#D6AD74" />
                </View>
                <Text style={styles.storeDetailText}>
                  {BRAND_CONFIG.storeShowcase.phone}
                </Text>
              </View>
            </View>

            {/* Single Directions Button */}
            <TouchableOpacity
              style={styles.storeDirectionsBtn}
              onPress={() => {
                const q = encodeURIComponent('The Bottle Shop, 923 Shaker Road, Longmeadow, MA 01106');
                Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${q}`);
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.storeDirectionsBtnText}>
                {BRAND_CONFIG.storeShowcase.ctaText}
              </Text>
              <Ionicons name="arrow-forward" size={12} color="#15120E" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Right Panel: Sipping Station Store Interior Photo */}
        <View style={styles.storeRightPanel}>
          <Image
            source={{ uri: BRAND_CONFIG.storeShowcase.imageUrl }}
            style={styles.storePhoto}
            resizeMode="cover"
          />
        </View>
      </View>

      {/* 9. STAY IN THE POUR (Newsletter) */}
      <View style={styles.newsletterCard}>
        <Text style={styles.newsletterEyebrow}>JOIN OUR CELLAR LIST</Text>
        <Text style={styles.newsletterTitle}>STAY IN THE POUR</Text>
        <Text style={styles.newsletterSubtitle}>
          Get the latest rare releases, special offers and local events.
        </Text>

        {newsletterSubscribed ? (
          <View style={styles.subscribedBox}>
            <Ionicons name="checkmark-circle" size={20} color={colors.gold} />
            <Text style={styles.subscribedText}>You're on the cellar list! Welcome to The Bottle Shop.</Text>
          </View>
        ) : (
          <View style={styles.newsletterInputRow}>
            <TextInput
              style={styles.emailInput}
              placeholder="Your email address"
              placeholderTextColor={colors.textMuted}
              value={newsletterEmail}
              onChangeText={setNewsletterEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              style={styles.subscribeBtn}
              onPress={handleNewsletterSubscribe}
              activeOpacity={0.85}
            >
              <Text style={styles.subscribeBtnText}>SUBSCRIBE</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* 10. APP BOTTOM BRANDING (Kept intact per user instruction) */}
      <View style={styles.appFooter}>
        <View style={styles.footerStarRow}>
          <View style={styles.starLine} />
          <Text style={styles.footerStar}>★</Text>
          <View style={styles.starLine} />
        </View>
        <Text style={styles.footerStoreTitle}>THE BOTTLE SHOP</Text>
        <Text style={styles.footerStoreAddress}>923 Shaker Road, Longmeadow, MA 01106</Text>
        <Text style={styles.footerStoreHours}>Mon–Sat: 9:00 AM – 9:00 PM · Sun: 10:00 AM – 6:00 PM</Text>
        <TouchableOpacity onPress={() => Linking.openURL('tel:+14133842154')}>
          <Text style={styles.footerStorePhone}>Call: (413) 384-2154</Text>
        </TouchableOpacity>
        <Text style={styles.footerCompliance}>• Please Drink Responsibly · 21+ Only •</Text>
        <Text style={styles.footerMotto}>Support Local. Drink Better.</Text>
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
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: spacing.xxl,
  },

  // 1. Hero Slideshow (100% full-bleed edge-to-edge matching Shopify)
  heroCard: {
    width: '100%',
    minHeight: 440,
    borderRadius: 0,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 0,
    backgroundColor: '#120E0B',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  heroGradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(12, 9, 7, 0.62)',
  },
  heroSignatureBox: {
    position: 'absolute',
    top: 24,
    right: 16,
    zIndex: 10,
    alignItems: 'center',
    maxWidth: 130,
  },
  heroSignatureScript: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontStyle: 'italic',
    fontSize: 12.5,
    color: '#D6AD74',
    textAlign: 'center',
    lineHeight: 16,
    transform: [{ rotate: '-7deg' }],
  },
  heroSignatureSub: {
    fontSize: 7.5,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: '#F4EBD9',
    marginTop: 6,
    textAlign: 'center',
  },
  heroOverlayContent: {
    paddingHorizontal: 16,
    paddingVertical: spacing.lg,
    paddingBottom: spacing.md,
    justifyContent: 'flex-end',
    minHeight: 440,
  },
  heroEyebrowCol: {
    marginBottom: 6,
  },
  heroEyebrowLine1: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#D6AD74',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  heroEyebrowLine2Row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  heroEyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#D6AD74',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  heroEyebrowLine: {
    width: 32,
    height: 1,
    backgroundColor: '#D6AD74',
    opacity: 0.65,
  },
  heroTitleWhite: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 36,
    fontWeight: '900',
    color: '#F4EBD9',
    letterSpacing: 0.5,
    lineHeight: 37,
    textTransform: 'uppercase',
    textShadowColor: 'rgba(0,0,0,0.85)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  heroTitleGold: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 26,
    fontWeight: '900',
    color: '#D6AD74',
    letterSpacing: 0.5,
    lineHeight: 28,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
    textShadowColor: 'rgba(0,0,0,0.85)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  heroDescription: {
    fontSize: 12,
    color: '#F4EBD9',
    opacity: 0.9,
    lineHeight: 17,
    marginBottom: 14,
    maxWidth: 280,
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    backgroundColor: '#D6AD74',
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 16,
  },
  heroCtaText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#15120E',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  heroControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: spacing.xs,
  },
  heroSlideCounter: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  heroCounterCurrent: {
    color: '#F4EBD9',
  },
  heroCounterTotal: {
    color: 'rgba(244, 235, 217, 0.65)',
  },
  heroDotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  heroDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  heroDotActive: {
    backgroundColor: '#FFFFFF',
  },
  heroDotInactive: {
    borderWidth: 1,
    borderColor: '#FFFFFF',
    backgroundColor: 'transparent',
  },

  // Headings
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
  sectionEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 2,
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  sectionHeading: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: typography.fontSizes.md,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 2,
    marginHorizontal: spacing.md,
    textAlign: 'center',
  },

  // 2. 3x2 Collection Grid Section (Full-width band matching Shopify 1:1)
  collectionSection: {
    width: '100%',
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 20,
    backgroundColor: '#15120E',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(189, 162, 118, 0.22)',
  },
  collectionGrid3x2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    justifyContent: 'space-between',
    width: '100%',
  },
  gridCard3x2: {
    width: '31.5%',
    height: 90,
    minHeight: 90,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#d6ad74b0',
    backgroundColor: '#1E1813',
    padding: 7,
    justifyContent: 'flex-end',
  },
  gridCardImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  gridCardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 9, 8, 0.45)',
  },
  gridCardContent: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    width: '100%',
    gap: 4,
    zIndex: 2,
  },
  gridCardTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 13,
    fontWeight: '400',
    color: '#F4EBD9',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    lineHeight: 14,
    flex: 1,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },

  // 3. Heritage Story Card (Warm parchment 2-column split matching Shopify 1:1)
  heritageCard: {
    width: '100%',
    position: 'relative',
    backgroundColor: '#EADFC9',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(189, 162, 118, 0.22)',
    overflow: 'hidden',
    paddingVertical: 18,
    paddingHorizontal: 12,
  },
  heritageParchmentBg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  heritageSealBadge: {
    position: 'absolute',
    top: 10,
    right: 12,
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1.5,
    borderColor: 'rgba(214, 173, 116, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-16deg' }],
    zIndex: 1,
  },
  heritageSealText: {
    fontSize: 5.5,
    fontWeight: '700',
    color: '#8A6D3B',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  heritageInner: {
    zIndex: 2,
    width: '100%',
  },
  heritageEyebrow: {
    fontSize: 9,
    fontWeight: '700',
    color: '#6B5A45',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  heritageSplitRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    width: '100%',
  },
  heritageLeftCol: {
    width: '42%',
  },
  heritageHeadline: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 19,
    fontWeight: '400',
    color: '#15120E',
    letterSpacing: 0.5,
    lineHeight: 20,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  heritageBody: {
    fontSize: 9.5,
    color: '#2B2118',
    lineHeight: 13.5,
    marginBottom: 10,
  },
  storyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    borderWidth: 1,
    borderColor: '#15120E',
    borderRadius: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  storyBtnText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15120E',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  heritageRightCol: {
    width: '58%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  polaroidFrame: {
    backgroundColor: '#F5EAD5',
    padding: 5,
    paddingBottom: 8,
    borderRadius: 3,
    transform: [{ rotate: '-1deg' }],
    width: '100%',
    marginTop: 12,
    shadowColor: '#4E3615',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  polaroidImage: {
    width: '100%',
    height: 110,
    borderRadius: 2,
  },
  polaroidCaption: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontStyle: 'italic',
    fontSize: 9.5,
    color: '#5A4632',
    textAlign: 'right',
    marginTop: 5,
  },

  // 4. Gathering Card (Full bleed matching Shopify)
  gatheringCard: {
    width: '100%',
    borderRadius: 0,
    overflow: 'hidden',
    position: 'relative',
    height: 240,
    borderWidth: 0,
    backgroundColor: '#120E0B',
  },
  gatheringImage: {
    width: '100%',
    height: '100%',
  },
  gatheringOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 11, 8, 0.62)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  gatheringHeadline: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 18,
    fontWeight: '900',
    color: colors.goldLight,
    letterSpacing: 1.5,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  gatheringSub: {
    fontSize: 12,
    color: '#E8DED3',
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 300,
    marginBottom: spacing.md,
  },
  gatheringCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.gold,
    paddingVertical: 10,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.sm,
  },
  gatheringCtaText: {
    fontSize: 11,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },

  // 5. Products Section
  productsSection: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: spacing.lg,
  },
  loadingBox: {
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  productCol: {
    width: '48%',
    marginBottom: spacing.xs,
  },

  // 6. Store Showcase (Side-by-side split layout matching Shopify 1:1)
  storeFeatureCard: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#15120E',
    borderTopWidth: 1,
    borderTopColor: 'rgba(189, 162, 118, 0.22)',
    overflow: 'hidden',
    minHeight: 345,
  },
  storeLeftPanel: {
    width: '42%',
    position: 'relative',
    justifyContent: 'center',
  },
  storeWoodBg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  storeWoodOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(21, 18, 14, 0.2)',
  },
  storeContentContainer: {
    paddingVertical: 14,
    paddingHorizontal: 10,
    justifyContent: 'space-between',
    flex: 1,
    zIndex: 2,
  },
  storeEyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  storeFeatureEyebrow: {
    fontSize: 9,
    fontWeight: '700',
    color: '#D6AD74',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  storeEyebrowLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#D6AD74',
    opacity: 0.65,
  },
  storeHeadingMain: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 19,
    fontWeight: '400',
    color: '#F4EBD9',
    letterSpacing: 0.5,
    lineHeight: 21,
    textTransform: 'uppercase',
  },
  storeHeadingAccent: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 19,
    fontWeight: '400',
    color: '#D6AD74',
    letterSpacing: 0.5,
    lineHeight: 21,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  storeFeatureBody: {
    fontSize: 9.5,
    color: '#F4EBD9',
    opacity: 0.9,
    lineHeight: 13.5,
    marginBottom: 8,
  },
  storeDetailsList: {
    gap: 6,
    marginBottom: 10,
  },
  storeDetailItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 5,
  },
  storeDetailIconCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D6AD74',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  storeDetailText: {
    fontSize: 9,
    color: '#F4EBD9',
    lineHeight: 12.5,
  },
  storeDirectionsBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D6AD74',
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: 4,
    gap: 4,
  },
  storeDirectionsBtnText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#15120E',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  storeRightPanel: {
    width: '58%',
    height: '100%',
  },
  storePhoto: {
    width: '100%',
    height: '100%',
  },

  // 7. Newsletter (Full bleed matching Shopify)
  newsletterCard: {
    width: '100%',
    backgroundColor: colors.surfaceElevated,
    borderRadius: 0,
    borderWidth: 0,
    borderTopWidth: 1,
    borderTopColor: 'rgba(189, 162, 118, 0.22)',
    padding: spacing.lg,
    alignItems: 'center',
  },
  newsletterEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.gold,
    letterSpacing: 2,
    marginBottom: 4,
  },
  newsletterTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 18,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  newsletterSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 17,
  },
  subscribedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(197, 155, 81, 0.12)',
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: borderRadius.sm,
    marginTop: spacing.md,
  },
  subscribedText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.goldLight,
  },
  newsletterInputRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    width: '100%',
  },
  emailInput: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 13,
    color: colors.textPrimary,
  },
  subscribeBtn: {
    backgroundColor: colors.gold,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subscribeBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: 1,
  },

  // 8. Custom Footer (Preserved Intact)
  appFooter: {
    marginTop: spacing.xxl,
    paddingTop: spacing.lg,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: 'center',
  },
  footerStarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '60%',
    marginBottom: spacing.md,
  },
  starLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.goldMuted,
  },
  footerStar: {
    fontSize: 14,
    color: colors.gold,
    marginHorizontal: spacing.sm,
  },
  footerStoreTitle: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 1.5,
  },
  footerStoreAddress: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  footerStoreHours: {
    fontSize: 12,
    color: colors.goldLight,
    marginTop: 2,
    fontWeight: '500',
  },
  footerStorePhone: {
    fontSize: 12,
    color: colors.gold,
    marginTop: 4,
    fontWeight: '700',
  },
  footerCompliance: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
  footerMotto: {
    fontFamily: typography.fontFamilyDisplay,
    fontSize: 13,
    color: colors.gold,
    marginTop: 4,
    fontStyle: 'italic',
  },
});
