'use client';

import React, { useCallback, useRef, useState } from 'react';
import { useBrand } from '@/context/BrandContext';
import PosterCanvas, {
  type MicroKnobs,
  type PosterCanvasRef,
  type PosterData,
} from '@/components/posters/PosterCanvas';
import ExportRegistry, {
  generateVerificationCode,
  saveToRegistry,
} from '@/components/posters/ExportRegistry';
import CodeEditor from '@/components/shared/CodeEditor';
import PreFlightAlert from '@/components/shared/PreFlightAlert';
import { Save, Download, Upload, Edit3, Code2, ShieldCheck, BookMarked } from 'lucide-react';

// ──────────────────────────────────────────────────────────────
//  Defaults
// ──────────────────────────────────────────────────────────────
const DEFAULT_POSTER_DATA: PosterData = {
  recipientName: 'Jane Doe',
  title: 'Certificate of Achievement',
  subtitle: 'This certifies that',
  bodyText: 'has successfully completed all program requirements and demonstrated exemplary academic performance throughout the course.',
  issueDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
  courseName: 'Advanced Web Development with React & Next.js',
  instructorName: 'Dr. Sarah Mitchell',
  verificationCode: '',
  accentColor: '',
  logoUrl: '/logos/edmentor-logo.png',
};

const DEFAULT_KNOBS: MicroKnobs = {
  paddingX: 64,
  paddingY: 64,
  titleSize: 68,
  subtitleSize: 24,
  bodySize: 26,
  nameSize: 80,
  lineHeight: 1.5,
  borderRadius: 24,
  showBorder: true,
  borderOpacity: 25,
  showWatermark: true,
  bgGradientAngle: 145,
  bgBlur: 20,
  bgDimOpacity: 65,
};

type AspectRatio = '1:1' | 'A4' | '16:9' | '4:5';

const ASPECT_OPTIONS: { value: AspectRatio; label: string }[] = [
  { value: '1:1', label: 'Square' },
  { value: 'A4',  label: 'A4' },
  { value: '16:9', label: '16:9' },
  { value: '4:5', label: '4:5' },
];

// ──────────────────────────────────────────────────────────────
//  Knob Slider
// ──────────────────────────────────────────────────────────────
function KnobSlider({ label, value, min, max, step = 1, onChange, unit = '' }: {
  label: string; value: number; min: number; max: number;
  step?: number; onChange: (v: number) => void; unit?: string;
}) {
  const { brand } = useBrand();
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span className="label" style={{ marginBottom: 0 }}>{label}</span>
        <span style={{ fontSize: 11, fontWeight: 600, color: brand.colors.primary, fontFamily: brand.typography.monoFont }}>
          {value}{unit}
        </span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{
          width: '100%', height: 4, borderRadius: 2,
          appearance: 'none', cursor: 'pointer', outline: 'none',
          background: `linear-gradient(90deg, ${brand.colors.primary} 0%, ${brand.colors.primary} ${((value - min) / (max - min)) * 100}%, var(--brand-surface-border) ${((value - min) / (max - min)) * 100}%, var(--brand-surface-border) 100%)`,
          accentColor: brand.colors.primary,
        }}
      />
    </div>
  );
}

