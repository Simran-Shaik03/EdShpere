'use client';

import React, { useCallback, useRef, useState } from 'react';
import { useBrand } from '@/context/BrandContext';
import ResumeCanvas, {
  type ResumeCanvasRef,
  type ResumeData,
  type WorkExperience,
  type Education,
  type SkillGroup,
  type Certification,
} from '@/components/resumes/ResumeCanvas';
import AIPolishConsole from '@/components/resumes/AIPolishConsole';
import CodeEditor from '@/components/shared/CodeEditor';
import PreFlightAlert from '@/components/shared/PreFlightAlert';
import ATSCheckerTab from '@/components/resumes/ATSCheckerTab';
import { workspaceService, WorkspaceAssetPayload } from '@/services/workspaceService';
import { Download, BookMarked, Loader2, LayoutTemplate, Edit3, Code2, Sparkles, TrendingUp, ShieldCheck } from 'lucide-react';
import AssetLibrary, { saveToLibrary } from '@/components/shared/AssetLibrary';

// ──────────────────────────────────────────────────────────────
//  Demo Data
// ──────────────────────────────────────────────────────────────
const DEFAULT_RESUME: ResumeData = {
  fullName: 'Alexandra Chen',
  title: 'Senior Full-Stack Engineer',
  email: 'alex.chen@example.com',
  phone: '+1 (415) 555-0192',
  location: 'San Francisco, CA',
  website: 'alexchen.dev',
  linkedIn: 'linkedin.com/in/alexchen',
  github: 'github.com/alexchen-dev',
  summary:
    'Results-driven full-stack engineer with 6+ years architecting scalable SaaS platforms. Passionate about developer experience, performance optimization, and leading cross-functional teams. Proven track record delivering 40%+ performance improvements across mission-critical products.',
  experience: [
    {
      id: 'exp-1',
      company: 'TechVenture Labs',
      role: 'Senior Software Engineer',
      startDate: 'Jan 2022', endDate: 'Present',
      location: 'San Francisco, CA',
      bullets: [
        'Architected real-time collaborative editing platform serving 500K+ daily active users using WebSocket + CRDT algorithms',
        'Led migration from monolith to microservices, reducing deployment time by 73% and infrastructure costs by $180K annually',
        'Mentored 4 junior engineers and established code review standards adopted company-wide',
      ],
    },
    {
      id: 'exp-2',
      company: 'DataStream Inc.',
      role: 'Full-Stack Developer',
      startDate: 'Jun 2019', endDate: 'Dec 2021',
      location: 'Remote',
      bullets: [
        'Built analytics dashboard processing 2M+ daily events using React, Node.js, and ClickHouse',
        'Optimized API response times from 800ms to 120ms through intelligent caching and query optimization',
        'Shipped A/B testing framework increasing conversion rates by 22% across product suite',
      ],
    },
  ] as WorkExperience[],
  education: [
    { id: 'edu-1', institution: 'UC Berkeley', degree: 'B.S.', field: 'Computer Science', startDate: '2015', endDate: '2019', gpa: '3.8' },
  ] as Education[],
  skills: [
    { id: 'sk-1', category: 'Frontend', skills: ['React', 'Next.js', 'TypeScript', 'Tailwind'] },
    { id: 'sk-2', category: 'Backend', skills: ['Node.js', 'Go', 'PostgreSQL', 'Redis'] },
    { id: 'sk-3', category: 'DevOps', skills: ['Docker', 'Kubernetes', 'AWS', 'Terraform'] },
    { id: 'sk-4', category: 'Tools', skills: ['Git', 'Figma', 'Datadog', 'Linear'] },
  ] as SkillGroup[],
  certifications: [
    { id: 'cert-1', name: 'AWS Solutions Architect – Professional', issuer: 'Amazon Web Services', date: '2023' },
    { id: 'cert-2', name: 'Google Cloud Professional Developer', issuer: 'Google', date: '2022' },
  ] as Certification[],
  projects: [
    {
      id: 'proj-1',
      name: 'OpenCollab — Real-Time Code Editor',
      description: 'Open-source collaborative IDE with AI pair programming, supporting 10K+ concurrent sessions.',
      technologies: ['React', 'WebSocket', 'Monaco Editor', 'Redis', 'Go'],
      url: 'github.com/alexchen/opencollab',
    },
    {
      id: 'proj-2',
      name: 'FluxMetrics — Analytics Platform',
      description: 'Self-hosted product analytics suite with funnel analysis, cohort tracking, and real-time dashboards for 200+ enterprise clients.',
      technologies: ['Next.js', 'ClickHouse', 'Apache Kafka', 'TypeScript', 'Grafana'],
      url: 'github.com/alexchen/fluxmetrics',
    },
    {
      id: 'proj-3',
      name: 'ShieldAuth — Zero-Trust Auth Library',
      description: 'Lightweight open-source zero-trust authentication SDK with TOTP, passkeys, and RBAC support. 8K+ GitHub stars.',
      technologies: ['Node.js', 'PostgreSQL', 'WebAuthn', 'JWT', 'TypeScript'],
      url: 'github.com/alexchen/shieldauth',
    },
    {
      id: 'proj-4',
      name: 'DeployPilot — CI/CD Orchestrator',
      description: 'GitOps-based deployment orchestration tool integrating GitHub Actions, Terraform, and Slack notifications for multi-cloud rollouts.',
      technologies: ['Go', 'Terraform', 'GitHub Actions', 'Docker', 'Kubernetes'],
      url: 'github.com/alexchen/deploypilot',
    },
  ],
};

