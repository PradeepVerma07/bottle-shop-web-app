import { Product, Collection, CustomerProfile, CustomerOrder } from '../../types/shopify';

export const DEMO_COLLECTIONS: Collection[] = [
  {
    id: 'wine',
    title: 'Wine',
    handle: 'wine',
    description: 'Curated selection of fine reds, crisp whites, and celebratory sparklings.',
    productCount: 24,
    image: {
      url: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?q=80&w=600&auto=format&fit=crop',
    },
  },
  {
    id: 'spirits',
    title: 'Spirits',
    handle: 'spirits',
    description: 'Rare single-barrel bourbons, refined single malts, artisanal tequilas and gins.',
    productCount: 18,
    image: {
      url: 'https://images.unsplash.com/photo-1527281400683-1aae777175f8?q=80&w=600&auto=format&fit=crop',
    },
  },
  {
    id: 'beer',
    title: 'Beer & Cider',
    handle: 'beer',
    description: 'Fresh local New England IPAs, crisp lagers, and traditional hard ciders.',
    productCount: 32,
    image: {
      url: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?q=80&w=600&auto=format&fit=crop',
    },
  },
  {
    id: 'ready-to-drink',
    title: 'Ready to Drink',
    handle: 'ready-to-drink',
    description: 'Premium canned cocktails, spritzes, and highballs crafted with real spirits.',
    productCount: 16,
    image: {
      url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?q=80&w=600&auto=format&fit=crop',
    },
  },
  {
    id: 'gifts',
    title: 'Gifts & Baskets',
    handle: 'gifts',
    description: 'Thoughtfully assembled holiday baskets and collector gift sets.',
    productCount: 8,
  },
  {
    id: 'deals',
    title: 'Weekly Specials',
    handle: 'deals',
    description: 'Hand-picked staff favorites on seasonal promotion.',
    productCount: 12,
  },
];

