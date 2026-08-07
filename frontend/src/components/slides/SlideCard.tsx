import React, { useRef } from 'react';
import type { SlideItem } from '@/services/slideService';

interface SlideCardProps {
  slide: SlideItem;
  index: number;
  theme: { bg: string; accent: string; font: string; text: string };
  onUpdate: (updatedSlide: SlideItem) => void;
}

export default function SlideCard({ slide, index, theme, onUpdate }: SlideCardProps) {
  
  const handleTitleChange = (e: React.FormEvent<HTMLHeadingElement>) => {
    onUpdate({ ...slide, title: e.currentTarget.innerText });
  };

  const handleSubtitleChange = (e: React.FormEvent<HTMLParagraphElement>) => {
    onUpdate({ ...slide, subtitle: e.currentTarget.innerText });
  };

  const handleBulletChange = (bulletIndex: number, e: React.FormEvent<HTMLLIElement>) => {
    if (!slide.bullets) return;
    const newBullets = [...slide.bullets];
    newBullets[bulletIndex] = e.currentTarget.innerText;
    onUpdate({ ...slide, bullets: newBullets });
  };

  return (
    <div 
      className="slide-card"
      style={{
        aspectRatio: '16/9',
        backgroundColor: theme.bg,
        color: theme.text,
        fontFamily: theme.font,
        borderRadius: 12,
        padding: '32px 40px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: slide.type === 'title' || slide.type === 'closing' ? 'center' : 'flex-start',
        position: 'relative',
        boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.1)'
      }}
    >
      {/* Decorative accent element */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: 6,
        backgroundColor: theme.accent
      }} />

      <div style={{
        position: 'absolute',
        bottom: 16,
        right: 24,
        fontSize: 12,
        opacity: 0.5,
      }}>
        {index + 1}
      </div>

      <h2 
        contentEditable
        suppressContentEditableWarning
        onBlur={handleTitleChange}
        style={{
          fontSize: slide.type === 'title' || slide.type === 'closing' ? 42 : 28,
          fontWeight: 800,
          margin: slide.type === 'content' ? '0 0 24px 0' : '0 0 16px 0',
          outline: 'none',
          color: slide.type === 'title' || slide.type === 'closing' ? theme.accent : theme.text
        }}
      >
        {slide.title}
      </h2>

      {(slide.type === 'title' || slide.type === 'closing') && slide.subtitle && (
        <p
          contentEditable
          suppressContentEditableWarning
          onBlur={handleSubtitleChange}
          style={{
            fontSize: 20,
            opacity: 0.8,
            margin: 0,
            outline: 'none'
          }}
        >
          {slide.subtitle}
        </p>
      )}

      {slide.type === 'content' && slide.bullets && (
        <ul style={{ margin: 0, paddingLeft: 24, display: 'flex', flexDirection: 'column', gap: 16, flex: 1 }}>
          {slide.bullets.map((bullet, i) => (
            <li 
              key={i}
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => handleBulletChange(i, e)}
              style={{
                fontSize: 18,
                lineHeight: 1.5,
                outline: 'none',
                opacity: 0.9,
              }}
            >
              {bullet}
            </li>
          ))}
        </ul>
      )}

      {slide.speakerNotes && (
        <div style={{
          position: 'absolute',
          bottom: 16,
          left: 24,
          fontSize: 10,
          color: theme.accent,
          maxWidth: '80%',
          opacity: 0.8
        }}>
          <strong>Notes:</strong> {slide.speakerNotes}
        </div>
      )}
    </div>
  );
}
