'use client';

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { useBrand } from '@/context/BrandContext';
import { toPng } from 'html-to-image';
import { BookOpen, GraduationCap } from 'lucide-react';

// ──────────────────────────────────────────────────────────────
//  Types
// ──────────────────────────────────────────────────────────────
export interface PosterData {
  recipientName: string;
  title: string;
  subtitle: string;
  bodyText: string;
  issueDate: string;
  courseName: string;
  instructorName: string;
  verificationCode: string;
  accentColor?: string;
  bgOverride?: string;
  /** When set, all text uses this solid color instead of gradient effects */
  textColor?: string;
  logoUrl?: string;
}

export interface MicroKnobs {
  paddingX: number;
  paddingY: number;
  titleSize: number;
  subtitleSize: number;
  bodySize: number;
  nameSize: number;
  lineHeight: number;
  borderRadius: number;
  showBorder: boolean;
  borderOpacity: number;
  showWatermark: boolean;
  bgGradientAngle: number;
  /** Background image blur amount in px (0 = sharp/visible, 20 = heavy blur) */
  bgBlur: number;
  /** Dark overlay opacity on top of the background image (0 = none, 100 = fully black) */
  bgDimOpacity: number;
}

export interface PosterCanvasProps {
  data: PosterData;
  knobs: MicroKnobs;
  aspectRatio?: '1:1' | 'A4' | '16:9' | '4:5';
  scale?: number;
}

export interface PosterCanvasRef {
  exportPng: () => Promise<string>;
  getElement: () => HTMLDivElement | null;
}

// ──────────────────────────────────────────────────────────────
//  Aspect Ratio Config
// ──────────────────────────────────────────────────────────────
const ASPECT_CONFIGS = {
  '1:1': { width: 1080, height: 1080, label: 'Social Square (1080×1080)' },
  'A4': { width: 794, height: 1123, label: 'A4 Document (794×1123)' },
  '16:9': { width: 1920, height: 1080, label: 'Widescreen (1920×1080)' },
  '4:5': { width: 1080, height: 1350, label: 'Portrait (1080×1350)' },
};

const DISPLAY_SCALE = 0.42; // Render smaller in viewport, export at full res

