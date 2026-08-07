'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useBrand } from '@/context/BrandContext';
import { useAuth } from '@/context/AuthContext';
import type { BrandId } from '@/config/brands';
import { Palette, FileText, Sparkles, MonitorPlay, UserCircle2, Menu, Presentation, ChevronDown, ChevronRight } from 'lucide-react';

const NAV_LINKS = [
  { 
    href: '/dashboard/posters', 
    label: 'Digital Credential', 
    icon: <Palette size={18} />,
    subItems: [
      { href: '/dashboard/posters/certificates', label: 'Certificates' },
      { href: '/dashboard/posters/badges', label: 'Badges' },
    ]
  },
  { href: '/dashboard/resumes', label: 'Resume Builder', icon: <FileText size={18} /> },
  { href: '/dashboard/slides', label: 'Slide Studio', icon: <Presentation size={18} /> },
  { href: '/dashboard/image-studio', label: 'AI Image Studio', icon: <Sparkles size={18} /> },
  { href: '/dashboard/social-studio', label: 'Social Studio', icon: <MonitorPlay size={18} /> },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { brand, allBrands, brandId, switchBrand } = useBrand();
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSubMenuOpen, setIsSubMenuOpen] = useState(true);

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

      {/* ── Mobile Overlay ── */}
      <div
        className={`sidebar-overlay ${isSidebarOpen ? 'open' : ''}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* ── Sidebar ── */}
      <aside className={`dashboard-sidebar ${isSidebarOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 20px',
            borderBottom: `1px solid ${borderColor}`,
          }}
        >
          <Link href="/">
            <img src="/logos/edsphere-logo.png" alt="EdSphere Logo" style={{ width: 300, height: 'auto', objectFit: 'contain', flexShrink: 0, cursor: 'pointer', marginTop: '-30px', marginBottom: '-30px' }} />
          </Link>
        </div>


        {/* Navigation */}
        <nav style={{ flex: 1, padding: '14px 12px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {NAV_LINKS.map((link) => {
              const active = pathname.startsWith(link.href);
              return (
                <React.Fragment key={link.href}>
                  {link.subItems ? (
                    <div
                      onClick={() => setIsSubMenuOpen((prev) => !prev)}
                      id={`nav-${link.href.replace(/\//g, '-').slice(1)}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '10px 10px',
                        borderRadius: 9,
                        cursor: 'pointer',
                        border: `1px solid ${active ? 'var(--brand-primary)35' : 'transparent'}`,
                        backgroundColor: active ? 'rgba(97,135,100,0.08)' : 'transparent',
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
                      <p style={{
                        fontSize: 13, fontWeight: 600,
                        color: active ? 'var(--brand-primary-dark)' : 'var(--brand-text-secondary)',
                        fontFamily: brand.typography.bodyFont,
                        lineHeight: 1,
                        flex: 1,
                        minWidth: 0,
                      }}>
                        {link.label}
                      </p>
                      {active && (
                        <div
                          style={{ width: 2.5, height: 20, borderRadius: 2, backgroundColor: 'var(--brand-primary)', flexShrink: 0 }}
                        />
                      )}
                    </div>
                  ) : (
                    <Link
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
                      <p style={{
                        fontSize: 13, fontWeight: 600,
                        color: active ? 'var(--brand-primary-dark)' : 'var(--brand-text-secondary)',
                        fontFamily: brand.typography.bodyFont,
                        lineHeight: 1,
                        flex: 1,
                        minWidth: 0,
                      }}>
                        {link.label}
                      </p>
                      {active && (
                        <div
                          style={{ width: 2.5, height: 20, borderRadius: 2, backgroundColor: 'var(--brand-primary)', flexShrink: 0 }}
                        />
                      )}
                    </Link>
                  )}

                  {/* Nested Sub-Menu Links */}
                  {link.subItems && isSubMenuOpen && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, paddingLeft: 28, marginTop: 2, marginBottom: 4 }}>
                      {link.subItems.map((sub) => {
                        const isSubActive = pathname === sub.href || (sub.href === '/dashboard/posters/certificates' && (pathname === '/dashboard/posters' || pathname === '/dashboard/posters/certificates'));
                        return (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              padding: '6px 12px',
                              borderRadius: 6,
                              fontSize: 12,
                              fontWeight: isSubActive ? 700 : 500,
                              color: isSubActive ? 'var(--brand-primary-dark)' : 'var(--brand-text-muted)',
                              backgroundColor: isSubActive ? 'rgba(97,135,100,0.12)' : 'transparent',
                              textDecoration: 'none',
                              transition: 'all 0.15s',
                            }}
                          >
                            {sub.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </nav>

        {/* Bottom */}
        <div style={{ padding: '12px 12px 16px', borderTop: `1px solid ${borderColor}` }}>
          <Link
            href="/dashboard/profile"
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px', borderRadius: 9,
              fontSize: 13, fontWeight: 600,
              color: pathname.startsWith('/dashboard/profile') ? 'var(--brand-primary-dark)' : 'var(--brand-text-secondary)',
              backgroundColor: pathname.startsWith('/dashboard/profile') ? 'rgba(97,135,100,0.08)' : 'transparent',
              fontFamily: brand.typography.bodyFont,
              textDecoration: 'none',
              transition: 'all 0.18s',
            }}
          >
            <UserCircle2 size={16} /> Profile
          </Link>
        </div>
      </aside>

      {/* ── Main ── */}
      <main
        className="dashboard-main"
        style={{
          flex: 1,
          overflowY: 'auto',
          backgroundColor: 'var(--brand-background)',
          position: 'relative',
        }}
      >
        <div style={{ position: 'absolute', top: 16, left: 16, zIndex: 30 }}>
          <button className="mobile-menu-btn" onClick={() => setIsSidebarOpen(true)}>
            <Menu size={20} />
          </button>
        </div>
        {children}
      </main>
    </div>
  );
}