export const DEMO_PRODUCTS: Product[] = [
  {
    id: 'demo-prod-pineridge',
    title: 'Pine Ridge Cabernet Sauvignon',
    handle: 'pine-ridge-cabernet-sauvignon',
    vendor: 'Pine Ridge Vineyards',
    productType: 'Red Wine',
    availableForSale: true,
    description:
      'A benchmark Napa Valley Cabernet Sauvignon boasting rich layers of ripe black cherry, cassis, cedar box, and baking spices with velvety, structured tannins.',
    tastingNotes:
      'Rich and structured, with dark fruit, ripe cassis and a hint of oak.',
    region: 'Napa Valley · Red wine',
    bottleSizes: ['375 mL', '750 mL', '1.5 L Magnum'],
    rating: {
      value: 4.8,
      scaleMax: 5.0,
      formatted: '4.8',
    },
    metafields: [
      {
        namespace: 'custom',
        key: 'rating',
        value: '{"value":"4.8","scale_max":"5.0"}',
      },
      {
        namespace: 'custom',
        key: 'tasting_notes',
        value: 'Rich and structured, with dark fruit, ripe cassis and a hint of oak.',
      },
    ],
    featuredImage: {
      url: 'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0057900055-01.png?v=1795252972',
      altText: 'Pine Ridge Cabernet Sauvignon bottle',
    },
    images: [
      {
        url: 'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0057900055-01.png?v=1795252972',
        altText: 'Pine Ridge Cabernet Sauvignon front',
      },
      {
        url: 'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0057900055-02.png?v=1795252959',
        altText: 'Pine Ridge Cabernet Sauvignon label detail',
      },
    ],
    tags: ['Wine', 'Red Wine', 'Cabernet Sauvignon', 'Napa Valley'],
    variants: [
      {
        id: 'var-pineridge-375',
        title: '375 mL',
        price: { amount: '29.99', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: '375 mL' }],
        bottleSize: '375 mL',
      },
      {
        id: 'var-pineridge-750',
        title: '750 mL',
        price: { amount: '49.99', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: '750 mL' }],
        bottleSize: '750 mL',
      },
      {
        id: 'var-pineridge-1500',
        title: '1.5 L Magnum',
        price: { amount: '99.99', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: '1.5 L' }],
        bottleSize: '1.5 L',
      },
    ],
  },
  {
    id: 'demo-prod-gruet',
    title: 'Gruet Brut',
    handle: 'gruet-brut',
    vendor: 'Gruet Winery',
    productType: 'Sparkling',
    availableForSale: true,
    description:
      'Crisp American sparkling wine crafted in the traditional méthode champenoise, offering vibrant green apple, lemon zest, and mineral purity with lively fine bubbles.',
    tastingNotes: 'Crisp green apple, brioche, vibrant acidity and fine bubbles.',
    region: 'New Mexico · Sparkling wine',
    bottleSizes: ['750 mL'],
    rating: {
      value: 4.6,
      scaleMax: 5.0,
      formatted: '4.6',
    },
    metafields: [
      {
        namespace: 'custom',
        key: 'rating',
        value: '{"value":"4.6","scale_max":"5.0"}',
      },
    ],
    featuredImage: {
      url: 'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0119201004-01.png?v=1795252983', // Clean bottle representation
      altText: 'Gruet Brut sparkling bottle',
    },
    images: [
      {
        url: 'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0119201004-01.png?v=1795252983',
      },
    ],
    tags: ['Wine', 'Sparkling', 'Brut', 'Champenoise'],
    variants: [
      {
        id: 'var-gruet-750',
        title: '750 mL',
        price: { amount: '18.99', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: '750 mL' }],
        bottleSize: '750 mL',
      },
    ],
  },
  {
    id: 'demo-prod-19crimes',
    title: '19 Crimes Red Wine',
    handle: '19-crimes-red-wine',
    vendor: '19 Crimes',
    productType: 'Red Wine',
    availableForSale: true,
    description:
      'Bold and plush red blend from southeastern Australia loaded with ripe dark berry fruit, sweet vanilla, and mocha notes.',
    tastingNotes: 'Ripe dark berries, smooth vanilla finish, soft sweet spice.',
    region: 'South Australia · Red wine blend',
    bottleSizes: ['750 mL'],
    rating: {
      value: 4.5,
      scaleMax: 5.0,
      formatted: '4.5',
    },
    metafields: [
      {
        namespace: 'custom',
        key: 'rating',
        value: '4.5',
      },
    ],
    featuredImage: {
      url: 'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0057900055-03.png?v=1795252962',
      altText: '19 Crimes Red Wine bottle',
    },
    images: [
      {
        url: 'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0057900055-03.png?v=1795252962',
      },
    ],
    tags: ['Wine', 'Red', 'Blend'],
    variants: [
      {
        id: 'var-19crimes-750',
        title: '750 mL',
        price: { amount: '10.99', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: '750 mL' }],
        bottleSize: '750 mL',
      },
    ],
  },
  {
    id: 'demo-prod-martini-prosecco',
    title: 'Martini Prosecco',
    handle: 'martini-prosecco',
    vendor: 'Martini & Rossi',
    productType: 'Sparkling',
    availableForSale: true,
    description:
      'Delicately aromatic sparkling wine produced in the hills of Veneto, Italy with fragrant floral and crisp peach notes.',
    tastingNotes: 'Crisp green apple, white peach blossom, refreshing dry finish.',
    region: 'Veneto, Italy · Prosecco DOC',
    bottleSizes: ['750 mL'],
    rating: {
      value: 4.4,
      scaleMax: 5.0,
      formatted: '4.4',
    },
    metafields: [
      {
        namespace: 'custom',
        key: 'rating',
        value: '{"value":"4.4","scale_max":"5.0"}',
      },
    ],
    featuredImage: {
      url: 'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0119201004-02.png?v=1795252958',
      altText: 'Martini Prosecco bottle',
    },
    images: [
      {
        url: 'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0119201004-02.png?v=1795252958',
      },
    ],
    tags: ['Wine', 'Sparkling', 'Prosecco', 'Italy'],
    variants: [
      {
        id: 'var-prosecco-750',
        title: '750 mL',
        price: { amount: '16.99', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: '750 mL' }],
        bottleSize: '750 mL',
      },
    ],
  },
  {
    id: 'demo-prod-quady-moscato',
    title: 'Quady Red Moscato',
    handle: 'quady-red-moscato',
    vendor: 'Quady Winery',
    productType: 'Sweet Wine',
    availableForSale: true,
    description:
      'Electra Red Moscato by Quady offers aromatic crushed cranberries, wild strawberry and peach blossoms in a sweet, lightly effervescent style.',
    tastingNotes: 'Sweet wild strawberry, candied peach, soft fizzy finish.',
    region: 'Madera, California · Sweet Wine',
    bottleSizes: ['750 mL'],
    rating: {
      value: 4.7,
      scaleMax: 5.0,
      formatted: '4.7',
    },
    metafields: [
      {
        namespace: 'custom',
        key: 'rating',
        value: '{"value":"4.7","scale_max":"5.0"}',
      },
    ],
    featuredImage: {
      url: 'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0119201004-03.png?v=1795252969',
      altText: 'Quady Red Moscato bottle',
    },
    images: [
      {
        url: 'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0119201004-03.png?v=1795252969',
      },
    ],
    tags: ['Wine', 'Sweet Wine', 'Moscato', 'California'],
    variants: [
      {
        id: 'var-quady-750',
        title: '750 mL',
        price: { amount: '11.99', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: '750 mL' }],
        bottleSize: '750 mL',
      },
    ],
  },
  {
    id: 'demo-prod-blantons',
    title: "Blanton's Single Barrel Bourbon",
    handle: 'blantons-single-barrel-bourbon',
    vendor: 'Buffalo Trace Distillery',
    productType: 'Spirits',
    availableForSale: true,
    description:
      'The original single barrel bourbon whiskey, aged in Warehouse H. Taste profile possesses a sweet taste profile with citrus and oak, accompanied by hints of nutmeg and spice.',
    tastingNotes: 'Vanilla, dark caramel, nutmeg spice and charred oak.',
    region: 'Frankfort, Kentucky · Bourbon Whiskey',
    bottleSizes: ['750 mL'],
    rating: {
      value: 4.9,
      scaleMax: 5.0,
      formatted: '4.9',
    },
    metafields: [
      {
        namespace: 'custom',
        key: 'rating',
        value: '{"value":"4.9","scale_max":"5.0"}',
      },
    ],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1527281400683-1aae777175f8?q=80&w=800&auto=format&fit=crop',
      altText: "Blanton's Single Barrel Bourbon",
    },
    images: [
      {
        url: 'https://images.unsplash.com/photo-1527281400683-1aae777175f8?q=80&w=800&auto=format&fit=crop',
      },
    ],
    tags: ['Spirits', 'Bourbon', 'Whiskey', 'Single Barrel'],
    variants: [
      {
        id: 'var-blantons-750',
        title: '750 mL',
        price: { amount: '99.99', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: '750 mL' }],
        bottleSize: '750 mL',
      },
    ],
  },
  {
    id: 'demo-prod-wormtown',
    title: 'Wormtown Be Hoppy IPA',
    handle: 'wormtown-be-hoppy-ipa',
    vendor: 'Wormtown Brewery',
    productType: 'IPA',
    availableForSale: true,
    description:
      'Fresh Massachusetts flagship IPA with juicy citrus and pine aroma, supported by a clean malt backbone.',
    tastingNotes: 'Grapefruit, pine resin, balanced crisp bitterness.',
    region: 'Worcester, MA · American IPA',
    bottleSizes: ['16 fl oz 4-Pack'],
    rating: {
      value: 4.7,
      scaleMax: 5.0,
      formatted: '4.7',
    },
    metafields: [
      {
        namespace: 'custom',
        key: 'rating',
        value: '{"value":"4.7","scale_max":"5.0"}',
      },
    ],
    featuredImage: {
      url: 'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0090006032-01.png?v=1795252965',
      altText: 'Wormtown Be Hoppy IPA',
    },
    images: [
      {
        url: 'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0090006032-01.png?v=1795252965',
      },
    ],
    tags: ['Beer', 'IPA', 'Craft Beer', 'Massachusetts'],
    variants: [
      {
        id: 'var-wormtown-4pk',
        title: '16 fl oz 4-Pack',
        price: { amount: '14.69', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: '16 fl oz 4-Pack' }],
        bottleSize: '4-Pack',
      },
    ],
  },
  {
    id: 'demo-prod-woodchuck',
    title: 'Woodchuck Amber Hard Cider',
    handle: 'woodchuck-amber-hard-cider',
    vendor: 'Woodchuck Cidery',
    productType: 'Hard Cider',
    availableForSale: true,
    description:
      'Traditional Vermont hard cider fermented with signature champagne yeast and red dessert apples.',
    tastingNotes: 'Crisp red apple, hint of brown sugar, clean balanced finish.',
    region: 'Middlebury, VT · Hard Cider',
    bottleSizes: ['12 fl oz 6-Pack'],
    rating: {
      value: 4.5,
      scaleMax: 5.0,
      formatted: '4.5',
    },
    metafields: [
      {
        namespace: 'custom',
        key: 'rating',
        value: '4.5',
      },
    ],
    featuredImage: {
      url: 'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/014974500091-01.png?v=1795253103',
      altText: 'Woodchuck Amber Hard Cider',
    },
    images: [
      {
        url: 'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/014974500091-01.png?v=1795253103',
      },
    ],
    tags: ['Beer', 'Cider', 'Hard Cider'],
    variants: [
      {
        id: 'var-woodchuck-6pk',
        title: '12 fl oz 6-Pack',
        price: { amount: '12.99', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: '12 fl oz 6-Pack' }],
        bottleSize: '6-Pack',
      },
    ],
  },
  // INELIGIBLE TOBACCO PRODUCT (To verify catalog eligibility filter strictly eliminates it)
  {
    id: 'demo-prod-cigar',
    title: 'EDGE CABINET MISSLE COROJO',
    handle: 'edge-cabinet-missle-corojo',
    vendor: 'Rocky Patel',
    productType: 'Cigar',
    availableForSale: true,
    description: 'Aged Honduran hand-rolled cigar with rich corojo wrapper.',
    tags: ['Cigar', 'Tobacco'],
    variants: [
      {
        id: 'var-cigar-1',
        title: 'Single',
        price: { amount: '11.50', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: 'Single' }],
      },
    ],
    images: [],
  },
];

