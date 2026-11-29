# ARCHITECTURAL DECISIONS — BOTTLE SHOP MOBILE

## 1. Expo SDK 52 with React Native 0.76 & React 18.3.1
- **Context**: The newest template defaults to Expo SDK 58 / React 19 / RN 0.88, which is bleeding edge and causes peer dependency mismatches with established libraries such as `@shopify/checkout-sheet-kit`, `react-native-safe-area-context`, and `@react-native-async-storage/async-storage`.
- **Decision**: Pinned Expo SDK to 52.0.37 with React 18.3.1 and React Native 0.76.7.
- **Tradeoffs**: Extremely stable, 100% ecosystem library compatibility, official support from Shopify native checkout libraries.

## 2. Navigation with React Navigation 7
- **Context**: App requires persistent 5-tab bottom navigation (Home, Shop, Saved, Cart, Account), plus modal sheets (Bottle Size Selector, Filter Drawer, Age Gate) and stack details (Product Details, Order Details, Search).
- **Decision**: Use `@react-navigation/native` with `@react-navigation/bottom-tabs` and `@react-navigation/native-stack`.
- **Tradeoffs**: Standardized, rock-solid across Android, iOS, and Web, zero routing quirks.

## 3. Strict Provider Separation: Live vs Demo
- **Context**: Non-negotiable boundary: "Do not silently substitute demo responses when live Shopify requests fail." "If credentials or external configuration are missing, continue implementing and testing with a clearly labeled demo provider."
- **Decision**: Created an abstract `CatalogProvider` interface with two explicit implementations:
  1. `ShopifyStorefrontProvider`: Executes GraphQL queries against `https://eazf8k-q9.myshopify.com/api/2024-07/graphql.json`. Throws genuine errors on network/GraphQL failure.
  2. `DemoCatalogProvider`: Provides synthetic, fully populated fixtures matching the exact visual screenshots (Blanton's, Pine Ridge Cabernet, Gruet Brut, etc.) with explicit `[DEMO]` badges when active.

## 4. Strict Tobacco / Cigar Exclusion Filter
- **Context**: Apple App Store and Google Play have strict policies restricting apps selling tobacco/cigar products. The live Shopify store currently includes cigars (e.g. Rocky Patel Missle Corojo).
- **Decision**: Centralized `isAppEligibleProduct(product)` and `filterEligibleProducts(products)` applied across catalog listing, search, collections, wishlist hydration, and recommendation cards. Products tagged `Cigar`, `Tobacco`, `Nicotine` or having productType `Cigar` are strictly omitted.

## 5. Official Shopify Checkout Sheet Kit Integration
- **Context**: Shopify provides `@shopify/checkout-sheet-kit` for native in-app checkout experience.
- **Decision**: Wired `@shopify/checkout-sheet-kit` for native checkout presentation when running in a native build with a live Shopify cart URL, with a fallback simulated checkout modal for development and demo mode.
