import React from 'react';
import type { SlideItem } from '@/services/slideService';
import { Quote, TrendingUp, Sparkles, FileText, Layers, CheckCircle2 } from 'lucide-react';

interface SlideCardProps {
  slide: SlideItem;
  index: number;
  theme: { bg: string; accent: string; font: string; text: string };
  onUpdate: (updatedSlide: SlideItem) => void;
}

export default function SlideCard({ slide, index, theme, onUpdate }: SlideCardProps) {
  
  const handleTitleChange = (e: React.FormEvent<HTMLElement>) => {
    onUpdate({ ...slide, title: e.currentTarget.innerText });
  };

  const handleSubtitleChange = (e: React.FormEvent<HTMLElement>) => {
    onUpdate({ ...slide, subtitle: e.currentTarget.innerText });
  };

  const handleBulletChange = (bulletIndex: number, e: React.FormEvent<HTMLElement>) => {
    if (!slide.bullets) return;
    const newBullets = [...slide.bullets];
    newBullets[bulletIndex] = e.currentTarget.innerText;
    onUpdate({ ...slide, bullets: newBullets });
  };

  const handleStatValueChange = (e: React.FormEvent<HTMLElement>) => {
    onUpdate({ ...slide, statValue: e.currentTarget.innerText });
  };

  const handleStatLabelChange = (e: React.FormEvent<HTMLElement>) => {
    onUpdate({ ...slide, statLabel: e.currentTarget.innerText });
  };

  const handleQuoteAuthorChange = (e: React.FormEvent<HTMLElement>) => {
    onUpdate({ ...slide, quoteAuthor: e.currentTarget.innerText });
  };

  const tagText = slide.categoryTag || (
    slide.type === 'title' ? 'EXECUTIVE SUMMARY' :
    slide.type === 'stat' ? 'DATA INSIGHT' :
    slide.type === 'quote' ? 'KEY INSIGHT' :
    slide.type === 'closing' ? 'WRAP-UP' : 'TAKEAWAY'
  );

  return (
    <div 
      className="slide-card"
      style={{
        aspectRatio: '16/9',
        backgroundColor: theme.bg,
        color: theme.text,
        fontFamily: theme.font,
        borderRadius: 16,
        padding: '36px 48px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        boxShadow: '0 20px 40px rgba(0,0,0,0.25), 0 0 0 1px rgba(255,255,255,0.08)',
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.12)',
        boxSizing: 'border-box'
      }}
    >
      {/* ── Background Decorative Layer: Radial Glow & Dot Grid ── */}
      <div 
        style={{
          position: 'absolute',
          top: -120,
          right: -120,
          width: 420,
          height: 420,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${theme.accent}33 0%, transparent 70%)`,
          pointerEvents: 'none',
          zIndex: 0,
        }} 
      />
      <div 
        style={{
          position: 'absolute',
          bottom: -100,
          left: -100,
          width: 350,
          height: 350,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${theme.accent}1A 0%, transparent 70%)`,
          pointerEvents: 'none',
          zIndex: 0,
        }} 
      />
      
      {/* Top Accent Gradient Line */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: 5,
        background: `linear-gradient(90deg, ${theme.accent} 0%, ${theme.accent}88 60%, transparent 100%)`,
        zIndex: 2,
      }} />

      {/* ── HEADER BAR: Category Tag & Slide Index ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10, width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span 
            style={{
              padding: '4px 12px',
              borderRadius: 20,
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.08em',
              backgroundColor: `${theme.accent}22`,
              color: theme.accent,
              border: `1px solid ${theme.accent}44`,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              textTransform: 'uppercase'
            }}
          >
            <Sparkles size={12} /> {tagText}
          </span>
        </div>

        <div style={{ 
          fontSize: 12, 
          fontWeight: 700, 
          letterSpacing: '0.05em', 
          opacity: 0.5,
          fontFamily: 'monospace',
          backgroundColor: 'rgba(255,255,255,0.06)',
          padding: '3px 10px',
          borderRadius: 12
        }}>
          SLIDE {String(index + 1).padStart(2, '0')}
        </div>
      </div>

      {/* ── MAIN BODY CONTENT AREA ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', margin: '20px 0', zIndex: 10 }}>

        {/* TITLE / COVER SLIDE */}
        {(slide.type === 'title' || slide.type === 'closing') && (
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <h1 
              contentEditable
              suppressContentEditableWarning
              onBlur={handleTitleChange}
              style={{
                fontSize: 44,
                fontWeight: 800,
                lineHeight: 1.15,
                margin: 0,
                outline: 'none',
                color: theme.accent,
                letterSpacing: '-0.02em',
                maxWidth: '90%'
              }}
            >
              {slide.title}
            </h1>

            <div style={{ width: 80, height: 3, backgroundColor: theme.accent, borderRadius: 2, opacity: 0.6 }} />

            {slide.subtitle && (
              <p
                contentEditable
                suppressContentEditableWarning
                onBlur={handleSubtitleChange}
                style={{
                  fontSize: 20,
                  lineHeight: 1.5,
                  opacity: 0.85,
                  margin: 0,
                  maxWidth: '80%',
                  outline: 'none',
                  fontWeight: 400
                }}
              >
                {slide.subtitle}
              </p>
            )}
          </div>
        )}

        {/* CONTENT TAKEAWAYS SLIDE */}
        {slide.type === 'content' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <h2 
              contentEditable
              suppressContentEditableWarning
              onBlur={handleTitleChange}
              style={{
                fontSize: 28,
                fontWeight: 800,
                margin: 0,
                outline: 'none',
                color: theme.accent,
                letterSpacing: '-0.01em'
              }}
            >
              {slide.title}
            </h2>

            {slide.bullets && slide.bullets.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: slide.bullets.length > 3 ? 'repeat(2, 1fr)' : '1fr', gap: 12, width: '100%' }}>
                {slide.bullets.map((bullet, i) => (
                  <div 
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 12,
                      padding: '12px 16px',
                      borderRadius: 10,
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <span 
                      style={{ 
                        fontSize: 11, 
                        fontWeight: 800, 
                        color: theme.accent, 
                        backgroundColor: `${theme.accent}20`,
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        marginTop: 2
                      }}
                    >
                      {i + 1}
                    </span>
                    <div
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={(e) => handleBulletChange(i, e)}
                      style={{
                        fontSize: 16,
                        lineHeight: 1.5,
                        outline: 'none',
                        opacity: 0.92,
                        flex: 1,
                      }}
                    >
                      {bullet}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* METRIC / STAT SLIDE */}
        {slide.type === 'stat' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 32, alignItems: 'center' }}>
            {/* Left Box: Huge Metric Display */}
            <div 
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '28px 20px',
                borderRadius: 16,
                backgroundColor: `${theme.accent}15`,
                border: `1.5px solid ${theme.accent}44`,
                boxShadow: `0 0 30px ${theme.accent}20`,
                textAlign: 'center'
              }}
            >
              <TrendingUp size={28} style={{ color: theme.accent, marginBottom: 8 }} />
              <div
                contentEditable
                suppressContentEditableWarning
                onBlur={handleStatValueChange}
                style={{
                  fontSize: 56,
                  fontWeight: 900,
                  color: theme.accent,
                  lineHeight: 1,
                  letterSpacing: '-0.03em',
                  outline: 'none'
                }}
              >
                {slide.statValue || '+85%'}
              </div>
              <div
                contentEditable
                suppressContentEditableWarning
                onBlur={handleStatLabelChange}
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  opacity: 0.8,
                  marginTop: 10,
                  outline: 'none'
                }}
              >
                {slide.statLabel || 'Performance Increase'}
              </div>
            </div>

            {/* Right Box: Title & Subtitle Context */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 
                contentEditable
                suppressContentEditableWarning
                onBlur={handleTitleChange}
                style={{
                  fontSize: 28,
                  fontWeight: 800,
                  margin: 0,
                  outline: 'none',
                  color: theme.text,
                }}
              >
                {slide.title}
              </h2>
              {slide.subtitle && (
                <p
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={handleSubtitleChange}
                  style={{
                    fontSize: 16,
                    lineHeight: 1.6,
                    opacity: 0.85,
                    margin: 0,
                    outline: 'none'
                  }}
                >
                  {slide.subtitle}
                </p>
              )}
            </div>
          </div>
        )}

        {/* QUOTE / CORE INSIGHT SLIDE */}
        {slide.type === 'quote' && (
          <div style={{ position: 'relative', padding: '24px 32px', borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <Quote size={48} style={{ position: 'absolute', top: 16, left: 16, opacity: 0.15, color: theme.accent }} />
            
            <h2 
              contentEditable
              suppressContentEditableWarning
              onBlur={handleTitleChange}
              style={{
                fontSize: 22,
                fontWeight: 700,
                margin: '0 0 14px 0',
                outline: 'none',
                color: theme.accent,
              }}
            >
              {slide.title}
            </h2>

            <p
              contentEditable
              suppressContentEditableWarning
              onBlur={handleSubtitleChange}
              style={{
                fontSize: 20,
                fontStyle: 'italic',
                lineHeight: 1.6,
                opacity: 0.95,
                margin: '0 0 16px 0',
                outline: 'none'
              }}
            >
              "{slide.subtitle || slide.title}"
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 24, height: 2, backgroundColor: theme.accent }} />
              <span
                contentEditable
                suppressContentEditableWarning
                onBlur={handleQuoteAuthorChange}
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  opacity: 0.75,
                  letterSpacing: '0.04em',
                  outline: 'none'
                }}
              >
                {slide.quoteAuthor || 'EdSphere Core Finding'}
              </span>
            </div>
          </div>
        )}

      </div>

      {/* ── FOOTER BAR: Speaker Notes & Source Citation ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 12, zIndex: 10 }}>
        <div style={{ fontSize: 11, opacity: 0.6, display: 'flex', alignItems: 'center', gap: 6 }}>
          <Layers size={13} style={{ color: theme.accent }} />
          <span>EdSphere Data Synthesis</span>
        </div>

        {slide.speakerNotes && (
          <div style={{
            fontSize: 11,
            color: theme.accent,
            opacity: 0.85,
            maxWidth: '60%',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}>
            <strong>Notes:</strong> {slide.speakerNotes}
          </div>
        )}
      </div>
    </div>
  );
}
