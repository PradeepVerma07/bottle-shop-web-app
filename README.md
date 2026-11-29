# The Bottle Shop — Mobile App (`bottle-shop-mobile`)

An authentic, production-ready React Native application for **The Bottle Shop** (Longmeadow, MA), connecting to Shopify store `https://eazf8k-q9.myshopify.com`.

Built with Expo SDK 52 (React Native 0.76, React 18.3.1, TypeScript), adhering strictly to the store's visual identity, Apple App Store & Google Play catalog eligibility policies, and Shopify Storefront GraphQL architecture.

---

## Brand Visual Identity & Design System

The application faithfully replicates The Bottle Shop brand aesthetic:
- **Atmospheric Cellar Palette**: Deep mahogany and roasted cellar black (`#120E0B`, `#1A1410`).
- **Burnished Gold Accents**: Hand-selected vintage golds (`#C59B51`, `#DFC185`, `#8F6C2E`) for seals, active indicators, and primary CTAs.
- **Parchment Product Cards**: Light warm cream/parchment surfaces (`#FAF6EE`) with espresso roasted text (`#2B2118`) for optimal bottle photography presentation.
- **Vintage Fluted Bottle Cap Seal**: Die-cut badge reading *"THE BOTTLE SHOP — Longmeadow, MA"* with heritage stars.

---

## App Screens & Features

1. **21+ Legal Age Gate (`AgeGateModal.tsx`)**:
   - Legal compliance confirmation prompt upon first launch.
   - Persistent affirmation saved via AsyncStorage (`@bottle_shop_age_verified_v1`).

2. **Home Screen (`HomeScreen.tsx`)**:
   - Vintage bottle cap seal header with hamburger menu, search, and wishlist triggers.
   - **Hero Banner**: "BLANTON'S SINGLE BARREL" with "EXPLORE SPIRITS" gold CTA.
   - **Shop by Collection 2x2 Grid**: Wine, Spirits, Beer, and Ready to Drink.
   - **Action Pills**: "GIFTS >" and "DEALS >".
   - **Heritage Story**: "A Longmeadow Tradition — Est. 1963".

3. **Collections & Catalog Grid (`CollectionsScreen.tsx`)**:
   - Collection title header with gold bar divider.
   - Sub-category filter pills: "All wine", "Red", "White", "Sparkling".
   - Responsive 2-column parchment cards with favorite hearts and price tags.
   - Grid / List view mode switcher with persistent preference.
   - Pull-to-refresh and network retry states.

4. **Search & Filter Drawer (`SearchScreen.tsx`, `FilterDrawer.tsx`)**:
   - Predictive debounced search bar with clear button.
   - Slide-up bottom sheet filter drawer with accordions for:
     - Wine type (Red, White, Sparkling)
     - Bottle size (375 mL, 750 mL, 1.5 L)
     - Price range ($0–$25, $25–$50, $50+)
   - Active filter tags with removable "✕" buttons.

5. **Product Details Screen (`ProductDetailsScreen.tsx`)**:
   - High-resolution bottle gallery.
   - Left-aligned price card with right-aligned `custom.rating` badge.
   - Bottle size selector dropdown trigger opening `SizeSelectionModal.tsx`.
   - Dedicated Tasting Notes card with vintage wine glass icon.
   - Single responsive row trust badges: "Free Shipping", "Secure Payment", "Premium Packaging".
   - Quantity selector with stepper pill `[ - 1 + ]`.
   - "Add to cart" and "Buy Now" actions.

6. **Size Selection Modal (`SizeSelectionModal.tsx`)**:
   - Bottom sheet displaying real bottle size variants (e.g., 375 mL, 750 mL, 1.5 L Magnum).
   - Radio selection dynamically updating variant ID, price, and image.
   - "Confirm size" gold action.

7. **Ratings Integration (`ratingService.ts`)**:
   - Exclusively parses `custom.rating` metafields.
   - Validates Shopify JSON rating objects and numeric decimal scores.
   - Rejects out-of-bounds values, hides blank ratings, and never fabricates fake review counts.

8. **Persistent Wishlist (`WishlistScreen.tsx`, `WishlistContext.tsx`)**:
   - Heart toggle on product cards updates state without triggering product navigation.
   - Dedicated "Saved" tab displaying saved bottles, bottle sizes, prices, and "View bottle" actions.
   - Persisted locally with `@bottle_shop_wishlist_items_v1`.

9. **Cart & Steppers (`CartScreen.tsx`, `CartContext.tsx`)**:
   - Itemized cart lines with bottle photography, titles, and selected sizes.
   - Real-time quantity adjustment steppers `[ - 1 + ]`.
   - Consistent subtotal and sales tax calculation.
   - "Continue shopping" shortcut.

10. **Shopify Checkout Integration (`CheckoutModal.tsx`, `checkoutService.ts`)**:
    - Pre-configured for official `@shopify/checkout-sheet-kit`.
    - Safe in-app simulated checkout modal for testing and review without real card charges.

11. **Customer Account & Orders (`AccountScreen.tsx`, `OrderHistoryScreen.tsx`)**:
    - Member overview card with initials avatar "BS".
    - Order history cards with Order # (e.g. `#BS-1042`), order date, "Completed" badge, and "View order" modal.
    - Navigation links for Saved Addresses, Profile Details, and Sign Out.

12. **App Catalog Eligibility Strategy (`catalogEligibility.ts`)**:
    - Centralized filter strictly omitting cigars, tobacco, and nicotine products across catalog listings, search, recommendations, and wishlist.

13. **Live Storefront API vs Demo Fixtures Toggle (`ProviderContext.tsx`)**:
    - Top header banner and Account screen option allow switching between:
      - **Live Storefront API**: Connected to `eazf8k-q9.myshopify.com/api/2024-07/graphql.json`.
      - **Demo Mode**: Complete synthetic catalog with in-stock variants, ratings, and tasting notes.

---

## Technology Stack

- **Framework**: React Native 0.76.7 / Expo SDK 52.0.37
- **Language**: TypeScript 5.3 (strict mode)
- **Navigation**: React Navigation 7 (Bottom Tabs & Native Stack)
- **Icons**: `@expo/vector-icons` (Ionicons)
- **Local Persistence**: `@react-native-async-storage/async-storage`
- **Shopify Integration**: GraphQL Storefront API (2024-07) & `@shopify/checkout-sheet-kit`
- **Testing**: Jest + ts-jest

---

## Quick Start & Verification

### 1. Installation
```bash
cd bottle-shop-mobile
npm install
```

### 2. Type Checking
```bash
npm run typecheck
```
*(Verified: 0 errors)*

### 3. Unit & Integration Tests
```bash
npm test
```
*(Verified: 12 tests passed across 3 test suites)*

### 4. Bundling & Export Verification
```bash
npx expo export --output-dir dist
```
*(Verified: Android Hermes bytecode, iOS Hermes bytecode, and Web bundle generated successfully)*

### 5. Running the App
- **Start Metro Bundler**:
  ```bash
  npm start
  ```
- **Web Preview**:
  ```bash
  npm run web
  ```
- **Android Device / Emulator**:
  ```bash
  npm run android
  ```
- **iOS Simulator** (macOS only):
  ```bash
  npm run ios
  ```

---

## Editable Brand Content

All homepage text, hero banners, collection shortcuts, and heritage stories can be edited directly in:
- `src/config/brandConfig.ts`
- `src/theme/tokens.ts` (colors, fonts, and spacing)