// ──────────────────────────────────────────────────────────────
//  Page
// ──────────────────────────────────────────────────────────────
const RESUME_TEMPLATES = [
  { id: 'classic-split', name: 'Classic Split', desc: 'Elegant two-column format with full-width top header band.' },
  { id: 'minimal-clean', name: 'Minimal Clean', desc: 'Single-column design with high white-space readability.' },
  { id: 'executive-serif', name: 'Executive Serif', desc: 'Formal, centered structure using editorial serif typography.' },
  { id: 'sidebar-dark', name: 'Sidebar Dark', desc: 'High-contrast vertical dark sidebar with main details on the right.' },
  { id: 'creative-block', name: 'Creative Block', desc: 'Bold color block header with clean modern card sections.' },
  { id: 'accent-stripe', name: 'Accent Stripe', desc: 'Professional timeline with a solid primary-colored left margin stripe.' },
  { id: 'double-column', name: 'Double Column', desc: 'Balanced equal-width columns for information-rich resumes.' },
  { id: 'metro-compact', name: 'Metro Compact', desc: 'Highly dense layout featuring dark headers and strict grids.' },
  { id: 'academic', name: 'Academic CV', desc: 'Traditional academic styling, double rule dividers, formal spacing.' },
  { id: 'editorial-warm', name: 'Editorial Warm', desc: 'Warm cream page, charcoal text, and newsletter-style editorial header.' },
  { id: 'modern-hybrid', name: 'Modern Hybrid', desc: 'Modern 3-column banner header, 65/35 asymmetry, and tech chips.' },
];

