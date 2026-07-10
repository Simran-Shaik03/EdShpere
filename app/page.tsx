'use client';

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
  GraduationCap
} from 'lucide-react';

// ──────────────────────────────────────────────────────────────
//  Feature Card
// ──────────────────────────────────────────────────────────────
function FeatureCard({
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
function TypewriterEffect({ brandPrimary }: { brandPrimary: string }) {
  const words = ['certificate', 'resume', 'social post', 'creative asset'];
  const [wordIdx, setWordIdx] = useState(0);
  const [subIdx, setSubIdx] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (subIdx === words[wordIdx].length && !isDeleting) {
      const timeout = setTimeout(() => setIsDeleting(true), 2000);
      return () => clearTimeout(timeout);
    }

    if (subIdx === 0 && isDeleting) {
      setIsDeleting(false);
      setWordIdx((prev) => (prev + 1) % words.length);
      return;
    }

    const timeout = setTimeout(() => {
      setSubIdx((prev) => prev + (isDeleting ? -1 : 1));
    }, isDeleting ? 40 : 80);

    return () => clearTimeout(timeout);
  }, [subIdx, isDeleting, wordIdx]);

  return (
    <strong style={{ color: brandPrimary, fontWeight: 700, borderRight: `2px solid ${brandPrimary}`, paddingRight: '2px', marginRight: '2px', animation: 'blink-caret 0.75s step-end infinite' }}>
      {words[wordIdx].substring(0, subIdx)}
      <style>{`
        @keyframes blink-caret {
          from, to { border-color: transparent }
          50% { border-color: ${brandPrimary} }
        }
      `}</style>
    </strong>
  );
}

