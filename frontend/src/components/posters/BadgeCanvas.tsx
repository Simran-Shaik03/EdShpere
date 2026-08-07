'use client';

import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { toPng } from 'html-to-image';
import { Award, Shield, Star, CheckCircle, Zap, Cpu, Sparkles, GraduationCap, Flame, Code, Bookmark, Check, ShieldCheck } from 'lucide-react';
import { useBrand } from '@/context/BrandContext';

export type BadgeShape = 'shield' | 'hexagon' | 'ribbon' | 'starburst' | 'diamond' | 'circle' | 'octagon';
export type BadgeRank = 'gold' | 'silver' | 'bronze' | 'platinum' | 'cyber';

export interface BadgeData {
  title: string;
  subtitle: string;
  issuerName: string;
  rankTitle: string;
  verificationCode: string;
  shape: BadgeShape;
  rank: BadgeRank;
  iconName: string;
  logoUrl?: string;
  primaryColor?: string;
  accentColor?: string;
}

export interface BadgeCanvasProps {
  data: BadgeData;
  scale?: number;
}

export interface BadgeCanvasRef {
  exportPng: () => Promise<string>;
  getElement: () => HTMLDivElement | null;
}

// Icon Map
const ICON_MAP: Record<string, React.ReactNode> = {
  Award: <Award size={56} />,
  Shield: <Shield size={56} />,
  ShieldCheck: <ShieldCheck size={56} />,
  Star: <Star size={56} />,
  CheckCircle: <CheckCircle size={56} />,
  Zap: <Zap size={56} />,
  Cpu: <Cpu size={56} />,
  Sparkles: <Sparkles size={56} />,
  GraduationCap: <GraduationCap size={56} />,
  Flame: <Flame size={56} />,
  Code: <Code size={56} />,
};

// Metallic Gradient Maps
const RANK_STYLES: Record<BadgeRank, { border: string; bg: string; text: string; glow: string }> = {
  gold: {
    border: 'linear-gradient(135deg, #FFF099 0%, #D4AF37 50%, #997A15 100%)',
    bg: 'linear-gradient(145deg, #2A2415 0%, #15120A 100%)',
    text: '#FFDF00',
    glow: 'rgba(212, 175, 55, 0.4)',
  },
  silver: {
    border: 'linear-gradient(135deg, #FFFFFF 0%, #C0C0C0 50%, #707070 100%)',
    bg: 'linear-gradient(145deg, #202428 0%, #0F1215 100%)',
    text: '#E0E0E0',
    glow: 'rgba(192, 192, 192, 0.35)',
  },
  bronze: {
    border: 'linear-gradient(135deg, #F4C493 0%, #CD7F32 50%, #7A4210 100%)',
    bg: 'linear-gradient(145deg, #2D1D13 0%, #170E08 100%)',
    text: '#E5A65D',
    glow: 'rgba(205, 127, 50, 0.4)',
  },
  platinum: {
    border: 'linear-gradient(135deg, #E2F1F8 0%, #89CFF0 50%, #2B6CB0 100%)',
    bg: 'linear-gradient(145deg, #11202D 0%, #081018 100%)',
    text: '#63B3ED',
    glow: 'rgba(137, 207, 240, 0.4)',
  },
  cyber: {
    border: 'linear-gradient(135deg, #A7F3D0 0%, #10B981 50%, #064E3B 100%)',
    bg: 'linear-gradient(145deg, #092019 0%, #03100B 100%)',
    text: '#34D399',
    glow: 'rgba(16, 185, 129, 0.4)',
  },
};

