// ============================================================
// EdSphere — Multi-Tenant Brand Configuration (Nude Palette)
// ============================================================

export type BrandId = 'edmentor' | 'edcompass';

export interface BrandTypography {
  headingFont: string;
  bodyFont: string;
  monoFont: string;
  googleFontsUrl: string;
  headingTracking: string;
  headingWeight: string;
  headingLeading: string;
  headingTransform: string;
  headingAntialiasingWebkit: string;
  headingAntialiasingMoz: string;
  headingStyle: string; // 'sans-serif' or 'serif'
}

export interface BrandColorPalette {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  secondaryLight: string;
  accent: string;
  accentGlow: string;
  surface: string;
  surfaceElevated: string;
  surfaceBorder: string;
  background: string;
  backgroundDeep: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  success: string;
  warning: string;
  error: string;
  gradient: string;
  gradientSubtle: string;
  posterGradient: string;
}

export interface BrandAssets {
  logoUrl: string;
  watermarkText: string;
  verificationPrefix: string;
  ogImageTemplate: string;
}

export interface BrandConfig {
  id: BrandId;
  displayName: string;
  tagline: string;
  typography: BrandTypography;
  colors: BrandColorPalette;
  assets: BrandAssets;
  posterDefaults: PosterDefaults;
  resumeDefaults: ResumeDefaults;
}

export interface PosterDefaults {
  width: number;
  height: number;
  paddingX: number;
  paddingY: number;
  borderRadius: number;
  showWatermark: boolean;
  defaultTitle: string;
  defaultSubtitle: string;
  defaultBodyText: string;
}

export interface ResumeDefaults {
  pageWidth: number;
  pageHeight: number;
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
  accentLineWidth: number;
  showPhoto: boolean;
}

// ──────────────────────────────────────────────────────────────
//  EdMentor — Warm Sand × Caramel × Ivory  (Academic / Prestige)
// ──────────────────────────────────────────────────────────────
const edmentorBrand: BrandConfig = {
  id: 'edmentor',
  displayName: 'EdMentor',
  tagline: 'Empowering Academic Excellence',
  typography: {
    headingFont: "'Sora', sans-serif",
    bodyFont: "'Inter', sans-serif",
    monoFont: "'Geist Mono', 'DM Mono', monospace",
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Sora:wght@700&family=Inter:wght@400;600&family=Poppins:wght@600&display=swap',
    headingTracking: '-0.02em',
    headingWeight: '700',
    headingLeading: '1.2',
    headingTransform: 'none',
    headingAntialiasingWebkit: 'antialiased',
    headingAntialiasingMoz: 'grayscale',
    headingStyle: 'sans-serif',
  },
  colors: {
    primary: '#618764',          // medium leaf green
    primaryLight: '#9CB080',     // light sage green
    primaryDark: '#2B5748',      // deep forest green
    secondary: '#9CB080',        // sage green
    secondaryLight: '#C2D3B8',   // light sage tint
    accent: '#2B5748',           // deep forest accent
    accentGlow: 'rgba(43,87,72,0.15)',
    surface: '#FAFBF9',          // off-white green surface
    surfaceElevated: '#FFFFFF',  // pure white
    surfaceBorder: '#D8DFD5',    // warm grey-green border
    background: '#F2F5F0',       // very light sage green background
    backgroundDeep: '#E5EBE0',   // deeper sage tint
    textPrimary: '#273338',      // deep dark spruce/charcoal
    textSecondary: '#3D4C44',    // dark green-grey
    textMuted: '#708277',        // muted slate green
    success: '#6B8F6B',          // muted sage green
    warning: '#C4925A',          // warm amber
    error: '#B55E52',            // muted terracotta
    gradient: 'linear-gradient(135deg, #618764 0%, #9CB080 50%, #2B5748 100%)',
    gradientSubtle: 'linear-gradient(135deg, rgba(97,135,100,0.08) 0%, rgba(156,176,128,0.04) 100%)',
    posterGradient: 'linear-gradient(145deg, #E2E8DE 0%, #FAFBF9 50%, #EBF1E6 100%)',
  },
  assets: {
    logoUrl: '/logos/edmentor-logo.svg',
    watermarkText: 'EdMentor Certified',
    verificationPrefix: 'EM',
    ogImageTemplate: 'edmentor-og',
  },
  posterDefaults: {
    width: 1080,
    height: 1080,
    paddingX: 64,
    paddingY: 64,
    borderRadius: 24,
    showWatermark: true,
    defaultTitle: 'Certificate of Achievement',
    defaultSubtitle: 'This certifies that',
    defaultBodyText: 'has successfully completed the program requirements and demonstrated exemplary academic performance.',
  },
  resumeDefaults: {
    pageWidth: 210,
    pageHeight: 297,
    marginTop: 20,
    marginBottom: 20,
    marginLeft: 22,
    marginRight: 22,
    accentLineWidth: 4,
    showPhoto: false,
  },
};

