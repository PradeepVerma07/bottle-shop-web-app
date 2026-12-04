import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../theme/tokens';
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
  const scrollRef = useRef<ScrollView>(null);
  const sectionOffsets = useRef<{ story: number; store: number; newsletter: number }>({
    story: 500,
    store: 1200,
    newsletter: 1600,
  });

  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [newsletterEmail, setNewsletterEmail] = useState<string>('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState<boolean>(false);
  const [openFooterSection, setOpenFooterSection] = useState<'shop' | 'about' | 'store' | null>(null);

  // Auto-advance hero slides every 5 seconds matching data-interval="5" on Shopify
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % BRAND_CONFIG.heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleNewsletterSubscribe = () => {
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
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
        const response = await activeProvider.getProducts({
          first: 8,
          sortKey: 'CREATED_AT',
          reverse: true,
        });
        if (isMounted && response?.products?.length > 0) {
          setNewArrivals(response.products.slice(0, 4));
        }
      } catch (err) {
        console.warn('Failed to load home New Arrivals from Shopify Storefront', err);
      } finally {
        if (isMounted) setLoadingProducts(false);
      }
    };

    fetchHomeCatalog();
    return () => {
      isMounted = false;
    };
  }, [activeProvider]);

  const scrollToSection = (key: 'story' | 'store' | 'newsletter') => {
    scrollRef.current?.scrollTo({ y: sectionOffsets.current[key] || 0, animated: true });
  };

  const toggleFooterDisclosure = (key: 'shop' | 'about' | 'store') => {
    setOpenFooterSection((prev) => (prev === key ? null : key));
  };

  const currentSlide: HeroSlideConfig =
    BRAND_CONFIG.heroSlides[activeSlide] || BRAND_CONFIG.heroSlides[0];
  const row1Collections = BRAND_CONFIG.collectionGrid.slice(0, 3);
  const row2Collections = BRAND_CONFIG.collectionGrid.slice(3, 6);

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. HERO SLIDESHOW (shopify-section-template__hero) */}
      <View style={styles.heroCard}>
        <Image
          source={{ uri: currentSlide.imageUrl }}
          style={styles.heroImage}
          resizeMode="cover"
        />
        {/* Left-to-right directional dark shade matching Shopify linear-gradient(90deg, #0e0c09 0%, #0e0c09d0 36%, #0e0c0920 59%, transparent 76%) */}
        <View style={styles.heroShadeLeft} pointerEvents="none" />
        <View style={styles.heroShadeMid} pointerEvents="none" />
        <View style={styles.heroShadeOverall} pointerEvents="none" />

        {/* Slide 1 Vintage Top-Right Signature (.bs-hero__signature) */}
        {currentSlide.id === 'slide-1' && (
          <View style={styles.heroSignatureBox} pointerEvents="none">
            <Text style={styles.heroSignatureScript}>
              Bold Heritage.{'\n'}Exceptional Taste.
            </Text>
            <Text style={styles.heroSignatureSub}>KENTUCKY, USA</Text>
          </View>
        )}

        {/* Left Content Column (.bs-hero__content) */}
        <View style={styles.heroContentCol}>
          {currentSlide.eyebrow.includes('\n') ? (
            <View style={styles.heroEyebrowWrap}>
              <Text style={styles.heroEyebrowText}>
                {currentSlide.eyebrow.split('\n')[0]}
              </Text>
              <View style={styles.heroEyebrowRow}>
                <Text style={styles.heroEyebrowText}>
                  {currentSlide.eyebrow.split('\n')[1]}
                </Text>
                <View style={styles.heroEyebrowLine} />
              </View>
            </View>
          ) : (
            <View style={[styles.heroEyebrowRow, styles.heroEyebrowWrap]}>
              <Text style={styles.heroEyebrowText}>{currentSlide.eyebrow}</Text>
              <View style={styles.heroEyebrowLine} />
            </View>
          )}

          <Text style={styles.heroTitleWhite}>{currentSlide.titleWhite}</Text>
          <Text style={styles.heroTitleGold}>{currentSlide.titleGold}</Text>

          <Text style={styles.heroDescription}>{currentSlide.description}</Text>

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
        </View>

        {/* Bottom-Left Slide Controls (.bs-hero__controls: 01 / 03 + Dots) */}
        <View style={styles.heroControlsRow}>
          <Text style={styles.heroSlideCounter}>
            <Text style={styles.heroCounterCurrent}>
              {currentSlide.counter.split('/')[0].trim()}
            </Text>
            <Text style={styles.heroCounterTotal}>
              {'  '}/ {currentSlide.counter.split('/')[1]?.trim() || '03'}
            </Text>
          </Text>

          <View style={styles.heroDotsRow}>
            {BRAND_CONFIG.heroSlides.map((slide, idx) => (
              <TouchableOpacity
                key={slide.id}
                onPress={() => setActiveSlide(idx)}
                style={styles.heroDotTouch}
                accessibilityLabel={`Slide ${idx + 1} of ${BRAND_CONFIG.heroSlides.length}`}
              >
                <View
                  style={[
                    styles.heroDot,
                    activeSlide === idx ? styles.heroDotActive : styles.heroDotInactive,
                  ]}
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* 2. EXPLORE OUR COLLECTION (shopify-section-template__collections) */}
      <View style={styles.collectionSection}>
        <View style={styles.collectionHeadingWrap}>
          <View style={styles.collectionHeadingLine} />
          <Text style={styles.collectionHeadingText}>EXPLORE OUR COLLECTION</Text>
          <View style={styles.collectionHeadingLine} />
        </View>

        {/* Unbreakable 2-Row x 3-Column Flex Grid for every Android screen DPI */}
        <View style={styles.collectionGridWrap}>
          {[row1Collections, row2Collections].map((rowItems, rowIdx) => (
            <View key={`col-row-${rowIdx}`} style={styles.collectionGridRow}>
              {rowItems.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.gridCard}
                  onPress={() => onNavigateToCollection(item.handle, item.title)}
                  activeOpacity={0.88}
                >
                  <Image
                    source={{ uri: item.imageUrl }}
                    style={styles.gridCardImage}
                    resizeMode="cover"
                  />
                  <View style={styles.gridCardShadeTop} />
                  <View style={styles.gridCardShadeBottom} />
                  <View style={styles.gridCardContent}>
                    <Text style={styles.gridCardTitle} numberOfLines={2}>
                      {item.displayTitle}
                    </Text>
                    <Ionicons name="arrow-forward" size={14} color="#F4EBD9" />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </View>
      </View>

      {/* 3. HERITAGE / STORY SECTION (shopify-section-template__story) */}
      <View
        style={styles.heritageSection}
        onLayout={(e) => {
          sectionOffsets.current.story = e.nativeEvent.layout.y;
        }}
      >
        <Image
          source={{ uri: BRAND_CONFIG.heritageStory.parchmentBackgroundUrl }}
          style={styles.parchmentBg}
          resizeMode="cover"
        />

        {/* Circular Stamp Seal (.bs-seal) */}
        <View style={styles.sealBadge} pointerEvents="none">
          <Text style={styles.sealText}>GOOD DRINKS</Text>
          <Ionicons name="star" size={11} color="#9C7840" />
          <Text style={styles.sealText}>GREAT PEOPLE</Text>
        </View>

        <View style={styles.heritageInner}>
          <Text style={styles.heritageEyebrow}>
            {BRAND_CONFIG.heritageStory.eyebrow}
          </Text>

          {/* 40% / 60% Side-by-Side Split matching #MainContent[data-template=index] .bs-story__inner */}
          <View style={styles.heritageSplitRow}>
            <View style={styles.heritageLeftCol}>
              <Text style={styles.heritageHeading}>
                {BRAND_CONFIG.heritageStory.headline}
              </Text>
              <Text style={styles.heritageCopy}>
                {BRAND_CONFIG.heritageStory.body}
              </Text>
              <TouchableOpacity
                style={styles.storyOutlineBtn}
                onPress={() => scrollToSection('store')}
                activeOpacity={0.8}
              >
                <Text style={styles.storyOutlineBtnText}>
                  {BRAND_CONFIG.heritageStory.ctaText}
                </Text>
                <Ionicons name="arrow-forward" size={12} color="#15120E" />
              </TouchableOpacity>
            </View>

            <View style={styles.heritageRightCol}>
              <View style={styles.polaroidFrame}>
                <Image
                  source={{ uri: BRAND_CONFIG.heritageStory.imageUrl }}
                  style={styles.polaroidPhoto}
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

      {/* 4. GATHERING BANNER (shopify-section-template__gathering — Left-aligned Anton white) */}
      <View style={styles.gatheringSection}>
        <Image
          source={{ uri: BRAND_CONFIG.gatheringBanner.imageUrl }}
          style={styles.gatheringImage}
          resizeMode="cover"
        />
        <View style={styles.gatheringShadeLeft} pointerEvents="none" />
        <View style={styles.gatheringShadeOverall} pointerEvents="none" />

        <View style={styles.gatheringInner}>
          <View style={styles.gatheringCopyCol}>
            <Text style={styles.gatheringHeading}>
              {BRAND_CONFIG.gatheringBanner.headline}
            </Text>
            <Text style={styles.gatheringBody}>
              {BRAND_CONFIG.gatheringBanner.body}
            </Text>

            <TouchableOpacity
              style={styles.gatheringSolidBtn}
              onPress={() => onNavigateToCollection('all', 'All products')}
              activeOpacity={0.85}
            >
              <Text style={styles.gatheringSolidBtnText}>
                {BRAND_CONFIG.gatheringBanner.ctaText}
              </Text>
              <Ionicons name="arrow-forward" size={13} color="#15120E" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 5. NEW ARRIVALS CAROUSEL (shopify-section-template__bottle_new_arrivals_hXpAHH) */}
      <View style={styles.newArrivalsSection}>
        <Image
          source={{ uri: BRAND_CONFIG.storeShowcase.woodBackgroundUrl }}
          style={styles.newArrivalsWoodBg}
          resizeMode="repeat"
        />

        <View style={styles.newArrivalsHeader}>
          <View style={styles.eyebrowWithLineRow}>
            <Text style={styles.goldEyebrowText}>FRESH POURS & RARE FINDS</Text>
            <View style={styles.goldEyebrowLine} />
          </View>
          <Text style={styles.newArrivalsHeading}>NEW ARRIVALS</Text>
        </View>

        {loadingProducts ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" color={colors.gold} />
            <Text style={styles.loadingText}>Loading fresh pours...</Text>
          </View>
        ) : newArrivals.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={256}
            decelerationRate="fast"
            contentContainerStyle={styles.carouselTrack}
          >
            {newArrivals.map((product) => (
              <View key={product.id} style={styles.carouselItemWrap}>
                <ProductCard
                  product={product}
                  badgeLabel="NEW"
                  carouselMode
                  onPress={() => onSelectProduct(product)}
                />
              </View>
            ))}
          </ScrollView>
        ) : null}
      </View>

      {/* 6. STORE SHOWCASE (shopify-section-template__store — 38% Wood / 62% Sipping Station Photo) */}
      <View
        style={styles.storeSection}
        onLayout={(e) => {
          sectionOffsets.current.store = e.nativeEvent.layout.y;
        }}
      >
        {/* Left Wood Panel */}
        <View style={styles.storeLeftPanel}>
          <Image
            source={{ uri: BRAND_CONFIG.storeShowcase.woodBackgroundUrl }}
            style={styles.storeWoodBg}
            resizeMode="cover"
          />
          <View style={styles.storeWoodShade} />

          <View style={styles.storePanelContent}>
            <View style={styles.storeEyebrowRow}>
              <Text style={styles.storeEyebrowText}>
                {BRAND_CONFIG.storeShowcase.eyebrow}
              </Text>
              <View style={styles.storeEyebrowLine} />
            </View>

            <Text style={styles.storeHeadingMain} numberOfLines={1}>
              {BRAND_CONFIG.storeShowcase.headlineMain}
            </Text>
            <Text style={styles.storeHeadingAccent} numberOfLines={1}>
              {BRAND_CONFIG.storeShowcase.headlineAccent}
            </Text>

            <Text style={styles.storeCopy}>
              {BRAND_CONFIG.storeShowcase.body}
            </Text>

            <View style={styles.storeDetailsList}>
              <View style={styles.storeDetailRow}>
                <View style={styles.storeDetailCircle}>
                  <Ionicons name="location-outline" size={11} color="#D6AD74" />
                </View>
                <Text style={styles.storeDetailText}>
                  {BRAND_CONFIG.storeShowcase.location}
                </Text>
              </View>

              <View style={styles.storeDetailRow}>
                <View style={styles.storeDetailCircle}>
                  <Ionicons name="time-outline" size={11} color="#D6AD74" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.storeDetailText}>
                    {BRAND_CONFIG.storeShowcase.hoursLine1}
                  </Text>
                  <Text style={styles.storeDetailText}>
                    {BRAND_CONFIG.storeShowcase.hoursLine2}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.storeDetailRow}
                onPress={() => Linking.openURL(`tel:${BRAND_CONFIG.storeShowcase.phoneDial}`)}
                activeOpacity={0.75}
              >
                <View style={styles.storeDetailCircle}>
                  <Ionicons name="call-outline" size={11} color="#D6AD74" />
                </View>
                <Text style={styles.storeDetailText}>
                  {BRAND_CONFIG.storeShowcase.phone}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.storeDirectionsBtn}
              onPress={() => {
                const q = encodeURIComponent('The Bottle Shop Longmeadow MA');
                Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${q}`);
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.storeDirectionsBtnText}>
                {BRAND_CONFIG.storeShowcase.ctaText}
              </Text>
              <Ionicons name="arrow-forward" size={13} color="#15120E" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Right Interior Photo Panel (absoluteFillObject guarantees non-zero height on Android Yoga!) */}
        <View style={styles.storeRightPanel}>
          <Image
            source={{ uri: BRAND_CONFIG.storeShowcase.imageUrl }}
            style={styles.storePhoto}
            resizeMode="cover"
          />
        </View>
      </View>

      {/* 7. NEWSLETTER (shopify-section-template__newsletter — 43% / 57% split over bs-newsletter.png) */}
      <View
        style={styles.newsletterSection}
        onLayout={(e) => {
          sectionOffsets.current.newsletter = e.nativeEvent.layout.y;
        }}
      >
        <Image
          source={{ uri: BRAND_CONFIG.newsletterBackgroundUrl }}
          style={styles.newsletterBg}
          resizeMode="cover"
        />
        <View style={styles.newsletterShade} />

        <View style={styles.newsletterInner}>
          <View style={styles.newsletterLeftCol}>
            <Text style={styles.newsletterHeading}>STAY IN THE POUR</Text>
            <Text style={styles.newsletterCopy}>
              Get the latest releases, special offers and local events.
            </Text>
          </View>

          <View style={styles.newsletterRightCol}>
            {newsletterSubscribed ? (
              <View style={styles.subscribedBanner}>
                <Ionicons name="checkmark-circle" size={16} color="#D6AD74" />
                <Text style={styles.subscribedBannerText}>Thanks for subscribing!</Text>
              </View>
            ) : (
              <View style={styles.newsletterFieldBox}>
                <TextInput
                  style={styles.newsletterInput}
                  placeholder="Your email address"
                  placeholderTextColor="rgba(244, 235, 217, 0.7)"
                  value={newsletterEmail}
                  onChangeText={setNewsletterEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity
                  style={styles.newsletterArrowBtn}
                  onPress={handleNewsletterSubscribe}
                  activeOpacity={0.85}
                  accessibilityLabel="Subscribe"
                >
                  <Ionicons name="arrow-forward" size={18} color="#15120E" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* 8. SHOPIFY FOOTER (shopify-section-sections__bottle_footer — 1:1 Mobile Footer) */}
      <View style={styles.footerSection}>
        <Image
          source={{ uri: BRAND_CONFIG.footerBackgroundUrl }}
          style={styles.footerBg}
          resizeMode="cover"
        />
        <View style={styles.footerShade} />

        <View style={styles.footerInner}>
          <View style={styles.footerTopGrid}>
            {/* Left Brand Logo */}
            <View style={styles.footerBrandCol}>
              <Image
                source={{ uri: BRAND_CONFIG.logoUrl }}
                style={styles.footerLogo}
                resizeMode="contain"
              />
            </View>

            {/* Right Accordion Disclosures (Shop / About / Store) */}
            <View style={styles.footerDisclosuresCol}>
              {/* SHOP */}
              <View style={styles.disclosureBlock}>
                <TouchableOpacity
                  style={styles.disclosureHeader}
                  onPress={() => toggleFooterDisclosure('shop')}
                  activeOpacity={0.75}
                >
                  <Text style={styles.disclosureTitle}>SHOP</Text>
                  <Ionicons
                    name={openFooterSection === 'shop' ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#F4EBD9"
                  />
                </TouchableOpacity>
                {openFooterSection === 'shop' && (
                  <View style={styles.disclosureBody}>
                    {[
                      { label: 'Wine', handle: 'wine' },
                      { label: 'Spirits', handle: 'spirits' },
                      { label: 'Beer', handle: 'beer' },
                      { label: 'Ready to drink', handle: 'ready-to-drink' },
                      { label: 'Gifts', handle: 'gifts' },
                    ].map((link) => (
                      <TouchableOpacity
                        key={link.handle}
                        onPress={() => onNavigateToCollection(link.handle, link.label)}
                        style={styles.disclosureLinkBtn}
                      >
                        <Text style={styles.disclosureLinkText}>{link.label}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {/* ABOUT */}
              <View style={styles.disclosureBlock}>
                <TouchableOpacity
                  style={styles.disclosureHeader}
                  onPress={() => toggleFooterDisclosure('about')}
                  activeOpacity={0.75}
                >
                  <Text style={styles.disclosureTitle}>ABOUT</Text>
                  <Ionicons
                    name={openFooterSection === 'about' ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#F4EBD9"
                  />
                </TouchableOpacity>
                {openFooterSection === 'about' && (
                  <View style={styles.disclosureBody}>
                    <TouchableOpacity
                      onPress={() => scrollToSection('story')}
                      style={styles.disclosureLinkBtn}
                    >
                      <Text style={styles.disclosureLinkText}>Our story</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => scrollToSection('store')}
                      style={styles.disclosureLinkBtn}
                    >
                      <Text style={styles.disclosureLinkText}>Visit us</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => scrollToSection('newsletter')}
                      style={styles.disclosureLinkBtn}
                    >
                      <Text style={styles.disclosureLinkText}>Events</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => scrollToSection('store')}
                      style={styles.disclosureLinkBtn}
                    >
                      <Text style={styles.disclosureLinkText}>Contact</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {/* STORE */}
              <View style={styles.disclosureBlock}>
                <TouchableOpacity
                  style={styles.disclosureHeader}
                  onPress={() => toggleFooterDisclosure('store')}
                  activeOpacity={0.75}
                >
                  <Text style={styles.disclosureTitle}>STORE</Text>
                  <Ionicons
                    name={openFooterSection === 'store' ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#F4EBD9"
                  />
                </TouchableOpacity>
                {openFooterSection === 'store' && (
                  <View style={styles.disclosureBody}>
                    <TouchableOpacity
                      onPress={() => scrollToSection('store')}
                      style={styles.disclosureContactRow}
                    >
                      <Ionicons name="location-outline" size={15} color="#D6AD74" />
                      <Text style={styles.disclosureLinkText}>Longmeadow, MA</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => scrollToSection('store')}
                      style={styles.disclosureContactRow}
                    >
                      <Ionicons name="time-outline" size={15} color="#D6AD74" />
                      <Text style={styles.disclosureLinkText}>Store hours</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => Linking.openURL('tel:+14135550123')}
                      style={styles.disclosureContactRow}
                    >
                      <Ionicons name="call-outline" size={15} color="#D6AD74" />
                      <Text style={styles.disclosureLinkText}>(413) 555–0123</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          </View>

          {/* Bottom Legal Row (.bs-footer__bottom) */}
          <View style={styles.footerBottomBar}>
            <Text style={styles.footerLegalText}>
              © 2026 The Bottle Shop. All rights reserved.   |   Drink responsibly.   |   21+ only.
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#15120E',
  },
  contentContainer: {
    paddingBottom: 0,
  },

  // 1. Hero Slideshow
  heroCard: {
    width: '100%',
    minHeight: 350,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#100D09',
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  heroShadeLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '48%',
    backgroundColor: 'rgba(14, 12, 9, 0.72)',
  },
  heroShadeMid: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '48%',
    width: '22%',
    backgroundColor: 'rgba(14, 12, 9, 0.34)',
  },
  heroShadeOverall: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(14, 12, 9, 0.18)',
  },
  heroSignatureBox: {
    position: 'absolute',
    top: 26,
    right: 14,
    maxWidth: 112,
    alignItems: 'center',
    zIndex: 5,
  },
  heroSignatureScript: {
    fontFamily: typography.fontFamilySerif,
    fontStyle: 'italic',
    fontSize: 12,
    lineHeight: 15,
    color: '#D6AD74',
    textAlign: 'center',
    transform: [{ rotate: '-8deg' }],
  },
  heroSignatureSub: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 7,
    letterSpacing: 1,
    color: '#D6AD74',
    marginTop: 8,
    textAlign: 'center',
  },
  heroContentCol: {
    width: '58%',
    paddingTop: 22,
    paddingBottom: 56,
    paddingLeft: 18,
    paddingRight: 4,
    zIndex: 4,
  },
  heroEyebrowWrap: {
    marginBottom: 8,
  },
  heroEyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroEyebrowText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 10.5,
    lineHeight: 14,
    letterSpacing: 0.5,
    color: '#D6AD74',
    textTransform: 'uppercase',
  },
  heroEyebrowLine: {
    width: 32,
    height: 1,
    backgroundColor: '#D6AD74',
    opacity: 0.7,
  },
  heroTitleWhite: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 36,
    lineHeight: 37,
    color: '#F4EBD9',
    textTransform: 'uppercase',
    textShadowColor: 'rgba(0, 0, 0, 0.7)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 5,
  },
  heroTitleGold: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 25,
    lineHeight: 26,
    color: '#D6AD74',
    textTransform: 'uppercase',
    marginTop: 3,
    textShadowColor: 'rgba(0, 0, 0, 0.7)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 5,
  },
  heroDescription: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 11.5,
    lineHeight: 15,
    color: '#F4EBD9',
    marginTop: 10,
    marginBottom: 13,
  },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    backgroundColor: '#D6AD74',
    minHeight: 34,
    paddingVertical: 8,
    paddingHorizontal: 13,
    borderRadius: 4,
  },
  heroCtaText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 10,
    letterSpacing: 0.7,
    color: '#15120E',
    textTransform: 'uppercase',
  },
  heroControlsRow: {
    position: 'absolute',
    left: 18,
    bottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    zIndex: 6,
  },
  heroSlideCounter: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 11,
    letterSpacing: 1.1,
  },
  heroCounterCurrent: {
    color: '#F4EBD9',
  },
  heroCounterTotal: {
    color: 'rgba(244, 235, 217, 0.65)',
  },
  heroDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  heroDotTouch: {
    width: 22,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  heroDotActive: {
    backgroundColor: '#F4EBD9',
    borderWidth: 1,
    borderColor: '#F4EBD9',
  },
  heroDotInactive: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#F4EBD9',
  },

  // 2. Explore Our Collection (3x2 Grid)
  collectionSection: {
    width: '100%',
    backgroundColor: '#15120E',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(189, 162, 118, 0.21)',
    paddingBottom: 14,
  },
  collectionHeadingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: '12%',
  },
  collectionHeadingLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#D6AD74',
  },
  collectionHeadingText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 11,
    letterSpacing: 1,
    color: '#F4EBD9',
    textTransform: 'uppercase',
  },
  collectionGridWrap: {
    paddingHorizontal: 12,
    gap: 8,
  },
  collectionGridRow: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
  },
  gridCard: {
    flex: 1,
    height: 96,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(214, 173, 116, 0.69)', // #d6ad74b0
    backgroundColor: '#18120A',
    overflow: 'hidden',
    position: 'relative',
    padding: 9,
    justifyContent: 'flex-end',
  },
  gridCardImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  gridCardShadeTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '35%',
    backgroundColor: 'rgba(10, 9, 8, 0.28)',
  },
  gridCardShadeBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    backgroundColor: 'rgba(10, 9, 8, 0.68)',
  },
  gridCardContent: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 4,
    width: '100%',
    zIndex: 2,
  },
  gridCardTitle: {
    flex: 1,
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 14.5,
    lineHeight: 15,
    color: '#F4EBD9',
    textTransform: 'uppercase',
  },

  // 3. Heritage Story Section
  heritageSection: {
    width: '100%',
    backgroundColor: '#EADFC9',
    position: 'relative',
    overflow: 'hidden',
    paddingVertical: 20,
    paddingHorizontal: 18,
  },
  parchmentBg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  sealBadge: {
    position: 'absolute',
    top: 12,
    right: '8%',
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    borderColor: 'rgba(156, 120, 64, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    transform: [{ rotate: '-16deg' }],
    zIndex: 2,
  },
  sealText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 4.8,
    letterSpacing: 0.4,
    color: 'rgba(138, 102, 48, 0.7)',
    textAlign: 'center',
  },
  heritageInner: {
    width: '100%',
    zIndex: 3,
  },
  heritageEyebrow: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 9,
    letterSpacing: 0.8,
    color: 'rgba(21, 18, 14, 0.65)',
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  heritageSplitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  heritageLeftCol: {
    width: '41%',
  },
  heritageHeading: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 21,
    lineHeight: 21.5,
    color: '#15120E',
    textTransform: 'uppercase',
  },
  heritageCopy: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 10,
    lineHeight: 13.5,
    color: '#15120E',
    marginTop: 9,
    marginBottom: 12,
  },
  storyOutlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    minHeight: 34,
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: '#15120E',
    borderRadius: 4,
    backgroundColor: 'transparent',
  },
  storyOutlineBtnText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 9.5,
    letterSpacing: 0.6,
    color: '#15120E',
    textTransform: 'uppercase',
  },
  heritageRightCol: {
    flex: 1,
    justifyContent: 'center',
  },
  polaroidFrame: {
    backgroundColor: '#F5EAD5',
    padding: 6,
    paddingBottom: 7,
    marginTop: 14,
    transform: [{ rotate: '-1deg' }],
    shadowColor: '#4E3615',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  polaroidPhoto: {
    width: '100%',
    aspectRatio: 1.75,
  },
  polaroidCaption: {
    fontFamily: typography.fontFamilySerif,
    fontStyle: 'italic',
    fontSize: 10,
    color: '#15120E',
    textAlign: 'right',
    paddingTop: 5,
  },

  // 4. Gathering Banner (Left-Aligned 1:1 Shopify)
  gatheringSection: {
    width: '100%',
    minHeight: 275,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#15120E',
    justifyContent: 'center',
  },
  gatheringImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  gatheringShadeLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: '56%',
    backgroundColor: 'rgba(9, 8, 5, 0.64)',
  },
  gatheringShadeOverall: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(9, 8, 5, 0.25)',
  },
  gatheringInner: {
    paddingHorizontal: 18,
    paddingVertical: 22,
    zIndex: 2,
  },
  gatheringCopyCol: {
    width: '52%',
  },
  gatheringHeading: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 24,
    lineHeight: 24.5,
    color: '#F4EBD9',
    textTransform: 'uppercase',
  },
  gatheringBody: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 11,
    lineHeight: 14.5,
    color: '#F4EBD9',
    marginTop: 11,
    marginBottom: 14,
  },
  gatheringSolidBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 7,
    backgroundColor: '#D6AD74',
    minHeight: 34,
    paddingVertical: 8,
    paddingHorizontal: 11,
    borderRadius: 4,
  },
  gatheringSolidBtnText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 9,
    letterSpacing: 0.6,
    color: '#15120E',
    textTransform: 'uppercase',
  },

  // 5. New Arrivals Carousel
  newArrivalsSection: {
    width: '100%',
    backgroundColor: '#15120E',
    paddingTop: 18,
    paddingBottom: 22,
    position: 'relative',
    overflow: 'hidden',
  },
  newArrivalsWoodBg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    opacity: 0.12,
  },
  newArrivalsHeader: {
    paddingHorizontal: 18,
    marginBottom: 12,
  },
  eyebrowWithLineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  goldEyebrowText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 10,
    letterSpacing: 1.3,
    color: '#D6AD74',
    textTransform: 'uppercase',
  },
  goldEyebrowLine: {
    width: 36,
    height: 1,
    backgroundColor: '#D6AD74',
    opacity: 0.65,
  },
  newArrivalsHeading: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 32,
    lineHeight: 34,
    color: '#F4EBD9',
    textTransform: 'uppercase',
  },
  loadingBox: {
    paddingVertical: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 6,
  },
  carouselTrack: {
    paddingLeft: 18,
    paddingRight: 20,
    paddingBottom: 6,
    gap: 12,
  },
  carouselItemWrap: {
    width: 244,
  },

  // 6. Store Showcase (38% / 62% Split with Android Yoga fix)
  storeSection: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: '#15120E',
    minHeight: 345,
    overflow: 'hidden',
  },
  storeLeftPanel: {
    width: '41%',
    position: 'relative',
    overflow: 'hidden',
  },
  storeWoodBg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  storeWoodShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(21, 18, 14, 0.22)',
  },
  storePanelContent: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 11,
    justifyContent: 'space-between',
    zIndex: 2,
  },
  storeEyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  storeEyebrowText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 9,
    letterSpacing: 0.5,
    color: '#D6AD74',
    textTransform: 'uppercase',
  },
  storeEyebrowLine: {
    width: 24,
    height: 1,
    backgroundColor: '#D6AD74',
    opacity: 0.65,
  },
  storeHeadingMain: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 19,
    lineHeight: 21,
    color: '#F4EBD9',
    textTransform: 'uppercase',
  },
  storeHeadingAccent: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 19,
    lineHeight: 21,
    color: '#D6AD74',
    textTransform: 'uppercase',
    marginTop: 2,
  },
  storeCopy: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 9.8,
    lineHeight: 13,
    color: '#F4EBD9',
    marginTop: 8,
  },
  storeDetailsList: {
    gap: 7,
    marginTop: 10,
    marginBottom: 12,
  },
  storeDetailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  storeDetailCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#D6AD74',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  storeDetailText: {
    flex: 1,
    fontFamily: typography.fontFamilyBody,
    fontSize: 9.2,
    lineHeight: 12.5,
    color: '#F4EBD9',
  },
  storeDirectionsBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#D6AD74',
    minHeight: 34,
    paddingVertical: 7,
    paddingHorizontal: 6,
    borderRadius: 4,
  },
  storeDirectionsBtnText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 9,
    letterSpacing: 0.4,
    color: '#15120E',
    textTransform: 'uppercase',
  },
  storeRightPanel: {
    flex: 1,
    minHeight: 345,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#1A1410',
  },
  storePhoto: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },

  // 7. Newsletter (43% / 57% Split over bs-newsletter.png)
  newsletterSection: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#15120E',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(189, 162, 118, 0.21)',
  },
  newsletterBg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  newsletterShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(21, 18, 14, 0.65)',
  },
  newsletterInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 18,
    paddingHorizontal: 18,
    zIndex: 2,
  },
  newsletterLeftCol: {
    width: '43%',
  },
  newsletterHeading: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 20,
    lineHeight: 22,
    color: '#F4EBD9',
    textTransform: 'uppercase',
  },
  newsletterCopy: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 10.5,
    lineHeight: 13.5,
    color: '#F4EBD9',
    marginTop: 6,
  },
  newsletterRightCol: {
    flex: 1,
  },
  newsletterFieldBox: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderWidth: 1,
    borderColor: '#D6AD74',
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: 'rgba(15, 14, 11, 0.72)',
  },
  newsletterInput: {
    flex: 1,
    minHeight: 40,
    paddingHorizontal: 9,
    paddingVertical: 6,
    fontFamily: typography.fontFamilyBody,
    fontSize: 11,
    color: '#F4EBD9',
  },
  newsletterArrowBtn: {
    width: 38,
    minHeight: 40,
    backgroundColor: '#D6AD74',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subscribedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(21, 18, 14, 0.85)',
    borderWidth: 1,
    borderColor: '#D6AD74',
    borderRadius: 4,
    paddingVertical: 9,
    paddingHorizontal: 10,
  },
  subscribedBannerText: {
    fontFamily: typography.fontFamilyBodySemiBold,
    fontSize: 11,
    color: '#D6AD74',
    flex: 1,
  },

  // 8. Shopify Mobile Footer (.bs-footer--home)
  footerSection: {
    width: '100%',
    backgroundColor: '#15120E',
    position: 'relative',
    overflow: 'hidden',
  },
  footerBg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    opacity: 0.45,
  },
  footerShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(21, 18, 14, 0.55)',
  },
  footerInner: {
    paddingTop: 20,
    paddingHorizontal: 18,
    zIndex: 2,
  },
  footerTopGrid: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 20,
    paddingBottom: 16,
  },
  footerBrandCol: {
    width: 86,
    alignItems: 'center',
  },
  footerLogo: {
    width: 86,
    height: 78,
  },
  footerDisclosuresCol: {
    flex: 1,
  },
  disclosureBlock: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(214, 173, 116, 0.33)', // #d6ad7455
  },
  disclosureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 38,
  },
  disclosureTitle: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 12,
    letterSpacing: 0.8,
    color: '#F4EBD9',
  },
  disclosureBody: {
    paddingBottom: 10,
    gap: 6,
  },
  disclosureLinkBtn: {
    paddingVertical: 2,
  },
  disclosureContactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 2,
  },
  disclosureLinkText: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 12.5,
    color: 'rgba(244, 235, 217, 0.85)',
  },
  footerBottomBar: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(189, 162, 118, 0.21)',
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerLegalText: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 10,
    lineHeight: 15,
    color: 'rgba(244, 235, 217, 0.85)',
    textAlign: 'center',
  },
});
