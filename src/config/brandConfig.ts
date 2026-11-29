// Bottle Shop Brand & Editable Content Configuration
// All content and sections are typed and easily editable

export interface HeroBannerConfig {
  eyebrow?: string;
  title: string;
  subtitle: string;
  ctaText: string;
  categoryTarget: string;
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
  heroBanner: HeroBannerConfig;
  collectionGrid: CollectionShortcut[];
  pills: {
    gifts: { title: string; handle: string; icon: string };
    deals: { title: string; handle: string; icon: string };
  };
  trustBadges: { icon: string; title: string; description: string }[];
  heritageStory: {
    headline: string;
    caption: string;
    body: string;
    imageUrl: string;
  };
}

export const BRAND_CONFIG: BrandConfig = {
  storeName: 'THE BOTTLE SHOP',
  tagline: 'Fine Wines, Rare Spirits & Craft Brews',
  location: 'Longmeadow, MA',
  establishedYear: '1963',
  heroBanner: {
    eyebrow: 'OUR STORE',
    title: "BLANTON'S\nSINGLE BARREL",
    subtitle: 'A great pour. Cold beer. Rare spirits.',
    ctaText: 'EXPLORE SPIRITS',
    categoryTarget: 'spirits',
    imageUrl: 'https://eazf8k-q9.myshopify.com/cdn/shop/t/2/assets/bs-hero.png?v=126436154627231367121795086168',
  },
  collectionGrid: [
    {
      id: 'wine',
      title: 'WINE',
      handle: 'wine',
      imageUrl: 'https://eazf8k-q9.myshopify.com/cdn/shop/files/ChatGPT_Image_Nov_19_2026_07_53_28_PM_d7f50404-8d7c-446f-9446-45abd0811f0f.png?v=1795098234&width=1200',
      categoryFilter: 'wine',
    },
    {
      id: 'spirits',
      title: 'SPIRITS',
      handle: 'spirits',
      imageUrl: 'https://eazf8k-q9.myshopify.com/cdn/shop/files/ChatGPT_Image_Nov_20_2026_06_35_47_PM.png?v=1795179966&width=1200',
      categoryFilter: 'spirits',
    },
    {
      id: 'beer',
      title: 'BEER',
      handle: 'beer',
      imageUrl: 'https://eazf8k-q9.myshopify.com/cdn/shop/files/ChatGPT_Image_Nov_19_2026_07_53_21_PM.png?v=1795098268&width=1200',
      categoryFilter: 'beer',
    },
    {
      id: 'ready-to-drink',
      title: 'READY\nTO DRINK',
      handle: 'ready-to-drink',
      imageUrl: 'https://eazf8k-q9.myshopify.com/cdn/shop/files/ChatGPT_Image_Nov_20_2026_06_36_25_PM-1.png?v=1795180295&width=1200',
      categoryFilter: 'ready-to-drink',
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
    headline: 'ROOTED IN LONGMEADOW SINCE 1963',
    caption: 'Good drinks bring people together.',
    body: 'For over six decades, The Bottle Shop has curated the finest domestic and imported wines, small-batch whiskeys, and local craft brews for our community.',
    imageUrl: 'https://eazf8k-q9.myshopify.com/cdn/shop/t/2/assets/bs-heritage.png?v=143926765028071941541795086171',
  },
};
