# BUILD STATE — BOTTLE SHOP MOBILE

## Current Status
- **Current Phase**: Phase 14 — Complete Shopify Product & Inventory Parity
- **Current Iteration**: Iteration 9
- **Last Completed Task**: Achieved 100% product rendering and stock parity with the Shopify store:
  1. Live Availability & Sold Out Badges: All products now strictly query and reflect their real-time Shopify Storefront `availableForSale` and inventory state. Out-of-stock items (such as Pine Ridge Cabernet Sauvignon and Chateau Jalousie Beaulieu) display a prominent `[ SOLD OUT ]` badge on cards and `CURRENTLY OUT OF STOCK` subtext.
  2. Out-of-Stock PDP Protection: On the product details screen for sold-out items, the availability indicator displays `● Sold out in store`, the primary button is disabled and reads `SOLD OUT`, the `BUY NOW` button is hidden, and an inventory notice card is shown.
  3. In-Stock Checkout Flow: In-stock items (such as Dona Cella Blanco, Dona Cella Reposado, OTR Lemon Drop Martini, La Bella Prosseco) render with `● In stock · Ready for local pickup or shipping`. Adding in-stock items and tapping `[ 🔒 PROCEED TO SHOPIFY CHECKOUT ]` connects directly to the live Shopify checkout session (`eazf8k-q9.myshopify.com/checkouts/...`) without any stock-problem errors.
  4. Cart Out-of-Stock Protection: Cart items now inspect `availableForSale` on both the variant and product level. Any sold-out item is flagged with `SOLD OUT IN STORE`, with an automated `[ Remove Sold Out Items ]` button to prevent customer checkout friction.
- **Current Failing Check**: None (100% verified across all screens and live Shopify checkout).
- **Next Concrete Action**: Finished. Ready for client inspection.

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
