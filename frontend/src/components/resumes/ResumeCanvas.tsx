'use client';

import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { useBrand } from '@/context/BrandContext';

// ──────────────────────────────────────────────────────────────
//  Types
// ──────────────────────────────────────────────────────────────
export interface ResumeData {
  // Personal
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website?: string;
  linkedIn?: string;
  github?: string;
  summary: string;
  photoUrl?: string;

  // Sections
  experience: WorkExperience[];
  education: Education[];
  skills: SkillGroup[];
  certifications: Certification[];
  projects?: Project[];
}

export interface WorkExperience {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string; // 'Present' for current
  location: string;
  bullets: string[];
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  gpa?: string;
  honors?: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  skills: string[];
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialId?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  url?: string;
}

export interface ResumeCanvasRef {
  getElement: () => HTMLDivElement | null;
  exportPdf: () => Promise<void>;
}

// ──────────────────────────────────────────────────────────────
//  A4 Dimensions (96 DPI screen pixels)
// ──────────────────────────────────────────────────────────────
const A4_WIDTH_PX = 794;   // 210mm at 96 DPI
const A4_HEIGHT_PX = 1123; // 297mm at 96 DPI
const DISPLAY_SCALE = 0.72;

// ──────────────────────────────────────────────────────────────
//  Section Header (Used for Classic Split)
// ──────────────────────────────────────────────────────────────
function SectionHeader({ title, accentColor }: { title: string; accentColor: string }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
        <div
          style={{
            width: 4,
            height: 18,
            borderRadius: 2,
            background: accentColor,
            flexShrink: 0,
          }}
        />
        <h2
          style={{
            fontSize: 11,
            fontWeight: 'var(--brand-heading-weight)' as any,
            letterSpacing: 'var(--brand-heading-tracking)',
            textTransform: 'var(--brand-heading-transform)' as any,
            color: accentColor,
            margin: 0,
            fontFamily: 'var(--brand-heading-font)',
          }}
        >
          {title}
        </h2>
      </div>
      <div
        style={{
          height: 1,
          background: `linear-gradient(90deg, ${accentColor}88 0%, transparent 80%)`,
          borderRadius: 1,
        }}
      />
    </div>
  );
}

