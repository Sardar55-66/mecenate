/**
 * Design tokens — светлая тема по макету Figma.
 * Типографика: **Manrope** (Regular / Medium / SemiBold / Bold) — см. ноду `1:3974`.
 */

/** Имена после `useFonts` из `@expo-google-fonts/manrope` — не смешивать с `fontWeight`. */
export const fontFamilies = {
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semiBold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
} as const;

export const colors = {
  bg: '#F5F8FD',
  surface: '#FFFFFF',
  surfaceElevated: '#EEEFF1',
  border: '#E8ECEF',
  inputBorder: '#EFF2F7',
  textPrimary: '#111416',
  textSecondary: '#57626F',
  textMuted: '#A4AAB0',
  textMeta: '#68727D',
  accent: '#6115CD',
  danger: '#F97066',
  tabInactive: '#57626F',
  heartActive: '#FF2B75',
  /** Фон пилюли «лайкнуто» в ленте/деталях (макет). */
  likePillActive: '#E94074',
  heartOnAccent: '#FFEAF1',
  chipBg: '#EFF2F7',
  skeleton: 'rgba(238,239,241,0.8)',
  link: '#6115CD',
  statusBar: '#161719',
} as const;

export const radii = {
  sm: 8,
  md: 10,
  lg: 12,
  xl: 14,
  xxl: 16,
  full: 999,
  tabPill: 22,
  input: 20,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const typography = {
  postTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 18,
    lineHeight: 26,
  },
  body: {
    fontFamily: fontFamilies.regular,
    fontSize: 15,
    lineHeight: 22,
  },
  bodyMedium: {
    fontFamily: fontFamilies.medium,
    fontSize: 15,
    lineHeight: 20,
  },
  bodySemi: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    lineHeight: 20,
  },
  author: {
    fontFamily: fontFamilies.bold,
    fontSize: 15,
    lineHeight: 20,
  },
  caption: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
  },
  captionBold: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    lineHeight: 18,
  },
  commentBody: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
  },
  link: {
    fontFamily: fontFamilies.medium,
    fontSize: 15,
    lineHeight: 18,
  },
} as const;

export const shadows = {
  card: {
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
} as const;
