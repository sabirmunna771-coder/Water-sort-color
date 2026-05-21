/**
 * Premium glassmorphism design tokens for Water Color Sort.
 * Defines standard UI layout colors, gradients, and font constants.
 */

export const COLORS = {
  // Base Screen Background (Deep Midnight Space Theme)
  bgDark: '#0A071E',
  bgDarker: '#05030F',
  bgGradient: ['#0A071E', '#160F3D', '#0A071E'],

  // Glassmorphic Components
  glassBg: 'rgba(255, 255, 255, 0.06)',
  glassBgPressed: 'rgba(255, 255, 255, 0.12)',
  glassBorder: 'rgba(255, 255, 255, 0.12)',
  glassBorderActive: 'rgba(255, 255, 255, 0.4)',
  glassText: '#FFFFFF',
  glassTextSecondary: 'rgba(255, 255, 255, 0.6)',
  
  // Neon Accent Colors
  accentPrimary: '#7C4DFF', // Glowing Violet
  accentSecondary: '#00E5FF', // Bright Cyan
  accentWarning: '#FF3D00', // Neon Red/Orange
  
  // Water Gradient Defs [StartColor, EndColor]
  // Used by ExpoLinearGradient to render beautiful 3D fluid blocks
  waterGradients: {
    red: ['#FF5252', '#C62828'],       // Crimson Flame
    blue: ['#448AFF', '#1565C0'],      // Sapphire Blue
    green: ['#69F0AE', '#2E7D32'],     // Emerald Green
    yellow: ['#FFEE58', '#F57F17'],    // Sun Gold
    purple: ['#E040FB', '#6A1B9A'],    // Royal Amethyst
    orange: ['#FF9100', '#D84315'],    // Neon Amber
    pink: ['#FF4081', '#AD1457'],      // Radiant Rose
    teal: ['#1DE9B6', '#00695C'],      // Ocean Teal
    brown: ['#A1887F', '#4E342E'],     // Mocha
    lime: ['#EEFF41', '#558B2F']       // Neon Lime
  },
  
  // UI Element Colors
  shadowColor: '#000000',
  successGreen: '#4CAF50',
};

export const SHADOWS = {
  glass: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  neon: (color = COLORS.accentPrimary) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 10,
  }),
};

export const FONTS = {
  size: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 36,
    giant: 48,
  },
  weight: {
    regular: '400',
    medium: '600',
    bold: '800',
  }
};
