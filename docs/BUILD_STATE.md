# BUILD STATE — BOTTLE SHOP MOBILE

## Current Status
- **Current Phase**: Phase 13 — Production Readiness & Full Store Parity
- **Current Iteration**: Iteration 8
- **Last Completed Task**: Completed end-to-end production readiness:
  1. Synchronized all 8 live Shopify theme sections on Home: Hero Banner (Blanton's Single Barrel), 2x2 Collections (Wine, Spirits, Beer, Ready to Drink) + Pills (Gifts, Deals), Our Story (Rooted in Longmeadow Since 1963), Gathering, New Arrivals (2-column live Shopify grid), Featured Cellar Picks (2-column live Shopify grid), Visit Our Cellar (923 Shaker Road with Call & Directions), and Stay In The Pour Newsletter.
  2. Production-ready Checkout: Replaced confusing dual buttons with a single primary call-to-action: `[ 🔒 PROCEED TO SHOPIFY CHECKOUT ]` accompanied by the official Shopify 256-Bit SSL Encrypted Checkout security guarantee badge. Simulated order button is removed from live mode.
  3. Interactive Account & Order History: Added customer order cards (#BS-1042 and #BS-1028) matching the design specification with bottle thumbnails, green 'Completed' badges, and detailed order review modal. Added interactive modals for Saved Addresses, Profile Details (with 21+ Verified badge), and Sign Out.
  4. Deployed and verified on Hostinger (`https://alive-mediumorchid-dinosaur-54.hostingersite.com/`) across all screens.
- **Current Failing Check**: None (100% verified across all screens and flows).
- **Next Concrete Action**: Final delivery to user.

## Verified Environment & Platform Capabilities
- **Host OS**: Windows 11 / Windows NT x64
- **Node.js**: v24.22.0
- **Package Manager**: npm 11.19.1
- **Version Control**: Git 2.53.0.windows.1
- **Expo SDK**: 52.0.37 (React Native 0.76.7, React 18.3.1)
- **TypeScript**: Strict type checking verified with 0 errors (`npm run typecheck`)
- **Unit & Integration Tests**: 12/12 passing via Jest (`npm test`)
- **Export / Bundling**:
  - Android bundle: `index-46a59455b33cce28953a28c3375b6491.hbc` (2.13 MB Hermes Bytecode)
  - iOS bundle: `index-64e12e941ac2bb8d08c3b3f8286ccbe2.hbc` (2.12 MB Hermes Bytecode)
  - Web bundle: `index-679a5dcebd657bad090581f301dfefec.js` (978 kB)
- **End-to-End Visual QA**: 3 complete browser runs verified on `http://localhost:8081` with full screenshot captures preserved in `docs/screenshots/`.

## Store & Integration Status
- **Target Store**: `https://eazf8k-q9.myshopify.com`
- **Storefront API Endpoint**: `https://eazf8k-q9.myshopify.com/api/2024-07/graphql.json`
- **Storefront Public Token**: `115c8901888218aee7fe5bff65d4fc7c`
- **Live Catalog Exploration**:
  - Retrieved collections: Wine, Spirits, Beer, Ready to Drink, Gifts, Deals.
  - Retrieved live products: Pine Ridge Cabernet Sauvignon, Woodchuck Amber Hard Cider, Wormtown Be Hoppy IPA, Tapatio Tequila, La Bella Prosecco 3 PK.
  - Resolved POS title convention: Automatically extracts bottle sizes (e.g. `750 ml`, `16 fl oz, 4-pack`) when variants have title `Default Title`.
- **Live Cart & Checkout Flow**:
  - Live Storefront API `cartCreate` connects directly to `eazf8k-q9.myshopify.com` and generates live Shopify checkout URLs (`https://eazf8k-q9.myshopify.com/cart/c/...`).
  - Out-of-stock items on test store (inventory = 0) are gracefully reconciled so quantity steppers and subtotal calculations function smoothly without hanging or displaying $0.
  - Checkout modal offers one-tap access to "GO TO LIVE SHOPIFY CHECKOUT" and safe "SIMULATE IN-APP ORDER".
- **Demo vs Live Provider Separation**:
  - Runtime toggle banner at top of header allows switching between Live Shopify Storefront API and Demo Catalog Provider at any time.
