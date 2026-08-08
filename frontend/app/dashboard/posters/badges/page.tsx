'use client';

import React, { useState, useRef, useCallback } from 'react';
import { useBrand } from '@/context/BrandContext';
import BadgeCanvas, { BadgeData, BadgeShape, BadgeRank, BadgeCanvasRef } from '@/components/posters/BadgeCanvas';
import { Download, Upload, Shield, Award, Star, CheckCircle, Zap, Cpu, Sparkles, GraduationCap, Flame, Code, ShieldCheck, Hexagon, Gem, Circle, Octagon, BookMarked, Loader2, Edit3, Palette } from 'lucide-react';
import AssetLibrary, { saveToLibrary } from '@/components/shared/AssetLibrary';

const SHAPE_OPTIONS: { id: BadgeShape; label: string; icon: React.ReactNode }[] = [
  { id: 'hexagon', label: 'Hexagon', icon: <Hexagon size={16} /> },
  { id: 'shield', label: 'Shield', icon: <Shield size={16} /> },
  { id: 'ribbon', label: 'Crest', icon: <Award size={16} /> },
  { id: 'starburst', label: 'Starburst', icon: <Star size={16} /> },
  { id: 'diamond', label: 'Diamond', icon: <Gem size={16} /> },
  { id: 'circle', label: 'Circle', icon: <Circle size={16} /> },
  { id: 'octagon', label: 'Octagon', icon: <Octagon size={16} /> },
];

const RANK_OPTIONS: { id: BadgeRank; label: string; color: string }[] = [
  { id: 'gold', label: 'Gold', color: '#D4AF37' },
  { id: 'silver', label: 'Silver', color: '#C0C0C0' },
  { id: 'bronze', label: 'Bronze', color: '#CD7F32' },
  { id: 'platinum', label: 'Platinum', color: '#89CFF0' },
  { id: 'cyber', label: 'Cyber Emerald', color: '#10B981' },
];

const AVAILABLE_ICONS = [
  'Award', 'Shield', 'ShieldCheck', 'Star', 'CheckCircle', 
  'Zap', 'Cpu', 'Sparkles', 'GraduationCap', 'Flame', 'Code'
];

const TABS = [
  { key: 'form', label: 'Edit' },
  { key: 'style', label: 'Style' },
  { key: 'library', label: 'Library' },
];