// ──────────────────────────────────────────────────────────────
//  Resume Canvas
// ──────────────────────────────────────────────────────────────
const ResumeCanvas = forwardRef<ResumeCanvasRef, { data: ResumeData; templateId?: string; scale?: number }>(
  function ResumeCanvas({ data, templateId = 'classic-split', scale = 0.72 }, ref) {
    const { brand } = useBrand();
    const containerRef = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => ({
      getElement: () => containerRef.current,
      exportPdf: async () => {
        if (!containerRef.current) return;
        // Dynamic import to keep SSR safe
        const html2canvas = (await import('html2canvas')).default;
        const { jsPDF } = await import('jspdf');

        const canvas = await html2canvas(containerRef.current, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
        });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        pdf.addImage(imgData, 'PNG', 0, 0, 210, 297);
        pdf.save(`${data.fullName.replace(/\s+/g, '_')}_Resume.pdf`);
      },
    }));

    const accentColor = brand.colors.primary;
    const displayWidth = A4_WIDTH_PX * scale;
    const displayHeight = A4_HEIGHT_PX * scale;

    // Contact items mapping helper
    const contactItems = [
      { icon: '✉', val: data.email },
      { icon: '📞', val: data.phone },
      { icon: '📍', val: data.location },
      data.website && { icon: '🌐', val: data.website },
      data.linkedIn && { icon: 'in', val: data.linkedIn },
      data.github && { icon: '⌨', val: data.github },
    ].filter(Boolean) as Array<{ icon: string; val: string }>;

    // ──────────────────────────────────────────────────────────────
    //  TEMPLATE 1: Classic Split (Original)
    // ──────────────────────────────────────────────────────────────
    const renderClassicSplit = () => (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Header Band */}
        <div
          style={{
            background: `linear-gradient(135deg, ${accentColor} 0%, ${brand.colors.primaryDark} 100%)`,
            padding: '32px 40px 28px',
            display: 'flex',
            gap: 24,
            alignItems: 'flex-start',
            flexShrink: 0,
          }}
        >
          {data.photoUrl && (
            <img
              src={data.photoUrl}
              alt={data.fullName}
              style={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                border: '3px solid rgba(255,255,255,0.4)',
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />
          )}
          <div style={{ flex: 1 }}>
            <h1
              style={{
                fontSize: 26,
                fontWeight: 'var(--brand-heading-weight)' as any,
                fontFamily: 'var(--brand-heading-font)',
                letterSpacing: 'var(--brand-heading-tracking)',
                textTransform: 'var(--brand-heading-transform)' as any,
                color: '#fff',
                margin: '0 0 4px',
              }}
            >
              {data.fullName}
            </h1>
            <p
              style={{
                fontSize: 13,
                fontWeight: 500,
                fontFamily: 'var(--brand-body-font)',
                color: 'rgba(255,255,255,0.8)',
                margin: '0 0 12px',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              {data.title}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {contactItems.map((item, i) => (
                <span
                  key={i}
                  style={{
                    fontSize: 10,
                    color: 'rgba(255,255,255,0.75)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <span style={{ fontSize: 10 }}>{item.icon}</span>
                  {item.val}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Body */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Left Column */}
          <div
            style={{
              width: 220,
              flexShrink: 0,
              padding: '24px 20px',
              backgroundColor: '#f8f9fc',
              borderRight: '1px solid #e8ecf4',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            {data.summary && (
              <div>
                <SectionHeader title="Profile" accentColor={accentColor} />
                <p style={{ fontSize: 9.5, lineHeight: 1.6, color: '#444', margin: 0 }}>
                  {data.summary}
                </p>
              </div>
            )}

            {data.skills.length > 0 && (
              <div>
                <SectionHeader title="Skills" accentColor={accentColor} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {data.skills.map((group) => (
                    <div key={group.id}>
                      <p
                        style={{
                          fontSize: 9,
                          fontWeight: 700,
                          color: '#666',
                          margin: '0 0 4px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.08em',
                        }}
                      >
                        {group.category}
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {group.skills.map((skill, si) => (
                          <span
                            key={si}
                            style={{
                              fontSize: 8.5,
                              padding: '2px 7px',
                              borderRadius: 4,
                              backgroundColor: `${accentColor}18`,
                              color: accentColor,
                              fontWeight: 600,
                              border: `1px solid ${accentColor}33`,
                            }}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.education.length > 0 && (
              <div>
                <SectionHeader title="Education" accentColor={accentColor} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {data.education.map((edu) => (
                    <div key={edu.id}>
                      <p style={{ fontSize: 9.5, fontWeight: 700, color: '#222', margin: '0 0 1px' }}>
                        {edu.institution}
                      </p>
                      <p style={{ fontSize: 9, color: '#555', margin: '0 0 1px' }}>
                        {edu.degree} in {edu.field}
                      </p>
                      <p style={{ fontSize: 8.5, color: '#888', margin: 0 }}>
                        {edu.startDate} – {edu.endDate}
                        {edu.gpa && ` · GPA ${edu.gpa}`}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.certifications.length > 0 && (
              <div>
                <SectionHeader title="Certifications" accentColor={accentColor} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {data.certifications.map((cert) => (
                    <div key={cert.id}>
                      <p style={{ fontSize: 9.5, fontWeight: 600, color: '#222', margin: '0 0 1px' }}>
                        {cert.name}
                      </p>
                      <p style={{ fontSize: 8.5, color: '#777', margin: 0 }}>
                        {cert.issuer} · {cert.date}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div
            style={{
              flex: 1,
              padding: '24px 28px',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
              overflow: 'hidden',
            }}
          >
            {data.experience.length > 0 && (
              <div>
                <SectionHeader title="Professional Experience" accentColor={accentColor} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {data.experience.map((exp) => (
                    <div key={exp.id}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          marginBottom: 3,
                        }}
                      >
                        <div>
                          <p style={{ fontSize: 11, fontWeight: 700, color: '#1a1a2e', margin: '0 0 1px' }}>
                            {exp.role}
                          </p>
                          <p style={{ fontSize: 10, fontWeight: 500, color: accentColor, margin: 0 }}>
                            {exp.company} · {exp.location}
                          </p>
                        </div>
                        <p
                          style={{
                            fontSize: 8.5,
                            color: '#888',
                            whiteSpace: 'nowrap',
                            margin: 0,
                            paddingTop: 2,
                          }}
                        >
                          {exp.startDate} – {exp.endDate}
                        </p>
                      </div>
                      <ul style={{ margin: '4px 0 0 14px', padding: 0 }}>
                        {exp.bullets.map((bullet, bi) => (
                          <li
                            key={bi}
                            style={{
                              fontSize: 9.5,
                              lineHeight: 1.55,
                              color: '#444',
                              marginBottom: 2,
                            }}
                          >
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.projects && data.projects.length > 0 && (
              <div>
                <SectionHeader title="Projects" accentColor={accentColor} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {data.projects.map((proj) => (
                    <div key={proj.id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                        <p style={{ fontSize: 10, fontWeight: 700, color: '#1a1a2e', margin: 0 }}>
                          {proj.name}
                        </p>
                        {proj.url && (
                          <p style={{ fontSize: 8.5, color: accentColor, margin: 0 }}>{proj.url}</p>
                        )}
                      </div>
                      <p style={{ fontSize: 9, lineHeight: 1.5, color: '#555', margin: '0 0 4px' }}>
                        {proj.description}
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                        {proj.technologies.map((tech, ti) => (
                          <span
                            key={ti}
                            style={{
                              fontSize: 8,
                              padding: '1px 6px',
                              borderRadius: 3,
                              backgroundColor: '#f0f0f6',
                              color: '#555',
                              border: '1px solid #e0e0ef',
                            }}
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        {renderWatermarkFooter()}
      </div>
    );

    // ──────────────────────────────────────────────────────────────
    //  TEMPLATE 2: Minimal Clean
    // ──────────────────────────────────────────────────────────────
    const renderMinimalClean = () => (
      <div style={{ padding: '40px 48px', display: 'flex', flexDirection: 'column', height: '100%', gap: 16 }}>
        {/* Top Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', color: '#111', margin: '0 0 2px' }}>
              {data.fullName}
            </h1>
            <p style={{ fontSize: 12, fontWeight: 600, color: accentColor, letterSpacing: '0.1em', textTransform: 'uppercase', margin: 0 }}>
              {data.title}
            </p>
          </div>
          {data.photoUrl && (
            <img
              src={data.photoUrl}
              alt={data.fullName}
              style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', border: '1px solid #eee' }}
            />
          )}
        </div>

        <div style={{ height: 1, backgroundColor: '#e2e8f0' }} />

        {/* Contact info grid */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', fontSize: 9.5, color: '#555' }}>
          {contactItems.map((item, i) => (
            <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ color: accentColor, fontWeight: 700 }}>{item.icon}</span> {item.val}
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1, overflow: 'hidden', marginTop: 10 }}>
          {/* Summary */}
          {data.summary && (
            <div>
              <h3 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#111', borderBottom: `1px solid ${accentColor}33`, paddingBottom: 3, marginBottom: 6 }}>
                Profile Summary
              </h3>
              <p style={{ fontSize: 9.5, lineHeight: 1.5, color: '#444', margin: 0 }}>{data.summary}</p>
            </div>
          )}

          {/* Work Experience */}
          {data.experience.length > 0 && (
            <div>
              <h3 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#111', borderBottom: `1px solid ${accentColor}33`, paddingBottom: 3, marginBottom: 8 }}>
                Experience
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {data.experience.map((exp) => (
                  <div key={exp.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 10, color: '#222', marginBottom: 2 }}>
                      <span>{exp.role} <span style={{ fontWeight: 400, color: '#666' }}>at</span> {exp.company}</span>
                      <span style={{ fontSize: 9, fontWeight: 500, color: '#777' }}>{exp.startDate} – {exp.endDate}</span>
                    </div>
                    <ul style={{ margin: '2px 0 0 12px', padding: 0 }}>
                      {exp.bullets.map((bullet, bi) => (
                        <li key={bi} style={{ fontSize: 9, lineHeight: 1.45, color: '#444', marginBottom: 1 }}>
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom columns split */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 24, marginTop: 4 }}>
            {/* Left side: Projects */}
            <div>
              {data.projects && data.projects.length > 0 && (
                <div>
                  <h3 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#111', borderBottom: `1px solid ${accentColor}33`, paddingBottom: 3, marginBottom: 8 }}>
                    Projects
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {data.projects.map((proj) => (
                      <div key={proj.id}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9.5, fontWeight: 700, color: '#222' }}>
                          <span>{proj.name}</span>
                          {proj.url && <span style={{ fontSize: 8, color: accentColor }}>{proj.url}</span>}
                        </div>
                        <p style={{ fontSize: 8.5, color: '#555', margin: '2px 0 3px', lineHeight: 1.3 }}>{proj.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right side: Skills & Education */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {data.skills.length > 0 && (
                <div>
                  <h3 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#111', borderBottom: `1px solid ${accentColor}33`, paddingBottom: 3, marginBottom: 8 }}>
                    Skills
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {data.skills.slice(0, 3).map((group) => (
                      <div key={group.id} style={{ fontSize: 9 }}>
                        <span style={{ fontWeight: 700, color: '#555' }}>{group.category}: </span>
                        <span style={{ color: '#444' }}>{group.skills.join(', ')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {data.education.length > 0 && (
                <div>
                  <h3 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#111', borderBottom: `1px solid ${accentColor}33`, paddingBottom: 3, marginBottom: 8 }}>
                    Education
                  </h3>
                  {data.education.slice(0, 2).map((edu) => (
                    <div key={edu.id} style={{ fontSize: 9, marginBottom: 4 }}>
                      <p style={{ fontWeight: 700, margin: 0, color: '#222' }}>{edu.institution}</p>
                      <p style={{ margin: 0, color: '#555' }}>{edu.degree} · {edu.startDate}–{edu.endDate}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {renderWatermarkFooter(true)}
      </div>
    );

    // ──────────────────────────────────────────────────────────────
    //  TEMPLATE 3: Executive Serif
    // ──────────────────────────────────────────────────────────────
    const renderExecutiveSerif = () => (
      <div style={{ padding: '44px 52px', display: 'flex', flexDirection: 'column', height: '100%', fontFamily: 'Georgia, serif', color: '#2b2b2b' }}>
        {/* Centered Header */}
        <div style={{ textAlign: 'center', marginBottom: 14 }}>
          <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: '0.02em', color: '#111', margin: '0 0 4px', fontFamily: 'Georgia, serif' }}>
            {data.fullName}
          </h1>
          <p style={{ fontSize: 11, fontStyle: 'italic', color: '#555', letterSpacing: '0.05em', margin: '0 0 10px' }}>
            {data.title}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '4px 10px', fontSize: 9, color: '#666', fontFamily: 'var(--brand-body-font)' }}>
            {contactItems.map((item, i) => (
              <span key={i}>
                {i > 0 && <span style={{ margin: '0 6px', color: '#ccc' }}>•</span>}
                {item.val}
              </span>
            ))}
          </div>
        </div>

        {/* Double rule divider */}
        <div style={{ borderTop: '1.5px solid #333', borderBottom: '0.5px solid #333', height: 2, marginBottom: 16 }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1, overflow: 'hidden' }}>
          {/* Summary */}
          {data.summary && (
            <div style={{ textAlign: 'center', padding: '0 10px' }}>
              <p style={{ fontSize: 9.5, lineHeight: 1.6, fontStyle: 'italic', color: '#3c3c3c', margin: 0 }}>
                "{data.summary}"
              </p>
            </div>
          )}

          {/* Experience */}
          {data.experience.length > 0 && (
            <div>
              <h2 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', textAlign: 'center', color: '#222', borderBottom: '1px solid #ddd', paddingBottom: 2, marginBottom: 10, fontFamily: 'Georgia, serif' }}>
                Professional Chronology
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {data.experience.map((exp) => (
                  <div key={exp.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 2 }}>
                      <span style={{ fontSize: 10.5, fontWeight: 700, color: '#111' }}>{exp.role} — <span style={{ fontWeight: 400, fontStyle: 'italic' }}>{exp.company}</span></span>
                      <span style={{ fontSize: 9, color: '#666', fontStyle: 'italic', fontFamily: 'var(--brand-body-font)' }}>{exp.startDate} – {exp.endDate}</span>
                    </div>
                    <ul style={{ margin: '2px 0 0 14px', padding: 0 }}>
                      {exp.bullets.map((bullet, bi) => (
                        <li key={bi} style={{ fontSize: 9, lineHeight: 1.5, color: '#3a3a3a', marginBottom: 2 }}>
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dual Column Bottom Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1.1fr', gap: 32, marginTop: 6 }}>
            {/* Left column: Skills & Certifications */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {data.skills.length > 0 && (
                <div>
                  <h2 style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#222', borderBottom: '1px solid #ddd', paddingBottom: 2, marginBottom: 6, fontFamily: 'Georgia, serif' }}>
                    Core Competencies
                  </h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {data.skills.map((group) => (
                      <div key={group.id} style={{ fontSize: 9, lineHeight: 1.4 }}>
                        <span style={{ fontWeight: 700 }}>{group.category}:</span> {group.skills.join(', ')}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right column: Education */}
            <div>
              {data.education.length > 0 && (
                <div>
                  <h2 style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#222', borderBottom: '1px solid #ddd', paddingBottom: 2, marginBottom: 6, fontFamily: 'Georgia, serif' }}>
                    Academic Credentials
                  </h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {data.education.map((edu) => (
                      <div key={edu.id} style={{ fontSize: 9 }}>
                        <p style={{ fontWeight: 700, margin: 0 }}>{edu.institution}</p>
                        <p style={{ margin: 0, color: '#555' }}>{edu.degree} in {edu.field} ({edu.startDate} – {edu.endDate})</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {renderWatermarkFooter(true)}
      </div>
    );

    // ──────────────────────────────────────────────────────────────
    //  TEMPLATE 4: Sidebar Dark
    // ──────────────────────────────────────────────────────────────
    const renderSidebarDark = () => (
      <div style={{ display: 'flex', height: '100%' }}>
        {/* Left Dark Sidebar (32% width) */}
        <div
          style={{
            width: 240,
            backgroundColor: brand.colors.primaryDark || '#1e293b',
            color: '#fff',
            padding: '30px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          {/* Avatar / Photo */}
          {data.photoUrl ? (
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
              <img
                src={data.photoUrl}
                alt={data.fullName}
                style={{ width: 90, height: 90, borderRadius: '50%', objectFit: 'cover', border: '3px solid rgba(255,255,255,0.2)' }}
              />
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
              <div style={{ width: 60, height: 60, borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
                👤
              </div>
            </div>
          )}

          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: '#fff', textAlign: 'center', margin: '0 0 4px', lineHeight: 1.2 }}>
              {data.fullName}
            </h1>
            <p style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', color: brand.colors.primaryLight || '#93c5fd', textAlign: 'center', fontWeight: 600, margin: 0 }}>
              {data.title}
            </p>
          </div>

          <div style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.1)' }} />

          {/* Contact info list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 9.5, color: '#e2e8f0' }}>
            <p style={{ fontSize: 8, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#93c5fd', margin: '0 0 2px' }}>Contact</p>
            {contactItems.map((item, i) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 10, opacity: 0.8 }}>{item.icon}</span> {item.val}
              </span>
            ))}
          </div>

          {/* Sidebar Skills */}
          {data.skills.length > 0 && (
            <div>
              <p style={{ fontSize: 8, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#93c5fd', margin: '0 0 6px' }}>Technical Skills</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.skills.slice(0, 3).map((group) => (
                  <div key={group.id}>
                    <p style={{ fontSize: 8.5, fontWeight: 700, color: '#e2e8f0', margin: '0 0 3px', textTransform: 'uppercase' }}>{group.category}</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {group.skills.map((skill, si) => (
                        <span key={si} style={{ fontSize: 8, padding: '1px 5px', borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.1)', color: '#fff' }}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sidebar Education */}
          {data.education.length > 0 && (
            <div>
              <p style={{ fontSize: 8, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#93c5fd', margin: '0 0 6px' }}>Education</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.education.slice(0, 2).map((edu) => (
                  <div key={edu.id} style={{ fontSize: 8.5, color: '#e2e8f0' }}>
                    <p style={{ fontWeight: 700, margin: 0 }}>{edu.institution}</p>
                    <p style={{ margin: 0, opacity: 0.8 }}>{edu.degree} · {edu.startDate}-{edu.endDate}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right main body (68% width) */}
        <div style={{ flex: 1, padding: '34px 30px', display: 'flex', flexDirection: 'column', gap: 18, overflow: 'hidden', backgroundColor: '#fff' }}>
          {/* Profile Section */}
          {data.summary && (
            <div>
              <h2 style={{ fontSize: 12, fontWeight: 700, color: '#1e293b', borderBottom: `2px solid ${accentColor}`, paddingBottom: 3, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Professional Summary
              </h2>
              <p style={{ fontSize: 9.5, lineHeight: 1.55, color: '#475569', margin: 0 }}>{data.summary}</p>
            </div>
          )}

          {/* Professional Experience */}
          {data.experience.length > 0 && (
            <div>
              <h2 style={{ fontSize: 12, fontWeight: 700, color: '#1e293b', borderBottom: `2px solid ${accentColor}`, paddingBottom: 3, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Work Experience
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {data.experience.map((exp) => (
                  <div key={exp.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 2 }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: '#0f172a' }}>{exp.role} at <span style={{ color: accentColor }}>{exp.company}</span></span>
                      <span style={{ fontSize: 8.5, color: '#64748b' }}>{exp.startDate} – {exp.endDate}</span>
                    </div>
                    <ul style={{ margin: '2px 0 0 12px', padding: 0 }}>
                      {exp.bullets.map((bullet, bi) => (
                        <li key={bi} style={{ fontSize: 9, lineHeight: 1.45, color: '#334155', marginBottom: 1 }}>
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {data.projects && data.projects.length > 0 && (
            <div>
              <h2 style={{ fontSize: 12, fontWeight: 700, color: '#1e293b', borderBottom: `2px solid ${accentColor}`, paddingBottom: 3, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Key Projects
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.projects.map((proj) => (
                  <div key={proj.id}>
                    <p style={{ fontSize: 10, fontWeight: 700, color: '#0f172a', margin: 0 }}>
                      {proj.name} {proj.url && <span style={{ fontSize: 8.5, color: accentColor, fontWeight: 400 }}>({proj.url})</span>}
                    </p>
                    <p style={{ fontSize: 9, lineHeight: 1.35, color: '#475569', margin: '2px 0 0' }}>{proj.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {renderWatermarkFooter(true)}
        </div>
      </div>
    );

    // ──────────────────────────────────────────────────────────────
    //  TEMPLATE 5: Creative Block
    // ──────────────────────────────────────────────────────────────
    const renderCreativeBlock = () => (
      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '100%', gap: 16 }}>
        {/* Rounded horizontal color block header */}
        <div
          style={{
            backgroundColor: `${accentColor}0D`,
            border: `1px solid ${accentColor}25`,
            borderRadius: 12,
            padding: '24px 28px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800, color: accentColor, letterSpacing: '-0.02em', margin: '0 0 2px' }}>
              {data.fullName}
            </h1>
            <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--brand-text-secondary)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {data.title}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', fontSize: 9.5, color: '#666', marginTop: 8 }}>
              {contactItems.map((item, i) => (
                <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <span>{item.icon}</span> {item.val}
                </span>
              ))}
            </div>
          </div>
          {data.photoUrl && (
            <img
              src={data.photoUrl}
              alt={data.fullName}
              style={{ width: 70, height: 70, borderRadius: 10, objectFit: 'cover', border: `2px solid ${accentColor}` }}
            />
          )}
        </div>

        {/* Body columns split */}
        <div style={{ display: 'flex', gap: 16, flex: 1, overflow: 'hidden' }}>
          {/* Left Column (Skills, Edu, Certs) */}
          <div style={{ width: 230, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Skills */}
            {data.skills.length > 0 && (
              <div style={{ border: '1px solid #f0f0f5', backgroundColor: '#fafafc', padding: 12, borderRadius: 10 }}>
                <p style={{ fontSize: 9.5, fontWeight: 700, color: accentColor, margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Core Skills</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {data.skills.map((group) => (
                    <div key={group.id}>
                      <span style={{ fontSize: 8.5, fontWeight: 700, color: '#555', textTransform: 'uppercase' }}>{group.category}</span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 3 }}>
                        {group.skills.map((skill, si) => (
                          <span key={si} style={{ fontSize: 8, padding: '2px 6px', borderRadius: 10, backgroundColor: `${accentColor}1A`, color: accentColor, fontWeight: 600 }}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Education */}
            {data.education.length > 0 && (
              <div style={{ border: '1px solid #f0f0f5', backgroundColor: '#fafafc', padding: 12, borderRadius: 10 }}>
                <p style={{ fontSize: 9.5, fontWeight: 700, color: accentColor, margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Education</p>
                {data.education.map((edu) => (
                  <div key={edu.id} style={{ fontSize: 8.5, marginBottom: 6 }}>
                    <p style={{ fontWeight: 700, margin: 0, color: '#333' }}>{edu.institution}</p>
                    <p style={{ margin: 0, color: '#666' }}>{edu.degree} in {edu.field}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column (Summary, Experience, Projects) */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, overflow: 'hidden' }}>
            {/* Summary */}
            {data.summary && (
              <div style={{ padding: '0 4px' }}>
                <p style={{ fontSize: 9.5, lineHeight: 1.5, color: '#444', margin: 0 }}>{data.summary}</p>
              </div>
            )}

            {/* Experience */}
            {data.experience.length > 0 && (
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: `1px solid ${accentColor}20`, paddingBottom: 4, marginBottom: 8 }}>Professional Journey</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {data.experience.map((exp) => (
                    <div key={exp.id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                        <span style={{ fontSize: 10, fontWeight: 700, color: '#222' }}>{exp.role} — <span style={{ color: accentColor }}>{exp.company}</span></span>
                        <span style={{ fontSize: 8.5, color: '#888' }}>{exp.startDate} - {exp.endDate}</span>
                      </div>
                      <ul style={{ margin: '2px 0 0 12px', padding: 0 }}>
                        {exp.bullets.map((b, bi) => (
                          <li key={bi} style={{ fontSize: 8.5, lineHeight: 1.4, color: '#555', marginBottom: 1 }}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {data.projects && data.projects.length > 0 && (
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: `1px solid ${accentColor}20`, paddingBottom: 4, marginBottom: 6 }}>Key Work Projects</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {data.projects.map((proj) => (
                    <div key={proj.id} style={{ fontSize: 9 }}>
                      <span style={{ fontWeight: 700, color: '#222' }}>{proj.name} </span>
                      <span style={{ color: '#555' }}>— {proj.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {renderWatermarkFooter(true)}
      </div>
    );

    // ──────────────────────────────────────────────────────────────
    //  TEMPLATE 6: Accent Stripe
    // ──────────────────────────────────────────────────────────────
    const renderAccentStripe = () => (
      <div style={{ display: 'flex', height: '100%', position: 'relative' }}>
        {/* Left vertical border stripe */}
        <div style={{ width: 6, backgroundColor: accentColor, height: '100%', flexShrink: 0 }} />

        {/* Main Content Pane */}
        <div style={{ flex: 1, padding: '36px 40px', display: 'flex', flexDirection: 'column', gap: 14, overflow: 'hidden' }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 800, color: '#222', margin: '0 0 2px' }}>{data.fullName}</h1>
              <p style={{ fontSize: 12, fontWeight: 600, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>{data.title}</p>
            </div>
            {data.photoUrl && (
              <img src={data.photoUrl} alt={data.fullName} style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover' }} />
            )}
          </div>

          {/* Horizontal contact flow */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', fontSize: 9, color: '#666', borderBottom: '1px solid #f1f5f9', paddingBottom: 8 }}>
            {contactItems.map((item, i) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ color: accentColor }}>{item.icon}</span> {item.val}
              </span>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1, overflow: 'hidden' }}>
            {/* Summary */}
            {data.summary && (
              <p style={{ fontSize: 9.5, lineHeight: 1.5, color: '#444', margin: 0 }}>{data.summary}</p>
            )}

            {/* Experience */}
            {data.experience.length > 0 && (
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 8px' }}>Experience Timeline</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {data.experience.map((exp) => (
                    <div key={exp.id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontWeight: 700, color: '#222' }}>
                        <span>{exp.role} <span style={{ color: '#888', fontWeight: 400 }}>at</span> {exp.company}</span>
                        <span style={{ fontSize: 9, fontStyle: 'italic', fontWeight: 500, color: '#777' }}>{exp.startDate} – {exp.endDate}</span>
                      </div>
                      <ul style={{ margin: '2px 0 0 12px', padding: 0 }}>
                        {exp.bullets.map((b, bi) => (
                          <li key={bi} style={{ fontSize: 8.5, lineHeight: 1.45, color: '#444', marginBottom: 1 }}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Dual Grid footer sections */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 20, marginTop: 4 }}>
              {data.projects && data.projects.length > 0 && (
                <div>
                  <p style={{ fontSize: 10.5, fontWeight: 700, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 6px' }}>Projects</p>
                  {data.projects.slice(0, 2).map((proj) => (
                    <div key={proj.id} style={{ fontSize: 8.5, marginBottom: 6 }}>
                      <p style={{ fontWeight: 700, margin: 0, color: '#222' }}>{proj.name}</p>
                      <p style={{ margin: 0, color: '#666', lineHeight: 1.3 }}>{proj.description}</p>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.skills.length > 0 && (
                  <div>
                    <p style={{ fontSize: 10.5, fontWeight: 700, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 6px' }}>Skills</p>
                    {data.skills.slice(0, 2).map((g) => (
                      <p key={g.id} style={{ fontSize: 8.5, margin: '0 0 2px' }}><span style={{ fontWeight: 700 }}>{g.category}:</span> {g.skills.join(', ')}</p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {renderWatermarkFooter(true)}
        </div>
      </div>
    );

    // ──────────────────────────────────────────────────────────────
    //  TEMPLATE 7: Double Column Equal
    // ──────────────────────────────────────────────────────────────
    const renderDoubleColumn = () => (
      <div style={{ padding: '36px 40px', display: 'flex', flexDirection: 'column', height: '100%', gap: 14 }}>
        {/* Central sleek header block */}
        <div style={{ textAlign: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: 10 }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#111', margin: '0 0 2px' }}>{data.fullName}</h1>
          <p style={{ fontSize: 11, fontWeight: 600, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 8px' }}>{data.title}</p>
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '4px 12px', fontSize: 9, color: '#666' }}>
            {contactItems.map((item, i) => (
              <span key={i}>{item.val}</span>
            ))}
          </div>
        </div>

        {/* Body Split 50/50 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, flex: 1, overflow: 'hidden' }}>
          {/* Left Column: Summary and Experience */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {data.summary && (
              <div>
                <p style={{ fontSize: 10, fontWeight: 700, color: accentColor, textTransform: 'uppercase', margin: '0 0 4px' }}>Overview</p>
                <p style={{ fontSize: 9, lineHeight: 1.5, color: '#444', margin: 0 }}>{data.summary}</p>
              </div>
            )}

            {data.experience.length > 0 && (
              <div>
                <p style={{ fontSize: 10, fontWeight: 700, color: accentColor, textTransform: 'uppercase', margin: '0 0 6px' }}>Work Experience</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {data.experience.slice(0, 2).map((exp) => (
                    <div key={exp.id} style={{ fontSize: 9 }}>
                      <p style={{ fontWeight: 700, margin: 0, color: '#222' }}>{exp.role}</p>
                      <p style={{ fontStyle: 'italic', margin: 0, color: '#666' }}>{exp.company} · {exp.startDate}-{exp.endDate}</p>
                      <ul style={{ margin: '2px 0 0 10px', padding: 0 }}>
                        {exp.bullets.slice(0, 2).map((b, bi) => (
                          <li key={bi} style={{ color: '#444', marginBottom: 1 }}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Projects, Skills, Education */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {data.projects && data.projects.length > 0 && (
              <div>
                <p style={{ fontSize: 10, fontWeight: 700, color: accentColor, textTransform: 'uppercase', margin: '0 0 6px' }}>Key Projects</p>
                {data.projects.slice(0, 2).map((p) => (
                  <div key={p.id} style={{ fontSize: 9, marginBottom: 6 }}>
                    <p style={{ fontWeight: 700, margin: 0, color: '#222' }}>{p.name}</p>
                    <p style={{ margin: 0, color: '#555' }}>{p.description}</p>
                  </div>
                ))}
              </div>
            )}

            {data.skills.length > 0 && (
              <div>
                <p style={{ fontSize: 10, fontWeight: 700, color: accentColor, textTransform: 'uppercase', margin: '0 0 4px' }}>Skills & Stack</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {data.skills.map((g) => (
                    <p key={g.id} style={{ fontSize: 8.5, margin: 0 }}><span style={{ fontWeight: 700, color: '#555' }}>{g.category}:</span> {g.skills.join(', ')}</p>
                  ))}
                </div>
              </div>
            )}

            {data.education.length > 0 && (
              <div>
                <p style={{ fontSize: 10, fontWeight: 700, color: accentColor, textTransform: 'uppercase', margin: '0 0 4px' }}>Education</p>
                {data.education.slice(0, 1).map((edu) => (
                  <p key={edu.id} style={{ fontSize: 9, margin: 0 }}><span style={{ fontWeight: 700 }}>{edu.institution}</span> · {edu.degree}</p>
                ))}
              </div>
            )}
          </div>
        </div>

        {renderWatermarkFooter(true)}
      </div>
    );

    // ──────────────────────────────────────────────────────────────
    //  TEMPLATE 8: Metro Compact
    // ──────────────────────────────────────────────────────────────
    const renderMetroCompact = () => (
      <div style={{ padding: '30px 36px', display: 'flex', flexDirection: 'column', height: '100%', gap: 12, color: '#222' }}>
        {/* Full-width header banner */}
        <div style={{ border: '2px solid #2d3748', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 900, textTransform: 'uppercase', color: '#2d3748', margin: '0 0 2px' }}>{data.fullName}</h1>
            <p style={{ fontSize: 11, fontWeight: 700, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 }}>{data.title}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', fontSize: 8.5, fontFamily: 'var(--brand-mono-font)' }}>
            {contactItems.map((item, i) => (
              <span key={i}>{item.val}</span>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1, overflow: 'hidden' }}>
          {/* Summary */}
          {data.summary && (
            <p style={{ fontSize: 9, lineHeight: 1.45, color: '#444', margin: 0 }}>{data.summary}</p>
          )}

          {/* Section Render helper for Metro Block */}
          <div>
            <div style={{ backgroundColor: '#2d3748', color: '#fff', fontSize: 9.5, fontWeight: 700, textTransform: 'uppercase', padding: '4px 8px', letterSpacing: '0.05em', marginBottom: 6 }}>
              Professional History
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {data.experience.map((exp) => (
                <div key={exp.id} style={{ borderBottom: '1px dashed #e2e8f0', paddingBottom: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9.5, fontWeight: 700 }}>
                    <span>{exp.role} — {exp.company}</span>
                    <span style={{ fontSize: 8.5, fontWeight: 400 }}>{exp.startDate} - {exp.endDate}</span>
                  </div>
                  <p style={{ fontSize: 8.5, color: '#555', margin: '2px 0 0', lineHeight: 1.3 }}>{exp.bullets[0]}</p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 16 }}>
            {/* Left: Projects */}
            <div>
              <div style={{ backgroundColor: '#2d3748', color: '#fff', fontSize: 9.5, fontWeight: 700, textTransform: 'uppercase', padding: '4px 8px', letterSpacing: '0.05em', marginBottom: 6 }}>
                Projects
              </div>
              {data.projects && data.projects.slice(0, 2).map((p) => (
                <div key={p.id} style={{ fontSize: 8.5, marginBottom: 4 }}>
                  <p style={{ fontWeight: 700, margin: 0 }}>{p.name}</p>
                  <p style={{ margin: 0, color: '#666' }}>{p.description}</p>
                </div>
              ))}
            </div>

            {/* Right: Skills table */}
            <div>
              <div style={{ backgroundColor: '#2d3748', color: '#fff', fontSize: 9.5, fontWeight: 700, textTransform: 'uppercase', padding: '4px 8px', letterSpacing: '0.05em', marginBottom: 6 }}>
                Technical stack
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {data.skills.slice(0, 3).map((group) => (
                  <div key={group.id} style={{ fontSize: 8.5, display: 'flex', borderBottom: '1px solid #f1f5f9', paddingBottom: 2 }}>
                    <span style={{ fontWeight: 700, width: 80, flexShrink: 0 }}>{group.category}</span>
                    <span style={{ color: '#555' }}>{group.skills.join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {renderWatermarkFooter(true)}
      </div>
    );

    // ──────────────────────────────────────────────────────────────
    //  TEMPLATE 9: Academic CV
    // ──────────────────────────────────────────────────────────────
    const renderAcademic = () => (
      <div style={{ padding: '48px 56px', display: 'flex', flexDirection: 'column', height: '100%', fontFamily: 'Times New Roman, serif', color: '#111' }}>
        {/* Name and simple rules */}
        <div style={{ textAlign: 'center', marginBottom: 12 }}>
          <h1 style={{ fontSize: 24, fontWeight: 'normal', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 6px' }}>{data.fullName}</h1>
          <div style={{ borderTop: '1px solid #000', borderBottom: '1px solid #000', padding: '4px 0', fontSize: 9, display: 'flex', justifyContent: 'center', gap: 14 }}>
            {contactItems.map((item, i) => (
              <span key={i}>{item.val}</span>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1, overflow: 'hidden', marginTop: 10 }}>
          {/* Experience */}
          {data.experience.length > 0 && (
            <div>
              <h2 style={{ fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase', borderBottom: '0.5px solid #000', paddingBottom: 2, marginBottom: 8 }}>Professional Appointments</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {data.experience.map((exp) => (
                  <div key={exp.id} style={{ display: 'flex' }}>
                    <div style={{ width: 100, fontSize: 9, fontWeight: 'bold', flexShrink: 0 }}>
                      {exp.startDate} – {exp.endDate}
                    </div>
                    <div style={{ flex: 1, fontSize: 9 }}>
                      <p style={{ fontWeight: 'bold', margin: 0 }}>{exp.role}, <span style={{ fontWeight: 'normal', fontStyle: 'italic' }}>{exp.company}</span></p>
                      <p style={{ color: '#444', margin: '2px 0 0', lineHeight: 1.35 }}>{exp.bullets[0]}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {data.education.length > 0 && (
            <div>
              <h2 style={{ fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase', borderBottom: '0.5px solid #000', paddingBottom: 2, marginBottom: 8 }}>Education</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.education.map((edu) => (
                  <div key={edu.id} style={{ display: 'flex' }}>
                    <div style={{ width: 100, fontSize: 9, fontWeight: 'bold', flexShrink: 0 }}>
                      {edu.startDate} – {edu.endDate}
                    </div>
                    <div style={{ flex: 1, fontSize: 9 }}>
                      <p style={{ fontWeight: 'bold', margin: 0 }}>{edu.institution}</p>
                      <p style={{ margin: 0 }}>{edu.degree} in {edu.field} {edu.gpa && `(GPA: ${edu.gpa})`}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {data.certifications.length > 0 && (
            <div>
              <h2 style={{ fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase', borderBottom: '0.5px solid #000', paddingBottom: 2, marginBottom: 8 }}>Certifications & Honors</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {data.certifications.map((c) => (
                  <div key={c.id} style={{ display: 'flex', fontSize: 9 }}>
                    <div style={{ width: 100, fontWeight: 'bold', flexShrink: 0 }}>{c.date}</div>
                    <div style={{ flex: 1 }}>{c.name} — <span style={{ fontStyle: 'italic' }}>{c.issuer}</span></div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {renderWatermarkFooter(true)}
      </div>
    );

    // ──────────────────────────────────────────────────────────────
    //  TEMPLATE 10: Editorial Warm
    // ──────────────────────────────────────────────────────────────
    const renderEditorialWarm = () => (
      <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#faf9f5', color: '#2c2b29', fontFamily: 'Georgia, serif' }}>
        {/* Magazine-style top banner */}
        <div style={{ borderBottom: '2px solid #5c4f3d', paddingBottom: 12, marginBottom: 14 }}>
          <h1 style={{ fontSize: 30, fontWeight: 900, color: '#3a2e1d', letterSpacing: '-0.01em', margin: '0 0 2px' }}>{data.fullName}</h1>
          <p style={{ fontSize: 11, fontStyle: 'italic', color: '#6b5c43', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{data.title}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', fontSize: 9, color: '#555', fontFamily: 'var(--brand-body-font)' }}>
            {contactItems.map((item, i) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ color: '#8c765c' }}>{item.icon}</span> {item.val}
              </span>
            ))}
          </div>
        </div>

        {/* Dual columns */}
        <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 24, flex: 1, overflow: 'hidden' }}>
          {/* Left Column */}
          <div style={{ borderRight: '1px dotted #ccc', paddingRight: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {data.skills.length > 0 && (
              <div>
                <p style={{ fontSize: 9.5, fontWeight: 700, color: '#5c4f3d', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Expertise</p>
                {data.skills.slice(0, 3).map((group) => (
                  <div key={group.id} style={{ fontSize: 8.5, marginBottom: 6, fontFamily: 'var(--brand-body-font)' }}>
                    <p style={{ fontWeight: 700, margin: 0, color: '#444' }}>{group.category}</p>
                    <p style={{ margin: 0, color: '#666' }}>{group.skills.join(', ')}</p>
                  </div>
                ))}
              </div>
            )}

            {data.education.length > 0 && (
              <div>
                <p style={{ fontSize: 9.5, fontWeight: 700, color: '#5c4f3d', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Background</p>
                {data.education.map((edu) => (
                  <div key={edu.id} style={{ fontSize: 8.5, marginBottom: 6 }}>
                    <p style={{ fontWeight: 700, margin: 0 }}>{edu.institution}</p>
                    <p style={{ margin: 0, color: '#666', fontStyle: 'italic' }}>{edu.degree}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, overflow: 'hidden' }}>
            {data.summary && (
              <p style={{ fontSize: 9.5, lineHeight: 1.55, color: '#3d3c3a', margin: 0 }}>{data.summary}</p>
            )}

            {data.experience.length > 0 && (
              <div>
                <p style={{ fontSize: 10, fontWeight: 700, color: '#5c4f3d', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #e2ded5', paddingBottom: 2, marginBottom: 8 }}>Selected Chronology</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {data.experience.map((exp) => (
                    <div key={exp.id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9.5, fontWeight: 700 }}>
                        <span>{exp.role} <span style={{ fontWeight: 400, fontStyle: 'italic' }}>at</span> {exp.company}</span>
                        <span style={{ fontSize: 8.5, fontWeight: 400, fontFamily: 'var(--brand-body-font)' }}>{exp.startDate} - {exp.endDate}</span>
                      </div>
                      <p style={{ fontSize: 8.5, color: '#444', margin: '2px 0 0', lineHeight: 1.35 }}>{exp.bullets[0]}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {renderWatermarkFooter(true)}
      </div>
    );

    // ──────────────────────────────────────────────────────────────
    //  TEMPLATE 11: Modern Hybrid
    // ──────────────────────────────────────────────────────────────
    const renderModernHybrid = () => (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#fff', color: '#1e293b' }}>
        {/* Modern 3-column banner header */}
        <div
          style={{
            borderBottom: '1px solid var(--brand-surface-border)',
            padding: '24px 32px',
            display: 'grid',
            gridTemplateColumns: '1.2fr 1fr 60px',
            gap: 16,
            alignItems: 'center',
            backgroundColor: '#fafbfe',
          }}
        >
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 900, color: accentColor, margin: '0 0 2px' }}>{data.fullName}</h1>
            <p style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--brand-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>{data.title}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 8.5, color: '#64748b', fontFamily: brand.typography.monoFont }}>
            {contactItems.map((item, i) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ color: accentColor }}>{item.icon}</span> {item.val}
              </span>
            ))}
          </div>
          <div>
            {data.photoUrl ? (
              <img src={data.photoUrl} alt={data.fullName} style={{ width: 50, height: 50, borderRadius: 8, objectFit: 'cover', border: `1px solid ${accentColor}44` }} />
            ) : (
              <div style={{ width: 50, height: 50, borderRadius: 8, backgroundColor: `${accentColor}1A`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                ✦
              </div>
            )}
          </div>
        </div>

        {/* Body columns split 65/35 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.7fr 1fr', gap: 20, flex: 1, padding: '24px 32px', overflow: 'hidden' }}>
          {/* Left Column: Summary, Experience, Projects */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, overflow: 'hidden' }}>
            {data.summary && (
              <div>
                <p style={{ fontSize: 9, lineHeight: 1.5, color: '#475569', margin: 0 }}>{data.summary}</p>
              </div>
            )}

            {data.experience.length > 0 && (
              <div>
                <p style={{ fontSize: 10, fontWeight: 700, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: `2px solid ${accentColor}25`, paddingBottom: 2, marginBottom: 8 }}>Work History</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {data.experience.slice(0, 3).map((exp) => (
                    <div key={exp.id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9.5, fontWeight: 700 }}>
                        <span>{exp.role} <span style={{ color: '#64748b', fontWeight: 400 }}>at</span> {exp.company}</span>
                        <span style={{ fontSize: 8.5, color: '#64748b' }}>{exp.startDate} - {exp.endDate}</span>
                      </div>
                      <p style={{ fontSize: 8.5, color: '#475569', margin: '2px 0 0', lineHeight: 1.35 }}>{exp.bullets[0]}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Skills, Education */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {data.skills.length > 0 && (
              <div>
                <p style={{ fontSize: 10, fontWeight: 700, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: `2px solid ${accentColor}25`, paddingBottom: 2, marginBottom: 8 }}>Stack Profile</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {data.skills.slice(0, 3).map((group) => (
                    <div key={group.id}>
                      <p style={{ fontSize: 8.5, fontWeight: 700, color: '#475569', margin: '0 0 3px' }}>{group.category}</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {group.skills.slice(0, 4).map((skill, si) => (
                          <span key={si} style={{ fontSize: 8, padding: '2px 6px', borderRadius: 4, backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', color: '#334155' }}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.education.length > 0 && (
              <div>
                <p style={{ fontSize: 10, fontWeight: 700, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: `2px solid ${accentColor}25`, paddingBottom: 2, marginBottom: 6 }}>Education</p>
                {data.education.slice(0, 2).map((edu) => (
                  <div key={edu.id} style={{ fontSize: 8.5, marginBottom: 4 }}>
                    <p style={{ fontWeight: 700, margin: 0 }}>{edu.institution}</p>
                    <p style={{ margin: 0, color: '#64748b' }}>{edu.degree} · {edu.startDate}-{edu.endDate}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {renderWatermarkFooter()}
      </div>
    );

    // ──────────────────────────────────────────────────────────────
    //  Universal Footer renderer
    // ──────────────────────────────────────────────────────────────
    function renderWatermarkFooter(lightBg = false) {
      return (
        <div
          style={{
            height: 24,
            background: lightBg ? '#f8f9fc' : `${accentColor}18`,
            borderTop: lightBg ? '1px solid #e2e8f0' : `2px solid ${accentColor}33`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: 28,
            flexShrink: 0,
            fontFamily: brand.typography.monoFont || 'monospace',
          }}
        >
          <p
            style={{
              fontSize: 8,
              color: lightBg ? '#777' : `${accentColor}99`,
              margin: 0,
              letterSpacing: '0.05em',
            }}
          >
            Generated with {brand.displayName} · {brand.assets.watermarkText}
          </p>
        </div>
      );
    }

    return (
      <div
        style={{
          width: displayWidth,
          height: displayHeight,
          overflow: 'hidden',
          borderRadius: 4,
          boxShadow: '0 16px 64px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.08)',
          flexShrink: 0,
        }}
      >
        {/* Full-res A4 canvas, scaled via CSS */}
        <div
          id="resume-canvas-inner"
          ref={containerRef}
          style={{
            width: A4_WIDTH_PX,
            height: A4_HEIGHT_PX,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            backgroundColor: '#ffffff',
            color: '#1a1a2e',
            fontFamily: 'var(--brand-body-font)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {templateId === 'classic-split' && renderClassicSplit()}
          {templateId === 'minimal-clean' && renderMinimalClean()}
          {templateId === 'executive-serif' && renderExecutiveSerif()}
          {templateId === 'sidebar-dark' && renderSidebarDark()}
          {templateId === 'creative-block' && renderCreativeBlock()}
          {templateId === 'accent-stripe' && renderAccentStripe()}
          {templateId === 'double-column' && renderDoubleColumn()}
          {templateId === 'metro-compact' && renderMetroCompact()}
          {templateId === 'academic' && renderAcademic()}
          {templateId === 'editorial-warm' && renderEditorialWarm()}
          {templateId === 'modern-hybrid' && renderModernHybrid()}
        </div>
      </div>
    );
  }
);

ResumeCanvas.displayName = 'ResumeCanvas';

export default ResumeCanvas;
