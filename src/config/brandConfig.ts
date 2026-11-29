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
    eyebrow: 'FEATURED SPIRIT',
    title: "BLANTON'S\nSINGLE BARREL",
    subtitle: 'Exceptional craftsmanship from the original single barrel bourbon.',
    ctaText: 'EXPLORE SPIRITS',
    categoryTarget: 'spirits',
    imageUrl: 'https://images.unsplash.com/photo-1527281400683-1aae777175f8?q=80&w=1200&auto=format&fit=crop', // Cellar bourbon bottle
  },
  collectionGrid: [
    {
      id: 'wine',
      title: 'WINE',
      handle: 'wine',
      imageUrl: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?q=80&w=600&auto=format&fit=crop', // Glass of red wine
      categoryFilter: 'wine',
    },
    {
      id: 'spirits',
      title: 'SPIRITS',
      handle: 'spirits',
      imageUrl: 'https://images.unsplash.com/photo-1527281400683-1aae777175f8?q=80&w=600&auto=format&fit=crop', // Whiskey glass
      categoryFilter: 'spirits',
    },
    {
      id: 'beer',
      title: 'BEER',
      handle: 'beer',
      imageUrl: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?q=80&w=600&auto=format&fit=crop', // Pint of beer
      categoryFilter: 'beer',
    },
    {
      id: 'ready-to-drink',
      title: 'READY\nTO DRINK',
      handle: 'ready-to-drink',
      imageUrl: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?q=80&w=600&auto=format&fit=crop', // Cocktail with lime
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
    headline: 'A LONGMEADOW TRADITION',
    caption: 'Longmeadow, 1963',
    body: 'For over six decades, The Bottle Shop has curated the finest domestic and imported wines, small-batch whiskeys, and local craft brews for our community.',
    imageUrl: 'https://eazf8k-q9.myshopify.com/cdn/shop/t/2/assets/bs-heritage.png',
  },
};