export default function BadgesStudioPage() {
  const { brand } = useBrand();
  const badgeRef = useRef<BadgeCanvasRef>(null);

  const [activeTab, setActiveTab] = useState<'form' | 'style' | 'library'>('form');
  const [leftPanelWidth, setLeftPanelWidth] = useState(320);
  const [isSavingToLib, setIsSavingToLib] = useState(false);
  const [libSaveMsg, setLibSaveMsg] = useState<string | null>(null);

  const handleSaveToLibrary = async () => {
    setIsSavingToLib(true);
    const result = await saveToLibrary('badge', badgeData.title || 'Untitled Badge', badgeData);
    setLibSaveMsg(result.success ? '✓ Saved to Library!' : `Error: ${result.error}`);
    setIsSavingToLib(false);
    setTimeout(() => setLibSaveMsg(null), 3000);
  };

  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = leftPanelWidth;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const newWidth = Math.max(200, Math.min(600, startWidth + deltaX));
      setLeftPanelWidth(newWidth);
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [leftPanelWidth]);

  const [badgeData, setBadgeData] = useState<BadgeData>({
    title: 'AI & Web Architect',
    subtitle: 'VERIFIED DIGITAL CREDENTIAL',
    issuerName: brand.displayName,
    rankTitle: 'GOLD LEVEL',
    verificationCode: `EDS-${Math.floor(1000 + Math.random() * 9000)}-2026`,
    shape: 'hexagon',
    rank: 'gold',
    iconName: 'Award',
    logoUrl: '/logos/edmentor-logo.png',
  });

  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3500);
  };

  const updateField = <K extends keyof BadgeData>(key: K, value: BadgeData[K]) => {
    setBadgeData((prev) => ({ ...prev, [key]: value }));
  };

  // EXPORT TRANSPARENT PNG
  const handleExportPng = async () => {
    if (!badgeRef.current) return;
    try {
      const dataUrl = await badgeRef.current.exportPng();
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `badge_${badgeData.title.replace(/\s+/g, '_').toLowerCase()}.png`;
      a.click();
      showNotification('success', 'Badge image downloaded successfully!');
    } catch (e: any) {
      showNotification('error', 'Failed to export badge image.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      
      {/* ── TOP HEADER (Matching Certificate layout) ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 24px',
          backgroundColor: 'var(--brand-surface-elevated)',
          borderBottom: '1px solid var(--brand-surface-border)',
          flexShrink: 0,
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: brand.typography.headingFont,
              fontSize: 22,
              fontWeight: 600,
              color: 'var(--brand-text-primary)',
              letterSpacing: '-0.02em',
            }}
          >
            Badges
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Save to Library */}
          <button
            onClick={handleSaveToLibrary}
            disabled={isSavingToLib}
            title="Save to Library"
            style={{
              cursor: 'pointer',
              backgroundColor: 'var(--brand-surface-elevated)',
              border: '1px solid var(--brand-surface-border)',
              padding: '8px 12px',
              borderRadius: 8,
              color: 'var(--brand-text-secondary)',
              display: 'flex', alignItems: 'center', gap: 6,
              fontSize: 12, fontWeight: 600,
              transition: 'all 0.2s ease',
            }}
          >
            {isSavingToLib ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <BookMarked size={14} />}
            {libSaveMsg || 'Save'}
          </button>

          {/* Download Image Icon Symbol */}
          <button
            id="badge-export-btn"
            onClick={handleExportPng}
            title="Download Image"
            style={{
              cursor: 'pointer',
              backgroundColor: brand.colors.primary,
              border: `1px solid ${brand.colors.primaryDark}`,
              padding: '8px 10px',
              borderRadius: 8,
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s ease',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <Download size={18} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* ── MAIN BODY (Left Controls + Center Canvas) ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        
        {/* Left Control Panel */}
        <aside
          style={{
            width: leftPanelWidth,
            backgroundColor: 'var(--brand-surface-elevated)',
            borderRight: '1px solid var(--brand-surface-border)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            flexShrink: 0,
          }}
        >
          {/* Tabs */}
          <div
            style={{
              display: 'flex',
              padding: '6px 8px',
              gap: 4,
              borderBottom: '1px solid var(--brand-surface-border)',
              backgroundColor: 'var(--brand-background)',
            }}
          >
            {[
              { key: 'form', label: 'Edit', icon: <Edit3 size={16} /> },
              { key: 'style', label: 'Style', icon: <Palette size={16} /> },
              { key: 'library', label: 'Library', icon: <BookMarked size={16} /> },
            ].map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  title={tab.label}
                  style={{
                    flex: 1,
                    padding: '8px 4px',
                    border: 'none',
                    cursor: 'pointer',
                    borderRadius: 8,
                    backgroundColor: active ? 'var(--brand-surface-elevated)' : 'transparent',
                    color: active ? brand.colors.primaryDark : 'var(--brand-text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                >
                  {tab.icon}
                </button>
              );
            })}
          </div>

          {/* Content Body */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>

            {/* FORM TAB */}
            {activeTab === 'form' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  
                  <div>
                    <label className="label">Badge Skill Title</label>
                    <input
                      type="text"
                      value={badgeData.title}
                      onChange={(e) => updateField('title', e.target.value)}
                      className="input-base"
                    />
                  </div>

                  <div>
                    <label className="label">Top Category Subtitle</label>
                    <input
                      type="text"
                      value={badgeData.subtitle}
                      onChange={(e) => updateField('subtitle', e.target.value)}
                      className="input-base"
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div>
                      <label className="label">Issuer Name</label>
                      <input
                        type="text"
                        value={badgeData.issuerName}
                        onChange={(e) => updateField('issuerName', e.target.value)}
                        className="input-base"
                      />
                    </div>

                    <div>
                      <label className="label">Rank Tag Text</label>
                      <input
                        type="text"
                        value={badgeData.rankTitle}
                        onChange={(e) => updateField('rankTitle', e.target.value)}
                        className="input-base"
                      />
                    </div>
                  </div>
                </div>

                {/* Center Emblem Section */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <p className="section-overline" style={{ fontSize: 10 }}>Center Emblem Icon</p>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                    {AVAILABLE_ICONS.map((icon) => (
                      <button
                        key={icon}
                        type="button"
                        onClick={() => {
                          updateField('iconName', icon);
                          updateField('logoUrl', undefined);
                        }}
                        style={{
                          padding: '8px',
                          borderRadius: 8,
                          border: `1px solid ${badgeData.iconName === icon && !badgeData.logoUrl ? brand.colors.primary : 'var(--brand-surface-border)'}`,
                          backgroundColor: badgeData.iconName === icon && !badgeData.logoUrl ? `${brand.colors.primary}18` : 'transparent',
                          color: 'var(--brand-text-primary)',
                          cursor: 'pointer',
                          fontSize: 11,
                        }}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>

                  {/* Logo Presets */}
                  <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                    {[
                      { label: 'EdMentor', url: '/logos/edmentor-logo.png' },
                      { label: 'Favicon', url: '/logos/favicon.png' },
                      { label: 'EdSphere', url: '/logos/edsphere-logo.png' },
                    ].map((logo) => (
                      <button
                        key={logo.label}
                        type="button"
                        onClick={() => updateField('logoUrl', logo.url)}
                        style={{
                          flex: 1,
                          padding: '6px',
                          borderRadius: 6,
                          fontSize: 10,
                          fontWeight: 600,
                          border: `1px solid ${badgeData.logoUrl === logo.url ? brand.colors.primary : 'var(--brand-surface-border)'}`,
                          backgroundColor: badgeData.logoUrl === logo.url ? `${brand.colors.primary}18` : 'transparent',
                          color: 'var(--brand-text-primary)',
                          cursor: 'pointer',
                        }}
                      >
                        {logo.label}
                      </button>
                    ))}
                  </div>

                  {/* Custom Upload Button */}
                  <label
                    htmlFor="badge-logo-file"
                    className="btn-secondary"
                    style={{
                      marginTop: 4,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      padding: '8px 12px',
                      fontSize: 11.5,
                      cursor: 'pointer',
                      width: '100%',
                    }}
                  >
                    <Upload size={14} /> Upload Custom Emblem Image
                  </label>
                  <input
                    id="badge-logo-file"
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (evt) => {
                          if (evt.target?.result) {
                            updateField('logoUrl', evt.target.result as string);
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </div>
              </div>
            )}

            {/* STYLE TAB */}
            {activeTab === 'style' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {/* Silhouette Shape */}
                <div>
                  <label className="label">Badge Silhouette Shape</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginTop: 6 }}>
                    {SHAPE_OPTIONS.map((shape) => (
                      <button
                        key={shape.id}
                        type="button"
                        onClick={() => updateField('shape', shape.id)}
                        style={{
                          padding: '10px 8px',
                          borderRadius: 8,
                          fontSize: 11,
                          fontWeight: 600,
                          border: `1px solid ${badgeData.shape === shape.id ? brand.colors.primary : 'var(--brand-surface-border)'}`,
                          backgroundColor: badgeData.shape === shape.id ? `${brand.colors.primary}18` : 'transparent',
                          color: badgeData.shape === shape.id ? brand.colors.primaryDark : 'var(--brand-text-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          cursor: 'pointer',
                          transition: 'all 0.18s ease',
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{shape.icon}</span>
                        <span>{shape.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Rank Theme */}
                <div>
                  <label className="label">Metallic Rank Theme</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
                    {RANK_OPTIONS.map((rank) => (
                      <button
                        key={rank.id}
                        type="button"
                        onClick={() => updateField('rank', rank.id)}
                        style={{
                          padding: '9px 12px',
                          borderRadius: 8,
                          fontSize: 12,
                          fontWeight: 700,
                          border: `1px solid ${badgeData.rank === rank.id ? rank.color : 'var(--brand-surface-border)'}`,
                          backgroundColor: badgeData.rank === rank.id ? `${rank.color}22` : 'transparent',
                          color: badgeData.rank === rank.id ? rank.color : 'var(--brand-text-secondary)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: rank.color }} />
                        <span>{rank.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* LIBRARY TAB */}
            {activeTab === 'library' && (
              <AssetLibrary
                assetType="badge"
                emptyLabel="Save your first badge to see it here."
                onLoad={(asset) => {
                  setBadgeData(asset.payload);
                  setActiveTab('form');
                }}
                renderThumbnail={(asset) => (
                  <div style={{
                    width: '100%', height: '100%',
                    background: `linear-gradient(135deg, #D4AF3722, #D4AF3755)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 18,
                  }}>
                    <Award size={22} color="#D4AF37" />
                  </div>
                )}
              />
            )}
          </div>
        </aside>

        {/* Resize Handle */}
        <div
          onMouseDown={startResizing}
          className="resize-handle"
          title="Drag to resize sidebar"
          style={{
            width: 4,
            cursor: 'col-resize',
            backgroundColor: 'transparent',
            zIndex: 10,
            transition: 'background-color 0.2s',
          }}
        />

        {/* Center Canvas Area */}
        <section className="canvas-grid-pattern" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflowY: 'auto', padding: 40 }}>
          <BadgeCanvas ref={badgeRef} data={badgeData} scale={1} />
        </section>
      </div>

      {/* Toast Notification */}
      {notification && (
        <div
          style={{
            position: 'fixed',
            bottom: 32,
            right: 32,
            backgroundColor: notification.type === 'success' ? '#10b981' : '#ef4444',
            color: '#fff',
            padding: '12px 24px',
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 600,
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
            zIndex: 1000,
          }}
        >
          {notification.message}
        </div>
      )}
    </div>
  );
}
