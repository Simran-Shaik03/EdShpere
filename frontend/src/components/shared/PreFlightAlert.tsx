'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useBrand } from '@/context/BrandContext';
import { AlertTriangle, Rocket, CheckCircle2, ShieldCheck, RefreshCw } from 'lucide-react';

// ──────────────────────────────────────────────────────────────
//  Types
// ──────────────────────────────────────────────────────────────
export type AlertSeverity = 'error' | 'warning' | 'info' | 'pass';

export interface PreFlightIssue {
  id: string;
  severity: AlertSeverity;
  title: string;
  description: string;
  elementId?: string;
  recommendation?: string;
}

export interface PreFlightCheckResult {
  passed: boolean;
  issues: PreFlightIssue[];
  scannedAt: Date;
  elementCount: number;
}

export interface PreFlightAlertProps {
  /** ID of the container element to scan */
  targetId: string;
  /** Triggered when user clicks "Run Render" after passing */
  onProceed?: () => void;
  /** Auto-run preflight on mount */
  autoRun?: boolean;
}

// ──────────────────────────────────────────────────────────────
//  Pre-flight Engine
// ──────────────────────────────────────────────────────────────
function runPreFlightScan(targetId: string): PreFlightCheckResult {
  const issues: PreFlightIssue[] = [];
  const target = document.getElementById(targetId);

  if (!target) {
    return {
      passed: false,
      issues: [
        {
          id: 'target-not-found',
          severity: 'error',
          title: 'Target Container Not Found',
          description: `No element found with id "${targetId}". Cannot proceed with layout validation.`,
        },
      ],
      scannedAt: new Date(),
      elementCount: 0,
    };
  }

  const allElements = target.querySelectorAll('*');
  const containerRect = target.getBoundingClientRect();

  let overflowCount = 0;
  let clippedTextCount = 0;
  let emptyTextCount = 0;
  let lowContrastCount = 0;

  allElements.forEach((el, index) => {
    const htmlEl = el as HTMLElement;

    // Skip checking elements with pointer-events: none, or explicitly marked to skip (e.g., decorative background layers)
    const style = window.getComputedStyle(htmlEl);
    if (
      style.pointerEvents === 'none' ||
      htmlEl.getAttribute('data-preflight-skip') === 'true'
    ) {
      return;
    }

    const rect = htmlEl.getBoundingClientRect();

    // ── Overflow / Clip Check ──
    if (
      rect.right > containerRect.right + 2 ||
      rect.bottom > containerRect.bottom + 2 ||
      rect.left < containerRect.left - 2 ||
      rect.top < containerRect.top - 2
    ) {
      overflowCount++;
      if (overflowCount <= 3) {
        issues.push({
          id: `overflow-${index}`,
          severity: 'error',
          title: 'Element Overflow Detected',
          description: `A ${htmlEl.tagName.toLowerCase()} element extends beyond the canvas boundary by ${Math.round(rect.right - containerRect.right)}px horizontally or ${Math.round(rect.bottom - containerRect.bottom)}px vertically.`,
          elementId: htmlEl.id || htmlEl.className.split(' ')[0],
          recommendation: 'Reduce font size, padding, or content length to fit within canvas bounds.',
        });
      }
    }

    // ── Text Clipping Check (scrollHeight > clientHeight) ──
    if (htmlEl.scrollHeight > htmlEl.clientHeight + 4 && htmlEl.clientHeight > 0) {
      const tag = htmlEl.tagName.toLowerCase();
      if (['p', 'div', 'span', 'h1', 'h2', 'h3', 'h4'].includes(tag)) {
        clippedTextCount++;
        if (clippedTextCount <= 2) {
          issues.push({
            id: `clipped-${index}`,
            severity: 'warning',
            title: 'Text Content Clipping',
            description: `A text element (${tag}) has content that overflows its container height. Text may be truncated in the export.`,
            recommendation: 'Reduce font size or increase container height to reveal all text content.',
          });
        }
      }
    }

    // ── Empty Placeholder Check ──
    if (
      htmlEl.textContent?.trim() === '' &&
      ['p', 'h1', 'h2', 'h3', 'span'].includes(htmlEl.tagName.toLowerCase())
    ) {
      emptyTextCount++;
    }
  });

  // ── Empty Text Warning ──
  if (emptyTextCount > 0) {
    issues.push({
      id: 'empty-text-elements',
      severity: 'warning',
      title: `${emptyTextCount} Empty Text Element${emptyTextCount > 1 ? 's' : ''}`,
      description: 'Some text placeholders have no content. The exported asset will have blank fields.',
      recommendation: 'Fill in all text fields before generating the final export.',
    });
  }

  // ── Canvas Size Validation ──
  if (containerRect.width < 400 || containerRect.height < 400) {
    issues.push({
      id: 'canvas-too-small',
      severity: 'warning',
      title: 'Canvas Dimensions Below Recommended',
      description: `Current canvas is ${Math.round(containerRect.width)}×${Math.round(containerRect.height)}px. Recommended minimum is 400×400px for quality exports.`,
      recommendation: 'Ensure the canvas container is fully rendered at target resolution before export.',
    });
  }

  // ── Low resolution check ──
  if (window.devicePixelRatio < 1.5) {
    issues.push({
      id: 'low-dpr',
      severity: 'info',
      title: 'Display Pixel Ratio Below 1.5×',
      description: `Device pixel ratio is ${window.devicePixelRatio}×. Exports may appear slightly less sharp on high-DPI displays.`,
      recommendation: 'html-to-image scale factor of 2× will compensate for most export quality requirements.',
    });
  }

  const passed = issues.filter((i) => i.severity === 'error').length === 0;

  return {
    passed,
    issues,
    scannedAt: new Date(),
    elementCount: allElements.length,
  };
}

