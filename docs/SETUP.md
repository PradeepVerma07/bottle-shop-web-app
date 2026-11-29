# SETUP & CONFIGURATION GUIDE — BOTTLE SHOP MOBILE

## 1. Local Installation
Prerequisites:
- Node.js 18+ (tested on Node 24)
- npm or yarn

```bash
cd bottle-shop-mobile
npm install
```

## 2. Environment Variables
Create a `.env` file in the `bottle-shop-mobile` root directory:

```env
# Shopify Storefront API
EXPO_PUBLIC_SHOPIFY_STORE_DOMAIN=eazf8k-q9.myshopify.com
EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN=115c8901888218aee7fe5bff65d4fc7c
EXPO_PUBLIC_SHOPIFY_API_VERSION=2024-07

# Provider Toggle (Set to 'true' for offline demo fixtures, 'false' for live Storefront API)
EXPO_PUBLIC_USE_DEMO_DATA=false

# Shopify Customer Account API (PKCE)
EXPO_PUBLIC_SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID=
EXPO_PUBLIC_SHOPIFY_CUSTOMER_ACCOUNT_REDIRECT_URI=bottleshop://auth/callback
```

## 3. Running the App
- **Start Expo dev server**:
  ```bash
  npm start
  ```
- **Run on Web preview**:
  ```bash
  npm run web
  ```
- **Run on Android device / emulator**:
  ```bash
  npm run android
  ```
- **Run on iOS simulator** (macOS only):
  ```bash
  npm run ios
  ```
- **Run Typecheck & Tests**:
  ```bash
  npm run typecheck
  npm test
  ```

## 4. Building Native Binaries (EAS Build)
1. Install EAS CLI: `npm install -g eas-cli`
2. Log in to Expo: `eas login`
3. Configure build profile: `eas build:configure`
4. Build for Android: `eas build --platform android --profile preview`
5. Build for iOS: `eas build --platform ios --profile preview`
