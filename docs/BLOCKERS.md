# EXTERNAL BLOCKERS — BOTTLE SHOP MOBILE

## 1. Local Android / iOS Native Compilers on Windows Host
- **Exact External Dependency**: Android Studio / Android SDK command-line tools & macOS / Xcode.
- **What is Affected**: Local compilation of native APK / IPA binaries without cloud service.
- **What has Already Been Completed**: Full TypeScript codebase, component tests, JS bundle verification, Expo configuration, web preview support.
- **What Information or Configuration is Required**: Run `npx eas-cli build` with EAS credentials or install Android SDK / build on macOS.
- **Whether Independent Work Can Continue**: YES. Full app development, unit tests, bundling, and in-device testing via Expo Go can proceed unimpeded.

## 2. Customer Account API OAuth Redirect URI Configuration
- **Exact External Dependency**: Shopify Customer Account API Client ID and registered custom URL scheme (e.g., `bottleshop://auth/callback`) in Shopify Partner Dashboard.
- **What is Affected**: Live OAuth PKCE sign-in for Customer Accounts against `https://eazf8k-q9.myshopify.com`.
- **What has Already Been Completed**: Complete PKCE authorization flow architecture, secure token storage abstraction, account UI, mock order history, and profile management.
- **What Information or Configuration is Required**: Customer Account API Client ID and callback URL configured in Shopify Admin.
- **Whether Independent Work Can Continue**: YES. Guest checkout, catalog browsing, cart, and simulated account workflows are fully operational.

## 3. Live Inventory Out-of-Stock Status
- **Exact External Dependency**: Live Shopify store products currently have `availableForSale: false` / 0 stock count.
- **What is Affected**: Testing live cart checkout completion with live inventory.
- **What has Already Been Completed**: Complete Cart & Checkout logic with synthetic demo fixtures and GraphQL mutation schema.
- **What Information or Configuration is Required**: Update inventory quantity on Shopify test store or use Demo Provider for checkout simulation.
- **Whether Independent Work Can Continue**: YES.
