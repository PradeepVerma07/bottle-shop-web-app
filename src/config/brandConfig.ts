// Bottle Shop Brand & Editable Content Configuration
// All content and sections are typed and aligned 1:1 with eazf8k-q9.myshopify.com

export interface HeroSlideConfig {
  id: string;
  counter: string;
  eyebrow: string;
  titleWhite: string;
  titleGold: string;
  description: string;
  ctaText: string;
  categoryTarget: string;
  categoryLabel: string;
  accentBadge?: string;
  imageUrl: string;
}

export interface CollectionShortcut {
  id: string;
  title: string;
  handle: string;
  imageUrl: string;
  categoryFilter?: string;
}

export interface BrandConfig {
  storeName: string;
  tagline: string;
  location: string;
  establishedYear: string;
  heroSlides: HeroSlideConfig[];
  heroBanner: {
    eyebrow?: string;
    title: string;
    subtitle: string;
    ctaText: string;
    categoryTarget: string;
    imageUrl: string;
  };
  collectionGrid: CollectionShortcut[];
  pills: {
    gifts: { title: string; handle: string; icon: string };
    deals: { title: string; handle: string; icon: string };
  };
  trustBadges: { icon: string; title: string; description: string }[];
  heritageStory: {
    eyebrow: string;
    headline: string;
    caption: string;
    body: string;
    ctaText: string;
    imageUrl: string;
    parchmentBackgroundUrl: string;
  };
  gatheringBanner: {
    headline: string;
    body: string;
    ctaText: string;
    categoryTarget: string;
    imageUrl: string;
  };
  storeShowcase: {
    eyebrow: string;
    headline: string;
    headlineMain: string;
    headlineAccent: string;
    body: string;
    location: string;
    hours: string;
    hoursLine1: string;
    hoursLine2: string;
    phone: string;
    phoneDial: string;
    ctaText: string;
    woodBackgroundUrl: string;
    imageUrl: string;
  };
}

