'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useBrand } from '@/context/BrandContext';

// ──────────────────────────────────────────────────────────────
//  Feature Card
// ──────────────────────────────────────────────────────────────
export function FeatureCard({
  icon, title, description, badge, href,
}: {
  icon: React.ReactNode; title: string; description: string; badge?: string; href: string;
}) {
  const { brand } = useBrand();
  const [hovered, setHovered] = useState(false);
  return (
    <Link
      href={href}
      style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
    >
      <div
        className="card p-6 cursor-pointer"
        style={{
          transform: hovered ? 'translateY(-3px)' : 'none',
          height: '100%',
          transition: 'all 0.2s ease',
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {badge && (
          <span
            className="badge mb-4 inline-flex"
            style={{
              backgroundColor: `${brand.colors.primary}15`,
              color: brand.colors.primary,
              border: `1px solid ${brand.colors.primary}30`,
            }}
          >
            {badge}
          </span>
        )}
        <div style={{ color: brand.colors.primary, marginBottom: 12, display: 'flex', alignItems: 'center' }}>
          {icon}
        </div>
        <h3
          className="text-xl font-semibold mb-2"
          style={{ fontFamily: brand.typography.headingFont, color: 'var(--brand-text-primary)' }}
        >
          {title}
        </h3>
        <p
          className="text-sm leading-relaxed"
          style={{ color: 'var(--brand-text-secondary)', fontFamily: brand.typography.bodyFont, lineHeight: 1.65 }}
        >
          {description}
        </p>
      </div>
    </Link>
  );
}

// ──────────────────────────────────────────────────────────────
//  Typewriter Effect
// ──────────────────────────────────────────────────────────────
const TYPEWRITER_WORDS = ['certificate', 'resume', 'social post', 'creative asset'];

export function TypewriterEffect({ brandPrimary }: { brandPrimary: string }) {
  const [wordIdx, setWordIdx] = useState(0);
  const [subIdx, setSubIdx] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (subIdx === TYPEWRITER_WORDS[wordIdx].length && !isDeleting) {
      const timeout = setTimeout(() => setIsDeleting(true), 2000);
      return () => clearTimeout(timeout);
    }

    if (subIdx === 0 && isDeleting) {
      setIsDeleting(false);
      setWordIdx((prev) => (prev + 1) % TYPEWRITER_WORDS.length);
      return;
    }

    const timeout = setTimeout(() => {
      setSubIdx((prev) => prev + (isDeleting ? -1 : 1));
    }, isDeleting ? 40 : 80);

    return () => clearTimeout(timeout);
  }, [subIdx, isDeleting, wordIdx]);

  return (
    <strong style={{ color: brandPrimary, fontWeight: 700, borderRight: `2px solid ${brandPrimary}`, paddingRight: '2px', marginRight: '2px', animation: 'blink-caret 0.75s step-end infinite' }}>
      {TYPEWRITER_WORDS[wordIdx].substring(0, subIdx)}
      <style>{`
        @keyframes blink-caret {
          from, to { border-color: transparent }
          50% { border-color: ${brandPrimary} }
        }
      `}</style>
    </strong>
  );
}
