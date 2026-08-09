'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useBrand } from '@/context/BrandContext';
import { Palette, FileText, Sparkles, MonitorPlay, Presentation, ChevronRight } from 'lucide-react';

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
  {
    href: '/dashboard/social-studio',
    label: 'Social Studio',
    icon: <MonitorPlay size={18} />,
    subItems: [
      { href: '/dashboard/social-studio?tab=video', label: 'Video Generation' },
      { href: '/dashboard/social-studio?tab=publish', label: 'Public Feed' },
    ]
  },
];

export default function SidebarNav({ pathname }: { pathname: string }) {
  const { brand } = useBrand();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get('tab');
  const [openSubMenus, setOpenSubMenus] = useState<Record<string, boolean>>({
    '/dashboard/posters': true,
    '/dashboard/social-studio': true,
  });

  const toggleSubMenu = (href: string) => {
    setOpenSubMenus((prev) => ({
      ...prev,
      [href]: !prev[href],
    }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {NAV_LINKS.map((link) => {
        const active = pathname.startsWith(link.href);
        const isSubMenuOpen = openSubMenus[link.href] ?? true;
        const highlighted = active || (!!link.subItems && isSubMenuOpen);
        return (
          <React.Fragment key={link.href}>
            {link.subItems ? (
              <div
                onClick={() => toggleSubMenu(link.href)}
                id={`nav-${link.href.replace(/\//g, '-').slice(1)}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 10px',
                  borderRadius: 9,
                  cursor: 'pointer',
                  border: `1px solid ${highlighted ? 'var(--brand-primary)35' : 'transparent'}`,
                  backgroundColor: highlighted ? 'rgba(97,135,100,0.08)' : 'transparent',
                  transition: 'all 0.18s',
                }}
              >
                <span style={{
                  lineHeight: 1,
                  flexShrink: 0,
                  color: highlighted ? 'var(--brand-primary)' : 'var(--brand-text-muted)',
                  transition: 'color 0.18s',
                  display: 'flex',
                  alignItems: 'center',
                }}>
                  {link.icon}
                </span>
                <p style={{
                  fontSize: 13, fontWeight: 600,
                  color: highlighted ? 'var(--brand-primary-dark)' : 'var(--brand-text-secondary)',
                  fontFamily: brand.typography.bodyFont,
                  lineHeight: 1,
                  flex: 1,
                  minWidth: 0,
                }}>
                  {link.label}
                </p>
                {!isSubMenuOpen && <ChevronRight size={14} style={{ color: 'var(--brand-text-muted)', flexShrink: 0 }} />}
                {highlighted && (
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
                  let isSubActive = false;
                  if (sub.href.startsWith('/dashboard/posters')) {
                    isSubActive = pathname === sub.href || (sub.href === '/dashboard/posters/certificates' && (pathname === '/dashboard/posters' || pathname === '/dashboard/posters/certificates'));
                  } else if (sub.href.startsWith('/dashboard/social-studio')) {
                    if (sub.href.includes('tab=publish')) {
                      isSubActive = pathname === '/dashboard/social-studio' && (currentTab === 'publish' || currentTab === 'publish_feed');
                    } else {
                      isSubActive = pathname === '/dashboard/social-studio' && (currentTab === 'video' || currentTab === 'reel' || !currentTab);
                    }
                  }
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
  );
}