export const DEMO_ORDERS: CustomerOrder[] = [
  {
    id: 'ord-1042',
    orderNumber: '#BS-1042',
    processedAt: 'Nov 24, 2026',
    financialStatus: 'PAID',
    fulfillmentStatus: 'Completed',
    totalPrice: {
      amount: '68.98',
      currencyCode: 'USD',
    },
    lineItems: [
      {
        id: 'li-1',
        title: 'Pine Ridge Cabernet Sauvignon',
        quantity: 1,
        variantTitle: '750 mL',
        price: '49.99',
        imageUrl:
          'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0057900055-01.png?v=1795252972',
      },
      {
        id: 'li-2',
        title: 'Gruet Brut',
        quantity: 1,
        variantTitle: '750 mL',
        price: '18.99',
        imageUrl:
          'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0119201004-01.png?v=1795252983',
      },
    ],
  },
  {
    id: 'ord-1028',
    orderNumber: '#BS-1028',
    processedAt: 'Nov 12, 2026',
    financialStatus: 'PAID',
    fulfillmentStatus: 'Completed',
    totalPrice: {
      amount: '18.99',
      currencyCode: 'USD',
    },
    lineItems: [
      {
        id: 'li-3',
        title: 'Gruet Brut',
        quantity: 1,
        variantTitle: '750 mL',
        price: '18.99',
        imageUrl:
          'https://cdn.shopify.com/s/files/1/0762/3825/8269/files/0119201004-01.png?v=1795252983',
      },
    ],
  },
];

export const DEMO_CUSTOMER_PROFILE: CustomerProfile = {
  id: 'cust-demo-1',
  firstName: 'Bottle',
  lastName: 'Shop',
  displayName: 'Bottle Shop Member',
  email: 'patron@bottleshop.example.com',
  phone: '(413) 567-0000',
};
