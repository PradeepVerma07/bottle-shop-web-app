# BUILD STATE — BOTTLE SHOP MOBILE

## Current Status
- **Current Phase**: Phase 12 — Final Integration & Live Deployment
- **Current Iteration**: Iteration 6
- **Last Completed Task**: Aligned the application layout with the mobile app mockups: centered mobile frame (`maxWidth: 480px`), golden seal bottle cap logo with scalloped edges intact, `Longmeadow, MA` in gold serif, slide-out left navigation drawer menu, 2x2 collection cards grid, 2-column New Arrivals and Featured Picks, 2-column unclipped Shop catalog grid, and persistent 5-tab bottom navigation bar. Verified live on `https://alive-mediumorchid-dinosaur-54.hostingersite.com/`.
- **Current Failing Check**: None (All checks passing, live URL verified by visual reviewer).
- **Next Concrete Action**: Handoff to user with live URL and repository links.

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