// ──────────────────────────────────────────────────────────────
//  Page
// ──────────────────────────────────────────────────────────────
export default function PostersPage() {
  const { brand } = useBrand();
  const canvasRef = useRef<PosterCanvasRef>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  const [posterData, setPosterData] = useState<PosterData>({
    ...DEFAULT_POSTER_DATA,
    verificationCode: generateVerificationCode(brand.assets.verificationPrefix),
  });
  const [knobs, setKnobs] = useState<MicroKnobs>(DEFAULT_KNOBS);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [jsonValue, setJsonValue] = useState(JSON.stringify(DEFAULT_POSTER_DATA, null, 2));
  const [activeTab, setActiveTab] = useState<'form' | 'json' | 'preflight' | 'registry'>('form');
  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [leftPanelWidth, setLeftPanelWidth] = useState(296);
  const [computedScale, setComputedScale] = useState(0.38);

  const ASPECT_CONFIGS = React.useMemo(() => ({
    '1:1': { width: 1080, height: 1080 },
    'A4': { width: 794, height: 1123 },
    '16:9': { width: 1920, height: 1080 },
    '4:5': { width: 1080, height: 1350 },
  }), []);

  // ResizeObserver to dynamically update preview scale based on available space and aspect ratio
  React.useEffect(() => {
    if (!previewContainerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const availableWidth = entry.contentRect.width - 64; // 32px padding on both sides
        const availableHeight = entry.contentRect.height - 64;
        if (availableWidth > 0 && availableHeight > 0) {
          const targetCfg = ASPECT_CONFIGS[aspectRatio];
          const scaleX = availableWidth / targetCfg.width;
          const scaleY = availableHeight / targetCfg.height;
          let newScale = Math.min(scaleX, scaleY);
          // Clamp the scale to a sensible range
          newScale = Math.min(0.85, Math.max(0.2, newScale));
          setComputedScale(newScale);
        }
      }
    });
    resizeObserver.observe(previewContainerRef.current);
    return () => resizeObserver.disconnect();
  }, [aspectRatio, ASPECT_CONFIGS]);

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
    setPosterData((prev) => ({ ...prev, ...(parsed as Partial<PosterData>) }));
  }, []);

  const updateField = useCallback(<K extends keyof PosterData>(key: K, value: PosterData[K]) => {
    setPosterData((prev) => {
      const next = { ...prev, [key]: value };
      setJsonValue(JSON.stringify(next, null, 2));
      return next;
    });
  }, []);

  const updateKnob = useCallback(<K extends keyof MicroKnobs>(key: K, value: MicroKnobs[K]) => {
    setKnobs((prev) => ({ ...prev, [key]: value }));
  }, []);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const bgOverride = params.get('bgOverride');
      if (bgOverride) {
        updateField('bgOverride', bgOverride);
      }
      const tab = params.get('tab');
      if (tab === 'form' || tab === 'json' || tab === 'preflight' || tab === 'registry') {
        setActiveTab(tab);
      }
    }
  }, [updateField]);

  const handleExport = useCallback(async () => {
    if (!canvasRef.current) return;
    setExporting(true); setExportSuccess(false);
    try {
      const dataUrl = await canvasRef.current.exportPng();
      const fileSize = Math.round((dataUrl.length * 3) / 4);
      
      const targetId = editingRecordId || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      
      await saveToRegistry({
        id: targetId,
        timestamp: new Date(),
        recipientName: posterData.recipientName,
        title: posterData.title,
        brandId: brand.id,
        aspectRatio,
        dataUrl,
        verificationCode: posterData.verificationCode,
        fileSize,
        fullData: posterData,
      }, editingRecordId || undefined);

      if (!editingRecordId) {
        setEditingRecordId(targetId);
      }

      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${brand.id}-${posterData.verificationCode}.png`;
      a.click();
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 2500);
    } finally {
      setExporting(false);
    }
  }, [posterData, brand, aspectRatio, editingRecordId]);

  const handleEditFromRegistry = useCallback((record: any) => {
    if (record.fullData) {
      setPosterData(record.fullData);
      setEditingRecordId(record.id);
      setActiveTab('form');
    } else {
      alert("This poster was saved before the edit feature was added, so its data cannot be restored.");
    }
  }, []);

  const handleSaveToWorkspace = useCallback(async () => {
    if (!canvasRef.current || !editingRecordId) return;
    setSaving(true);
    try {
      const dataUrl = await canvasRef.current.exportPng();
      const fileSize = Math.round((dataUrl.length * 3) / 4);
      await saveToRegistry({
        id: editingRecordId,
        timestamp: new Date(),
        recipientName: posterData.recipientName,
        title: posterData.title,
        brandId: brand.id,
        aspectRatio,
        dataUrl,
        verificationCode: posterData.verificationCode,
        fileSize,
        fullData: posterData,
      }, editingRecordId);
    } finally {
      setSaving(false);
    }
  }, [posterData, brand, aspectRatio, editingRecordId]);

  const TABS = [
    { key: 'form' as const, label: 'Edit', icon: <Edit3 size={13} /> },
    { key: 'json' as const, label: 'JSON', icon: <Code2 size={13} /> },
    { key: 'preflight' as const, label: 'Review', icon: <ShieldCheck size={13} /> },
    { key: 'registry' as const, label: 'Library', icon: <BookMarked size={13} /> },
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
            Certificates
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Aspect Switcher */}
          <div
            style={{
              display: 'flex', gap: 3, padding: 4,
              backgroundColor: 'var(--brand-background)',
              border: '1px solid var(--brand-surface-border)',
              borderRadius: 10,
            }}
          >
            {ASPECT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                id={`aspect-${opt.value}`}
                onClick={() => setAspectRatio(opt.value)}
                style={{
                  padding: '5px 12px',
                  borderRadius: 7, fontSize: 12, fontWeight: 600,
                  border: 'none', cursor: 'pointer',
                  fontFamily: brand.typography.bodyFont,
                  backgroundColor: aspectRatio === opt.value ? brand.colors.primary : 'transparent',
                  color: aspectRatio === opt.value ? '#FDF8F4' : 'var(--brand-text-muted)',
                  transition: 'all 0.18s',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Save / Update */}
          {editingRecordId && (
            <button
              onClick={handleSaveToWorkspace}
              disabled={saving}
              title="Save Changes"
              style={{
                opacity: saving ? 0.7 : 1,
                cursor: saving ? 'wait' : 'pointer',
                backgroundColor: `${brand.colors.primary}15`,
                border: `1px solid ${brand.colors.primary}30`,
                padding: '8px 10px',
                borderRadius: 8,
                color: brand.colors.primaryDark,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease'
              }}
            >
              <Save size={18} strokeWidth={2.5} />
            </button>
          )}

          {/* Export */}
          <button
            id="poster-export-btn"
            onClick={handleExport}
            disabled={exporting}
            title="Export PNG"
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
            width: leftPanelWidth,
            flexShrink: 0,
            backgroundColor: 'var(--brand-surface-elevated)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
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
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  id={`poster-tab-${tab.key}`}
                  onClick={() => setActiveTab(tab.key)}
                  title={tab.label}
                  className={active ? 'pill-tab-active' : ''}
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
                  {React.cloneElement(tab.icon as React.ReactElement<{ size?: number }>, { size: 16 })}
                </button>
              );
            })}
          </div>

          {/* Tab content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>

            {/* Form Tab */}
            {activeTab === 'form' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                {/* Content fields */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <p className="section-overline" style={{ fontSize: 10 }}>Content</p>
                  {([
                    { key: 'recipientName', label: 'Recipient Name' },
                    { key: 'title', label: 'Certificate Title' },
                    { key: 'subtitle', label: 'Subtitle' },
                    { key: 'courseName', label: 'Course Name' },
                    { key: 'instructorName', label: 'Instructor' },
                    { key: 'issueDate', label: 'Issue Date' },
                  ] as Array<{ key: keyof PosterData; label: string }>).map(({ key, label }) => (
                    <div key={key}>
                      <label className="label" htmlFor={`poster-field-${key}`}>{label}</label>
                      <input
                        id={`poster-field-${key}`}
                        type="text"
                        value={posterData[key] as string}
                        onChange={(e) => updateField(key, e.target.value)}
                        className="input-base"
                      />
                    </div>
                  ))}
                  <div>
                    <label className="label" htmlFor="poster-field-bodyText">Body Text</label>
                    <textarea
                      id="poster-field-bodyText"
                      rows={3}
                      value={posterData.bodyText}
                      onChange={(e) => updateField('bodyText', e.target.value)}
                      className="input-base"
                      style={{ resize: 'vertical' }}
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="poster-field-accentColor">Accent Color</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input
                        id="poster-field-accentColor"
                        type="color"
                        value={posterData.accentColor || brand.colors.primary}
                        onChange={(e) => updateField('accentColor', e.target.value)}
                        style={{ width: 40, height: 34, borderRadius: 7, border: '1px solid var(--brand-surface-border)', padding: 2, cursor: 'pointer', backgroundColor: 'transparent' }}
                      />
                      <input
                        type="text"
                        value={posterData.accentColor || brand.colors.primary}
                        onChange={(e) => updateField('accentColor', e.target.value)}
                        className="input-base"
                        style={{ flex: 1 }}
                        placeholder="#A08060"
                      />
                    </div>
                  </div>
                  {/* ── Certificate Logo Selection & Manual Upload ── */}
                  <div>
                    <label className="label">Certificate Logo</label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                        {[
                          { label: 'EdMentor', url: '/logos/edmentor-logo.png', icon: '🎓' },
                          { label: 'Favicon', url: '/logos/favicon.png', icon: '✦' },
                          { label: 'EdSphere', url: '/logos/edsphere-logo.png', icon: '🧭' },
                        ].map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => updateField('logoUrl', item.url)}
                            style={{
                              padding: '6px 4px', borderRadius: 8, fontSize: 11, fontWeight: 600,
                              border: `1px solid ${posterData.logoUrl === item.url ? brand.colors.primary : 'var(--brand-surface-border)'}`,
                              backgroundColor: posterData.logoUrl === item.url ? `${brand.colors.primary}18` : 'transparent',
                              color: 'var(--brand-text-primary)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                              cursor: 'pointer', fontFamily: brand.typography.bodyFont,
                            }}
                          >
                            <span>{item.icon}</span>
                            <span>{item.label}</span>
                          </button>
                        ))}
                      </div>

                      <label
                        htmlFor="poster-logo-file-upload"
                        className="btn-secondary"
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                          padding: '6px 12px', fontSize: 11.5, cursor: 'pointer', width: '100%',
                        }}
                      >
                        <Upload size={14} /> Import Custom Logo
                      </label>
                      <input
                        id="poster-logo-file-upload"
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

                  {/* ── Text Color Control ── */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <label className="label" style={{ marginBottom: 0 }}>Text Color</label>
                      {/* Gradient / Solid toggle */}
                      <div style={{ display: 'flex', gap: 3, padding: 3, backgroundColor: 'var(--brand-background)', border: '1px solid var(--brand-surface-border)', borderRadius: 8 }}>
                        <button
                          id="poster-text-mode-gradient"
                          onClick={() => updateField('textColor', undefined)}
                          style={{
                            padding: '3px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                            border: 'none', cursor: 'pointer', fontFamily: brand.typography.bodyFont,
                            backgroundColor: !posterData.textColor ? brand.colors.primary : 'transparent',
                            color: !posterData.textColor ? '#fff' : 'var(--brand-text-muted)',
                            transition: 'all 0.15s',
                          }}
                        >
                          ✦ Gradient
                        </button>
                        <button
                          id="poster-text-mode-solid"
                          onClick={() => updateField('textColor', posterData.textColor || '#ffffff')}
                          style={{
                            padding: '3px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                            border: 'none', cursor: 'pointer', fontFamily: brand.typography.bodyFont,
                            backgroundColor: !!posterData.textColor ? brand.colors.primary : 'transparent',
                            color: !!posterData.textColor ? '#fff' : 'var(--brand-text-muted)',
                            transition: 'all 0.15s',
                          }}
                        >
                          ● Solid
                        </button>
                      </div>
                    </div>

                    {posterData.textColor ? (
                      /* Solid color picker */
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <input
                          id="poster-field-textColor"
                          type="color"
                          value={posterData.textColor}
                          onChange={(e) => updateField('textColor', e.target.value)}
                          style={{ width: 40, height: 34, borderRadius: 7, border: '1px solid var(--brand-surface-border)', padding: 2, cursor: 'pointer', backgroundColor: 'transparent', flexShrink: 0 }}
                        />
                        <input
                          type="text"
                          value={posterData.textColor}
                          onChange={(e) => updateField('textColor', e.target.value)}
                          className="input-base"
                          style={{ flex: 1 }}
                          placeholder="#ffffff"
                        />
                        {/* Quick white / black presets */}
                        {['#ffffff', '#000000', '#f0e6d3', '#1a1a2e'].map((preset) => (
                          <button
                            key={preset}
                            title={preset}
                            onClick={() => updateField('textColor', preset)}
                            style={{
                              width: 22, height: 22, borderRadius: 4, flexShrink: 0,
                              backgroundColor: preset, cursor: 'pointer',
                              border: posterData.textColor === preset
                                ? `2px solid ${brand.colors.primary}`
                                : '2px solid var(--brand-surface-border)',
                            }}
                          />
                        ))}
                      </div>
                    ) : (
                      /* Gradient mode hint */
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 8, backgroundColor: `${brand.colors.primary}0D`, border: `1px dashed ${brand.colors.primary}33` }}>
                        <div style={{ width: 28, height: 14, borderRadius: 3, background: `linear-gradient(135deg, ${brand.colors.textPrimary || '#fff'}, ${posterData.accentColor || brand.colors.primary})`, flexShrink: 0 }} />
                        <span style={{ fontSize: 11, color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont }}>
                          Using gradient — switch to <strong>Solid</strong> to pick a flat color
                        </span>
                      </div>
                    )}
                  </div>

                  {posterData.bgOverride ? (
                    <div style={{ marginTop: 12 }}>
                      <label className="label">Background Override Image</label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 8, backgroundColor: 'var(--brand-surface-elevated)', borderRadius: 8, border: '1px solid var(--brand-surface-border)' }}>
                        <div style={{ width: 40, height: 40, borderRadius: 4, backgroundImage: `url(${posterData.bgOverride})`, backgroundSize: 'cover', backgroundPosition: 'center', flexShrink: 0 }} />
                        <span style={{ fontSize: 11, color: 'var(--brand-text-muted)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {posterData.bgOverride.startsWith('/api/proxy-image') || posterData.bgOverride.startsWith('http')
                            ? 'Canva Background'
                            : 'Uploaded Image'}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateField('bgOverride', undefined)}
                          style={{ padding: '4px 8px', borderRadius: 6, fontSize: 11, backgroundColor: 'rgba(181, 94, 82, 0.1)', color: 'var(--brand-error)', border: '1px solid rgba(181, 94, 82, 0.2)', cursor: 'pointer', fontWeight: 600 }}
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ marginTop: 12 }}>
                      <label className="label">Background Image (Upload)</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              if (event.target?.result) {
                                updateField('bgOverride', event.target.result as string);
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
                </div>

                {/* Knobs */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <p className="section-overline" style={{ fontSize: 10 }}>Adjustments</p>
                  <KnobSlider label="Padding X" value={knobs.paddingX} min={24} max={120} onChange={(v) => updateKnob('paddingX', v)} unit="px" />
                  <KnobSlider label="Padding Y" value={knobs.paddingY} min={24} max={120} onChange={(v) => updateKnob('paddingY', v)} unit="px" />
                  <KnobSlider label="Title Size" value={knobs.titleSize} min={32} max={120} onChange={(v) => updateKnob('titleSize', v)} unit="px" />
                  <KnobSlider label="Name Size" value={knobs.nameSize} min={40} max={140} onChange={(v) => updateKnob('nameSize', v)} unit="px" />
                  <KnobSlider label="Body Size" value={knobs.bodySize} min={14} max={48} onChange={(v) => updateKnob('bodySize', v)} unit="px" />
                  <KnobSlider label="Line Height" value={knobs.lineHeight} min={1.0} max={2.5} step={0.05} onChange={(v) => updateKnob('lineHeight', v)} />
                  <KnobSlider label="Border Radius" value={knobs.borderRadius} min={0} max={60} onChange={(v) => updateKnob('borderRadius', v)} unit="px" />
                  <KnobSlider label="BG Angle" value={knobs.bgGradientAngle} min={0} max={360} onChange={(v) => updateKnob('bgGradientAngle', v)} unit="°" />

                  {/* Background Image Controls — only shown when a bg image is active */}
                  {posterData.bgOverride && (
                    <>
                      <div style={{ height: 1, backgroundColor: 'var(--brand-surface-border)', margin: '4px 0' }} />
                      <p className="section-overline" style={{ fontSize: 10, marginBottom: 2 }}>Background Image</p>

                      {/* Blur toggle buttons + slider */}
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <span className="label" style={{ marginBottom: 0 }}>Background Blur</span>
                          <div style={{ display: 'flex', gap: 3, padding: 3, backgroundColor: 'var(--brand-background)', border: '1px solid var(--brand-surface-border)', borderRadius: 8 }}>
                            <button
                              id="poster-bg-blur-off"
                              onClick={() => updateKnob('bgBlur', 0)}
                              style={{
                                padding: '2px 9px', borderRadius: 5, fontSize: 10.5, fontWeight: 600,
                                border: 'none', cursor: 'pointer', fontFamily: brand.typography.bodyFont,
                                backgroundColor: knobs.bgBlur === 0 ? brand.colors.primary : 'transparent',
                                color: knobs.bgBlur === 0 ? '#fff' : 'var(--brand-text-muted)',
                                transition: 'all 0.15s',
                              }}
                            >
                              ◉ Visible
                            </button>
                            <button
                              id="poster-bg-blur-on"
                              onClick={() => updateKnob('bgBlur', knobs.bgBlur === 0 ? 20 : knobs.bgBlur)}
                              style={{
                                padding: '2px 9px', borderRadius: 5, fontSize: 10.5, fontWeight: 600,
                                border: 'none', cursor: 'pointer', fontFamily: brand.typography.bodyFont,
                                backgroundColor: knobs.bgBlur > 0 ? brand.colors.primary : 'transparent',
                                color: knobs.bgBlur > 0 ? '#fff' : 'var(--brand-text-muted)',
                                transition: 'all 0.15s',
                              }}
                            >
                              ◌ Blurred
                            </button>
                          </div>
                        </div>
                        {knobs.bgBlur > 0 && (
                          <KnobSlider label="Blur Amount" value={knobs.bgBlur} min={1} max={30} onChange={(v) => updateKnob('bgBlur', v)} unit="px" />
                        )}
                      </div>

                      {/* Dim overlay slider */}
                      <KnobSlider label="Background Dim" value={knobs.bgDimOpacity} min={0} max={90} onChange={(v) => updateKnob('bgDimOpacity', v)} unit="%" />
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: -8 }}>
                        <span style={{ fontSize: 9.5, color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont }}>Raw image</span>
                        <span style={{ fontSize: 9.5, color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont }}>Very dark</span>
                      </div>
                      <div style={{ height: 1, backgroundColor: 'var(--brand-surface-border)', margin: '4px 0' }} />
                    </>
                  )}


                  {/* Toggles */}
                  <div style={{ display: 'flex', gap: 8 }}>
                    {[{ key: 'showBorder', label: 'Border' }, { key: 'showWatermark', label: 'Watermark' }].map(({ key, label }) => (
                      <button
                        key={key}
                        id={`poster-toggle-${key}`}
                        onClick={() => updateKnob(key as keyof MicroKnobs, !knobs[key as keyof MicroKnobs] as MicroKnobs[keyof MicroKnobs])}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 5,
                          padding: '6px 12px',
                          borderRadius: 7, fontSize: 12, fontWeight: 600,
                          cursor: 'pointer', fontFamily: brand.typography.bodyFont,
                          backgroundColor: knobs[key as keyof MicroKnobs] ? `${brand.colors.primary}15` : 'var(--brand-background)',
                          color: knobs[key as keyof MicroKnobs] ? brand.colors.primaryDark : 'var(--brand-text-muted)',
                          border: `1px solid ${knobs[key as keyof MicroKnobs] ? brand.colors.primary + '35' : 'var(--brand-surface-border)'}`,
                          transition: 'all 0.15s',
                        }}
                      >
                        <span style={{ fontSize: 9 }}>
                          {knobs[key as keyof MicroKnobs] ? '●' : '○'}
                        </span>
                        {label}
                      </button>
                    ))}
                  </div>
                  {knobs.showBorder && (
                    <KnobSlider label="Border Opacity" value={knobs.borderOpacity} min={5} max={100} onChange={(v) => updateKnob('borderOpacity', v)} unit="%" />
                  )}
                </div>
              </div>
            )}

            {activeTab === 'json' && (
              <CodeEditor value={jsonValue} onChange={setJsonValue} onParsed={handleJsonParsed} label="Poster Schema Payload" minHeight={400} />
            )}
            {activeTab === 'preflight' && (
              <PreFlightAlert targetId="poster-canvas-inner" onProceed={handleExport} autoRun={true} />
            )}
            {activeTab === 'registry' && <ExportRegistry onEdit={handleEditFromRegistry} />}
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

        {/* ── Canvas Area ── */}
        <div
          ref={previewContainerRef}
          className="canvas-grid-pattern"
          style={{
            flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', overflow: 'hidden', padding: 32,
            gap: 20,
          }}
        >
          <PosterCanvas ref={canvasRef} data={posterData} knobs={knobs} aspectRatio={aspectRatio} scale={computedScale} />

          {/* Meta bar */}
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
              {aspectRatio === '1:1' ? '1080×1080' : aspectRatio === 'A4' ? '794×1123' : aspectRatio === '16:9' ? '1920×1080' : '1080×1350'} px
            </span>
            <div style={{ width: 1, height: 14, backgroundColor: 'rgba(216, 223, 213, 0.5)' }} />
            <span style={{ fontSize: 12, color: 'var(--brand-text-muted)', fontFamily: brand.typography.monoFont }}>
              2× · {brand.displayName}
            </span>
            <div style={{ width: 1, height: 14, backgroundColor: 'rgba(216, 223, 213, 0.5)' }} />
            <span style={{ fontSize: 11, color: brand.colors.primary, fontFamily: brand.typography.monoFont }}>
              {posterData.verificationCode}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
