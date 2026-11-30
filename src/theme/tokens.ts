import { Platform } from 'react-native';

// The Bottle Shop Visual Design Tokens
// Handcrafted to match the authentic brand aesthetic:
// Deep rich cellar tones, burnished gold accents, parchment product cards, cream typography

export const colors = {
  // Backgrounds
  background: '#120E0B',        // Deep mahogany / cellar black
  surface: '#1A1410',           // Dark wood grain surface
  surfaceElevated: '#241D17',   // Raised card / modal background
  surfaceHighlight: '#2E241E',  // Highlighted row / active control
  parchment: '#FAF6EE',         // Light warm parchment card background
  parchmentBorder: '#E8DEC8',   // Parchment border tone
  parchmentText: '#2B2118',     // Deep roasted espresso for text on parchment

  // Brand Accents
  gold: '#C59B51',              // Primary burnished gold
  goldLight: '#DFC185',         // Soft highlighted gold
  goldDark: '#8F6C2E',          // Deep aged gold / border
  goldMuted: 'rgba(197, 155, 81, 0.25)', // Translucent gold for subtle borders
  goldSubtle: 'rgba(197, 155, 81, 0.12)', // Tinted container fill

  // Typography
  textPrimary: '#F5EDE2',       // Warm off-white / cream text
  textSecondary: '#BDB1A3',     // Muted warm grey / taupe
  textMuted: '#8A7E73',         // Subtle label text
  textInverse: '#120E0B',       // Dark text on gold or parchment surfaces

  // Semantic
  border: '#33271F',            // Standard dark border
  borderLight: '#4A3B30',       // Lighter container border
  success: '#5A8A62',           // Muted sage / vintage green (e.g. order completed)
  successBg: 'rgba(90, 138, 98, 0.2)',
  error: '#B84A39',             // Deep wine / brick red error
  errorBg: 'rgba(184, 74, 57, 0.2)',
  warning: '#D49B45',           // Amber warning
  overlay: 'rgba(0, 0, 0, 0.75)',

  // Badges & Accents
  ratingStar: '#D4AF37',        // Rich metallic gold for stars
  tagPill: '#281F18',           // Inactive filter tag background
  tagPillActive: '#C59B51',     // Active filter tag background
};

export const typography = {
  fontFamilyDisplay: Platform.select({
    web: "'Anton', 'Bottle Anton', Impact, 'Arial Narrow', sans-serif",
    ios: 'Impact',
    android: 'sans-serif-condensed',
    default: 'Impact, sans-serif',
  }),
  fontFamilyBody: Platform.select({
    web: "'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    ios: 'System',
    android: 'Roboto',
    default: 'system-ui, -apple-system, sans-serif',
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
    shadowColor: '#C59B51',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
};
