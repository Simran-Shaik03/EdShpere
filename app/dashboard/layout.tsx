'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useBrand } from '@/context/BrandContext';
import { useAuth } from '@/context/AuthContext';
import type { BrandId } from '@/config/brands';
import { Palette, FileText, Sparkles, MonitorPlay, UserCircle2, ArrowLeft } from 'lucide-react';

const NAV_LINKS = [
  { href: '/dashboard/posters', label: 'Poster Studio', icon: <Palette size={18} />, sub: 'Certificate & Badge Generator' },
  { href: '/dashboard/resumes', label: 'Resume Builder', icon: <FileText size={18} />, sub: 'ATS-Optimized Portfolio' },
  { href: '/dashboard/image-studio', label: 'AI Image Studio', icon: <Sparkles size={18} />, sub: 'Prompt-to-Image Lab' },
  { href: '/dashboard/social-studio', label: 'Social & Video Studio', icon: <MonitorPlay size={18} />, sub: 'Reels & Social Media Promo' },
  { href: '/dashboard/profile', label: 'User Profile', icon: <UserCircle2 size={18} />, sub: 'Manage Credentials & Session' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { brand, allBrands, brandId, switchBrand } = useBrand();
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [isLoading, user, router]);

  const sidebarBg = 'var(--brand-surface-elevated)';
  const borderColor = 'var(--brand-surface-border)';

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--brand-background)' }}>
        <div style={{ width: 44, height: 44, borderRadius: '50%', border: '3px solid var(--brand-surface-border)', borderTopColor: brand.colors.primary, animation: 'spin 1s linear infinite', marginBottom: 16 }} />
        <p style={{ fontFamily: brand.typography.headingFont, fontSize: 14, fontWeight: 700, color: 'var(--brand-text-primary)' }}>Loading EdSphere Suite...</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', backgroundColor: 'var(--brand-background)' }}>

      {/* ── Sidebar ── */}
      <aside
        style={{
          width: 240,
          flexShrink: 0,
          backgroundColor: sidebarBg,
          borderRight: `1px solid ${borderColor}`,
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '18px 20px',
            borderBottom: `1px solid ${borderColor}`,
          }}
        >
          <div
            style={{
              width: 30, height: 30,
              borderRadius: 7,
              backgroundColor: brand.colors.primary,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, color: '#FDF8F4',
              flexShrink: 0,
            }}
          >
            ✦
          </div>
          <div>
            <p style={{ fontFamily: brand.typography.headingFont, fontSize: 16, fontWeight: 700, color: 'var(--brand-text-primary)', lineHeight: 1 }}>
              EdSphere
            </p>
            <p style={{ fontSize: 10.5, color: 'var(--brand-text-muted)', fontFamily: brand.typography.monoFont, marginTop: 1 }}>
              Automation Suite
            </p>
          </div>
        </div>


        {/* Navigation */}
        <nav style={{ flex: 1, padding: '14px 12px' }}>
          <p className="section-overline" style={{ paddingLeft: 8, marginBottom: 8, fontSize: 10 }}>
            Workspaces
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {NAV_LINKS.map((link) => {
              const active = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  id={`nav-${link.href.replace(/\//g, '-').slice(1)}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 10px',
                    borderRadius: 9,
                    border: `1px solid ${active ? 'var(--brand-primary)35' : 'transparent'}`,
                    backgroundColor: active ? 'rgba(97,135,100,0.08)' : 'transparent',
                    textDecoration: 'none',
                    transition: 'all 0.18s',
                  }}
                >
                  <span style={{
                    lineHeight: 1,
                    flexShrink: 0,
                    color: active ? 'var(--brand-primary)' : 'var(--brand-text-muted)',
                    transition: 'color 0.18s',
                    display: 'flex',
                    alignItems: 'center',
                  }}>
                    {link.icon}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{
                      fontSize: 13, fontWeight: 600,
                      color: active ? 'var(--brand-primary-dark)' : 'var(--brand-text-secondary)',
                      fontFamily: brand.typography.bodyFont,
                      lineHeight: 1,
                    }}>
                      {link.label}
                    </p>
                    <p style={{ fontSize: 10.5, color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont, marginTop: 2, lineHeight: 1 }}>
                      {link.sub}
                    </p>
                  </div>
                  {active && (
                    <div
                      style={{ width: 2.5, height: 20, borderRadius: 2, backgroundColor: 'var(--brand-primary)', flexShrink: 0 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Bottom */}
        <div style={{ padding: '12px 12px 16px', borderTop: `1px solid ${borderColor}` }}>
          <Link
            href="/"
            style={{
              display: 'flex', alignItems: 'center', gap: 7,
              padding: '8px 10px', borderRadius: 8,
              fontSize: 12.5, color: 'var(--brand-text-muted)',
              fontFamily: brand.typography.bodyFont,
              textDecoration: 'none',
              transition: 'color 0.15s',
            }}
          >
            <ArrowLeft size={14} /> Home
          </Link>
          <div
            style={{
              marginTop: 8, padding: '10px 12px',
              borderRadius: 8,
              backgroundColor: 'var(--brand-background)',
              border: '1px solid var(--brand-surface-border)',
            }}
          >
            <p style={{ fontSize: 10.5, color: 'var(--brand-text-muted)', fontFamily: brand.typography.monoFont }}>
              v1.0.0 · <span style={{ color: 'var(--brand-primary)' }}>EdSphere</span>
            </p>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <main
        style={{
          flex: 1,
          overflowY: 'auto',
          backgroundColor: 'var(--brand-background)',
        }}
      >
        {children}
      </main>
    </div>
  );
}
