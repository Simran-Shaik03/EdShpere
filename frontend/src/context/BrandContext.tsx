'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  BrandConfig,
  BrandId,
  DEFAULT_BRAND_ID,
  getBrand,
  brandToCSSVars,
  getAllBrands,
} from '@/config/brands';

// ──────────────────────────────────────────────────────────────
//  Context Shape
// ──────────────────────────────────────────────────────────────
interface BrandContextValue {
  /** Currently active brand configuration */
  brand: BrandConfig;
  /** ID of the active brand */
  brandId: BrandId;
  /** All available brand configurations */
  allBrands: BrandConfig[];
  /** Whether brand fonts have loaded */
  fontsLoaded: boolean;
  /** Switch to a different brand tenant */
  switchBrand: (id: BrandId) => void;
  /** Get a specific brand CSS variable value */
  cssVar: (varName: string) => string;
}

// ──────────────────────────────────────────────────────────────
//  Context
// ──────────────────────────────────────────────────────────────
const BrandContext = createContext<BrandContextValue | null>(null);

// ──────────────────────────────────────────────────────────────
//  Font Loader
// ──────────────────────────────────────────────────────────────
function loadGoogleFont(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    // Avoid duplicates
    if (document.querySelector(`link[href="${url}"]`)) {
      resolve();
      return;
    }
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = url;
    link.onload = () => resolve();
    link.onerror = () => reject(new Error(`Failed to load font: ${url}`));
    document.head.appendChild(link);
  });
}

// ──────────────────────────────────────────────────────────────
//  CSS Variable Injector
// ──────────────────────────────────────────────────────────────
function applyBrandCSSVars(brand: BrandConfig): void {
  const vars = brandToCSSVars(brand);
  const root = document.documentElement;
  Object.entries(vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
  root.setAttribute('data-brand', brand.id);
}

// ──────────────────────────────────────────────────────────────
//  Local Storage Key
// ──────────────────────────────────────────────────────────────
const LS_BRAND_KEY = 'edsphere:activeBrand';

// ──────────────────────────────────────────────────────────────
//  Provider
// ──────────────────────────────────────────────────────────────
export function BrandProvider({ children }: { children: React.ReactNode }) {
  const [brandId, setBrandId] = useState<BrandId>(DEFAULT_BRAND_ID);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const prevFontUrl = useRef<string>('');

  // Restore persisted brand from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LS_BRAND_KEY) as BrandId | null;
      if (stored && (stored === 'edmentor' || stored === 'edcompass')) {
        setBrandId(stored);
      }
    } catch {
      // localStorage unavailable in SSR or private mode — safe to ignore
    }
  }, []);

  const brand = getBrand(brandId);

  // Apply CSS variables whenever brand changes
  useEffect(() => {
    applyBrandCSSVars(brand);
  }, [brand]);

  // Load Google Fonts whenever font URL changes
  useEffect(() => {
    const url = brand.typography.googleFontsUrl;
    if (url === prevFontUrl.current) return;
    prevFontUrl.current = url;
    setFontsLoaded(false);
    loadGoogleFont(url)
      .then(() => setFontsLoaded(true))
      .catch(() => setFontsLoaded(true)); // Degrade gracefully
  }, [brand.typography.googleFontsUrl]);

  const switchBrand = useCallback((id: BrandId) => {
    setBrandId(id);
    try {
      localStorage.setItem(LS_BRAND_KEY, id);
    } catch {
      // Ignore
    }
  }, []);

  const cssVar = useCallback(
    (varName: string): string => {
      const vars = brandToCSSVars(brand);
      return vars[varName] ?? '';
    },
    [brand]
  );

  const value: BrandContextValue = {
    brand,
    brandId,
    allBrands: getAllBrands(),
    fontsLoaded,
    switchBrand,
    cssVar,
  };

  return (
    <BrandContext.Provider value={value}>
      {children}
    </BrandContext.Provider>
  );
}

// ──────────────────────────────────────────────────────────────
//  Consumer Hook
// ──────────────────────────────────────────────────────────────
export function useBrand(): BrandContextValue {
  const ctx = useContext(BrandContext);
  if (!ctx) {
    throw new Error('useBrand must be used within a <BrandProvider>');
  }
  return ctx;
}
