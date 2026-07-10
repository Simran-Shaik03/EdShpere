'use client';

import React, { useCallback, useState } from 'react';
import { useBrand } from '@/context/BrandContext';
import { Upload, FileText, CheckCircle2, AlertCircle, HelpCircle, Loader2 } from 'lucide-react';
import { ResumeData } from './ResumeCanvas';

interface ATSCheckerTabProps {
  resumeData: ResumeData;
  onImport: (parsed: ResumeData) => void;
  brand: ReturnType<typeof useBrand>['brand'];
  parsedImportData: ResumeData | null;
  setParsedImportData: (data: ResumeData | null) => void;
  analysisSource: 'workspace' | 'uploaded';
  setAnalysisSource: (src: 'workspace' | 'uploaded') => void;
  selectedFile: { name: string; size: number; type: string } | null;
  setSelectedFile: (file: { name: string; size: number; type: string } | null) => void;
  setUploadedFileUrl: (url: string | null) => void;
  setPreviewMode?: (mode: 'template' | 'original') => void;
}

interface ATSCheckResult {
  atsScore: number;
  verdict: 'excellent' | 'good' | 'needs_work';
  keywordAnalysis: {
    found: string[];
    missing: string[];
  };
  sections: {
    title: string;
    score: number;
    passed: boolean;
    feedback: string;
    recommendations: string[];
  }[];
}