// ──────────────────────────────────────────────────────────────
//  Landing Page
// ──────────────────────────────────────────────────────────────
export default function HomePage() {
  const { brand, allBrands, switchBrand, brandId } = useBrand();
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % 4);
    }, 3500);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearInterval(interval);
    };
  }, []);

  const FEATURES = [
    { icon: <Palette size={24} />, title: 'Poster Studio', badge: 'html-to-image', description: 'Generate high-resolution certificates and badges entirely in the browser — four aspect ratios, live preview, one-click PNG export.', href: '/dashboard/posters' },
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
    <div style={{ backgroundColor: 'var(--brand-background)', minHeight: '100vh' }}>

      {/* ── Navbar ── */}
      <nav
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          backgroundColor: 'rgba(247,242,234,0.88)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid var(--brand-surface-border)',
        }}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 32, height: 32, borderRadius: 8,
                background: brand.colors.primary,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, color: '#FDF8F4',
              }}
            >
              ✦
            </div>
            <span
              style={{
                fontFamily: brand.typography.headingFont,
                fontSize: 20, fontWeight: 700,
                color: 'var(--brand-text-primary)',
                letterSpacing: '-0.02em',
              }}
            >
              EdSphere
            </span>
          </div>

          {/* Right Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link
              href={user ? "/dashboard/posters" : "/login"}
              id="nav-launch-app"
              className="btn-primary"
              style={{ textDecoration: 'none', padding: '8px 20px', fontSize: 13 }}
            >
              Open App →
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 32px 80px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1.15fr 0.85fr', gap: 48, alignItems: 'center' }}>
          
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

        {/* Viewport for horizontal slider */}
        <div style={{ overflow: 'hidden', margin: '0 -16px', padding: '24px 16px' }}>
          <div
            style={{
              display: 'flex',
              gap: 24,
              transition: 'transform 0.8s cubic-bezier(0.25, 1, 0.5, 1)',
              transform: isMobile
                ? `translateX(calc(-${activeIndex * 100}% - ${activeIndex * 24}px))`
                : `translateX(calc(25% + 6px - ${activeIndex * 50}% - ${activeIndex * 12}px))`,
              willChange: 'transform',
            }}
          >
            {/* Container 1: Poster & Certificate Studio */}
            <div
              className="card"
              style={{
                padding: 32,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: 360,
                flex: isMobile ? '0 0 100%' : '0 0 calc(50% - 12px)',
                opacity: activeIndex === 0 ? 1 : 0.45,
                filter: activeIndex === 0 ? 'none' : 'blur(2.5px)',
                transform: activeIndex === 0 ? 'scale(1.025)' : 'scale(0.975)',
                borderColor: activeIndex === 0 ? 'var(--brand-primary)' : 'var(--brand-surface-border)',
                boxShadow: activeIndex === 0 ? 'var(--shadow-lg), 0 0 0 1px var(--brand-primary)' : 'var(--shadow-sm)',
                transition: 'all 0.6s cubic-bezier(0.25, 1, 0.5, 1)',
                willChange: 'transform, filter, opacity',
              }}
            >
              <div>
                <span className="badge inline-flex" style={{ backgroundColor: `${brand.colors.primary}15`, color: brand.colors.primary, border: `1px solid ${brand.colors.primary}30`, marginBottom: '14px' }}>
                  HTML-TO-IMAGE
                </span>
                <h3 style={{ fontFamily: brand.typography.headingFont, fontSize: 22, fontWeight: 700, margin: '0 0 10px', color: 'var(--brand-text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Palette size={22} style={{ color: brand.colors.primary }} /> Certificate & Poster Studio
                </h3>
                <p style={{ fontSize: 13.5, color: 'var(--brand-text-secondary)', lineHeight: 1.6, marginBottom: 20 }}>
                  Generate official academic credentials, certificates, and badges with custom border controls, margins, and direct PNG rendering.
                </p>
              </div>
              
              {/* Mock View */}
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

              <Link href={user ? "/dashboard/posters" : "/login"} className="btn-primary" style={{ textDecoration: 'none', textAlign: 'center', fontSize: 13 }}>
                Open Poster Studio →
              </Link>
            </div>

            {/* Container 2: Resume Builder */}
            <div
              className="card"
              style={{
                padding: 32,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: 360,
                flex: isMobile ? '0 0 100%' : '0 0 calc(50% - 12px)',
                opacity: activeIndex === 1 ? 1 : 0.45,
                filter: activeIndex === 1 ? 'none' : 'blur(2.5px)',
                transform: activeIndex === 1 ? 'scale(1.025)' : 'scale(0.975)',
                borderColor: activeIndex === 1 ? 'var(--brand-primary)' : 'var(--brand-surface-border)',
                boxShadow: activeIndex === 1 ? 'var(--shadow-lg), 0 0 0 1px var(--brand-primary)' : 'var(--shadow-sm)',
                transition: 'all 0.6s cubic-bezier(0.25, 1, 0.5, 1)',
                willChange: 'transform, filter, opacity',
              }}
            >
              <div>
                <span className="badge inline-flex" style={{ backgroundColor: `${brand.colors.primary}15`, color: brand.colors.primary, border: `1px solid ${brand.colors.primary}30`, marginBottom: '14px' }}>
                  GEMINI AI SCANNERS
                </span>
                <h3 style={{ fontFamily: brand.typography.headingFont, fontSize: 22, fontWeight: 700, margin: '0 0 10px', color: 'var(--brand-text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FileText size={22} style={{ color: brand.colors.primary }} /> ATS Resume Builder
                </h3>
                <p style={{ fontSize: 13.5, color: 'var(--brand-text-secondary)', lineHeight: 1.6, marginBottom: 20 }}>
                  Build print-ready portfolio resumes, upload custom device avatars, and leverage Gemini AI to optimize text for high scoring keyword density.
                </p>
              </div>

              {/* Mock View */}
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

              <Link href={user ? "/dashboard/resumes" : "/login"} className="btn-primary" style={{ textDecoration: 'none', textAlign: 'center', fontSize: 13 }}>
                Open Resume Builder →
              </Link>
            </div>

            {/* Container 3: AI Image Studio */}
            <div
              className="card"
              style={{
                padding: 32,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: 360,
                flex: isMobile ? '0 0 100%' : '0 0 calc(50% - 12px)',
                opacity: activeIndex === 2 ? 1 : 0.45,
                filter: activeIndex === 2 ? 'none' : 'blur(2.5px)',
                transform: activeIndex === 2 ? 'scale(1.025)' : 'scale(0.975)',
                borderColor: activeIndex === 2 ? 'var(--brand-primary)' : 'var(--brand-surface-border)',
                boxShadow: activeIndex === 2 ? 'var(--shadow-lg), 0 0 0 1px var(--brand-primary)' : 'var(--shadow-sm)',
                transition: 'all 0.6s cubic-bezier(0.25, 1, 0.5, 1)',
                willChange: 'transform, filter, opacity',
              }}
            >
              <div>
                <span className="badge inline-flex" style={{ backgroundColor: `${brand.colors.primary}15`, color: brand.colors.primary, border: `1px solid ${brand.colors.primary}30`, marginBottom: '14px' }}>
                  IMAGEN 3 / GEMINI
                </span>
                <h3 style={{ fontFamily: brand.typography.headingFont, fontSize: 22, fontWeight: 700, margin: '0 0 10px', color: 'var(--brand-text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Sparkles size={22} style={{ color: brand.colors.primary }} /> AI Image Creation Studio
                </h3>
                <p style={{ fontSize: 13.5, color: 'var(--brand-text-secondary)', lineHeight: 1.6, marginBottom: 20 }}>
                  Synthesize high-resolution artwork, upload custom pictures, upscale frames, or apply AI-based subject transparency extraction.
                </p>
              </div>

              {/* Mock View */}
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

              <Link href={user ? "/dashboard/image-studio" : "/login"} className="btn-primary" style={{ textDecoration: 'none', textAlign: 'center', fontSize: 13 }}>
                Open AI Image Studio →
              </Link>
            </div>

            {/* Container 4: Social Studio */}
            <div
              className="card"
              style={{
                padding: 32,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: 360,
                flex: isMobile ? '0 0 100%' : '0 0 calc(50% - 12px)',
                opacity: activeIndex === 3 ? 1 : 0.45,
                filter: activeIndex === 3 ? 'none' : 'blur(2.5px)',
                transform: activeIndex === 3 ? 'scale(1.025)' : 'scale(0.975)',
                borderColor: activeIndex === 3 ? 'var(--brand-primary)' : 'var(--brand-surface-border)',
                boxShadow: activeIndex === 3 ? 'var(--shadow-lg), 0 0 0 1px var(--brand-primary)' : 'var(--shadow-sm)',
                transition: 'all 0.6s cubic-bezier(0.25, 1, 0.5, 1)',
                willChange: 'transform, filter, opacity',
              }}
            >
              <div>
                <span className="badge inline-flex" style={{ backgroundColor: `${brand.colors.primary}15`, color: brand.colors.primary, border: `1px solid ${brand.colors.primary}30`, marginBottom: '14px' }}>
                  VIDEO TIMELINE & PROMOS
                </span>
                <h3 style={{ fontFamily: brand.typography.headingFont, fontSize: 22, fontWeight: 700, margin: '0 0 10px', color: 'var(--brand-text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MonitorPlay size={22} style={{ color: brand.colors.primary }} /> Social & Video Studio
                </h3>
                <p style={{ fontSize: 13.5, color: 'var(--brand-text-secondary)', lineHeight: 1.6, marginBottom: 20 }}>
                  Generate square social posters and program 15-second vertical video promo reels with automated timeline segment transitions.
                </p>
              </div>

              {/* Mock View */}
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

              <Link href={user ? "/dashboard/social-studio" : "/login"} className="btn-primary" style={{ textDecoration: 'none', textAlign: 'center', fontSize: 13 }}>
                Open Social & Video Studio →
              </Link>
            </div>
          </div>
        </div>

        {/* Pagination Dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
          {[0, 1, 2, 3].map((idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              style={{
                width: idx === activeIndex ? 24 : 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: idx === activeIndex ? 'var(--brand-primary)' : 'var(--brand-surface-border)',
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
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px 80px' }}>
        <div
          className="card"
          style={{ padding: '56px 64px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'center' }}
        >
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
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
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
      </section>

      {/* ── CTA ── */}
      <section
        style={{
          maxWidth: 1200, margin: '0 auto', padding: '0 32px 96px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            padding: '72px 32px',
            borderRadius: 24,
            background: `linear-gradient(135deg, ${brand.colors.backgroundDeep} 0%, ${brand.colors.surface} 100%)`,
            border: '1px solid var(--brand-surface-border)',
          }}
        >
          <h2
            style={{
              fontFamily: brand.typography.headingFont,
              fontSize: 'clamp(32px, 4vw, 52px)',
              fontWeight: 600,
              color: 'var(--brand-text-primary)',
              letterSpacing: '-0.025em',
              marginBottom: 16,
            }}
          >
            Ready to{' '}
            <em style={{ fontStyle: 'italic', color: brand.colors.primary }}>
              generate?
            </em>
          </h2>
          <p style={{ color: 'var(--brand-text-secondary)', fontFamily: brand.typography.bodyFont, fontSize: 16, marginBottom: 32 }}>
            Your first <TypewriterEffect brandPrimary={brand.colors.primary} /> in under 60 seconds.
          </p>
          <Link
            href={user ? "/dashboard/posters" : "/login"}
            id="bottom-cta-launch"
            className="btn-primary"
            style={{ textDecoration: 'none', padding: '14px 36px', fontSize: 15, display: 'inline-flex' }}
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
          padding: '64px 32px 32px',
          fontFamily: brand.typography.bodyFont,
        }}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          {/* Top Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 40,
              marginBottom: 48,
            }}
          >
            {/* Column 1: Brand & Description */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 28, height: 28, borderRadius: 6,
                    background: brand.colors.primary,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, color: '#FDF8F4',
                  }}
                >
                  ✦
                </div>
                <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--brand-text-primary)', letterSpacing: '-0.02em' }}>
                  EdSphere
                </span>
              </div>
              <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--brand-text-secondary)', margin: 0 }}>
                Next-generation asset automation platform. Streamline credentials, design high-impact professional portfolios, and automate your creative growth loops.
              </p>
            </div>

            {/* Column 2: Address & Office */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--brand-text-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
                Headquarters
              </h4>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <MapPin size={16} style={{ color: brand.colors.primary, marginTop: 3, flexShrink: 0 }} />
                <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--brand-text-secondary)', margin: 0 }}>
                  Innov8 Mantri, 5th Floor<br />
                  Bellandur ORR, Bengaluru<br />
                  Karnataka 560103, India
                </p>
              </div>
            </div>

            {/* Column 3: Contact Channels */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--brand-text-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
                Contact Us
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13, color: 'var(--brand-text-secondary)' }}>
                <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Mail size={14} style={{ color: brand.colors.primary, flexShrink: 0 }} />
                  <span>
                    <strong>Email:</strong>{' '}
                    <a href="mailto:hello@edsphere.edu" style={{ color: brand.colors.primary, textDecoration: 'none' }}>
                      hello@edsphere.edu
                    </a>
                  </span>
                </p>
                <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Phone size={14} style={{ color: brand.colors.primary, flexShrink: 0 }} />
                  <span>
                    <strong>Phone:</strong>{' '}
                    <a href="tel:+918045678900" style={{ color: 'inherit', textDecoration: 'none' }}>
                      +91 (80) 4567-8900
                    </a>
                  </span>
                </p>
                <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Clock size={14} style={{ color: brand.colors.primary, flexShrink: 0 }} />
                  <span>
                    <strong>Hours:</strong> 9 AM - 6 PM IST
                  </span>
                </p>
              </div>
            </div>

            {/* Column 4: Connect / Social */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--brand-text-primary)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
                Follow Us
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
                <a
                  href="https://www.linkedin.com/company/theedmentor/posts/?feedView=all"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--brand-text-secondary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color: brand.colors.primary }}>
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                    <rect x="2" y="9" width="4" height="12"/>
                    <circle cx="4" cy="4" r="2"/>
                  </svg>
                  <span>LinkedIn Profile</span>
                </a>
                <a
                  href="https://twitter.com/edsphere"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--brand-text-secondary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color: brand.colors.primary }}>
                    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/>
                  </svg>
                  <span>Twitter (X)</span>
                </a>
                <a
                  href="https://www.instagram.com/theedmentor/"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--brand-text-secondary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color: brand.colors.primary }}>
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                  </svg>
                  <span>Instagram</span>
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div
            style={{
              borderTop: '1px solid var(--brand-surface-border)',
              paddingTop: 24,
              display: 'flex',
              flexDirection: isMobile ? 'column' : 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <p style={{ fontSize: 12.5, color: 'var(--brand-text-muted)', margin: 0 }}>
              © 2026 EdSphere Automation Suite · All rights reserved.
            </p>
            <p style={{ fontSize: 12.5, color: 'var(--brand-text-muted)', fontFamily: brand.typography.monoFont, margin: 0 }}>
              Platform: <span style={{ color: 'var(--brand-primary)' }}>EdSphere Creative Suite v1.0</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
