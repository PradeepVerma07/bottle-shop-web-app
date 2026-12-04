import { Platform } from 'react-native';

// The Bottle Shop Visual Design Tokens
// Matched 1:1 with eazf8k-q9.myshopify.com (--bs-global-bg, --bs-global-text, --bs-global-accent,
// Bottle Anton & Bottle Montserrat)

export const colors = {
  // Backgrounds (1:1 Shopify :root tokens)
  background: '#15120E',        // --bs-global-bg (#15120e)
  surface: '#1A1510',           // Dark cellar wood surface
  surfaceElevated: '#211A13',   // Raised card / modal surface
  surfaceHighlight: '#2B2219',  // Highlighted row / active control
  parchment: '#EDDFC5',         // --bs-card-bg (#eddfc5 / #f3ecdc)
  parchmentLight: '#F3ECDC',    // Lighter parchment tone
  parchmentBorder: '#D6BF9F',   // Warm parchment border tone
  parchmentText: '#15120E',     // --bs-card-ink (#15120e)
  darkStage: '#18120A',         // .bs-product-card__image dark bottle showcase

  // Brand Accents
  gold: '#D6AD74',              // --bs-global-accent (#d6ad74)
  goldLight: '#E5C28D',         // Hover / soft highlighted gold
  goldDark: '#9C7840',          // Deep aged gold / border
  goldMuted: 'rgba(214, 173, 116, 0.33)', // #bda27655 / #d6ad7455
  goldSubtle: 'rgba(214, 173, 116, 0.14)', // Tinted container fill

  // Typography
  textPrimary: '#F4EBD9',       // --bs-global-text (#f4ebd9)
  textSecondary: '#C7BCA9',     // Muted warm cream / taupe
  textMuted: '#9A8E7E',         // Subtle label text
  textInverse: '#15120E',       // --bs-button-text (#15120e)

  // Semantic
  border: 'rgba(214, 173, 116, 0.28)', // Authentic Shopify gold hairline border
  borderLight: 'rgba(214, 173, 116, 0.45)',
  brickRed: '#9C351B',          // Shopify .bs-product-card__category & sale accent
  success: '#5A8A62',           // Muted sage / vintage green
  successBg: 'rgba(90, 138, 98, 0.2)',
  error: '#B84A39',             // Deep wine / brick red error
  errorBg: 'rgba(184, 74, 57, 0.2)',
  warning: '#D49B45',           // Amber warning
  overlay: 'rgba(0, 0, 0, 0.72)',

  // Badges & Accents
  ratingStar: '#D6AD74',        // Shopify star color
  tagPill: '#211A13',           // Inactive filter tag background
  tagPillActive: '#D6AD74',     // Active filter tag background
};

export const typography = {
  // IMPORTANT: On Android React Native, custom static TTFs ('Anton') must NOT be paired
  // with fontWeight: '800'/'900' or Android may fall back to system sans-serif.
  // Anton-Regular is natively heavy block display at weight 400 (matching Shopify's @font-face).
  fontFamilyDisplay: Platform.select({
    web: "'Anton', 'Bottle Anton', Impact, 'Arial Narrow', sans-serif",
    default: 'Anton',
  }),
  fontFamilyBody: Platform.select({
    web: "'Montserrat-Regular', 'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    default: 'Montserrat-Regular',
  }),
  fontFamilyBodyMedium: Platform.select({
    web: "'Montserrat-Medium', 'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif",
    default: 'Montserrat-Medium',
  }),
  fontFamilyBodySemiBold: Platform.select({
    web: "'Montserrat-SemiBold', 'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif",
    default: 'Montserrat-SemiBold',
  }),
  fontFamilyBodyBold: Platform.select({
    web: "'Montserrat-Bold', 'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif",
    default: 'Montserrat-Bold',
  }),
  fontFamilyBodyExtraBold: Platform.select({
    web: "'Montserrat-ExtraBold', 'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif",
    default: 'Montserrat-ExtraBold',
  }),
  fontFamilySerif: Platform.select({
    web: "Georgia, 'Playfair Display', 'Times New Roman', serif",
    ios: 'Georgia',
    android: 'serif',
    default: 'serif',
  }),
  fontSizes: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    xxl: 28,
    display: 34,
  },
  lineHeights: {
    xs: 15,
    sm: 18,
    base: 22,
    md: 24,
    lg: 28,
    xl: 32,
    xxl: 36,
    display: 42,
  },
  letterSpacings: {
    tight: -0.5,
    normal: 0,
    wide: 0.8,
    wider: 1.5,
    display: 2.2,
  },
};

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  hero: 48,
};

export const borderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 9999,
};

export const shadows = {
  subtle: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 3,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 6,
  },
  goldGlow: {
    shadowColor: '#D6AD74',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
};