export default function ATSCheckerTab({
  resumeData,
  onImport,
  brand,
  parsedImportData,
  setParsedImportData,
  analysisSource,
  setAnalysisSource,
  selectedFile,
  setSelectedFile,
  setUploadedFileUrl,
  setPreviewMode,
}: ATSCheckerTabProps) {
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [result, setResult] = useState<ATSCheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile({
      name: file.name,
      size: file.size,
      type: file.name.split('.').pop()?.toLowerCase() || '',
    });
    setParsedImportData(null);
    setError(null);

    const reader = new FileReader();
    const objectUrl = URL.createObjectURL(file);
    setUploadedFileUrl(objectUrl);
    setPreviewMode?.('original');

    if (file.name.endsWith('.json')) {
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string) as ResumeData;
          // Basic schema check
          if (!parsed.fullName || !parsed.summary) {
            throw new Error('Missing standard resume fields like fullName or summary.');
          }
          setParsedImportData(parsed);
          setAnalysisSource('uploaded');
        } catch (err) {
          setError(`Invalid JSON Resume format: ${err instanceof Error ? err.message : String(err)}`);
        }
      };
      reader.readAsText(file);
    } else if (file.name.endsWith('.txt')) {
      setParsing(true);
      reader.onload = async (event) => {
        try {
          const text = event.target?.result as string;
          const res = await fetch('/api/parse-resume', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rawText: text }),
          });
          if (!res.ok) throw new Error(await res.text());
          const data = await res.json();
          setParsedImportData(data);
          setAnalysisSource('uploaded');
        } catch (err) {
          setError(`Failed to parse text resume: ${err instanceof Error ? err.message : String(err)}`);
        } finally {
          setParsing(false);
        }
      };
      reader.readAsText(file);
    } else if (file.name.endsWith('.pdf')) {
      setParsing(true);
      reader.onload = async (event) => {
        try {
          const base64 = event.target?.result as string;
          const res = await fetch('/api/parse-resume', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fileBase64: base64, mimeType: 'application/pdf' }),
          });
          if (!res.ok) throw new Error(await res.text());
          const data = await res.json();
          setParsedImportData(data);
          setAnalysisSource('uploaded');
        } catch (err) {
          setError(`Failed to parse PDF resume: ${err instanceof Error ? err.message : String(err)}`);
        } finally {
          setParsing(false);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setError('Unsupported file type. Please upload a PDF, JSON, or TXT file.');
    }
  }, []);

  const handleImportClick = useCallback(() => {
    if (parsedImportData) {
      onImport(parsedImportData);
      // Removed file clearing logic so the ATS checker keeps the uploaded resume
      setAnalysisSource('workspace');
    }
  }, [parsedImportData, onImport, setAnalysisSource]);

  const handleClearFile = useCallback(() => {
    setSelectedFile(null);
    setParsedImportData(null);
    setUploadedFileUrl(null);
    setPreviewMode?.('template');
    setAnalysisSource('workspace');
    setResult(null);
  }, [setPreviewMode]);

  const handleCheckATS = useCallback(async () => {
    if (!targetRole.trim()) {
      setError('Please provide a target role name.');
      return;
    }

    setLoading(true);
    setResult(null);
    setError(null);

    const activeResume = analysisSource === 'uploaded' && parsedImportData ? parsedImportData : resumeData;

    try {
      const res = await fetch('/api/check-ats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeData: activeResume,
          targetRole,
          jobDescription: jobDescription || undefined,
        }),
      });

      if (!res.ok) {
        throw new Error(await res.text());
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(`ATS score check failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setLoading(false);
    }
  }, [resumeData, parsedImportData, analysisSource, targetRole, jobDescription]);

  const inputStyle = {
    backgroundColor: 'var(--brand-surface-elevated)',
    border: '1px solid var(--brand-surface-border)',
    color: 'var(--brand-text-primary)',
    borderRadius: 8,
    padding: '9px 13px',
    fontFamily: brand.typography.bodyFont,
    fontSize: 13.5,
    outline: 'none',
    width: '100%',
    boxShadow: 'var(--shadow-xs)',
    transition: 'all 0.2s ease',
  };

  const getVerdictColor = (verdict: ATSCheckResult['verdict']) => {
    if (verdict === 'excellent') return brand.colors.success;
    if (verdict === 'good') return brand.colors.warning;
    return brand.colors.error;
  };

  const getVerdictLabel = (verdict: ATSCheckResult['verdict']) => {
    if (verdict === 'excellent') return 'Excellent Match';
    if (verdict === 'good') return 'Moderate Match';
    return 'Needs Optimization';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      
      {/* ── Section 1: Resume Import ── */}
      <div
        style={{
          border: '1px solid var(--brand-surface-border)',
          borderRadius: 12,
          padding: 16,
          backgroundColor: 'var(--brand-surface)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <p className="section-overline" style={{ fontSize: 10, margin: 0 }}>Import Resume from Device</p>
        
        <div
          style={{
            border: '2px dashed var(--brand-surface-border)',
            borderRadius: 10,
            padding: '24px 16px',
            textAlign: 'center',
            backgroundColor: 'var(--brand-background)',
            position: 'relative',
            cursor: 'pointer',
            transition: 'border-color 0.2s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = brand.colors.primary}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--brand-surface-border)'}
        >
          <input
            type="file"
            accept=".pdf,.json,.txt"
            onChange={handleFileUpload}
            style={{
              position: 'absolute',
              inset: 0,
              opacity: 0,
              cursor: 'pointer',
              width: '100%',
            }}
          />
          <Upload size={24} style={{ color: 'var(--brand-text-muted)', margin: '0 auto 8px', display: 'block' }} />
          <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--brand-text-primary)', margin: '0 0 4px' }}>
            Click to upload PDF, JSON, or TXT
          </p>
          <p style={{ fontSize: 11, color: 'var(--brand-text-muted)', margin: 0 }}>
            Supports standard resume documents up to 5MB
          </p>
        </div>

        {/* Selected File & Import Action */}
        {selectedFile && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                padding: 12,
                borderRadius: 8,
                backgroundColor: 'var(--brand-surface-elevated)',
                border: '1px solid var(--brand-surface-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <FileText size={18} style={{ color: brand.colors.primary, flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--brand-text-primary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {selectedFile.name}
                  </p>
                  <p style={{ fontSize: 10, color: 'var(--brand-text-muted)', margin: 0 }}>
                    {(selectedFile.size / 1024).toFixed(1)} KB · {selectedFile.type.toUpperCase()}
                  </p>
                </div>
              </div>

              {parsing ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--brand-text-secondary)', fontWeight: 600 }}>
                  <Loader2 size={14} className="animate-spin" /> Parsing…
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={handleImportClick}
                    disabled={!parsedImportData}
                    className="btn-primary"
                    style={{
                      padding: '6px 12px',
                      fontSize: 12,
                      borderRadius: 6,
                      cursor: parsedImportData ? 'pointer' : 'not-allowed',
                      opacity: parsedImportData ? 1 : 0.5,
                    }}
                  >
                    📥 Load into Builder
                  </button>
                  <button
                    onClick={handleClearFile}
                    style={{
                      padding: '6px 12px',
                      fontSize: 12,
                      borderRadius: 6,
                      border: '1px solid rgba(239, 68, 68, 0.2)',
                      backgroundColor: 'rgba(239, 68, 68, 0.06)',
                      color: '#f87171',
                      cursor: 'pointer',
                      fontWeight: 600,
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div style={{ padding: 10, borderRadius: 6, backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444', fontSize: 11.5 }}>
                <strong>Error:</strong> {error}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Section 2: ATS Checker Setup ── */}
      <div
        style={{
          border: '1px solid var(--brand-surface-border)',
          borderRadius: 12,
          padding: 16,
          backgroundColor: 'var(--brand-surface)',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <p className="section-overline" style={{ fontSize: 10, margin: 0 }}>ATS Compatibility Settings</p>
        
        {parsedImportData && (
          <div>
            <label className="label">Resume Source for Analysis</label>
            <div style={{ display: 'flex', gap: 6, padding: 4, backgroundColor: 'var(--brand-background)', border: '1px solid var(--brand-surface-border)', borderRadius: 10 }}>
              <button
                onClick={() => setAnalysisSource('workspace')}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: 8,
                  fontSize: 11.5,
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: analysisSource === 'workspace' ? brand.colors.primary : 'transparent',
                  color: analysisSource === 'workspace' ? '#fff' : 'var(--brand-text-muted)',
                  transition: 'all 0.18s',
                }}
              >
                💼 Workspace Resume
              </button>
              <button
                onClick={() => setAnalysisSource('uploaded')}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: 8,
                  fontSize: 11.5,
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: analysisSource === 'uploaded' ? brand.colors.primary : 'transparent',
                  color: analysisSource === 'uploaded' ? '#fff' : 'var(--brand-text-muted)',
                  transition: 'all 0.18s',
                }}
              >
                📄 Uploaded Resume
              </button>
            </div>
          </div>
        )}

        <div>
          <label className="label" htmlFor="ats-target-role">Target Role Title</label>
          <input
            id="ats-target-role"
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g. Senior Frontend Engineer"
            className="input-base"
            style={inputStyle}
          />
        </div>

        <div>
          <label className="label" htmlFor="ats-job-desc">Job Description (Optional, highly recommended)</label>
          <textarea
            id="ats-job-desc"
            rows={5}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the target job description details here to match keywords and skills..."
            className="input-base"
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </div>

        {error && (
          <div
            style={{
              padding: 10,
              borderRadius: 8,
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              color: '#f87171',
              fontSize: 12,
              fontFamily: brand.typography.bodyFont,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <AlertCircle size={14} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <button
          onClick={handleCheckATS}
          disabled={loading || !targetRole.trim()}
          className="w-full py-3 rounded-lg font-bold text-sm transition-all duration-200 active:scale-[0.99]"
          style={{
            background: loading || !targetRole.trim() ? 'var(--brand-surface-elevated)' : 'var(--brand-gradient)',
            color: loading || !targetRole.trim() ? 'var(--brand-text-muted)' : '#fff',
            border: 'none',
            cursor: loading || !targetRole.trim() ? 'not-allowed' : 'pointer',
            fontFamily: brand.typography.bodyFont,
            boxShadow: !loading && targetRole.trim() ? `0 4px 16px ${brand.colors.accentGlow}` : 'none',
          }}
        >
          {loading ? (
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Loader2 size={16} className="animate-spin" /> Analyzing Resume…
            </span>
          ) : (
            `📈 Run ATS Scan (${analysisSource === 'uploaded' ? 'Uploaded' : 'Workspace'} Resume)`
          )}
        </button>
      </div>

      {/* ── Section 3: ATS Scorecard Results ── */}
      {result && (
        <div
          style={{
            border: '1px solid var(--brand-surface-border)',
            borderRadius: 12,
            padding: 20,
            backgroundColor: 'var(--brand-surface)',
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          <p className="section-overline" style={{ fontSize: 10, margin: 0 }}>ATS Scorecard Report</p>

          {/* Top Score summary */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
              paddingBottom: 16,
              borderBottom: '1px solid var(--brand-surface-border)',
            }}
          >
            <div style={{ flex: 1 }}>
              <h2
                style={{
                  fontSize: 18,
                  fontWeight: 800,
                  color: 'var(--brand-text-primary)',
                  margin: '0 0 4px',
                  fontFamily: brand.typography.headingFont,
                }}
              >
                {getVerdictLabel(result.verdict)}
              </h2>
              <p style={{ fontSize: 12, color: 'var(--brand-text-muted)', margin: 0, fontFamily: brand.typography.bodyFont }}>
                Based on keyword optimization, formatting standards, and structural depth.
              </p>
            </div>
            
            {/* Round Gauge */}
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                border: `4px solid ${getVerdictColor(result.verdict)}44`,
                borderTopColor: getVerdictColor(result.verdict),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                fontWeight: 900,
                color: getVerdictColor(result.verdict),
                fontSize: 16,
                fontFamily: brand.typography.monoFont,
                boxShadow: `0 0 20px ${getVerdictColor(result.verdict)}22`,
              }}
            >
              <span>{result.atsScore}</span>
              <span style={{ fontSize: 9, opacity: 0.6, fontWeight: 600 }}>/100</span>
            </div>
          </div>

          {/* Keywords Analysis */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p className="section-overline" style={{ fontSize: 9.5, margin: 0 }}>Keyword Matching Profile</p>
            
            {/* Found */}
            <div>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--brand-text-secondary)', display: 'block', marginBottom: 6 }}>
                Matched Keywords ({result.keywordAnalysis.found.length})
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {result.keywordAnalysis.found.length > 0 ? (
                  result.keywordAnalysis.found.map((kw, i) => (
                    <span
                      key={i}
                      style={{
                        fontSize: 9.5,
                        fontWeight: 600,
                        padding: '3px 8px',
                        borderRadius: 6,
                        backgroundColor: 'rgba(34, 209, 138, 0.08)',
                        color: brand.colors.success,
                        border: `1px solid rgba(34, 209, 138, 0.2)`,
                      }}
                    >
                      {kw}
                    </span>
                  ))
                ) : (
                  <span style={{ fontSize: 11, color: 'var(--brand-text-muted)', fontStyle: 'italic' }}>None matched</span>
                )}
              </div>
            </div>

            {/* Missing */}
            <div style={{ marginTop: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--brand-text-secondary)', display: 'block', marginBottom: 6 }}>
                Missing Critical Keywords ({result.keywordAnalysis.missing.length})
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {result.keywordAnalysis.missing.length > 0 ? (
                  result.keywordAnalysis.missing.map((kw, i) => (
                    <span
                      key={i}
                      style={{
                        fontSize: 9.5,
                        fontWeight: 600,
                        padding: '3px 8px',
                        borderRadius: 6,
                        backgroundColor: 'rgba(245, 166, 35, 0.08)',
                        color: brand.colors.warning,
                        border: `1px solid rgba(245, 166, 35, 0.2)`,
                      }}
                    >
                      {kw}
                    </span>
                  ))
                ) : (
                  <span style={{ fontSize: 11, color: brand.colors.success, fontStyle: 'italic' }}>No critical keywords missing!</span>
                )}
              </div>
            </div>
          </div>

          {/* Section Breakdowns */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 6 }}>
            <p className="section-overline" style={{ fontSize: 9.5, margin: 0 }}>Section Evaluation</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {result.sections.map((sect, i) => (
                <div
                  key={i}
                  style={{
                    padding: 12,
                    borderRadius: 8,
                    border: '1px solid var(--brand-surface-border)',
                    backgroundColor: 'var(--brand-surface-elevated)',
                  }}
                >
                  <div style={{ display: 'flex', justifyItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--brand-text-primary)' }}>
                      {sect.title}
                    </span>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        color: sect.passed ? brand.colors.success : brand.colors.warning,
                        fontFamily: brand.typography.monoFont,
                      }}
                    >
                      {sect.score}/100
                    </span>
                  </div>
                  <p style={{ fontSize: 11.5, color: 'var(--brand-text-secondary)', margin: '0 0 6px', lineHeight: 1.4 }}>
                    {sect.feedback}
                  </p>
                  
                  {sect.recommendations && sect.recommendations.length > 0 && (
                    <ul style={{ paddingLeft: 14, margin: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {sect.recommendations.map((rec, ri) => (
                        <li
                          key={ri}
                          style={{
                            fontSize: 10.5,
                            color: 'var(--brand-text-muted)',
                            lineHeight: 1.4,
                          }}
                        >
                          {rec}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