// ──────────────────────────────────────────────────────────────
//  EdCompass — Dusty Rose × Taupe × Blush  (Bootcamp / Career)
// ──────────────────────────────────────────────────────────────
const edcompassBrand: BrandConfig = {
  id: 'edcompass',
  displayName: 'EdCompass',
  tagline: 'Navigate Your Career Path',
  typography: {
    headingFont: "'Sora', sans-serif",
    bodyFont: "'Inter', sans-serif",
    monoFont: "'JetBrains Mono', 'SF Mono', monospace",
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Sora:wght@700&family=Inter:wght@400;600&family=Poppins:wght@600&display=swap',
    headingTracking: '-0.02em',
    headingWeight: '700',
    headingLeading: '1.2',
    headingTransform: 'none',
    headingAntialiasingWebkit: 'subpixel-antialiased',
    headingAntialiasingMoz: 'auto',
    headingStyle: 'sans-serif',
  },
  colors: {
    primary: '#2B5748',          // deep forest green
    primaryLight: '#618764',     // medium leaf green
    primaryDark: '#273338',      // very dark spruce
    secondary: '#9CB080',        // sage green
    secondaryLight: '#CCD9C3',   // light sage tint
    accent: '#618764',           // medium leaf green
    accentGlow: 'rgba(97,135,100,0.15)',
    surface: '#F7F9F5',          // pale off-white green
    surfaceElevated: '#FFFFFF',  // pure white
    surfaceBorder: '#D2DACD',    // light green-grey border
    background: '#EBF0E7',       // soft sage green background
    backgroundDeep: '#DBE3D5',   // deeper sage tint
    textPrimary: '#273338',      // deep dark spruce/charcoal
    textSecondary: '#3D4D44',    // dark green-grey
    textMuted: '#708077',        // muted slate green
    success: '#7A9B7A',          // muted green
    warning: '#C4975A',          // warm amber
    error: '#B55E52',            // muted terracotta red
    gradient: 'linear-gradient(135deg, #2B5748 0%, #618764 50%, #9CB080 100%)',
    gradientSubtle: 'linear-gradient(135deg, rgba(43,87,72,0.08) 0%, rgba(97,135,100,0.04) 100%)',
    posterGradient: 'linear-gradient(145deg, #DCE4D7 0%, #F7F9F5 50%, #E3EBE0 100%)',
  },
  assets: {
    logoUrl: '/logos/edcompass-logo.svg',
    watermarkText: 'EdCompass Verified',
    verificationPrefix: 'EC',
    ogImageTemplate: 'edcompass-og',
  },
  posterDefaults: {
    width: 1080,
    height: 1080,
    paddingX: 56,
    paddingY: 56,
    borderRadius: 16,
    showWatermark: true,
    defaultTitle: 'Professional Achievement Badge',
    defaultSubtitle: 'Awarded to',
    defaultBodyText: 'for outstanding performance, demonstrated expertise, and commitment to continuous professional development.',
  },
  resumeDefaults: {
    pageWidth: 210,
    pageHeight: 297,
    marginTop: 18,
    marginBottom: 18,
    marginLeft: 20,
    marginRight: 20,
    accentLineWidth: 3,
    showPhoto: true,
  },
};

// ──────────────────────────────────────────────────────────────
//  Registry
// ──────────────────────────────────────────────────────────────
export const BRANDS: Record<BrandId, BrandConfig> = {
  edmentor: edmentorBrand,
  edcompass: edcompassBrand,
};

export const DEFAULT_BRAND_ID: BrandId = 'edmentor';

export function getBrand(id: BrandId): BrandConfig {
  return BRANDS[id] ?? BRANDS[DEFAULT_BRAND_ID];
}

export function getAllBrands(): BrandConfig[] {
  return Object.values(BRANDS);
}

export function brandToCSSVars(brand: BrandConfig): Record<string, string> {
  const { colors, typography } = brand;
  return {
    '--brand-primary': colors.primary,
    '--brand-primary-light': colors.primaryLight,
    '--brand-primary-dark': colors.primaryDark,
    '--brand-secondary': colors.secondary,
    '--brand-secondary-light': colors.secondaryLight,
    '--brand-accent': colors.accent,
    '--brand-accent-glow': colors.accentGlow,
    '--brand-surface': colors.surface,
    '--brand-surface-elevated': colors.surfaceElevated,
    '--brand-surface-border': colors.surfaceBorder,
    '--brand-background': colors.background,
    '--brand-background-deep': colors.backgroundDeep,
    '--brand-text-primary': colors.textPrimary,
    '--brand-text-secondary': colors.textSecondary,
    '--brand-text-muted': colors.textMuted,
    '--brand-success': colors.success,
    '--brand-warning': colors.warning,
    '--brand-error': colors.error,
    '--brand-gradient': colors.gradient,
    '--brand-gradient-subtle': colors.gradientSubtle,
    '--brand-poster-gradient': colors.posterGradient,
    '--brand-heading-font': typography.headingFont,
    '--brand-body-font': typography.bodyFont,
    '--brand-mono-font': typography.monoFont,
    '--brand-heading-tracking': typography.headingTracking,
    '--brand-heading-weight': typography.headingWeight,
    '--brand-heading-leading': typography.headingLeading,
    '--brand-heading-transform': typography.headingTransform,
    '--brand-heading-antialiasing-webkit': typography.headingAntialiasingWebkit,
    '--brand-heading-antialiasing-moz': typography.headingAntialiasingMoz,
    '--brand-heading-style': typography.headingStyle,
  };
}
