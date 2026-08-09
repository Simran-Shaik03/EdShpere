'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useBrand } from '@/context/BrandContext';
import { useAuth } from '@/context/AuthContext';
import { Menu, Settings } from 'lucide-react';
import SidebarNav from '@/components/dashboard/SidebarNav';

// ── Loading Spinner ──────────────────────────────────────────────
// Kept as a separate named component so React can track its identity
function DashboardLoadingSpinner({ primaryColor, headingFont }: { primaryColor: string; headingFont: string }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--brand-background)',
        zIndex: 99,
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: '50%',
          border: '3px solid var(--brand-surface-border)',
          borderTopColor: primaryColor,
          animation: 'spin 1s linear infinite',
          marginBottom: 16,
        }}
      />
      <p style={{ fontFamily: headingFont, fontSize: 14, fontWeight: 700, color: 'var(--brand-text-primary)' }}>
        Loading EdSphere Suite...
      </p>
      <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ── Dashboard Layout ─────────────────────────────────────────────
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  // All hooks are called unconditionally at the top — NEVER inside a conditional
  const { brand } = useBrand();
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [isLoading, user, router]);

  const borderColor = 'var(--brand-surface-border)';

  // ALWAYS render the same outer shell so React's hook count is stable.
  // The loading/auth state is shown as an overlay rather than a tree switch.
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', backgroundColor: 'var(--brand-background)', position: 'relative' }}>

      {/* Loading overlay — positioned absolutely so it doesn't affect component tree structure */}
      {(isLoading || !user) && (
        <DashboardLoadingSpinner
          primaryColor={brand.colors.primary}
          headingFont={brand.typography.headingFont}
        />
      )}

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
            <img
              src="/logos/edsphere-logo.png"
              alt="EdSphere Logo"
              style={{
                width: 300,
                height: 'auto',
                objectFit: 'contain',
                flexShrink: 0,
                cursor: 'pointer',
                marginTop: '-30px',
                marginBottom: '-30px',
              }}
            />
          </Link>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: '14px 12px' }}>
          <Suspense fallback={null}>
            <SidebarNav pathname={pathname} />
          </Suspense>
        </nav>

        {/* Bottom */}
        <div style={{ padding: '12px 12px 16px', borderTop: `1px solid ${borderColor}` }}>
          <Link
            href="/dashboard/settings"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px',
              borderRadius: 9,
              fontSize: 13,
              fontWeight: 600,
              color: pathname.startsWith('/dashboard/settings')
                ? 'var(--brand-primary-dark)'
                : 'var(--brand-text-secondary)',
              backgroundColor: pathname.startsWith('/dashboard/settings')
                ? 'rgba(97,135,100,0.08)'
                : 'transparent',
              fontFamily: brand.typography.bodyFont,
              textDecoration: 'none',
              transition: 'all 0.18s',
            }}
          >
            <Settings size={16} /> Settings
          </Link>
        </div>
      </aside>

      {/* ── Main Content ── */}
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
