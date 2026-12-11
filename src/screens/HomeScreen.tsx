import React, { useState, useEffect, useRef, useCallback } from 'react';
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
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../theme/tokens';
import { CollectionShortcut } from '../config/brandConfig';
import { ProductCard } from '../components/ProductCard';
import { Product } from '../types/shopify';
import { useProviderState } from '../context/ProviderContext';
import { useStorefront } from '../context/StorefrontContext';
import {
  CollectionsDynamicSection,
  GatheringDynamicSection,
  GenericDynamicSection,
  HeroDynamicSection,
  LiveHeroSlide,
  NewArrivalsDynamicSection,
  NewsletterDynamicSection,
  resolveShopifyHref,
  StoreDynamicSection,
  StoryDynamicSection,
} from '../services/shopify/shopifySections';

interface HomeScreenProps {
  onNavigateToCollection: (handle: string, title?: string) => void;
  onSelectProduct: (product: Product) => void;
  scrollToTarget?: {
    section: 'story' | 'store' | 'newsletter' | 'collections';
    nonce: number;
  } | null;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigateToCollection,
  onSelectProduct,
  scrollToTarget,
}) => {
  const { activeProvider } = useProviderState();
  const { snapshot, isRefreshing, refreshStorefront } = useStorefront();
  const scrollRef = useRef<ScrollView>(null);
  const pendingScrollSection = useRef<'story' | 'store' | 'newsletter' | 'collections' | null>(null);
  const sectionOffsets = useRef<{
    collections: number;
    story: number;
    store: number;
    newsletter: number;
  }>({
    collections: 350,
    story: 600,
    store: 1400,
    newsletter: 1900,
  });

  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [sectionProductsMap, setSectionProductsMap] = useState<Record<string, Product[]>>({});
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [newsletterEmail, setNewsletterEmail] = useState<string>('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState<boolean>(false);
  const [openFooterSection, setOpenFooterSection] = useState<string | null>(null);

  const heroSection = snapshot.sections.find((s): s is HeroDynamicSection => s.type === 'hero');
  const totalHeroSlides = heroSection?.slides.length || 1;
  const heroIntervalMs = Math.max(3, heroSection?.intervalSeconds || 5) * 1000;

  // Auto-advance hero slides using interval configured in Shopify section
  useEffect(() => {
    if (totalHeroSlides <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % totalHeroSlides);
    }, heroIntervalMs);
    return () => clearInterval(timer);
  }, [activeSlide, totalHeroSlides, heroIntervalMs]);

  useEffect(() => {
    if (activeSlide >= totalHeroSlides) {
      setActiveSlide(0);
    }
  }, [activeSlide, totalHeroSlides]);

  const handleNewsletterSubscribe = () => {
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
    setTimeout(() => setNewsletterSubscribed(false), 5000);
  };

  const loadSectionProducts = useCallback(async () => {
    const productSections = snapshot.sections.filter(
      (s): s is NewArrivalsDynamicSection => s.type === 'new-arrivals'
    );
    const collectionHandles = Array.from(
      new Set(
        productSections.length > 0
          ? productSections.map((s) => s.collectionHandle || 'all')
          : ['all']
      )
    );

    const collectionMap: Record<string, Product[]> = {};
    await Promise.all(
      collectionHandles.map(async (handle) => {
        try {
          const response = await activeProvider.getProducts({
            collectionHandle: handle === 'all' ? undefined : handle,
            first: 16,
            sortKey: handle === 'all' ? 'CREATED_AT' : undefined,
            reverse: handle === 'all',
          });
          if (response?.products?.length > 0) {
            collectionMap[handle] = response.products;
          }
        } catch (err) {
          console.warn(`Failed to load Shopify products for ${handle}:`, err);
        }
      })
    );

    const sectionMap: Record<string, Product[]> = {};
    await Promise.all(
      productSections.map(async (sec) => {
        const fallbackList = collectionMap[sec.collectionHandle || 'all'] || [];
        if (sec.productHandles.length === 0) {
          sectionMap[sec.id] = fallbackList.slice(0, 6);
          return;
        }

        const resolvedByHandle = await Promise.all(
          sec.productHandles.slice(0, 8).map(async (pHandle) => {
            const existing = fallbackList.find(
              (p) => p.handle.toLowerCase() === pHandle.toLowerCase()
            );
            if (existing) return existing;
            try {
              return await activeProvider.getProductByHandle(pHandle);
            } catch {
              return null;
            }
          })
        );

        const explicitProducts = resolvedByHandle.filter((p): p is Product => Boolean(p));
        const seenIds = new Set(explicitProducts.map((p) => p.id));
        // If fewer than 4 resolved, top up smoothly with latest collection products
        const merged =
          explicitProducts.length >= 2
            ? explicitProducts
            : [
                ...explicitProducts,
                ...fallbackList.filter((p) => !seenIds.has(p.id)),
              ];
        sectionMap[sec.id] = merged.slice(0, 8);
      })
    );

    setSectionProductsMap((prev) => ({ ...prev, ...collectionMap, ...sectionMap }));
    setLoadingProducts(false);
  }, [activeProvider, snapshot.sections]);

  useEffect(() => {
    loadSectionProducts();
  }, [loadSectionProducts]);

  const handlePullRefresh = useCallback(async () => {
    await Promise.all([refreshStorefront(), loadSectionProducts()]);
  }, [refreshStorefront, loadSectionProducts]);

  const scrollToSection = (key: 'story' | 'store' | 'newsletter' | 'collections') => {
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
    }, 140);
    return () => clearTimeout(timer);
  }, [scrollToTarget]);

  const handleOpenLink = (href?: string | null, fallbackHandle = 'all', fallbackTitle = 'All products') => {
    const resolved = resolveShopifyHref(href);
    if (resolved.kind === 'collection') {
      onNavigateToCollection(resolved.handle, resolved.title);
    } else if (resolved.kind === 'anchor') {
      scrollToSection(resolved.anchor);
    } else if (resolved.kind === 'external') {
      Linking.openURL(resolved.url).catch((err) =>
        console.warn('Unable to open external Shopify link:', err)
      );
    } else {
      onNavigateToCollection(fallbackHandle, fallbackTitle);
    }
  };

  const toggleFooterDisclosure = (key: string) => {
    setOpenFooterSection((prev) => (prev === key ? null : key));
  };

  const renderHeroSection = (section: HeroDynamicSection) => {
    const currentSlide: LiveHeroSlide =
      section.slides[activeSlide % Math.max(section.slides.length, 1)] || section.slides[0];
    if (!currentSlide) return null;

    const btnBg = section.buttonBgColor || '#D6AD74';
    const btnInk = section.buttonTextColor || '#15120E';

    return (
      <View
        key={section.id}
        style={[styles.heroCard, section.bgColor ? { backgroundColor: section.bgColor } : null]}
      >
        <Image
          source={{ uri: currentSlide.imageUrl }}
          style={styles.heroImage}
          resizeMode="cover"
        />

        {(currentSlide.signatureScript || currentSlide.id === 'slide-1') && (
          <View style={styles.heroSignatureBox} pointerEvents="none">
            <Text style={styles.heroSignatureScript}>
              {currentSlide.signatureScript || 'Bold Heritage.\nExceptional Taste.'}
            </Text>
            <Text style={styles.heroSignatureSub}>
              {currentSlide.signatureSub || 'KENTUCKY, USA'}
            </Text>
          </View>
        )}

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

          <Text
            style={[
              styles.heroTitleWhite,
              section.textColor ? { color: section.textColor } : null,
            ]}
          >
            {currentSlide.titleWhite}
          </Text>
          {Boolean(currentSlide.titleGold) && (
            <Text
              style={[
                styles.heroTitleGold,
                section.accentColor ? { color: section.accentColor } : null,
              ]}
            >
              {currentSlide.titleGold}
            </Text>
          )}

          {Boolean(currentSlide.description) && (
            <Text style={styles.heroDescription}>{currentSlide.description}</Text>
          )}

          <TouchableOpacity
            style={[styles.heroCta, { backgroundColor: btnBg }]}
            onPress={() =>
              handleOpenLink(
                currentSlide.ctaUrl,
                currentSlide.categoryTarget,
                currentSlide.categoryLabel
              )
            }
            activeOpacity={0.85}
          >
            <Text style={[styles.heroCtaText, { color: btnInk }]}>{currentSlide.ctaText}</Text>
            <Ionicons name="arrow-forward" size={14} color={btnInk} />
          </TouchableOpacity>
        </View>

        {section.slides.length > 1 && (
          <View style={styles.heroControlsRow}>
            <Text style={styles.heroSlideCounter}>
              <Text style={styles.heroCounterCurrent}>
                {currentSlide.counter.split('/')[0].trim()}
              </Text>
              <Text style={styles.heroCounterTotal}>
                {'  '}/ {currentSlide.counter.split('/')[1]?.trim() || String(section.slides.length).padStart(2, '0')}
              </Text>
            </Text>

            <View style={styles.heroDotsRow}>
              {section.slides.map((slide, idx) => (
                <TouchableOpacity
                  key={slide.id}
                  onPress={() => setActiveSlide(idx)}
                  style={styles.heroDotTouch}
                  accessibilityLabel={`Slide ${idx + 1} of ${section.slides.length}`}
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
        )}
      </View>
    );
  };

  const renderCollectionsSection = (section: CollectionsDynamicSection) => {
    const rows: CollectionShortcut[][] = [];
    for (let i = 0; i < section.items.length; i += 3) {
      rows.push(section.items.slice(i, i + 3));
    }

    return (
      <View
        key={section.id}
        style={[
          styles.collectionSection,
          section.bgColor ? { backgroundColor: section.bgColor } : null,
        ]}
        onLayout={(e) => {
          sectionOffsets.current.collections = e.nativeEvent.layout.y;
          if (pendingScrollSection.current === 'collections') {
            pendingScrollSection.current = null;
            scrollRef.current?.scrollTo({ y: e.nativeEvent.layout.y, animated: true });
          }
        }}
      >
        <View style={styles.collectionHeadingWrap}>
          <View style={styles.collectionHeadingLine} />
          <Text style={styles.collectionHeadingText}>{section.eyebrow}</Text>
          <View style={styles.collectionHeadingLine} />
        </View>

        <View style={styles.collectionGridWrap}>
          {rows.map((rowItems, rowIdx) => (
            <View key={`col-row-${section.id}-${rowIdx}`} style={styles.collectionGridRow}>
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
    );
  };

  const renderStorySection = (section: StoryDynamicSection) => {
    const inkColor = section.textColor || '#15120E';
    const bgColor = section.bgColor || '#EADFC9';
    const angleDeg = section.photoAngleDeg ?? -2;

    return (
      <View
        key={section.id}
        style={[styles.heritageSection, { backgroundColor: bgColor }]}
        onLayout={(e) => {
          sectionOffsets.current.story = e.nativeEvent.layout.y;
          if (pendingScrollSection.current === 'story') {
            pendingScrollSection.current = null;
            scrollRef.current?.scrollTo({ y: e.nativeEvent.layout.y, animated: true });
          }
        }}
      >
        {Boolean(section.parchmentBackgroundUrl) && (
          <Image
            source={{ uri: section.parchmentBackgroundUrl }}
            style={styles.parchmentBg}
            resizeMode="cover"
          />
        )}

        <View style={styles.heritageInner}>
          <Text style={styles.heritageEyebrow}>{section.eyebrow}</Text>

          <View style={styles.heritageSplitRow}>
            <View style={styles.heritageLeftCol}>
              <Text style={[styles.heritageHeading, { color: inkColor }]}>
                {section.headline}
              </Text>
              <Text style={[styles.heritageCopy, { color: inkColor }]}>
                {section.body}
              </Text>
              <TouchableOpacity
                style={[styles.storyOutlineBtn, { borderColor: inkColor }]}
                onPress={() => handleOpenLink(section.ctaUrl, 'all', 'All products')}
                activeOpacity={0.8}
              >
                <Text style={[styles.storyOutlineBtnText, { color: inkColor }]}>
                  {section.ctaText}
                </Text>
                <Ionicons name="arrow-forward" size={14} color={inkColor} />
              </TouchableOpacity>
            </View>

            <View style={styles.heritageRightCol}>
              <View
                style={[
                  styles.polaroidFrame,
                  { transform: [{ rotate: `${angleDeg}deg` }] },
                ]}
              >
                <Image
                  source={{ uri: section.imageUrl }}
                  style={styles.polaroidPhoto}
                  resizeMode="cover"
                />
                {Boolean(section.caption) && (
                  <Text style={styles.polaroidCaption}>{section.caption}</Text>
                )}
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderGatheringSection = (section: GatheringDynamicSection) => {
    const btnBg = section.buttonBgColor || '#D6AD74';
    const btnInk = section.buttonTextColor || '#15120E';

    return (
      <View
        key={section.id}
        style={[
          styles.gatheringSection,
          section.bgColor ? { backgroundColor: section.bgColor } : null,
        ]}
      >
        <Image
          source={{ uri: section.imageUrl }}
          style={styles.gatheringImage}
          resizeMode="cover"
        />

        <View style={styles.gatheringInner}>
          <View style={styles.gatheringCopyCol}>
            <Text
              style={[
                styles.gatheringHeading,
                section.textColor ? { color: section.textColor } : null,
              ]}
            >
              {section.headline}
            </Text>
            <Text
              style={[
                styles.gatheringBody,
                section.textColor ? { color: section.textColor } : null,
              ]}
            >
              {section.body}
            </Text>

            <TouchableOpacity
              style={[styles.gatheringSolidBtn, { backgroundColor: btnBg }]}
              onPress={() => handleOpenLink(section.ctaUrl, 'all', 'All products')}
              activeOpacity={0.85}
            >
              <Text style={[styles.gatheringSolidBtnText, { color: btnInk }]}>
                {section.ctaText}
              </Text>
              <Ionicons name="arrow-forward" size={13} color={btnInk} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderNewArrivalsSection = (section: NewArrivalsDynamicSection) => {
    const rawList =
      sectionProductsMap[section.id] ||
      sectionProductsMap[section.collectionHandle || 'all'] ||
      [];
    const displayList = rawList.slice(0, 8);

    return (
      <View
        key={section.id}
        style={[
          styles.newArrivalsSection,
          section.bgColor ? { backgroundColor: section.bgColor } : null,
        ]}
      >
        {Boolean(section.woodBackgroundUrl) && (
          <Image
            source={{ uri: section.woodBackgroundUrl }}
            style={styles.newArrivalsWoodBg}
            resizeMode="repeat"
          />
        )}

        <View style={styles.newArrivalsHeader}>
          <View style={styles.eyebrowWithLineRow}>
            <Text style={styles.goldEyebrowText}>{section.eyebrow}</Text>
            <View style={styles.goldEyebrowLine} />
          </View>
          <View style={styles.newArrivalsTitleRow}>
            <Text style={styles.newArrivalsHeading}>{section.heading}</Text>
            {Boolean(section.ctaText) && (
              <TouchableOpacity
                onPress={() =>
                  handleOpenLink(section.ctaUrl, section.collectionHandle || 'all', 'All products')
                }
                style={styles.newArrivalsSeeAllBtn}
              >
                <Text style={styles.newArrivalsSeeAllText}>{section.ctaText}</Text>
                <Ionicons name="arrow-forward" size={12} color="#D6AD74" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {loadingProducts && displayList.length === 0 ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" color={colors.gold} />
            <Text style={styles.loadingText}>Loading fresh pours...</Text>
          </View>
        ) : displayList.length > 0 ? (
          <ScrollView
            horizontal
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            snapToInterval={256}
            decelerationRate="fast"
            contentContainerStyle={styles.carouselTrack}
          >
            {displayList.map((product) => (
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
    );
  };

  const renderStoreSection = (section: StoreDynamicSection) => {
    const btnBg = section.buttonBgColor || '#D6AD74';
    const btnInk = section.buttonTextColor || '#15120E';

    return (
      <View
        key={section.id}
        style={[
          styles.storeSection,
          section.bgColor ? { backgroundColor: section.bgColor } : null,
        ]}
        onLayout={(e) => {
          sectionOffsets.current.store = e.nativeEvent.layout.y;
          if (pendingScrollSection.current === 'store') {
            pendingScrollSection.current = null;
            scrollRef.current?.scrollTo({ y: e.nativeEvent.layout.y, animated: true });
          }
        }}
      >
        <View style={styles.storeLeftPanel}>
          {Boolean(section.woodBackgroundUrl) && (
            <Image
              source={{ uri: section.woodBackgroundUrl }}
              style={styles.storeWoodBg}
              resizeMode="cover"
            />
          )}

          <View style={styles.storePanelContent}>
            <View style={styles.storeEyebrowRow}>
              <Text style={styles.storeEyebrowText}>{section.eyebrow}</Text>
              <View style={styles.storeEyebrowLine} />
            </View>

            <Text style={styles.storeHeadingMain} numberOfLines={2}>
              {section.headlineMain}
            </Text>
            <Text
              style={[
                styles.storeHeadingAccent,
                section.accentColor ? { color: section.accentColor } : null,
              ]}
              numberOfLines={2}
            >
              {section.headlineAccent}
            </Text>

            <Text style={styles.storeCopy}>{section.body}</Text>

            <View style={styles.storeDetailsList}>
              <View style={styles.storeDetailRow}>
                <View style={styles.storeDetailCircle}>
                  <Ionicons name="location-outline" size={11} color="#D6AD74" />
                </View>
                <Text style={styles.storeDetailText}>{section.location}</Text>
              </View>

              <View style={styles.storeDetailRow}>
                <View style={styles.storeDetailCircle}>
                  <Ionicons name="time-outline" size={11} color="#D6AD74" />
                </View>
                <View style={{ flex: 1 }}>
                  {section.hoursLines.map((line, idx) => (
                    <Text key={`hr-${idx}`} style={styles.storeDetailText}>
                      {line}
                    </Text>
                  ))}
                </View>
              </View>

              <TouchableOpacity
                style={styles.storeDetailRow}
                onPress={() => Linking.openURL(`tel:${section.phoneDial}`)}
                activeOpacity={0.75}
              >
                <View style={styles.storeDetailCircle}>
                  <Ionicons name="call-outline" size={11} color="#D6AD74" />
                </View>
                <Text style={styles.storeDetailText}>{section.phone}</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.storeDirectionsBtn, { backgroundColor: btnBg }]}
              onPress={() => {
                if (section.ctaUrl) {
                  handleOpenLink(section.ctaUrl);
                } else {
                  const q = encodeURIComponent(`The Bottle Shop ${section.location}`);
                  Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${q}`);
                }
              }}
              activeOpacity={0.85}
            >
              <Text style={[styles.storeDirectionsBtnText, { color: btnInk }]}>
                {section.ctaText}
              </Text>
              <Ionicons name="arrow-forward" size={13} color={btnInk} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.storeRightPanel}>
          <Image
            source={{ uri: section.imageUrl }}
            style={styles.storePhoto}
            resizeMode="cover"
          />
        </View>
      </View>
    );
  };

  const renderNewsletterSection = (section: NewsletterDynamicSection) => (
    <View
      key={section.id}
      style={[
        styles.newsletterSection,
        section.bgColor ? { backgroundColor: section.bgColor } : null,
      ]}
      onLayout={(e) => {
        sectionOffsets.current.newsletter = e.nativeEvent.layout.y;
        if (pendingScrollSection.current === 'newsletter') {
          pendingScrollSection.current = null;
          scrollRef.current?.scrollTo({ y: e.nativeEvent.layout.y, animated: true });
        }
      }}
    >
      {Boolean(section.backgroundUrl) && (
        <Image
          source={{ uri: section.backgroundUrl }}
          style={styles.newsletterBg}
          resizeMode="cover"
        />
      )}

      <View style={styles.newsletterInner}>
        <View style={styles.newsletterLeftCol}>
          <Text style={styles.newsletterHeading}>{section.heading}</Text>
          <Text style={styles.newsletterCopy}>{section.body}</Text>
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
                placeholder={section.placeholder || 'Your email address'}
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
                accessibilityLabel={section.buttonText || 'Subscribe'}
              >
                <Ionicons name="arrow-forward" size={18} color="#15120E" />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </View>
  );

  const renderGenericSection = (section: GenericDynamicSection, idx: number) => {
    const bgColor = section.bgColor || '#15120E';
    const textColor = section.textColor || '#F4EBD9';
    const accentColor = section.accentColor || '#D6AD74';
    const btnBg = section.buttonBgColor || accentColor;
    const btnInk = section.buttonTextColor || '#15120E';

    return (
      <View
        key={section.id || `generic-${idx}`}
        style={[styles.genericSection, { backgroundColor: bgColor }]}
      >
        {Boolean(section.imageUrl) && (
          <Image
            source={{ uri: section.imageUrl }}
            style={styles.genericBgImage}
            resizeMode="cover"
          />
        )}

        <View style={styles.genericInner}>
          {Boolean(section.eyebrow) && (
            <Text style={[styles.genericEyebrow, { color: accentColor }]}>
              {section.eyebrow}
            </Text>
          )}
          {Boolean(section.heading) && (
            <Text style={[styles.genericHeading, { color: textColor }]}>
              {section.heading}
            </Text>
          )}
          {Boolean(section.body) && (
            <Text style={[styles.genericBody, { color: textColor }]}>
              {section.body}
            </Text>
          )}
          {Boolean(section.ctaText) && (
            <TouchableOpacity
              style={[styles.genericCtaBtn, { backgroundColor: btnBg }]}
              onPress={() => handleOpenLink(section.ctaUrl, 'all', 'All products')}
              activeOpacity={0.85}
            >
              <Text style={[styles.genericCtaText, { color: btnInk }]}>
                {section.ctaText}
              </Text>
              <Ionicons name="arrow-forward" size={14} color={btnInk} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handlePullRefresh}
          tintColor="#D6AD74"
        />
      }
    >
      {/* Dynamic Shopify Theme Sections rendered in live Shopify Storefront order */}
      {snapshot.sections.map((section, idx) => {
        switch (section.type) {
          case 'hero':
            return renderHeroSection(section);
          case 'collections':
            return renderCollectionsSection(section);
          case 'story':
            return renderStorySection(section);
          case 'gathering':
            return renderGatheringSection(section);
          case 'new-arrivals':
            return renderNewArrivalsSection(section);
          case 'store':
            return renderStoreSection(section);
          case 'newsletter':
            return renderNewsletterSection(section);
          case 'generic':
            return renderGenericSection(section, idx);
          default:
            return null;
        }
      })}

      {/* Live Synced Shopify Footer */}
      <View style={styles.footerSection}>
        <Image
          source={{ uri: snapshot.footer.backgroundUrl }}
          style={styles.footerBg}
          resizeMode="cover"
        />

        <View style={styles.footerInner}>
          <View style={styles.footerTopGrid}>
            <View style={styles.footerBrandCol}>
              <Image
                source={{ uri: snapshot.footer.logoUrl }}
                style={styles.footerLogo}
                resizeMode="contain"
              />
            </View>

            <View style={styles.footerDisclosuresCol}>
              {snapshot.footer.columns.map((col) => {
                const key = col.heading.toLowerCase();
                const isOpen = openFooterSection === key;
                return (
                  <View key={key} style={styles.disclosureBlock}>
                    <TouchableOpacity
                      style={styles.disclosureHeader}
                      onPress={() => toggleFooterDisclosure(key)}
                      activeOpacity={0.75}
                    >
                      <Text style={styles.disclosureTitle}>{col.heading}</Text>
                      <Ionicons
                        name={isOpen ? 'chevron-up' : 'chevron-down'}
                        size={16}
                        color="#F4EBD9"
                      />
                    </TouchableOpacity>
                    {isOpen && (
                      <View style={styles.disclosureBody}>
                        {col.links.map((link, lIdx) => (
                          <TouchableOpacity
                            key={`${key}-${lIdx}`}
                            onPress={() => handleOpenLink(link.url, 'all', link.label)}
                            style={
                              link.icon
                                ? styles.disclosureContactRow
                                : styles.disclosureLinkBtn
                            }
                          >
                            {link.icon && (
                              <Ionicons name={link.icon as any} size={15} color="#D6AD74" />
                            )}
                            <Text style={styles.disclosureLinkText}>{link.label}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.footerBottomBar}>
            <Text style={styles.footerLegalText}>{snapshot.footer.legalText}</Text>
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
  newArrivalsTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  newArrivalsSeeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
  },
  newArrivalsSeeAllText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 10,
    letterSpacing: 0.7,
    color: '#D6AD74',
    textTransform: 'uppercase',
  },
  genericSection: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    paddingVertical: 28,
    paddingHorizontal: 18,
  },
  genericBgImage: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.45,
  },
  genericInner: {
    width: '100%',
    zIndex: 2,
    gap: 10,
  },
  genericEyebrow: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 10.5,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  genericHeading: {
    fontFamily: typography.fontFamilyDisplay,
    fontWeight: '400',
    fontSize: 32,
    lineHeight: 39,
    paddingTop: 2,
    includeFontPadding: true,
    textTransform: 'uppercase',
  },
  genericBody: {
    fontFamily: typography.fontFamilyBody,
    fontSize: 14,
    lineHeight: 20,
  },
  genericCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    marginTop: 6,
    minHeight: 40,
    paddingVertical: 9,
    paddingHorizontal: 15,
    borderRadius: 4,
  },
  genericCtaText: {
    fontFamily: typography.fontFamilyBodyBold,
    fontSize: 10.5,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
});
