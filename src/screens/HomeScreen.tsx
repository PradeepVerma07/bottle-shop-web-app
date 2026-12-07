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
  scrollToTarget?: {
    section: 'story' | 'store' | 'newsletter';
    nonce: number;
  } | null;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigateToCollection,
  onSelectProduct,
  scrollToTarget,
}) => {
  const { activeProvider } = useProviderState();
  const scrollRef = useRef<ScrollView>(null);
  const pendingScrollSection = useRef<'story' | 'store' | 'newsletter' | null>(null);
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
  }, [activeSlide]);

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

  useEffect(() => {
    if (!scrollToTarget) return;
    pendingScrollSection.current = scrollToTarget.section;
    const timer = setTimeout(() => {
      if (pendingScrollSection.current) {
        scrollToSection(pendingScrollSection.current);
        pendingScrollSection.current = null;
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [scrollToTarget]);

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
      {/* 1. HERO SLIDESHOW (shopify-section-template__hero — zero black rectangular overlay) */}
      <View style={styles.heroCard}>
        <Image
          source={{ uri: currentSlide.imageUrl }}
          style={styles.heroImage}
          resizeMode="cover"
        />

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

      {/* 2. EXPLORE OUR COLLECTION (shopify-section-template__collections — zero black boxes) */}
      <View style={styles.collectionSection}>
        <View style={styles.collectionHeadingWrap}>
          <View style={styles.collectionHeadingLine} />
          <Text style={styles.collectionHeadingText}>EXPLORE OUR COLLECTION</Text>
          <View style={styles.collectionHeadingLine} />
        </View>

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
      {/* 3. HERITAGE STORY SECTION (#bottle-story — 1:1 Shopify Mobile Stacked Layout) */}
      <View
        style={styles.heritageSection}
        onLayout={(e) => {
          sectionOffsets.current.story = e.nativeEvent.layout.y;
          if (pendingScrollSection.current === 'story') {
            pendingScrollSection.current = null;
            scrollRef.current?.scrollTo({ y: e.nativeEvent.layout.y, animated: true });
          }
        }}
      >
        <Image
          source={{ uri: BRAND_CONFIG.heritageStory.parchmentBackgroundUrl }}
          style={styles.parchmentBg}
          resizeMode="cover"
        />

        <View style={styles.heritageInner}>
          <Text style={styles.heritageEyebrow}>
            {BRAND_CONFIG.heritageStory.eyebrow}
          </Text>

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
                <Ionicons name="arrow-forward" size={14} color="#15120E" />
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

      {/* 4. GATHERING BANNER (shopify-section-template__gathering — zero black rectangular overlay) */}
      <View style={styles.gatheringSection}>
        <Image
          source={{ uri: BRAND_CONFIG.gatheringBanner.imageUrl }}
          style={styles.gatheringImage}
          resizeMode="cover"
        />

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

      {/* 6. STORE SHOWCASE (shopify-section-template__store — wood panel + Sipping Station photo, zero black box overlay) */}
      <View
        style={styles.storeSection}
        onLayout={(e) => {
          sectionOffsets.current.store = e.nativeEvent.layout.y;
        }}
      >
        <View style={styles.storeLeftPanel}>
          <Image
            source={{ uri: BRAND_CONFIG.storeShowcase.woodBackgroundUrl }}
            style={styles.storeWoodBg}
            resizeMode="cover"
          />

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

        <View style={styles.storeRightPanel}>
          <Image
            source={{ uri: BRAND_CONFIG.storeShowcase.imageUrl }}
            style={styles.storePhoto}
            resizeMode="cover"
          />
        </View>
      </View>

      {/* 7. NEWSLETTER (shopify-section-template__newsletter — zero dark overlay block) */}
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

      {/* 8. SHOPIFY FOOTER (shopify-section-sections__bottle_footer — zero dark overlay block) */}
      <View style={styles.footerSection}>
        <Image
          source={{ uri: BRAND_CONFIG.footerBackgroundUrl }}
          style={styles.footerBg}
          resizeMode="cover"
        />

        <View style={styles.footerInner}>
          <View style={styles.footerTopGrid}>
            <View style={styles.footerBrandCol}>
              <Image
                source={{ uri: BRAND_CONFIG.logoUrl }}
                style={styles.footerLogo}
                resizeMode="contain"
              />
            </View>

            <View style={styles.footerDisclosuresCol}>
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
    textShadowColor: 'rgba(0, 0, 0, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  heroSignatureSub: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 7,
    letterSpacing: 1,
    color: '#D6AD74',
    marginTop: 8,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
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
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
  heroEyebrowLine: {
    width: 32,
    height: 1,
    backgroundColor: '#D6AD74',
    opacity: 0.75,
  },
  heroTitleWhite: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 36,
    lineHeight: 43,
    paddingTop: 2,
    includeFontPadding: true,
    color: '#F4EBD9',
    textTransform: 'uppercase',
    textShadowColor: 'rgba(0, 0, 0, 0.92)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  heroTitleGold: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 25,
    lineHeight: 31,
    paddingTop: 2,
    includeFontPadding: true,
    color: '#D6AD74',
    textTransform: 'uppercase',
    marginTop: 3,
    textShadowColor: 'rgba(0, 0, 0, 0.92)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  heroDescription: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 11.5,
    lineHeight: 15.5,
    color: '#F4EBD9',
    marginTop: 10,
    marginBottom: 13,
    textShadowColor: 'rgba(0, 0, 0, 0.95)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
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
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  heroCounterCurrent: {
    color: '#F4EBD9',
  },
  heroCounterTotal: {
    color: 'rgba(244, 235, 217, 0.75)',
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
    borderColor: 'rgba(214, 173, 116, 0.69)',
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
    lineHeight: 19,
    paddingTop: 2,
    includeFontPadding: true,
    color: '#F4EBD9',
    textTransform: 'uppercase',
    textShadowColor: 'rgba(0, 0, 0, 0.95)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },

  // 3. Heritage Story Section (.bs-story — single-column mobile layout matching Shopify @media <= 800px)
  heritageSection: {
    width: '100%',
    backgroundColor: '#EADFC9',
    position: 'relative',
    overflow: 'hidden',
    paddingVertical: 30,
    paddingHorizontal: 18,
  },
  parchmentBg: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.92,
  },
  heritageInner: {
    width: '100%',
    zIndex: 3,
  },
  heritageEyebrow: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 10.5,
    letterSpacing: 1.2,
    color: 'rgba(21, 18, 14, 0.65)',
    textTransform: 'uppercase',
    marginBottom: 14,
  },
  heritageSplitRow: {
    flexDirection: 'column',
    gap: 24,
    width: '100%',
  },
  heritageLeftCol: {
    width: '100%',
  },
  heritageHeading: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 38,
    lineHeight: 45,
    paddingTop: 2,
    includeFontPadding: true,
    color: '#15120E',
    textTransform: 'uppercase',
  },
  heritageCopy: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 14.5,
    lineHeight: 21.5,
    color: '#15120E',
    marginTop: 14,
    marginBottom: 18,
  },
  storyOutlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 12,
    minHeight: 44,
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: '#15120E',
    borderRadius: 4,
    backgroundColor: 'transparent',
  },
  storyOutlineBtnText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 11.5,
    letterSpacing: 1.0,
    color: '#15120E',
    textTransform: 'uppercase',
  },
  heritageRightCol: {
    width: '100%',
  },
  polaroidFrame: {
    backgroundColor: '#F5EAD5',
    padding: 12,
    paddingBottom: 11,
    marginHorizontal: 4,
    transform: [{ rotate: '-2deg' }],
    shadowColor: '#4E3615',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 4,
  },
  polaroidPhoto: {
    width: '100%',
    aspectRatio: 1.5,
  },
  polaroidCaption: {
    fontFamily: typography.fontFamilySerif,
    fontStyle: 'italic',
    fontSize: 15,
    color: '#15120E',
    textAlign: 'right',
    paddingTop: 8,
    paddingRight: 4,
  },

  // 4. Gathering Banner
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
    lineHeight: 30,
    paddingTop: 2,
    includeFontPadding: true,
    color: '#F4EBD9',
    textTransform: 'uppercase',
    textShadowColor: 'rgba(0, 0, 0, 0.92)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  gatheringBody: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 11,
    lineHeight: 15,
    color: '#F4EBD9',
    marginTop: 11,
    marginBottom: 14,
    textShadowColor: 'rgba(0, 0, 0, 0.95)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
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
    opacity: 0.14,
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
    lineHeight: 39,
    paddingTop: 2,
    includeFontPadding: true,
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

  // 6. Store Showcase (38% / 62% Split)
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
    textShadowColor: 'rgba(0, 0, 0, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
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
    lineHeight: 24,
    paddingTop: 2,
    includeFontPadding: true,
    color: '#F4EBD9',
    textTransform: 'uppercase',
    textShadowColor: 'rgba(0, 0, 0, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  storeHeadingAccent: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 19,
    lineHeight: 24,
    paddingTop: 2,
    includeFontPadding: true,
    color: '#D6AD74',
    textTransform: 'uppercase',
    marginTop: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  storeCopy: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 9.8,
    lineHeight: 13,
    color: '#F4EBD9',
    marginTop: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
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
    textShadowColor: 'rgba(0, 0, 0, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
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

  // 7. Newsletter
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
    opacity: 0.45,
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
    lineHeight: 25,
    paddingTop: 2,
    includeFontPadding: true,
    color: '#F4EBD9',
    textTransform: 'uppercase',
    textShadowColor: 'rgba(0, 0, 0, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  newsletterCopy: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 10.5,
    lineHeight: 13.5,
    color: '#F4EBD9',
    marginTop: 6,
    textShadowColor: 'rgba(0, 0, 0, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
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

  // 8. Shopify Mobile Footer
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
    opacity: 0.35,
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
    borderBottomColor: 'rgba(214, 173, 116, 0.33)',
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