export default function ResumesPage() {
  const { brand } = useBrand();
  const canvasRef = useRef<ResumeCanvasRef>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  const [resumeData, setResumeData] = useState<ResumeData>(DEFAULT_RESUME);
  const [jsonValue, setJsonValue] = useState(JSON.stringify(DEFAULT_RESUME, null, 2));
  const [activeTab, setActiveTab] = useState<'templates' | 'edit' | 'json' | 'ai' | 'ats' | 'preflight' | 'library'>('templates');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('classic-split');
  const [parsedImportData, setParsedImportData] = useState<ResumeData | null>(null);
  const [analysisSource, setAnalysisSource] = useState<'workspace' | 'uploaded'>('workspace');
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: number; type: string } | null>(null);
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'template' | 'original'>('template');
  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [aiTarget, setAiTarget] = useState(DEFAULT_RESUME.summary);
  const [isSavingToLib, setIsSavingToLib] = useState(false);
  const [libSaveMsg, setLibSaveMsg] = useState<string | null>(null);

  const handleSaveToLibrary = async () => {
    setIsSavingToLib(true);
    const result = await saveToLibrary('resume', `${resumeData.fullName} - ${resumeData.title || 'Resume'}`, resumeData);
    setLibSaveMsg(result.success ? '✓ Saved to Library!' : `Error: ${result.error}`);
    setIsSavingToLib(false);
    setTimeout(() => setLibSaveMsg(null), 3000);
  };

  const [leftPanelWidth, setLeftPanelWidth] = useState(390);
  const [computedScale, setComputedScale] = useState(0.72);

  // ResizeObserver to dynamically update preview scale based on available space
  React.useEffect(() => {
    if (!previewContainerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const availableWidth = entry.contentRect.width - 64; // 32px padding on both sides
        const availableHeight = entry.contentRect.height - 64;
        if (availableWidth > 0 && availableHeight > 0) {
          const scaleX = availableWidth / 794;
          const scaleY = availableHeight / 1123;
          let newScale = Math.min(scaleX, scaleY);
          // Clamp the scale to a sensible range
          newScale = Math.min(0.85, Math.max(0.35, newScale));
          setComputedScale(newScale);
        }
      }
    });
    resizeObserver.observe(previewContainerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = leftPanelWidth;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      // Allow dragging between 200px and 600px width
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

  const handleJsonParsed = useCallback((parsed: Record<string, unknown>) => {
    setResumeData(parsed as unknown as ResumeData);
  }, []);

  const handleExportPdf = useCallback(async () => {
    if (!canvasRef.current) return;
    setExporting(true); setExportSuccess(false);
    try {
      await canvasRef.current.exportPdf();
      
      // Save to Workspace
      try {
        const payload: WorkspaceAssetPayload = {
          assetType: 'resume',
          name: `${resumeData.fullName} - ${resumeData.title || 'Resume'}`,
          payload: resumeData,
        };
        await workspaceService.saveAsset(payload);
      } catch (err) {
        console.error('Failed to save resume to workspace', err);
      }

      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 2500);
    } finally {
      setExporting(false);
    }
  }, [resumeData]);

  const updateField = useCallback(<K extends keyof ResumeData>(key: K, value: ResumeData[K]) => {
    setResumeData((prev) => {
      const next = { ...prev, [key]: value };
      setJsonValue(JSON.stringify(next, null, 2));
      return next;
    });
  }, []);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const photoUrl = params.get('photoUrl');
      if (photoUrl) {
        updateField('photoUrl', photoUrl);
        setActiveTab('edit');
      }
      const tab = params.get('tab');
      if (tab === 'templates' || tab === 'edit' || tab === 'json' || tab === 'ai' || tab === 'ats' || tab === 'preflight') {
        setActiveTab(tab);
      }
    }
  }, [updateField]);

  const handlePolishAccept = useCallback((polished: string) => {
    updateField('summary', polished);
    setAiTarget(polished);
  }, [updateField]);

  const TABS = [
    { key: 'templates' as const, label: 'Templates', icon: <LayoutTemplate size={13} /> },
    { key: 'edit' as const, label: 'Edit', icon: <Edit3 size={13} /> },
    { key: 'json' as const, label: 'JSON', icon: <Code2 size={13} /> },
    { key: 'ai' as const, label: 'AI Polish', icon: <Sparkles size={13} /> },
    { key: 'ats' as const, label: 'ATS Checker', icon: <TrendingUp size={13} /> },
    { key: 'preflight' as const, label: 'Review', icon: <ShieldCheck size={13} /> },
    { key: 'library' as const, label: 'Library', icon: <BookMarked size={13} /> },
  ];

  const inputStyle = {
    width: '100%',
    padding: '9px 13px',
    border: '1px solid var(--brand-surface-border)',
    borderRadius: 8,
    backgroundColor: 'var(--brand-surface-elevated)',
    color: 'var(--brand-text-primary)',
    fontFamily: brand.typography.bodyFont,
    fontSize: 13.5,
    outline: 'none',
    boxShadow: 'var(--shadow-xs)',
    transition: 'all 0.2s ease',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* ── Header ── */}
      <div
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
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
              fontSize: 22, fontWeight: 600,
              color: 'var(--brand-text-primary)',
              letterSpacing: '-0.02em',
            }}
          >
            Resume Builder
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

          <button
            id="resume-export-pdf-btn"
            onClick={handleExportPdf}
            disabled={exporting}
            title="Export PDF"
            style={{
              opacity: exporting ? 0.7 : 1,
              cursor: exporting ? 'wait' : 'pointer',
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
            {exportSuccess ? <Download size={18} color="#A7F3D0" strokeWidth={2.5} /> : <Download size={18} strokeWidth={2.5} />}
          </button>
        </div>
      </div>

      {/* ── Body ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* ── Left Panel ── */}
        <div
          style={{
            width: leftPanelWidth, flexShrink: 0,
            backgroundColor: 'var(--brand-surface-elevated)',
            display: 'flex', flexDirection: 'column', overflow: 'hidden',
          }}
        >
          {/* Tabs */}
          <div
            style={{
              display: 'flex',
              padding: '8px 10px',
              gap: 5,
              borderBottom: '1px solid var(--brand-surface-border)',
              backgroundColor: 'var(--brand-background)',
              overflowX: 'auto',
              scrollbarWidth: 'none',
            }}
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  id={`resume-tab-${tab.key}`}
                  onClick={() => setActiveTab(tab.key)}
                  title={tab.label}
                  className={active ? 'pill-tab-active' : ''}
                  style={{
                    flex: 1,
                    padding: '8px 4px',
                    border: `1px solid ${active ? 'var(--brand-primary)35' : 'transparent'}`,
                    cursor: 'pointer',
                    borderRadius: 8,
                    backgroundColor: active ? 'var(--brand-surface-elevated)' : 'transparent',
                    color: active ? brand.colors.primaryDark : 'var(--brand-text-muted)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.18s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                >
                  {React.cloneElement(tab.icon as React.ReactElement<{ size?: number }>, { size: 16 })}
                </button>
              );
            })}
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>

            {/* Templates Tab */}
            {activeTab === 'templates' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <p className="section-overline" style={{ fontSize: 10, marginBottom: 4 }}>Select Template Layout</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {RESUME_TEMPLATES.map((tpl) => {
                    const active = selectedTemplate === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        id={`resume-tpl-btn-${tpl.id}`}
                        onClick={() => setSelectedTemplate(tpl.id)}
                        className="transition-all"
                        style={{
                          padding: '14px 12px',
                          borderRadius: 10,
                          border: `1px solid ${active ? brand.colors.primary : 'var(--brand-surface-border)'}`,
                          backgroundColor: active ? `${brand.colors.primary}08` : 'var(--brand-surface-elevated)',
                          textAlign: 'left',
                          cursor: 'pointer',
                          boxShadow: active ? `0 6px 16px ${brand.colors.accentGlow}` : 'var(--shadow-xs)',
                          transform: active ? 'translateY(-1px)' : 'none',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <span style={{ fontSize: 13, fontWeight: 700, color: active ? brand.colors.primaryDark : 'var(--brand-text-primary)' }}>
                            {tpl.name}
                          </span>
                          {active && (
                            <span 
                              className="badge" 
                              style={{ 
                                backgroundColor: `${brand.colors.primary}15`, 
                                color: brand.colors.primary, 
                                border: `1px solid ${brand.colors.primary}30`,
                                padding: '2px 8px',
                              }}
                            >
                              Active
                            </span>
                          )}
                        </div>
                        <p style={{ fontSize: 10.5, color: 'var(--brand-text-muted)', margin: 0, lineHeight: 1.4 }}>
                          {tpl.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Edit Tab */}
            {activeTab === 'edit' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <p className="section-overline" style={{ fontSize: 10 }}>Personal</p>
                  {resumeData.photoUrl ? (
                    <div style={{ marginBottom: 6 }}>
                      <label className="label">Profile Photo</label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 8, backgroundColor: 'var(--brand-surface-elevated)', borderRadius: 8, border: '1px solid var(--brand-surface-border)' }}>
                        <div style={{ width: 40, height: 40, borderRadius: 20, backgroundImage: `url(${resumeData.photoUrl})`, backgroundSize: 'cover', backgroundPosition: 'center', flexShrink: 0 }} />
                        <span style={{ fontSize: 11, color: 'var(--brand-text-muted)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Profile Photo</span>
                        <button
                          type="button"
                          onClick={() => updateField('photoUrl', '')}
                          style={{ padding: '4px 8px', borderRadius: 6, fontSize: 11, backgroundColor: 'rgba(181, 94, 82, 0.1)', color: 'var(--brand-error)', border: '1px solid rgba(181, 94, 82, 0.2)', cursor: 'pointer', fontWeight: 600 }}
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ marginBottom: 6 }}>
                      <label className="label">Profile Photo (Upload)</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              if (event.target?.result) {
                                updateField('photoUrl', event.target.result as string);
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        style={{
                          width: '100%', fontSize: 12, color: 'var(--brand-text-secondary)',
                          fontFamily: brand.typography.bodyFont, cursor: 'pointer',
                        }}
                      />
                    </div>
                  )}
                  {([
                    { key: 'fullName', label: 'Full Name' },
                    { key: 'title', label: 'Professional Title' },
                    { key: 'email', label: 'Email' },
                    { key: 'phone', label: 'Phone' },
                    { key: 'location', label: 'Location' },
                    { key: 'website', label: 'Website' },
                    { key: 'linkedIn', label: 'LinkedIn' },
                    { key: 'github', label: 'GitHub' },
                  ] as Array<{ key: keyof ResumeData; label: string }>).map(({ key, label }) => (
                    <div key={key}>
                      <label className="label" htmlFor={`resume-field-${key}`}>{label}</label>
                      <input
                        id={`resume-field-${key}`}
                        type="text"
                        value={(resumeData[key] as string) ?? ''}
                        onChange={(e) => updateField(key, e.target.value)}
                        className="input-base"
                      />
                    </div>
                  ))}
                  <div>
                    <label className="label" htmlFor="resume-field-summary">Professional Summary</label>
                    <textarea
                      id="resume-field-summary"
                      rows={4}
                      value={resumeData.summary}
                      onChange={(e) => { updateField('summary', e.target.value); setAiTarget(e.target.value); }}
                      className="input-base"
                      style={{ resize: 'vertical' }}
                    />
                    <button
                      id="resume-polish-summary-btn"
                      onClick={() => setActiveTab('ai')}
                      style={{
                        marginTop: 6,
                        padding: '5px 12px',
                        borderRadius: 6,
                        fontSize: 11.5, fontWeight: 600,
                        backgroundColor: `${brand.colors.primary}12`,
                        color: brand.colors.primaryDark,
                        border: `1px solid ${brand.colors.primary}28`,
                        cursor: 'pointer',
                        fontFamily: brand.typography.bodyFont,
                        transition: 'all 0.15s',
                      }}
                    >
                      ✦ AI Polish →
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <p className="section-overline" style={{ fontSize: 10 }}>Skills</p>
                  {resumeData.skills.map((group, gi) => (
                    <div key={group.id}>
                      <label className="label">{group.category}</label>
                      <input
                        id={`resume-skill-${group.id}`}
                        type="text"
                        value={group.skills.join(', ')}
                        onChange={(e) => {
                          const updated = [...resumeData.skills];
                          updated[gi] = { ...group, skills: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) };
                          updateField('skills', updated);
                        }}
                        className="input-base"
                        placeholder="Comma-separated"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'json' && (
              <CodeEditor value={jsonValue} onChange={setJsonValue} onParsed={handleJsonParsed} label="Resume Data Schema" minHeight={480} />
            )}
            {activeTab === 'ai' && (
              <AIPolishConsole initialText={aiTarget} onAccept={handlePolishAccept} />
            )}
            {activeTab === 'ats' && (
              <ATSCheckerTab
                resumeData={resumeData}
                onImport={(parsed) => {
                  setResumeData(parsed);
                  setJsonValue(JSON.stringify(parsed, null, 2));
                  setActiveTab('edit');
                  setPreviewMode('template');
                }}
                brand={brand}
                parsedImportData={parsedImportData}
                setParsedImportData={setParsedImportData}
                analysisSource={analysisSource}
                setAnalysisSource={setAnalysisSource}
                selectedFile={selectedFile}
                setSelectedFile={setSelectedFile}
                setUploadedFileUrl={setUploadedFileUrl}
                setPreviewMode={setPreviewMode}
              />
            )}
            {activeTab === 'preflight' && (
              <PreFlightAlert targetId="resume-canvas-inner" onProceed={handleExportPdf} autoRun={true} />
            )}
            {activeTab === 'library' && (
              <AssetLibrary
                assetType="resume"
                emptyLabel="Save your first resume to see it here."
                onLoad={(asset) => {
                  setResumeData(asset.payload);
                  setJsonValue(JSON.stringify(asset.payload, null, 2));
                  setActiveTab('edit');
                }}
              />
            )}
          </div>
        </div>
 
        {/* Resize Handler */}
        <div
          onMouseDown={startResizing}
          style={{
            width: 6,
            cursor: 'col-resize',
            backgroundColor: 'transparent',
            borderRight: '1px solid var(--brand-surface-border)',
            zIndex: 10,
            transition: 'background-color 0.15s',
            marginRight: -3,
            marginLeft: -3,
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--brand-primary)44'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        />
 
        {/* ── Resume Preview ── */}
        <div
          ref={previewContainerRef}
          className="canvas-grid-pattern"
          style={{
            flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', overflow: 'hidden', padding: 32,
            gap: 20,
          }}
        >
          {/* Preview Mode Toggle */}
          {uploadedFileUrl && (
            <div
              style={{
                position: 'absolute',
                top: 80, // below header
                right: 32,
                zIndex: 50,
                display: 'flex',
                gap: 4,
                backgroundColor: 'var(--brand-surface-elevated)',
                padding: 4,
                borderRadius: 8,
                border: '1px solid var(--brand-surface-border)',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <button
                onClick={() => setPreviewMode('template')}
                style={{
                  padding: '6px 12px',
                  fontSize: 11.5,
                  fontWeight: 600,
                  borderRadius: 6,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: previewMode === 'template' ? 'var(--brand-primary)' : 'transparent',
                  color: previewMode === 'template' ? '#fff' : 'var(--brand-text-muted)',
                  fontFamily: brand.typography.bodyFont,
                  transition: 'all 0.15s',
                }}
              >
                Template Viewer
              </button>
              <button
                onClick={() => setPreviewMode('original')}
                style={{
                  padding: '6px 12px',
                  fontSize: 11.5,
                  fontWeight: 600,
                  borderRadius: 6,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: previewMode === 'original' ? 'var(--brand-primary)' : 'transparent',
                  color: previewMode === 'original' ? '#fff' : 'var(--brand-text-muted)',
                  fontFamily: brand.typography.bodyFont,
                  transition: 'all 0.15s',
                }}
              >
                Original Resume
              </button>
            </div>
          )}

          {/* If previewMode is original */}
          {previewMode === 'original' && uploadedFileUrl ? (
            <div style={{ width: '100%', height: '100%', maxWidth: 850, backgroundColor: 'var(--brand-surface)', borderRadius: 12, overflow: 'hidden', border: '1px solid var(--brand-surface-border)', boxShadow: 'var(--shadow-md)' }}>
              {selectedFile?.type === 'pdf' || selectedFile?.type === 'txt' || selectedFile?.type === 'json' ? (
                <iframe src={uploadedFileUrl} style={{ width: '100%', height: '100%', border: 'none' }} title="Resume Preview" />
              ) : (
                <div style={{ padding: 24, textAlign: 'center', color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont }}>Unsupported preview type</div>
              )}
            </div>
          ) : (
            <ResumeCanvas
              ref={canvasRef}
              data={activeTab === 'ats' && analysisSource === 'uploaded' && parsedImportData ? parsedImportData : resumeData}
              templateId={selectedTemplate}
              scale={computedScale}
            />
          )}

          <div
            className="glass-panel"
            style={{
              display: 'flex', alignItems: 'center', gap: 16,
              padding: '8px 24px',
              borderRadius: 100,
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <span style={{ fontSize: 12, color: 'var(--brand-text-muted)', fontFamily: brand.typography.monoFont }}>
              A4 · 210 × 297mm
            </span>
            <div style={{ width: 1, height: 14, backgroundColor: 'rgba(216, 223, 213, 0.5)' }} />
            <span style={{ fontSize: 12, color: 'var(--brand-text-muted)', fontFamily: brand.typography.monoFont }}>
              Print-Ready · {brand.displayName}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
