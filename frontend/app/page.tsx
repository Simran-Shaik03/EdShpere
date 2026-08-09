'use client';

import SplitText from '@/components/SplitText';
import DotGrid from '@/components/DotGrid';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useBrand } from '@/context/BrandContext';
import type { BrandId } from '@/config/brands';
import { useAuth } from '@/context/AuthContext';
import {
  Palette,
  FileText,
  Sparkles,
  FileSearch,
  Braces,
  Image as ImageIcon,
  Workflow,
  Cpu,
  History,
  User,
  Play,
  Tag,
  Lock,
  Megaphone,
  BarChart2,
  MonitorPlay,
  Mail,
  Phone,
  Clock,
  MapPin,
  GraduationCap,
  Presentation
} from 'lucide-react';

import { FeatureCard, TypewriterEffect } from '@/components/shared/HomePageComponents';

// ──────────────────────────────────────────────────────────────
//  Landing Page
// ──────────────────────────────────────────────────────────────
export default function HomePage() {
  const { brand, allBrands, switchBrand, brandId } = useBrand();
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(5); // Start at middle copy (index 5 = card 0)
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Continuous forward infinite cyclic timer
  useEffect(() => {
    if (isHovered) return;
    const interval = setInterval(() => {
      setIsTransitioning(true);
      setCurrentIndex((prev) => prev + 1);
    }, 3500);

    return () => clearInterval(interval);
  }, [isHovered]);

  const handleTransitionEnd = () => {
    if (currentIndex >= 10) {
      setIsTransitioning(false);
      setCurrentIndex(5 + (currentIndex % 5));
    } else if (currentIndex < 5) {
      setIsTransitioning(false);
      setCurrentIndex(5 + (currentIndex % 5));
    }
  };

  const activeCardIndex = ((currentIndex % 5) + 5) % 5;

  const handleDotClick = (idx: number) => {
    setIsTransitioning(true);
    setCurrentIndex(5 + idx);
  };

  const FEATURES = [
    { icon: <Palette size={24} />, title: 'Poster Studio', badge: 'html-to-image', description: 'Generate high-resolution certificates and badges entirely in the browser — four aspect ratios, live preview, one-click PNG export.', href: '/dashboard/posters' },
    { icon: <Presentation size={24} />, title: 'Slide Studio', badge: 'AI Synthesis · PPTX', description: 'Synthesize documents into structured slide decks with KPI metric badges, quote blocks, and instant PPTX/PDF export.', href: '/dashboard/slides' },
    { icon: <FileText size={24} />, title: 'Resume Builder', badge: 'html2canvas · jsPDF', description: 'Design ATS-optimized A4 resumes with brand-matched typography and instant print-ready PDF export.', href: '/dashboard/resumes' },
    { icon: <Sparkles size={24} />, title: 'AI Polish Engine', badge: 'Gemini 1.5 Flash', description: 'Rewrite summaries and bullets with ATS keyword injection, compatibility scoring, and targeted tone control.', href: '/dashboard/resumes?tab=ai' },
    { icon: <FileSearch size={24} />, title: 'Pre-Flight Check', description: 'InDesign-inspired layout scanner that detects overflow, text clipping, and canvas violations before export.', href: '/dashboard/posters?tab=preflight' },
    { icon: <Braces size={24} />, title: 'JSON Schema Editor', badge: 'Developer Mode', description: 'Live JSON payload editor with real-time validation, error-line highlighting, and auto-formatting.', href: '/dashboard/posters?tab=json' },
    { icon: <ImageIcon size={24} />, title: 'AI Image Studio', badge: 'Stable Diffusion', description: 'Synthesize beautiful high-resolution assets and illustrations using natural language prompts and style presets.', href: '/dashboard/image-studio' },
    { icon: <Workflow size={24} />, title: 'Canva Connect API', badge: 'API', description: "Server-side handlers that pull templates, typography, and vectors directly from Canva's ecosystem.", href: '/dashboard/posters' },
    { icon: <Cpu size={24} />, title: 'Adobe API Pipeline', badge: 'API', description: 'Adobe Express Embed SDK and Photoshop API for PSD text-layer editing and pre-flight color proofing.', href: '/dashboard/posters' },
    { icon: <History size={24} />, title: 'Export Registry', description: 'LocalStorage-backed history with thumbnail grid, search, and verification code tracking for every export.', href: '/dashboard/posters?tab=registry' },
  ];

  if (!mounted) return null;

  return (
    <div style={{ backgroundColor: 'var(--brand-background)', minHeight: '100vh', position: 'relative' }}>
      {/* ── Background DotGrid ── */}
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 0, pointerEvents: 'none', opacity: 0.5 }}>
        <DotGrid
          dotSize={4}
          gap={32}
          baseColor="#cbd5e1"
          activeColor={brand.colors.primary}
          proximity={120}
          shockRadius={150}
        />
      </div>

      <div style={{ position: 'relative', zIndex: 1 }}>
      {/* ── Navbar ── */}
      <nav
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          backgroundColor: 'rgba(247,242,234,0.4)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid var(--brand-surface-border)',
        }}
      >
        <div className="responsive-nav-inner">
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Link href="/">
              <img src="/logos/edsphere-logo.png" alt="EdSphere Logo" style={{ width: 170, height: 'auto', objectFit: 'contain', cursor: 'pointer', marginTop: '-15px', marginBottom: '-15px' }} />
            </Link>
          </div>

          {/* Right Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link
              href={user ? "/dashboard" : "/login"}
              id="nav-launch-app"
              className="btn-primary"
              style={{ textDecoration: 'none', padding: '8px 20px', fontSize: 13 }}
            >
              {user ? 'Dashboard →' : 'Log in'}
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 16px 80px' }}>
        <div className="responsive-grid-hero">

          {/* Left Column: Hero Text */}
          <div>
            {/* Overline */}
            <p
              className="section-overline animate-fade-in"
              style={{ marginBottom: 20, color: brand.colors.primary }}
            >
              Education Asset Automation Suite
            </p>

            <h1
              className="animate-fade-in-up"
              style={{
                fontFamily: 'var(--brand-hero-font)',
                fontSize: 'clamp(38px, 5vw, 64px)',
                fontWeight: 'var(--brand-hero-weight)' as any,
                lineHeight: 1.08,
                color: 'var(--brand-text-primary)',
                letterSpacing: '-0.03em',
                marginBottom: 24,
              }}
            >
              Generate sleek{' '}
              <em style={{ fontStyle: 'italic', color: brand.colors.primary }}>
                credentials
              </em>
              <br />
              at any scale.
            </h1>

            <p
              className="animate-fade-in-up"
              style={{
                fontFamily: brand.typography.bodyFont,
                fontSize: 16.5,
                lineHeight: 1.7,
                color: 'var(--brand-text-secondary)',
                maxWidth: 540,
                marginBottom: 36,
                animationDelay: '0.1s',
              }}
            >
              Certificates, badges, and ATS-optimized resumes — rendered in your browser,
              polished by AI, exported at full resolution. Zero server overhead.
            </p>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', animationDelay: '0.2s' }} className="animate-fade-in-up">
              <Link
                href={user ? "/dashboard/posters" : "/login"}
                id="hero-cta-posters"
                className="btn-primary"
                style={{ textDecoration: 'none', padding: '13px 28px', fontSize: 15 }}
              >
                Open Poster Studio
              </Link>
              <Link
                href={user ? "/dashboard/resumes" : "/login"}
                id="hero-cta-resumes"
                className="btn-secondary"
                style={{ textDecoration: 'none', padding: '13px 28px', fontSize: 15 }}
              >
                Build a Resume
              </Link>
            </div>
          </div>

          {/* Right Column: Interactive Mockup Deck */}
          <div
            style={{
              position: 'relative',
              height: 480,
              width: '100%',
              display: isMobile ? 'none' : 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {/* Backdrop Glow */}
            <div style={{
              position: 'absolute',
              width: 320,
              height: 320,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${brand.colors.primary}15 0%, transparent 70%)`,
              filter: 'blur(30px)',
              zIndex: 0
            }} />

            {/* Poster Mockup Card 1 (Certificate) */}
            <div style={{
              position: 'absolute',
              width: 280,
              height: 190,
              backgroundColor: 'var(--brand-surface-elevated)',
              border: `1.5px solid ${brand.colors.primary}33`,
              borderRadius: 14,
              boxShadow: '0 20px 40px rgba(0,0,0,0.12)',
              padding: '16px 20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              transform: 'rotate(-6deg) translateX(-45px) translateY(-50px)',
              zIndex: 3,
              transition: 'transform 0.3s cubic-bezier(0.25, 1, 0.5, 1)',
              cursor: 'default',
            }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'rotate(-3deg) translateX(-45px) translateY(-60px) scale(1.03)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'rotate(-6deg) translateX(-45px) translateY(-50px)'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', color: brand.colors.primary, textTransform: 'uppercase' }}>EdSphere Verified</span>
                <GraduationCap size={16} style={{ color: brand.colors.primary }} />
              </div>
              <div style={{ margin: '12px 0 8px' }}>
                <div style={{ height: 4, width: 40, backgroundColor: brand.colors.primary, borderRadius: 2, marginBottom: 8 }} />
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--brand-text-primary)', fontFamily: brand.typography.headingFont }}>Sarah Jenkins</div>
                <div style={{ fontSize: 9, color: 'var(--brand-text-muted)', marginTop: 2 }}>has successfully completed Advanced Web Development</div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid var(--brand-surface-border)', paddingTop: 8 }}>
                <div>
                  <div style={{ fontSize: 7, color: 'var(--brand-text-muted)' }}>INSTRUCTOR</div>
                  <div style={{ fontSize: 8, fontWeight: 600, color: 'var(--brand-text-secondary)' }}>Dr. Robert Chen</div>
                </div>
                <div style={{ fontSize: 7, fontFamily: brand.typography.monoFont, color: 'var(--brand-text-muted)' }}>ID: #908-EF2</div>
              </div>
            </div>

            {/* Resume Mockup Card 2 (Resume Builder) */}
            <div style={{
              position: 'absolute',
              width: 260,
              height: 320,
              backgroundColor: 'var(--brand-surface-elevated)',
              border: '1px solid var(--brand-surface-border)',
              borderRadius: 14,
              boxShadow: '0 25px 50px rgba(0,0,0,0.15)',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              transform: 'rotate(4deg) translateX(55px) translateY(10px)',
              zIndex: 2,
              transition: 'transform 0.3s cubic-bezier(0.25, 1, 0.5, 1)',
              cursor: 'default',
            }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'rotate(1deg) translateX(55px) translateY(0px) scale(1.03)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'rotate(4deg) translateX(55px) translateY(10px)'}
            >
              {/* Header */}
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: `${brand.colors.primary}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: brand.colors.primary, fontWeight: 700 }}>SJ</div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--brand-text-primary)' }}>Sarah Jenkins</div>
                  <div style={{ fontSize: 8.5, color: brand.colors.primary, fontWeight: 600 }}>Senior Software Engineer</div>
                </div>
              </div>
              {/* Body */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <div style={{ height: 3, width: '100%', backgroundColor: 'var(--brand-surface-border)', borderRadius: 1.5 }} />
                  <div style={{ height: 3, width: '85%', backgroundColor: 'var(--brand-surface-border)', borderRadius: 1.5 }} />
                </div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {['React', 'Next.js', 'TypeScript', 'Node'].map((tech) => (
                    <span key={tech} style={{ fontSize: 7.5, padding: '2px 6px', borderRadius: 4, backgroundColor: 'rgba(97,135,100,0.06)', color: 'var(--brand-text-secondary)', border: '1px solid rgba(97,135,100,0.15)' }}>{tech}</span>
                  ))}
                </div>
              </div>
              {/* Footer */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, borderTop: '1px solid var(--brand-surface-border)', paddingTop: 10 }}>
                <FileText size={10} style={{ color: 'var(--brand-text-muted)' }} />
                <span style={{ fontSize: 8.5, color: 'var(--brand-text-muted)' }}>ATS Score: 98%</span>
              </div>
            </div>

            {/* Badge / Graphic Mockup Card 3 */}
            <div style={{
              position: 'absolute',
              width: 170,
              height: 170,
              background: `linear-gradient(135deg, ${brand.colors.primaryDark} 0%, #2b3a2c 100%)`,
              borderRadius: 100,
              boxShadow: `0 15px 30px ${brand.colors.primary}33`,
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              transform: 'rotate(-12deg) translateX(-75px) translateY(105px)',
              zIndex: 4,
              color: '#ffffff',
              transition: 'transform 0.3s cubic-bezier(0.25, 1, 0.5, 1)',
              cursor: 'default',
            }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'rotate(-8deg) translateX(-75px) translateY(90px) scale(1.05)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'rotate(-12deg) translateX(-75px) translateY(105px)'}
            >
              <Sparkles size={28} style={{ color: brand.colors.primary }} />
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.05em' }}>AI CERTIFIED</div>
                <div style={{ fontSize: 8, opacity: 0.8, marginTop: 2 }}>EdSphere Authority</div>
              </div>
            </div>

            {/* Mini Circular decorative badge 4 */}
            <div style={{
              position: 'absolute',
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${brand.colors.secondary} 0%, ${brand.colors.primary} 100%)`,
              boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              transform: 'translateX(90px) translateY(-140px)',
              zIndex: 1,
              fontSize: 20,
              transition: 'transform 0.3s cubic-bezier(0.25, 1, 0.5, 1)',
              cursor: 'default',
            }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(90px) translateY(-150px) scale(1.1)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateX(90px) translateY(-140px)'}
            >
              ✦
            </div>

          </div>
        </div>
      </section>



      {/* ── Workspaces Showcase Containers ── */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px 80px' }}>
        <div style={{ marginBottom: 48 }}>
          <p className="section-overline" style={{ marginBottom: 18, color: brand.colors.primary }}>
            Interactive Workspaces
          </p>
          <h2
            style={{
              fontFamily: brand.typography.headingFont,
              fontSize: 'clamp(28px, 3.5vw, 44px)',
              fontWeight: 600,
              color: 'var(--brand-text-primary)',
              letterSpacing: '-0.02em',
              maxWidth: 580,
              lineHeight: 1.35,
            }}
          >
            Explore our custom{' '}
            <em style={{ fontStyle: 'italic', color: brand.colors.primary }}>content studios.</em>
          </h2>
        </div>

        {/* Viewport for horizontal cyclic infinite slider */}
        <div 
          style={{ overflow: 'hidden', margin: '0 -16px', padding: '24px 16px' }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div
            onTransitionEnd={handleTransitionEnd}
            style={{
              display: 'flex',
              gap: 24,
              transition: isTransitioning ? 'transform 0.8s cubic-bezier(0.25, 1, 0.5, 1)' : 'none',
              transform: isMobile
                ? `translateX(calc(-${currentIndex * 100}% - ${currentIndex * 24}px))`
                : `translateX(calc(25% + 6px - ${currentIndex * 50}% - ${currentIndex * 12}px))`,
              willChange: 'transform',
            }}
          >
            {[
              {
                id: 'posters',
                badge: 'HTML-TO-IMAGE',
                title: 'Certificate & Poster Studio',
                icon: <Palette size={22} style={{ color: brand.colors.primary }} />,
                description: 'Generate official academic credentials, certificates, and badges with custom border controls, margins, and direct PNG rendering.',
                href: '/dashboard/posters',
                btnLabel: 'Open Poster Studio →',
                mock: (
                  <div style={{
                    borderRadius: 12, border: '1px solid var(--brand-surface-border)',
                    background: 'linear-gradient(135deg, #FAFBF9 0%, #E5EBE0 100%)',
                    padding: 20, position: 'relative', marginBottom: 24,
                    boxShadow: 'var(--shadow-sm)', textAlign: 'center'
                  }}>
                    <span style={{ fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: brand.colors.primaryDark, fontWeight: 700 }}>Certificate of Completion</span>
                    <h4 style={{ fontSize: 14, margin: '4px 0', color: 'var(--brand-text-primary)', fontFamily: brand.typography.headingFont }}>Jane Doe</h4>
                    <p style={{ fontSize: 9, color: 'var(--brand-text-muted)', margin: 0 }}>Advanced creative automation systems.</p>
                    <div style={{ height: 2, width: 40, backgroundColor: brand.colors.primary, margin: '8px auto 0' }} />
                  </div>
                )
              },
              {
                id: 'resumes',
                badge: 'GEMINI AI SCANNERS',
                title: 'ATS Resume Builder',
                icon: <FileText size={22} style={{ color: brand.colors.primary }} />,
                description: 'Build print-ready portfolio resumes, upload custom device avatars, and leverage Gemini AI to optimize text for high scoring keyword density.',
                href: '/dashboard/resumes',
                btnLabel: 'Open Resume Builder →',
                mock: (
                  <div style={{
                    borderRadius: 12, border: '1px solid var(--brand-surface-border)',
                    backgroundColor: '#fff', padding: '16px 20px', display: 'flex', gap: 12, alignItems: 'center',
                    position: 'relative', marginBottom: 24, boxShadow: 'var(--shadow-sm)'
                  }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: brand.colors.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}><User size={16} /></div>
                    <div style={{ flex: 1 }}>
                      <h5 style={{ fontSize: 12, margin: 0, color: 'var(--brand-text-primary)' }}>Dr. Elizabeth Vance</h5>
                      <span style={{ fontSize: 9, color: brand.colors.primaryDark, fontWeight: 600 }}>SENIOR DATA ENGINEER</span>
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 700, color: '#fff', backgroundColor: '#6B8F6B', padding: '3px 8px', borderRadius: 20 }}>94% ATS Match</span>
                  </div>
                )
              },
              {
                id: 'image-studio',
                badge: 'IMAGEN 3 / GEMINI',
                title: 'AI Image Creation Studio',
                icon: <Sparkles size={22} style={{ color: brand.colors.primary }} />,
                description: 'Synthesize high-resolution artwork, upload custom pictures, upscale frames, or apply AI-based subject transparency extraction.',
                href: '/dashboard/image-studio',
                btnLabel: 'Open AI Image Studio →',
                mock: (
                  <div style={{
                    borderRadius: 12, border: '1px solid var(--brand-surface-border)',
                    backgroundColor: 'var(--brand-surface-elevated)', padding: '12px 16px',
                    position: 'relative', marginBottom: 24, boxShadow: 'var(--shadow-sm)'
                  }}>
                    <p style={{ fontSize: 10.5, fontFamily: 'monospace', color: 'var(--brand-text-secondary)', margin: '0 0 6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      Prompt: "Futuristic smart classroom with holograms..."
                    </p>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.05)', color: 'var(--brand-text-muted)' }}>16:9 Aspect</span>
                      <span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.05)', color: 'var(--brand-text-muted)' }}>3D Octane</span>
                    </div>
                  </div>
                )
              },
              {
                id: 'social-studio',
                badge: 'VIDEO TIMELINE & PROMOS',
                title: 'Social & Video Studio',
                icon: <MonitorPlay size={22} style={{ color: brand.colors.primary }} />,
                description: 'Generate square social posters and program 15-second vertical video promo reels with automated timeline segment transitions.',
                href: '/dashboard/social-studio',
                btnLabel: 'Open Social & Video Studio →',
                mock: (
                  <div style={{
                    borderRadius: 12, border: '1px solid var(--brand-surface-border)',
                    backgroundColor: 'var(--brand-surface-elevated)', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                    position: 'relative', marginBottom: 24, boxShadow: 'var(--shadow-sm)'
                  }}>
                    <Play size={12} fill="currentColor" />
                    <div style={{ flex: 1, height: 6, backgroundColor: 'var(--brand-background)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ width: '45%', height: '100%', backgroundColor: brand.colors.primary }} />
                    </div>
                    <span style={{ fontSize: 10.5, fontFamily: 'monospace', color: 'var(--brand-text-muted)' }}>00:07s / 15.0s</span>
                  </div>
                )
              },
              {
                id: 'slides',
                badge: 'AI SYNTHESIS · PPTX EXPORT',
                title: 'AI Presentation Slide Studio',
                icon: <Presentation size={22} style={{ color: brand.colors.primary }} />,
                description: 'Synthesize PDF, DOCX, or text documents into structured slide decks with KPI stat callouts, quote blocks, and instant PPTX/PDF export.',
                href: '/dashboard/slides',
                btnLabel: 'Open Slide Studio →',
                mock: (
                  <div style={{
                    borderRadius: 12, border: '1px solid var(--brand-surface-border)',
                    backgroundColor: '#0D1117', color: '#F0F6FC', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    position: 'relative', marginBottom: 24, boxShadow: 'var(--shadow-sm)'
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ fontSize: 8, fontWeight: 800, color: '#38BDF8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>[DATA INSIGHT]</span>
                      <span style={{ fontSize: 11, fontWeight: 700 }}>Quarterly Performance Analysis</span>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 900, color: '#38BDF8', backgroundColor: 'rgba(56,189,248,0.15)', padding: '2px 8px', borderRadius: 6 }}>+85%</span>
                  </div>
                )
              }
            ].concat(
              // Clone 2
              [
                { id: 'posters', badge: 'HTML-TO-IMAGE', title: 'Certificate & Poster Studio', icon: <Palette size={22} style={{ color: brand.colors.primary }} />, description: 'Generate official academic credentials, certificates, and badges with custom border controls, margins, and direct PNG rendering.', href: '/dashboard/posters', btnLabel: 'Open Poster Studio →', mock: (<div style={{ borderRadius: 12, border: '1px solid var(--brand-surface-border)', background: 'linear-gradient(135deg, #FAFBF9 0%, #E5EBE0 100%)', padding: 20, position: 'relative', marginBottom: 24, boxShadow: 'var(--shadow-sm)', textAlign: 'center' }}><span style={{ fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: brand.colors.primaryDark, fontWeight: 700 }}>Certificate of Completion</span><h4 style={{ fontSize: 14, margin: '4px 0', color: 'var(--brand-text-primary)', fontFamily: brand.typography.headingFont }}>Jane Doe</h4><p style={{ fontSize: 9, color: 'var(--brand-text-muted)', margin: 0 }}>Advanced creative automation systems.</p><div style={{ height: 2, width: 40, backgroundColor: brand.colors.primary, margin: '8px auto 0' }} /></div>) },
                { id: 'resumes', badge: 'GEMINI AI SCANNERS', title: 'ATS Resume Builder', icon: <FileText size={22} style={{ color: brand.colors.primary }} />, description: 'Build print-ready portfolio resumes, upload custom device avatars, and leverage Gemini AI to optimize text for high scoring keyword density.', href: '/dashboard/resumes', btnLabel: 'Open Resume Builder →', mock: (<div style={{ borderRadius: 12, border: '1px solid var(--brand-surface-border)', backgroundColor: '#fff', padding: '16px 20px', display: 'flex', gap: 12, alignItems: 'center', position: 'relative', marginBottom: 24, boxShadow: 'var(--shadow-sm)' }}><div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: brand.colors.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}><User size={16} /></div><div style={{ flex: 1 }}><h5 style={{ fontSize: 12, margin: 0, color: 'var(--brand-text-primary)' }}>Dr. Elizabeth Vance</h5><span style={{ fontSize: 9, color: brand.colors.primaryDark, fontWeight: 600 }}>SENIOR DATA ENGINEER</span></div><span style={{ fontSize: 10, fontWeight: 700, color: '#fff', backgroundColor: '#6B8F6B', padding: '3px 8px', borderRadius: 20 }}>94% ATS Match</span></div>) },
                { id: 'image-studio', badge: 'IMAGEN 3 / GEMINI', title: 'AI Image Creation Studio', icon: <Sparkles size={22} style={{ color: brand.colors.primary }} />, description: 'Synthesize high-resolution artwork, upload custom pictures, upscale frames, or apply AI-based subject transparency extraction.', href: '/dashboard/image-studio', btnLabel: 'Open AI Image Studio →', mock: (<div style={{ borderRadius: 12, border: '1px solid var(--brand-surface-border)', backgroundColor: 'var(--brand-surface-elevated)', padding: '12px 16px', position: 'relative', marginBottom: 24, boxShadow: 'var(--shadow-sm)' }}><p style={{ fontSize: 10.5, fontFamily: 'monospace', color: 'var(--brand-text-secondary)', margin: '0 0 6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Prompt: "Futuristic smart classroom with holograms..."</p><div style={{ display: 'flex', gap: 6 }}><span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.05)', color: 'var(--brand-text-muted)' }}>16:9 Aspect</span><span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.05)', color: 'var(--brand-text-muted)' }}>3D Octane</span></div></div>) },
                { id: 'social-studio', badge: 'VIDEO TIMELINE & PROMOS', title: 'Social & Video Studio', icon: <MonitorPlay size={22} style={{ color: brand.colors.primary }} />, description: 'Generate square social posters and program 15-second vertical video promo reels with automated timeline segment transitions.', href: '/dashboard/social-studio', btnLabel: 'Open Social & Video Studio →', mock: (<div style={{ borderRadius: 12, border: '1px solid var(--brand-surface-border)', backgroundColor: 'var(--brand-surface-elevated)', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, position: 'relative', marginBottom: 24, boxShadow: 'var(--shadow-sm)' }}><Play size={12} fill="currentColor" /><div style={{ flex: 1, height: 6, backgroundColor: 'var(--brand-background)', borderRadius: 3, overflow: 'hidden' }}><div style={{ width: '45%', height: '100%', backgroundColor: brand.colors.primary }} /></div><span style={{ fontSize: 10.5, fontFamily: 'monospace', color: 'var(--brand-text-muted)' }}>00:07s / 15.0s</span></div>) },
                { id: 'slides', badge: 'AI SYNTHESIS · PPTX EXPORT', title: 'AI Presentation Slide Studio', icon: <Presentation size={22} style={{ color: brand.colors.primary }} />, description: 'Synthesize PDF, DOCX, or text documents into structured slide decks with KPI stat callouts, quote blocks, and instant PPTX/PDF export.', href: '/dashboard/slides', btnLabel: 'Open Slide Studio →', mock: (<div style={{ borderRadius: 12, border: '1px solid var(--brand-surface-border)', backgroundColor: '#0D1117', color: '#F0F6FC', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', marginBottom: 24, boxShadow: 'var(--shadow-sm)' }}><div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span style={{ fontSize: 8, fontWeight: 800, color: '#38BDF8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>[DATA INSIGHT]</span><span style={{ fontSize: 11, fontWeight: 700 }}>Quarterly Performance Analysis</span></div><span style={{ fontSize: 13, fontWeight: 900, color: '#38BDF8', backgroundColor: 'rgba(56,189,248,0.15)', padding: '2px 8px', borderRadius: 6 }}>+85%</span></div>) }
              ]
            ).concat(
              // Clone 3
              [
                { id: 'posters', badge: 'HTML-TO-IMAGE', title: 'Certificate & Poster Studio', icon: <Palette size={22} style={{ color: brand.colors.primary }} />, description: 'Generate official academic credentials, certificates, and badges with custom border controls, margins, and direct PNG rendering.', href: '/dashboard/posters', btnLabel: 'Open Poster Studio →', mock: (<div style={{ borderRadius: 12, border: '1px solid var(--brand-surface-border)', background: 'linear-gradient(135deg, #FAFBF9 0%, #E5EBE0 100%)', padding: 20, position: 'relative', marginBottom: 24, boxShadow: 'var(--shadow-sm)', textAlign: 'center' }}><span style={{ fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: brand.colors.primaryDark, fontWeight: 700 }}>Certificate of Completion</span><h4 style={{ fontSize: 14, margin: '4px 0', color: 'var(--brand-text-primary)', fontFamily: brand.typography.headingFont }}>Jane Doe</h4><p style={{ fontSize: 9, color: 'var(--brand-text-muted)', margin: 0 }}>Advanced creative automation systems.</p><div style={{ height: 2, width: 40, backgroundColor: brand.colors.primary, margin: '8px auto 0' }} /></div>) },
                { id: 'resumes', badge: 'GEMINI AI SCANNERS', title: 'ATS Resume Builder', icon: <FileText size={22} style={{ color: brand.colors.primary }} />, description: 'Build print-ready portfolio resumes, upload custom device avatars, and leverage Gemini AI to optimize text for high scoring keyword density.', href: '/dashboard/resumes', btnLabel: 'Open Resume Builder →', mock: (<div style={{ borderRadius: 12, border: '1px solid var(--brand-surface-border)', backgroundColor: '#fff', padding: '16px 20px', display: 'flex', gap: 12, alignItems: 'center', position: 'relative', marginBottom: 24, boxShadow: 'var(--shadow-sm)' }}><div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: brand.colors.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}><User size={16} /></div><div style={{ flex: 1 }}><h5 style={{ fontSize: 12, margin: 0, color: 'var(--brand-text-primary)' }}>Dr. Elizabeth Vance</h5><span style={{ fontSize: 9, color: brand.colors.primaryDark, fontWeight: 600 }}>SENIOR DATA ENGINEER</span></div><span style={{ fontSize: 10, fontWeight: 700, color: '#fff', backgroundColor: '#6B8F6B', padding: '3px 8px', borderRadius: 20 }}>94% ATS Match</span></div>) },
                { id: 'image-studio', badge: 'IMAGEN 3 / GEMINI', title: 'AI Image Creation Studio', icon: <Sparkles size={22} style={{ color: brand.colors.primary }} />, description: 'Synthesize high-resolution artwork, upload custom pictures, upscale frames, or apply AI-based subject transparency extraction.', href: '/dashboard/image-studio', btnLabel: 'Open AI Image Studio →', mock: (<div style={{ borderRadius: 12, border: '1px solid var(--brand-surface-border)', backgroundColor: 'var(--brand-surface-elevated)', padding: '12px 16px', position: 'relative', marginBottom: 24, boxShadow: 'var(--shadow-sm)' }}><p style={{ fontSize: 10.5, fontFamily: 'monospace', color: 'var(--brand-text-secondary)', margin: '0 0 6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Prompt: "Futuristic smart classroom with holograms..."</p><div style={{ display: 'flex', gap: 6 }}><span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.05)', color: 'var(--brand-text-muted)' }}>16:9 Aspect</span><span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.05)', color: 'var(--brand-text-muted)' }}>3D Octane</span></div></div>) },
                { id: 'social-studio', badge: 'VIDEO TIMELINE & PROMOS', title: 'Social & Video Studio', icon: <MonitorPlay size={22} style={{ color: brand.colors.primary }} />, description: 'Generate square social posters and program 15-second vertical video promo reels with automated timeline segment transitions.', href: '/dashboard/social-studio', btnLabel: 'Open Social & Video Studio →', mock: (<div style={{ borderRadius: 12, border: '1px solid var(--brand-surface-border)', backgroundColor: 'var(--brand-surface-elevated)', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, position: 'relative', marginBottom: 24, boxShadow: 'var(--shadow-sm)' }}><Play size={12} fill="currentColor" /><div style={{ flex: 1, height: 6, backgroundColor: 'var(--brand-background)', borderRadius: 3, overflow: 'hidden' }}><div style={{ width: '45%', height: '100%', backgroundColor: brand.colors.primary }} /></div><span style={{ fontSize: 10.5, fontFamily: 'monospace', color: 'var(--brand-text-muted)' }}>00:07s / 15.0s</span></div>) },
                { id: 'slides', badge: 'AI SYNTHESIS · PPTX EXPORT', title: 'AI Presentation Slide Studio', icon: <Presentation size={22} style={{ color: brand.colors.primary }} />, description: 'Synthesize PDF, DOCX, or text documents into structured slide decks with KPI stat callouts, quote blocks, and instant PPTX/PDF export.', href: '/dashboard/slides', btnLabel: 'Open Slide Studio →', mock: (<div style={{ borderRadius: 12, border: '1px solid var(--brand-surface-border)', backgroundColor: '#0D1117', color: '#F0F6FC', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', marginBottom: 24, boxShadow: 'var(--shadow-sm)' }}><div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span style={{ fontSize: 8, fontWeight: 800, color: '#38BDF8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>[DATA INSIGHT]</span><span style={{ fontSize: 11, fontWeight: 700 }}>Quarterly Performance Analysis</span></div><span style={{ fontSize: 13, fontWeight: 900, color: '#38BDF8', backgroundColor: 'rgba(56,189,248,0.15)', padding: '2px 8px', borderRadius: 6 }}>+85%</span></div>) }
              ]
            ).map((card, idx) => {
              const isCardActive = (idx % 5) === activeCardIndex;
              return (
                <div
                  key={`${card.id}-${idx}`}
                  className="card"
                  style={{
                    padding: 32,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    minHeight: 360,
                    flex: isMobile ? '0 0 100%' : '0 0 calc(50% - 12px)',
                    opacity: isCardActive ? 1 : 0.45,
                    filter: isCardActive ? 'none' : 'blur(2.5px)',
                    transform: isCardActive ? 'scale(1.025)' : 'scale(0.975)',
                    borderColor: isCardActive ? 'var(--brand-primary)' : 'var(--brand-surface-border)',
                    boxShadow: isCardActive ? 'var(--shadow-lg), 0 0 0 1px var(--brand-primary)' : 'var(--shadow-sm)',
                    transition: 'all 0.6s cubic-bezier(0.25, 1, 0.5, 1)',
                    willChange: 'transform, filter, opacity',
                  }}
                >
                  <div>
                    <span className="badge inline-flex" style={{ backgroundColor: `${brand.colors.primary}15`, color: brand.colors.primary, border: `1px solid ${brand.colors.primary}30`, marginBottom: '14px' }}>
                      {card.badge}
                    </span>
                    <h3 style={{ fontFamily: brand.typography.headingFont, fontSize: 22, fontWeight: 700, margin: '0 0 10px', color: 'var(--brand-text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                      {card.icon} {card.title}
                    </h3>
                    <p style={{ fontSize: 13.5, color: 'var(--brand-text-secondary)', lineHeight: 1.6, marginBottom: 20 }}>
                      {card.description}
                    </p>
                  </div>

                  {card.mock}

                  <Link href={user ? card.href : "/login"} className="btn-primary" style={{ textDecoration: 'none', textAlign: 'center', fontSize: 13 }}>
                    {card.btnLabel}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pagination Dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
          {[0, 1, 2, 3, 4].map((idx) => (
            <button
              key={idx}
              onClick={() => handleDotClick(idx)}
              style={{
                width: idx === activeCardIndex ? 24 : 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: idx === activeCardIndex ? 'var(--brand-primary)' : 'var(--brand-surface-border)',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                padding: 0,
              }}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </section>

      {/* ── OG Network Banner ── */}
      <section style={{ padding: '80px 16px', backgroundColor: 'var(--brand-surface)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div className="responsive-grid-2col">
            <div>
              <p className="section-overline" style={{ marginBottom: 12, color: brand.colors.primary }}>
                Open Graph Network
              </p>
              <h2
                style={{
                  fontFamily: brand.typography.headingFont,
                  fontSize: 'clamp(24px, 3vw, 38px)',
                  fontWeight: 600,
                  color: 'var(--brand-text-primary)',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.2,
                  marginBottom: 16,
                }}
              >
                Every export is a{' '}
                <em style={{ fontStyle: 'italic', color: brand.colors.primary }}>
                  growth loop.
                </em>
              </h2>
              <p style={{ color: 'var(--brand-text-secondary)', fontFamily: brand.typography.bodyFont, lineHeight: 1.7, fontSize: 15 }}>
                Each exported asset auto-embeds verification meta-tags and Open Graph metadata —
                turning every shared milestone into a programmatic acquisition loop.
              </p>
            </div>
            <div className="responsive-grid-features" style={{ marginBottom: 48 }}>
              {[
                { icon: <Tag size={20} style={{ color: brand.colors.primary }} />, label: 'OG Meta Injection' },
                { icon: <Lock size={20} style={{ color: brand.colors.primary }} />, label: 'Verification Codes' },
                { icon: <Megaphone size={20} style={{ color: brand.colors.primary }} />, label: 'Social Optimization' },
                { icon: <BarChart2 size={20} style={{ color: brand.colors.primary }} />, label: 'Attribution Tracking' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="card-flat"
                  style={{
                    padding: '20px 16px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{item.icon}</div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--brand-text-primary)', fontFamily: brand.typography.bodyFont }}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section
        style={{
          width: '100%',
          padding: '120px 32px 160px',
          textAlign: 'center',
          backgroundColor: 'transparent',
        }}
      >
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <h2
            style={{
              fontFamily: brand.typography.headingFont,
              fontSize: 'clamp(40px, 5vw, 64px)',
              fontWeight: 700,
              color: 'var(--brand-text-primary)',
              letterSpacing: '-0.03em',
              marginBottom: 24,
              lineHeight: 1.1,
            }}
          >
            Ready to{' '}
            <span style={{ fontStyle: 'italic', color: brand.colors.primary, fontWeight: 400 }}>
              generate?
            </span>
          </h2>
          <p style={{ color: 'var(--brand-text-secondary)', fontFamily: brand.typography.bodyFont, fontSize: 18, marginBottom: 48, fontWeight: 400 }}>
            Your first <TypewriterEffect brandPrimary={brand.colors.primary} /> in under 60 seconds.
          </p>
          <Link
            href={user ? "/dashboard/posters" : "/login"}
            id="bottom-cta-launch"
            className="btn-primary"
            style={{
              textDecoration: 'none',
              padding: '18px 48px',
              fontSize: 16,
              display: 'inline-flex',
              borderRadius: '50px',
              fontWeight: 600,
              boxShadow: `0 12px 32px ${brand.colors.primary}40`,
              transition: 'transform 0.2s ease, box-shadow 0.2s ease'
            }}
          >
            Launch EdSphere →
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer
        style={{
          borderTop: '1px solid var(--brand-surface-border)',
          backgroundColor: 'rgba(247,242,234,0.4)',
          padding: '24px 32px',
          fontFamily: brand.typography.bodyFont,
        }}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ fontSize: 13, color: 'var(--brand-text-muted)', margin: 0 }}>
            © 2026 EdSphere - Powered by EdMentor.
          </p>
          <div style={{ display: 'flex', gap: '16px' }}>
            <a href="https://www.linkedin.com/company/theedmentor/posts/?feedView=all" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--brand-text-muted)' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect x="2" y="9" width="4" height="12" />
                <circle cx="4" cy="4" r="2" />
              </svg>
            </a>
            <a href="https://www.instagram.com/theedmentor/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--brand-text-muted)' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