// ──────────────────────────────────────────────────────────────
//  Severity Config
// ──────────────────────────────────────────────────────────────
const SEVERITY_CONFIG: Record<AlertSeverity, { icon: string; label: string; color: string; bg: string; border: string }> = {
  error: { icon: '🔴', label: 'ERROR', color: '#FF4D6D', bg: 'rgba(255,77,109,0.08)', border: 'rgba(255,77,109,0.25)' },
  warning: { icon: '🟡', label: 'WARNING', color: '#F5A623', bg: 'rgba(245,166,35,0.08)', border: 'rgba(245,166,35,0.25)' },
  info: { icon: '🔵', label: 'INFO', color: '#0EA5E9', bg: 'rgba(14,165,233,0.08)', border: 'rgba(14,165,233,0.25)' },
  pass: { icon: '🟢', label: 'PASS', color: '#22D18A', bg: 'rgba(34,209,138,0.08)', border: 'rgba(34,209,138,0.25)' },
};

// ──────────────────────────────────────────────────────────────
//  Issue Card
// ──────────────────────────────────────────────────────────────
function IssueCard({ issue, brand }: { issue: PreFlightIssue; brand: ReturnType<typeof useBrand>['brand'] }) {
  const cfg = SEVERITY_CONFIG[issue.severity];
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      style={{
        borderRadius: 8,
        overflow: 'hidden',
        transition: 'all 0.2s',
        backgroundColor: cfg.bg,
        border: `1px solid ${cfg.border}`,
      }}
    >
      <button
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 10,
          padding: 10,
          textAlign: 'left',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
        }}
        onClick={() => setExpanded((p) => !p)}
        id={`preflight-issue-${issue.id}`}
      >
        <span style={{ fontSize: 14, marginTop: 1, flexShrink: 0 }}>{cfg.icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2, flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: '0.05em',
                color: cfg.color,
                fontFamily: brand.typography.monoFont,
              }}
            >
              {cfg.label}
            </span>
            {issue.elementId && (
              <code
                style={{
                  fontSize: 9,
                  padding: '1px 4px',
                  borderRadius: 4,
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  color: 'var(--brand-text-muted)',
                  fontFamily: brand.typography.monoFont,
                  maxWidth: '100%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                #{issue.elementId}
              </code>
            )}
          </div>
          <p
            style={{
              fontSize: 12.5,
              fontWeight: 600,
              color: 'var(--brand-text-primary)',
              fontFamily: brand.typography.bodyFont,
              margin: 0,
              lineHeight: 1.3,
            }}
          >
            {issue.title}
          </p>
        </div>
        <span
          style={{
            fontSize: 8,
            marginTop: 4,
            color: 'var(--brand-text-muted)',
            transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s',
            flexShrink: 0,
            display: 'inline-block',
          }}
        >
          ▶
        </span>
      </button>

      {expanded && (
        <div
          style={{
            padding: '0 10px 10px 10px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            borderTop: `1px solid ${cfg.border}`,
          }}
        >
          <p
            style={{
              fontSize: 11.5,
              color: 'var(--brand-text-secondary)',
              fontFamily: brand.typography.bodyFont,
              lineHeight: 1.5,
              margin: '8px 0 0 0',
            }}
          >
            {issue.description}
          </p>
          {issue.recommendation && (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 6,
                padding: 8,
                borderRadius: 6,
                backgroundColor: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.05)',
              }}
            >
              <span style={{ fontSize: 12, flexShrink: 0 }}>💡</span>
              <p
                style={{
                  fontSize: 10.5,
                  color: 'var(--brand-text-muted)',
                  fontFamily: brand.typography.bodyFont,
                  lineHeight: 1.4,
                  margin: 0,
                }}
              >
                {issue.recommendation}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────────────
//  Main Component
// ──────────────────────────────────────────────────────────────
export default function PreFlightAlert({ targetId, onProceed, autoRun = false }: PreFlightAlertProps) {
  const { brand } = useBrand();
  const [result, setResult] = useState<PreFlightCheckResult | null>(null);
  const [scanning, setScanning] = useState(false);
  const hasAutoRun = useRef(false);

  const runScan = useCallback(async () => {
    setScanning(true);
    // Small delay for DOM to settle
    await new Promise((r) => setTimeout(r, 200));
    const res = runPreFlightScan(targetId);
    setResult(res);
    setScanning(false);
  }, [targetId]);

  useEffect(() => {
    if (autoRun && !hasAutoRun.current) {
      hasAutoRun.current = true;
      runScan();
    }
  }, [autoRun, runScan]);

  const errors = result?.issues.filter((i) => i.severity === 'error') ?? [];
  const warnings = result?.issues.filter((i) => i.severity === 'warning') ?? [];

  return (
    <div
      style={{
        borderRadius: 12,
        overflow: 'hidden',
        border: '1px solid var(--brand-surface-border)',
        backgroundColor: 'var(--brand-surface)',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 14px',
          borderBottom: '1px solid var(--brand-surface-border)',
          backgroundColor: 'var(--brand-surface-elevated)',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ fontSize: 13 }}>🛩️</span>
            <span
              style={{
                fontWeight: 700,
                fontSize: 13,
                color: 'var(--brand-text-primary)',
                fontFamily: brand.typography.headingFont,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              Pre-Flight Check
            </span>
          </div>
          <span
            style={{
              fontSize: 9,
              fontWeight: 600,
              fontFamily: brand.typography.monoFont,
              color: 'var(--brand-primary-light)',
              backgroundColor: 'rgba(108, 71, 255, 0.1)',
              border: '1px solid rgba(108, 71, 255, 0.2)',
              borderRadius: 4,
              padding: '1px 5px',
              width: 'fit-content',
            }}
          >
            InDesign Mode
          </span>
        </div>
        <button
          id="preflight-run-scan-btn"
          onClick={runScan}
          disabled={scanning}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            padding: '6px 10px',
            borderRadius: 6,
            fontSize: 11,
            fontWeight: 600,
            transition: 'all 0.2s',
            backgroundColor: scanning ? 'var(--brand-surface)' : 'var(--brand-primary)',
            color: scanning ? 'var(--brand-text-muted)' : '#fff',
            fontFamily: brand.typography.bodyFont,
            cursor: scanning ? 'wait' : 'pointer',
            border: 'none',
            flexShrink: 0,
          }}
        >
          {scanning ? (
            <>
              <span className="animate-spin" style={{ display: 'inline-block' }}>⟳</span> Scan…
            </>
          ) : (
            <>🔍 Scan</>
          )}
        </button>
      </div>

      {/* Content */}
      <div style={{ padding: 12 }}>
        {!result && !scanning && (
          <div
            style={{
              textAlign: 'center',
              padding: '24px 16px',
              color: 'var(--brand-text-muted)',
              fontFamily: brand.typography.bodyFont,
            }}
          >
            <p style={{ fontSize: 32, margin: '0 0 10px 0' }}>🔬</p>
            <p style={{ fontSize: 12, lineHeight: 1.5, margin: 0 }}>
              Run a scan to validate layout bounds, text overflow, and canvas integrity before export.
            </p>
          </div>
        )}

        {scanning && (
          <div style={{ textAlign: 'center', padding: '24px 16px' }}>
            <div
              className="animate-spin"
              style={{
                display: 'inline-block',
                width: 32,
                height: 32,
                border: '3px solid var(--brand-surface-border)',
                borderTop: '3px solid var(--brand-primary)',
                borderRadius: '50%',
                marginBottom: 12,
              }}
            />
            <p
              style={{
                fontSize: 12,
                color: 'var(--brand-text-secondary)',
                fontFamily: brand.typography.bodyFont,
                margin: 0,
              }}
            >
              Scanning canvas components for layout violations…
            </p>
          </div>
        )}

        {result && !scanning && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {/* Summary Bar */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                padding: 12,
                borderRadius: 8,
                backgroundColor: result.passed ? 'rgba(34,209,138,0.06)' : 'rgba(255,77,109,0.06)',
                border: `1px solid ${result.passed ? 'rgba(34,209,138,0.2)' : 'rgba(255,77,109,0.2)'}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <span style={{ fontSize: 20, lineHeight: 1 }}>{result.passed ? '✅' : '❌'}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p
                    style={{
                      fontWeight: 700,
                      fontSize: 12.5,
                      color: result.passed ? 'var(--brand-success)' : 'var(--brand-error)',
                      fontFamily: brand.typography.bodyFont,
                      margin: 0,
                      lineHeight: 1.25,
                    }}
                  >
                    {result.passed ? 'All Critical Checks Passed' : `${errors.length} Critical Error${errors.length > 1 ? 's' : ''} Found`}
                  </p>
                  <p
                    style={{
                      fontSize: 10,
                      color: 'var(--brand-text-muted)',
                      fontFamily: brand.typography.monoFont,
                      margin: '4px 0 0 0',
                      lineHeight: 1.4,
                    }}
                  >
                    Scanned {result.elementCount} elements · {result.scannedAt.toLocaleTimeString()}
                    {warnings.length > 0 && (
                      <>
                        <br />
                        <span style={{ color: 'var(--brand-warning)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <AlertTriangle size={11} color="var(--brand-warning)" /> {warnings.length} warning{warnings.length > 1 ? 's' : ''} detected
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>
              {result.passed && onProceed && (
                <button
                  id="preflight-proceed-btn"
                  onClick={onProceed}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: 700,
                    transition: 'all 0.2s',
                    background: 'var(--brand-gradient)',
                    color: '#fff',
                    border: 'none',
                    cursor: 'pointer',
                    fontFamily: brand.typography.bodyFont,
                    boxShadow: `0 4px 12px ${brand.colors.accentGlow}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                  }}
                >
                  <Rocket size={14} /> Proceed to Export
                </button>
              )}
            </div>

            {/* Issues */}
            {result.issues.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {result.issues.map((issue) => (
                  <IssueCard key={issue.id} issue={issue} brand={brand} />
                ))}
              </div>
            )}

            {result.issues.length === 0 && (
              <div
                style={{
                  textAlign: 'center',
                  padding: '16px 12px',
                  color: 'var(--brand-success)',
                  fontFamily: brand.typography.bodyFont,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <CheckCircle2 size={32} color="var(--brand-success)" style={{ marginBottom: 8 }} />
                <p style={{ fontSize: 12.5, fontWeight: 600, margin: 0 }}>
                  No issues detected. Layout is export-ready.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