// ──────────────────────────────────────────────────────────────
//  Poster Canvas
// ──────────────────────────────────────────────────────────────
const PosterCanvas = forwardRef<PosterCanvasRef, PosterCanvasProps>(
  function PosterCanvas({ data, knobs, aspectRatio = '1:1', scale: scaleProp }, ref) {
    const { brand } = useBrand();
    const canvasRef = useRef<HTMLDivElement>(null);
    const cfg = ASPECT_CONFIGS[aspectRatio];

    useImperativeHandle(ref, () => ({
      exportPng: async () => {
        if (!canvasRef.current) throw new Error('Canvas not mounted');
        const dataUrl = await toPng(canvasRef.current, {
          width: cfg.width,
          height: cfg.height,
          pixelRatio: 2,
          style: { transform: 'scale(1)', transformOrigin: 'top left' },
          styleSheetsFilter: (styleSheet: CSSStyleSheet) => {
            try {
              // Accessing cssRules will throw a SecurityError on cross-origin stylesheets
              const rules = styleSheet.cssRules;
              return true;
            } catch (e) {
              console.warn('[PosterCanvas] Skipping inaccessible stylesheet:', e);
              return false;
            }
          }
        } as any);
        return dataUrl;
      },
      getElement: () => canvasRef.current,
    }));

    const scale = scaleProp !== undefined ? scaleProp : DISPLAY_SCALE;
    const displayWidth = cfg.width * scale;
    const displayHeight = cfg.height * scale;

    const bg =
      knobs.bgGradientAngle !== undefined
        ? `linear-gradient(${knobs.bgGradientAngle}deg, ${brand.colors.backgroundDeep} 0%, ${brand.colors.surface} 55%, ${brand.colors.surfaceElevated} 100%)`
        : brand.colors.posterGradient;

    const accentColor = data.accentColor || brand.colors.primary;

    return (
      <div
        style={{
          width: displayWidth,
          height: displayHeight,
          overflow: 'hidden',
          borderRadius: `${knobs.borderRadius * scale}px`,
          boxShadow: `0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)`,
          flexShrink: 0,
        }}
      >
        {/* Inner canvas at full resolution, scaled down via CSS transform */}
        <div
          id="poster-canvas-inner"
          ref={canvasRef}
          style={{
            width: cfg.width,
            height: cfg.height,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            background: data.bgOverride ? '#000' : bg,
            position: 'relative',
            overflow: 'hidden',
            fontFamily: 'var(--brand-body-font)',
            paddingLeft: knobs.paddingX,
            paddingRight: knobs.paddingX,
            paddingTop: knobs.paddingY,
            paddingBottom: knobs.paddingY,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Blurred Background Image Layer (only when bgOverride is set) */}
          {data.bgOverride && (
            <>
              {/* The image itself — scaled up slightly to hide blur edge artifacts */}
              <div
                style={{
                  position: 'absolute',
                  // Expand beyond bounds to hide blur edge artifacts (only needed when blur > 0)
                  inset: knobs.bgBlur > 0 ? -40 : 0,
                  backgroundImage: `url(${data.bgOverride})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  filter: knobs.bgBlur > 0 ? `blur(${knobs.bgBlur}px)` : 'none',
                  transform: knobs.bgBlur > 0 ? 'scale(1.08)' : 'none',
                  zIndex: 0,
                  transition: 'filter 0.3s ease',
                  pointerEvents: 'none',
                }}
                data-preflight-skip="true"
              />
              {/* Dark overlay — controls readability over background image */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: `rgba(0, 0, 0, ${knobs.bgDimOpacity / 100})`,
                  zIndex: 0,
                  transition: 'background-color 0.2s ease',
                  pointerEvents: 'none',
                }}
                data-preflight-skip="true"
              />
            </>
          )}

          {/* Background Decorative Circles */}
          <div
            style={{
              position: 'absolute',
              top: -200,
              right: -200,
              width: 700,
              height: 700,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${accentColor}22 0%, transparent 70%)`,
              pointerEvents: 'none',
            }}
            data-preflight-skip="true"
          />
          <div
            style={{
              position: 'absolute',
              bottom: -150,
              left: -150,
              width: 500,
              height: 500,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${brand.colors.secondary}18 0%, transparent 70%)`,
              pointerEvents: 'none',
            }}
            data-preflight-skip="true"
          />

          {/* Border Overlay */}
          {knobs.showBorder && (
            <div
              style={{
                position: 'absolute',
                inset: 32,
                borderRadius: knobs.borderRadius - 8,
                border: `2px solid ${accentColor}`,
                opacity: knobs.borderOpacity / 100,
                pointerEvents: 'none',
              }}
            />
          )}

          {/* Top Accent Line */}
          <div
            style={{
              width: '100%',
              height: 4,
              background: `linear-gradient(90deg, transparent 0%, ${accentColor} 30%, ${brand.colors.secondary} 70%, transparent 100%)`,
              borderRadius: 2,
              marginBottom: 8,
              position: 'relative',
              zIndex: 1,
            }}
          />

          {/* Brand Logo Area */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
              zIndex: 1,
              marginTop: 24,
            }}
          >
            {data.logoUrl || '/logos/edmentor-logo.png' ? (
              <img
                src={data.logoUrl || '/logos/edmentor-logo.png'}
                alt="Certificate Logo"
                style={{
                  maxHeight: 115,
                  maxWidth: 340,
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.15))',
                }}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <div
                style={{
                  width: 90,
                  height: 90,
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${accentColor}, ${brand.colors.secondary})`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: `0 0 40px ${accentColor}66`,
                  fontSize: 36,
                }}
              >
                <GraduationCap size={44} style={{ color: '#ffffff' }} />
              </div>
            )}
          </div>

          {/* Main Content */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 24,
              textAlign: 'center',
              flex: 1,
              justifyContent: 'center',
              zIndex: 1,
            }}
          >
            <h2
              style={{
                fontSize: knobs.subtitleSize,
                color: data.textColor ? `${data.textColor}CC` : `${brand.colors.textSecondary}`,
                fontFamily: 'var(--brand-body-font)',
                fontWeight: 400,
                letterSpacing: '0.25em',
                textTransform: 'uppercase',
                margin: 0,
                lineHeight: knobs.lineHeight,
              }}
            >
              {data.subtitle}
            </h2>

            <h1
              style={{
                fontSize: knobs.titleSize,
                fontFamily: 'var(--brand-heading-font)',
                fontWeight: 'var(--brand-heading-weight)' as any,
                letterSpacing: 'var(--brand-heading-tracking)',
                lineHeight: 'var(--brand-heading-leading)' as any,
                textTransform: 'var(--brand-heading-transform)' as any,
                margin: 0,
                // Solid color mode — no gradient
                ...(data.textColor
                  ? {
                      color: data.textColor,
                      WebkitTextFillColor: data.textColor,
                    }
                  : {
                      color: brand.colors.textPrimary,
                      backgroundImage: `linear-gradient(135deg, ${brand.colors.textPrimary} 0%, ${accentColor} 100%)`,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }),
              }}
            >
              {data.title}
            </h1>

            <div
              style={{
                width: 120,
                height: 2,
                background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
                borderRadius: 1,
              }}
            />

            <h3
              style={{
                fontSize: knobs.nameSize,
                color: data.textColor || brand.colors.textPrimary,
                fontFamily: 'var(--brand-heading-font)',
                fontWeight: 'var(--brand-heading-weight)' as any,
                letterSpacing: 'var(--brand-heading-tracking)',
                textTransform: 'var(--brand-heading-transform)' as any,
                margin: 0,
                textShadow: data.textColor
                  ? `0 0 40px ${data.textColor}66`
                  : `0 0 40px ${accentColor}88`,
              }}
            >
              {data.recipientName}
            </h3>

            <p
              style={{
                fontSize: knobs.bodySize,
                color: data.textColor ? `${data.textColor}DD` : brand.colors.textSecondary,
                fontFamily: 'var(--brand-body-font)',
                fontWeight: 400,
                maxWidth: cfg.width - knobs.paddingX * 2 - 80,
                margin: 0,
                lineHeight: knobs.lineHeight,
              }}
            >
              {data.bodyText}
            </p>

            <div
              style={{
                padding: '12px 40px',
                background: `linear-gradient(135deg, ${accentColor}22, ${brand.colors.secondary}18)`,
                border: `1px solid ${accentColor}44`,
                borderRadius: 8,
              }}
            >
              <p
                style={{
                  fontSize: knobs.bodySize * 0.9,
                  color: data.textColor || brand.colors.textPrimary,
                  fontFamily: 'var(--brand-body-font)',
                  fontWeight: 600,
                  margin: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <BookOpen size={knobs.bodySize * 1.1} style={{ color: accentColor, flexShrink: 0 }} />
                <span>{data.courseName}</span>
              </p>
            </div>
          </div>

          {/* Footer */}
          <div
            style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              zIndex: 1,
            }}
          >
            <div>
              <p
                style={{
                  fontSize: 18,
                  color: data.textColor ? `${data.textColor}77` : brand.colors.textMuted,
                  fontFamily: 'var(--brand-body-font)',
                  margin: '0 0 4px',
                }}
              >
                Instructor
              </p>
              <p
                style={{
                  fontSize: 22,
                  color: data.textColor ? `${data.textColor}CC` : brand.colors.textSecondary,
                  fontFamily: 'var(--brand-heading-font)',
                  fontWeight: 'var(--brand-heading-weight)' as any,
                  letterSpacing: 'var(--brand-heading-tracking)',
                  margin: 0,
                }}
              >
                {data.instructorName}
              </p>
              <div
                style={{
                  width: 120,
                  height: 2,
                  background: `${accentColor}66`,
                  borderRadius: 1,
                  marginTop: 6,
                }}
              />
            </div>

            <div style={{ textAlign: 'right' }}>
              <p
                style={{
                  fontSize: 18,
                  color: data.textColor ? `${data.textColor}77` : brand.colors.textMuted,
                  fontFamily: 'var(--brand-mono-font)',
                  margin: '0 0 4px',
                }}
              >
                Issued: {data.issueDate}
              </p>
              <p
                style={{
                  fontSize: 16,
                  color: data.textColor ? `${data.textColor}66` : `${brand.colors.textMuted}`,
                  fontFamily: 'var(--brand-mono-font)',
                  margin: 0,
                  letterSpacing: '0.1em',
                }}
              >
                ID: {data.verificationCode}
              </p>
              {knobs.showWatermark && (
                <p
                  style={{
                    fontSize: 14,
                    color: `${accentColor}88`,
                    fontFamily: 'var(--brand-mono-font)',
                    margin: '4px 0 0',
                    letterSpacing: '0.05em',
                  }}
                >
                  {brand.assets.watermarkText}
                </p>
              )}
            </div>
          </div>

          {/* Bottom Accent Line */}
          <div
            style={{
              width: '100%',
              height: 4,
              background: `linear-gradient(90deg, transparent 0%, ${brand.colors.secondary} 30%, ${accentColor} 70%, transparent 100%)`,
              borderRadius: 2,
              marginTop: 8,
              position: 'relative',
              zIndex: 1,
            }}
          />
        </div>
      </div>
    );
  }
);

export default PosterCanvas;