export const BRAND_CONFIG: BrandConfig = {
  storeName: 'THE BOTTLE SHOP',
  tagline: 'Fine Wines, Rare Spirits & Craft Brews',
  location: 'Longmeadow, MA',
  establishedYear: '1963',
  heroSlides: [
    {
      id: 'slide-1',
      counter: '01 / 03',
      eyebrow: "THIS MONTH'S\nFEATURED BOTTLE",
      titleWhite: "BLANTON'S",
      titleGold: 'SINGLE BARREL\nBOURBON',
      description:
        'A true icon. Rich character, unmatched craftsmanship, and a favorite among collectors for a reason.',
      ctaText: "SHOP BLANTON'S",
      categoryTarget: 'spirits',
      categoryLabel: 'Spirits',
      accentBadge: 'Bold Heritage. Exceptional Taste. · Kentucky, USA',
      imageUrl:
        'https://eazf8k-q9.myshopify.com/cdn/shop/t/2/assets/bs-hero.png?v=126436154627231367121795086168',
    },
    {
      id: 'slide-2',
      counter: '02 / 03',
      eyebrow: 'A BOTTLE FOR EVERY TABLE',
      titleWhite: 'A GREAT\nPOUR.',
      titleGold: 'AN EVEN BETTER\nEVENING.',
      description:
        'An old favorite or a new discovery. Find the wine that turns a simple evening into something worth sharing.',
      ctaText: 'EXPLORE OUR WINES',
      categoryTarget: 'wine',
      categoryLabel: 'Wine',
      imageUrl:
        'https://eazf8k-q9.myshopify.com/cdn/shop/files/6e6ee7b2-ec54-4abd-a34f-55ff64e8ecdd.png?v=1795589674&width=2400',
    },
    {
      id: 'slide-3',
      counter: '03 / 03',
      eyebrow: 'HERE FOR THE GOOD TIMES',
      titleWhite: 'COLD BEER.',
      titleGold: 'WARM COMPANY.\nGOOD TIMES.',
      description:
        'From crisp classics to something a little unexpected. Bring home a great beer and let the good times follow.',
      ctaText: 'EXPLORE OUR BEERS',
      categoryTarget: 'beer',
      categoryLabel: 'Beer',
      imageUrl:
        'https://eazf8k-q9.myshopify.com/cdn/shop/files/a29fcd9f-aea4-4f69-a7d1-007386c0c050.png?v=1795589786&width=2400',
    },
  ],
  heroBanner: {
    eyebrow: 'OUR STORE',
    title: "BLANTON'S\nSINGLE BARREL",
    subtitle: 'A great pour. Cold beer. Rare spirits.',
    ctaText: 'EXPLORE SPIRITS',
    categoryTarget: 'spirits',
    imageUrl:
      'https://eazf8k-q9.myshopify.com/cdn/shop/t/2/assets/bs-hero.png?v=126436154627231367121795086168',
  },
  collectionGrid: [
    {
      id: 'wine',
      title: 'WINE',
      handle: 'wine',
      imageUrl:
        'https://eazf8k-q9.myshopify.com/cdn/shop/files/ChatGPT_Image_Nov_20_2026_06_35_47_PM.png?v=1795179966&width=2400',
      categoryFilter: 'wine',
    },
    {
      id: 'spirits',
      title: 'SPIRITS',
      handle: 'spirits',
      imageUrl:
        'https://eazf8k-q9.myshopify.com/cdn/shop/files/ChatGPT_Image_Nov_20_2026_06_36_25_PM-1.png?v=1795180295&width=2400',
      categoryFilter: 'spirits',
    },
    {
      id: 'beer',
      title: 'BEER',
      handle: 'beer',
      imageUrl:
        'https://eazf8k-q9.myshopify.com/cdn/shop/files/89bffd03-1181-4e36-a225-f623840d0748.png?v=1795180274&width=2400',
      categoryFilter: 'beer',
    },
    {
      id: 'ready-to-drink',
      title: 'READY TO DRINK',
      handle: 'ready-to-drink',
      imageUrl:
        'https://eazf8k-q9.myshopify.com/cdn/shop/files/74825788-a03b-4f7a-8c19-b8eb7ac5768d.png?v=1795180124&width=2400',
      categoryFilter: 'ready-to-drink',
    },
    {
      id: 'gifts',
      title: 'GIFTS',
      handle: 'gifts',
      imageUrl:
        'https://eazf8k-q9.myshopify.com/cdn/shop/files/gift.png?v=1795180317&width=2400',
      categoryFilter: 'gifts',
    },
    {
      id: 'deals',
      title: 'DEALS',
      handle: 'deals',
      imageUrl:
        'https://eazf8k-q9.myshopify.com/cdn/shop/t/2/assets/bs-shop-banner.png?v=159998620910620631981795091577',
      categoryFilter: 'deals',
    },
  ],
  pills: {
    gifts: {
      title: 'GIFTS',
      handle: 'gifts',
      icon: 'gift-outline',
    },
    deals: {
      title: 'DEALS',
      handle: 'deals',
      icon: 'pricetag-outline',
    },
  },
  trustBadges: [
    {
      icon: 'cube-outline',
      title: 'Free Shipping',
      description: 'On orders over $99',
    },
    {
      icon: 'shield-checkmark-outline',
      title: 'Secure Payment',
      description: 'Shopify encrypted',
    },
    {
      icon: 'sparkles-outline',
      title: 'Premium Packaging',
      description: 'Temperature controlled',
    },
  ],
  heritageStory: {
    eyebrow: 'A LOCAL STORY. A LASTING LEGACY.',
    headline: 'ROOTED IN LONGMEADOW SINCE 1963.',
    caption: 'Longmeadow, 1963',
    body: "For over 60 years, The Bottle Shop has been more than a store — it's part of the Longmeadow community. We're proud to bring people together through great wines, spirits and beers from around the world.",
    ctaText: 'OUR STORY',
    imageUrl:
      'https://eazf8k-q9.myshopify.com/cdn/shop/t/2/assets/bs-heritage.png?v=143926765028071941541795086171',
    parchmentBackgroundUrl:
      'https://eazf8k-q9.myshopify.com/cdn/shop/t/2/assets/bs-parchment.png?v=153312615236018986231795086170',
  },
  gatheringBanner: {
    headline: 'GOOD DRINKS BRING PEOPLE TOGETHER.',
    body: "From quiet nights to big celebrations, we're here to help you find the perfect bottle for life's best moments.",
    ctaText: 'EXPLORE OUR COLLECTION',
    categoryTarget: 'all',
    imageUrl:
      'https://eazf8k-q9.myshopify.com/cdn/shop/t/2/assets/bs-gathering.png?v=21997490975334755551795086168',
  },
  storeShowcase: {
    eyebrow: 'VISIT THE STORE',
    headline: 'GOOD DRINKS. GREAT PEOPLE.',
    headlineMain: 'GOOD DRINKS.',
    headlineAccent: 'GREAT PEOPLE.',
    body: "Come in and explore our curated selection of wines, spirits, beers and more. We're always here to help you find the right bottle for any occasion.",
    location: 'Longmeadow, MA',
    hours: 'Mon – Sat 9AM – 9PM · Sun 10AM – 6PM',
    hoursLine1: 'Mon – Sat  9AM – 9PM',
    hoursLine2: 'Sun  10AM – 6PM',
    phone: '(413) 555–0123',
    phoneDial: '+14135550123',
    ctaText: 'GET DIRECTIONS',
    woodBackgroundUrl:
      'https://eazf8k-q9.myshopify.com/cdn/shop/t/2/assets/bs-wood.png?v=7359913064627426541795086172',
    imageUrl:
      'https://eazf8k-q9.myshopify.com/cdn/shop/t/2/assets/bs-store.png?v=149653049372403487461795086171',
  },
};