const BadgeCanvas = forwardRef<BadgeCanvasRef, BadgeCanvasProps>(function BadgeCanvas({ data, scale = 1 }, ref) {
  const { brand } = useBrand();
  const canvasRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    exportPng: async () => {
      if (!canvasRef.current) throw new Error('Badge canvas not mounted');
      return await toPng(canvasRef.current, {
        width: 500,
        height: 500,
        pixelRatio: 3,
        style: { transform: 'scale(1)', transformOrigin: 'top left' },
      });
    },
    getElement: () => canvasRef.current,
  }));

  const styleConfig = RANK_STYLES[data.rank] || RANK_STYLES.gold;

  // Custom Shape Clip Paths / Borders
  const renderShapePath = () => {
    switch (data.shape) {
      case 'hexagon':
        return 'M250 15 L450 130 L450 370 L250 485 L50 370 L50 130 Z';
      case 'shield':
        return 'M250 20 L440 80 C440 280 360 420 250 480 C140 420 60 280 60 80 Z';
      case 'octagon':
        return 'M160 20 L340 20 L480 160 L480 340 L340 480 L160 480 L20 340 L20 160 Z';
      case 'diamond':
        return 'M250 15 L485 250 L250 485 L15 250 Z';
      case 'starburst':
        return 'M250 10 L285 50 L340 25 L360 80 L420 75 L420 135 L475 155 L455 210 L490 250 L455 290 L475 345 L420 365 L420 425 L360 420 L340 475 L285 450 L250 490 L215 450 L160 475 L140 420 L80 425 L80 365 L25 345 L45 290 L10 250 L45 210 L25 155 L80 135 L80 75 L140 80 L160 25 L215 50 Z';
      case 'ribbon':
        return 'M250 15 L440 80 C440 220 380 340 250 400 C120 340 60 220 60 80 Z';
      case 'circle':
      default:
        return undefined; // Uses border-radius
    }
  };

  const svgPath = renderShapePath();

  return (
    <div
      style={{
        transform: `scale(${scale})`,
        transformOrigin: 'top left',
        width: 500,
        height: 500,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        ref={canvasRef}
        id="badge-canvas-node"
        style={{
          width: 500,
          height: 500,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'transparent',
          padding: 24,
          boxSizing: 'border-box',
        }}
      >
        {/* SVG Border & Background Layer */}
        {svgPath ? (
          <svg
            width="500"
            height="500"
            viewBox="0 0 500 500"
            style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
          >
            <defs>
              <linearGradient id={`border-grad-${data.rank}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={data.primaryColor || styleConfig.text} />
                <stop offset="50%" stopColor={styleConfig.text} />
                <stop offset="100%" stopColor="#111827" />
              </linearGradient>
              <radialGradient id={`bg-grad-${data.rank}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#1E293B" />
                <stop offset="100%" stopColor="#0F172A" />
              </radialGradient>
              <filter id="badge-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="10" stdDeviation="16" floodColor={styleConfig.glow} />
              </filter>
            </defs>

            {/* Outer Path with Shadow */}
            <path
              d={svgPath}
              fill={`url(#bg-grad-${data.rank})`}
              stroke={`url(#border-grad-${data.rank})`}
              strokeWidth="12"
              filter="url(#badge-glow)"
            />

            {/* Inner Accent Line */}
            <path
              d={svgPath}
              fill="none"
              stroke={styleConfig.text}
              strokeWidth="2"
              strokeDasharray="6 4"
              opacity="0.6"
              transform="scale(0.92)"
              style={{ transformOrigin: '250px 250px' }}
            />
          </svg>
        ) : (
          /* Circle Badge Fallback */
          <div
            style={{
              position: 'absolute',
              inset: 20,
              borderRadius: '50%',
              background: styleConfig.bg,
              border: `12px solid ${styleConfig.text}`,
              boxShadow: `0 16px 48px ${styleConfig.glow}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          />
        )}

        {/* Content Container */}
        <div
          style={{
            zIndex: 10,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '40px 30px',
            maxWidth: 380,
          }}
        >
          {/* Top Ring Subtitle / Category */}
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              color: styleConfig.text,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              marginBottom: 12,
              fontFamily: brand.typography.headingFont,
            }}
          >
            {data.subtitle || 'VERIFIED DIGITAL CREDENTIAL'}
          </span>

          {/* Center Emblem / Logo */}
          <div
            style={{
              width: 84,
              height: 84,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
              color: styleConfig.text,
            }}
          >
            {data.logoUrl ? (
              <img
                src={data.logoUrl}
                alt="Emblem"
                style={{ maxWidth: 84, maxHeight: 84, objectFit: 'contain' }}
              />
            ) : (
              ICON_MAP[data.iconName] || <Award size={56} />
            )}
          </div>

          {/* Badge Title */}
          <h2
            style={{
              fontSize: 22,
              fontWeight: 800,
              color: '#FFFFFF',
              fontFamily: brand.typography.headingFont,
              lineHeight: 1.25,
              margin: '0 0 6px',
              textShadow: '0 2px 8px rgba(0,0,0,0.8)',
            }}
          >
            {data.title}
          </h2>

          {/* Issuer / Org */}
          <p
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: 'rgba(255,255,255,0.7)',
              fontFamily: brand.typography.bodyFont,
              margin: '0 0 16px',
            }}
          >
            Issued by <strong style={{ color: '#FFF' }}>{data.issuerName || brand.displayName}</strong>
          </p>

          {/* Rank Badge Tag */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 14px',
              borderRadius: 20,
              background: styleConfig.border,
              color: '#000',
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            }}
          >
            <span>✦</span> {data.rankTitle || `${data.rank.toUpperCase()} LEVEL`}
          </div>

          {/* Verification Hash Code */}
          <span
            style={{
              marginTop: 14,
              fontSize: 9,
              fontFamily: brand.typography.monoFont,
              color: 'rgba(255,255,255,0.4)',
              letterSpacing: '0.1em',
            }}
          >
            ID: {data.verificationCode || 'EDS-9874-2026'}
          </span>
        </div>
      </div>
    </div>
  );
});

export default BadgeCanvas;
