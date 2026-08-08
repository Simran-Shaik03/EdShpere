'use client';

import React, { useCallback, useState } from 'react';
import { useBrand } from '@/context/BrandContext';
import { Sparkles, CheckCircle2, AlertTriangle, XCircle, Loader2 } from 'lucide-react';

// ──────────────────────────────────────────────────────────────
//  Types
// ──────────────────────────────────────────────────────────────
export interface PolishRequest {
  originalText: string;
  context: 'summary' | 'experience_bullet' | 'project_description' | 'cover_letter' | 'bio';
  targetRole?: string;
  targetIndustry?: string;
  tone: 'professional' | 'concise' | 'impactful' | 'creative';
}

export interface PolishResult {
  polished: string;
  changes: string[];
  keywords: string[];
  atsScore: number; // 0–100
}

interface ConsoleLine {
  id: string;
  type: 'user' | 'ai' | 'system' | 'error';
  content: string;
  timestamp: Date;
}

// ──────────────────────────────────────────────────────────────
//  ATS Score Gauge
// ──────────────────────────────────────────────────────────────
function ATSScoreGauge({ score, brand }: { score: number; brand: ReturnType<typeof useBrand>['brand'] }) {
  const color =
    score >= 80 ? brand.colors.success : score >= 60 ? brand.colors.warning : brand.colors.error;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold" style={{ color: 'var(--brand-text-secondary)', fontFamily: brand.typography.bodyFont }}>
          ATS Compatibility Score
        </span>
        <span className="text-lg font-black" style={{ color, fontFamily: brand.typography.monoFont }}>
          {score}/100
        </span>
      </div>
      <div
        className="h-2 rounded-full overflow-hidden"
        style={{ backgroundColor: 'var(--brand-surface-border)' }}
      >
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${score}%`,
            background: `linear-gradient(90deg, ${color}88, ${color})`,
            boxShadow: `0 0 8px ${color}66`,
          }}
        />
      </div>
      <p
        className="text-xs"
        style={{ color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont }}
      >
        {score >= 80 ? (
          <span className="flex items-center gap-1.5" style={{ color: 'var(--brand-success)' }}>
            <CheckCircle2 size={13} /> Excellent — Highly likely to pass automated screening
          </span>
        ) : score >= 60 ? (
          <span className="flex items-center gap-1.5" style={{ color: 'var(--brand-warning)' }}>
            <AlertTriangle size={13} /> Good — May need additional keyword optimization
          </span>
        ) : (
          <span className="flex items-center gap-1.5" style={{ color: 'var(--brand-error)' }}>
            <XCircle size={13} /> Needs Work — High risk of ATS rejection
          </span>
        )}
      </p>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────
//  Console Line
// ──────────────────────────────────────────────────────────────
function ConsoleLineItem({
  line,
  brand,
}: {
  line: ConsoleLine;
  brand: ReturnType<typeof useBrand>['brand'];
}) {
  const config = {
    user: { prefix: '❯', color: '#f1f5f9', bg: 'transparent' },
    ai: { prefix: '◆', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.08)' },
    system: { prefix: '·', color: '#94a3b8', bg: 'transparent' },
    error: { prefix: '✗', color: '#f87171', bg: 'rgba(248, 113, 113, 0.08)' },
  }[line.type];

  return (
    <div
      className="transition-all"
      style={{
        display: 'flex',
        gap: 12,
        padding: '10px 16px',
        borderRadius: 8,
        backgroundColor: config.bg,
        borderLeft: line.type === 'ai' ? `3px solid #38bdf8` : 'none',
      }}
    >
      <span
        className="font-bold text-sm mt-0.5 flex-shrink-0"
        style={{ color: config.color, fontFamily: 'var(--brand-mono-font, monospace)' }}
      >
        {config.prefix}
      </span>
      <div className="flex-1 min-w-0">
        <p
          className="text-sm whitespace-pre-wrap break-words"
          style={{ color: config.color, fontFamily: line.type === 'ai' ? brand.typography.bodyFont : 'var(--brand-mono-font, monospace)', lineHeight: 1.6 }}
        >
          {line.content}
        </p>
        <span
          className="text-[10px] block mt-1"
          style={{ color: '#475569', fontFamily: 'var(--brand-mono-font, monospace)' }}
        >
          {line.timestamp.toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────
//  Main Component
// ──────────────────────────────────────────────────────────────
export interface AIPolishConsoleProps {
  /** Pre-populated original text (e.g. from resume editor) */
  initialText?: string;
  /** Called when user accepts polished output */
  onAccept?: (polished: string) => void;
}

export default function AIPolishConsole({ initialText = '', onAccept }: AIPolishConsoleProps) {
  const { brand } = useBrand();
  const [originalText, setOriginalText] = useState(initialText);
  const [targetRole, setTargetRole] = useState('');
  const [targetIndustry, setTargetIndustry] = useState('');
  const [context, setContext] = useState<PolishRequest['context']>('summary');
  const [tone, setTone] = useState<PolishRequest['tone']>('professional');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PolishResult | null>(null);
  const [consoleLines, setConsoleLines] = useState<ConsoleLine[]>([
    {
      id: 'welcome',
      type: 'system',
      content: 'EdSphere AI Polish Engine v1.0 ready. Powered by Gemini 1.5 Flash.',
      timestamp: new Date(),
    },
  ]);

  const addLine = useCallback((type: ConsoleLine['type'], content: string) => {
    setConsoleLines((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, type, content, timestamp: new Date() },
    ]);
  }, []);

  const handlePolish = useCallback(async () => {
    if (!originalText.trim()) {
      addLine('error', 'No text provided. Please enter content to polish.');
      return;
    }

    setLoading(true);
    setResult(null);
    addLine('user', `Polishing ${context} text with ${tone} tone${targetRole ? ` for ${targetRole}` : ''}…`);
    addLine('system', 'Sending request to /api/polish-text endpoint…');

    try {
      const payload: PolishRequest = {
        originalText,
        context,
        targetRole: targetRole || undefined,
        targetIndustry: targetIndustry || undefined,
        tone,
      };

      const res = await fetch('/api/polish-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.text();
        throw new Error(err || `HTTP ${res.status}`);
      }

      const data: PolishResult = await res.json();
      setResult(data);
      addLine('system', `✓ AI response received. ATS Score: ${data.atsScore}/100`);
      addLine('ai', data.polished);
      addLine('system', `Identified ${data.keywords.length} ATS keywords: ${data.keywords.join(', ')}`);
    } catch (err) {
      addLine('error', `Polish failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setLoading(false);
    }
  }, [originalText, context, targetRole, targetIndustry, tone, addLine]);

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

  const selectStyle = {
    ...inputStyle,
    cursor: 'pointer',
    appearance: 'none' as const,
    backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23708277' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 12px center',
    backgroundSize: '16px',
    paddingRight: '36px',
  };

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ border: '1px solid var(--brand-surface-border)', backgroundColor: 'var(--brand-surface)' }}
    >
      {/* Header */}
      <div
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', borderBottom: '1px solid var(--brand-surface-border)', backgroundColor: 'var(--brand-surface-elevated)' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: brand.colors.accent, boxShadow: `0 0 8px ${brand.colors.accentGlow}` }}
          />
          <span className="font-bold text-sm" style={{ color: 'var(--brand-text-primary)', fontFamily: brand.typography.bodyFont }}>
            AI Polish Console
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded-full font-semibold"
            style={{ backgroundColor: 'rgba(0,229,204,0.12)', color: brand.colors.accent, border: `1px solid rgba(0,229,204,0.25)`, fontFamily: brand.typography.monoFont }}
          >
            Gemini 1.5 Flash
          </span>
        </div>
        <button
          id="ai-polish-clear-btn"
          onClick={() =>
            setConsoleLines([{ id: 'clear', type: 'system', content: 'Console cleared.', timestamp: new Date() }])
          }
          className="text-xs px-3 py-1.5 rounded-lg transition-all duration-200 hover:bg-[#708277]0D font-semibold"
          style={{ color: 'var(--brand-text-muted)', cursor: 'pointer', backgroundColor: 'transparent', border: 'none', fontFamily: brand.typography.monoFont }}
        >
          Clear
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: '20px' }}>
        {/* Input Form */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div style={{ gridColumn: 'span 2' }}>
            <label className="block text-xs font-semibold mb-2.5" style={{ color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Text to Polish
            </label>
            <textarea
              id="ai-polish-input"
              value={originalText}
              onChange={(e) => setOriginalText(e.target.value)}
              rows={4}
              placeholder="Paste your summary, bullet point, or bio here…"
              className="input-base"
              style={{ resize: 'vertical' }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2.5" style={{ color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Content Type
            </label>
            <select 
              id="ai-polish-context" 
              value={context} 
              onChange={(e) => setContext(e.target.value as PolishRequest['context'])} 
              className="input-base"
              style={selectStyle}
            >
              <option value="summary">Professional Summary</option>
              <option value="experience_bullet">Experience Bullet</option>
              <option value="project_description">Project Description</option>
              <option value="cover_letter">Cover Letter Paragraph</option>
              <option value="bio">Short Bio</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2.5" style={{ color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Tone
            </label>
            <select 
              id="ai-polish-tone" 
              value={tone} 
              onChange={(e) => setTone(e.target.value as PolishRequest['tone'])} 
              className="input-base"
              style={selectStyle}
            >
              <option value="professional">Professional</option>
              <option value="concise">Concise & Direct</option>
              <option value="impactful">High Impact</option>
              <option value="creative">Creative</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2.5" style={{ color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Target Role (Optional)
            </label>
            <input
              id="ai-polish-role"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Senior Frontend Engineer"
              className="input-base"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2.5" style={{ color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Industry (Optional)
            </label>
            <input
              id="ai-polish-industry"
              type="text"
              value={targetIndustry}
              onChange={(e) => setTargetIndustry(e.target.value)}
              placeholder="e.g. FinTech, EdTech, Healthcare"
              className="input-base"
            />
          </div>
        </div>

        <button
          id="ai-polish-run-btn"
          onClick={handlePolish}
          disabled={loading || !originalText.trim()}
          className="w-full py-3.5 rounded-xl font-bold text-sm transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
          style={{
            background: loading || !originalText.trim() ? 'var(--brand-surface-elevated)' : 'var(--brand-gradient)',
            color: loading || !originalText.trim() ? 'var(--brand-text-muted)' : '#fff',
            border: 'none',
            cursor: loading || !originalText.trim() ? 'not-allowed' : 'pointer',
            fontFamily: brand.typography.bodyFont,
            boxShadow: !loading && originalText.trim() ? `0 4px 20px ${brand.colors.accentGlow}` : 'none',
            letterSpacing: '0.02em',
          }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 size={16} className="animate-spin" /> AI Processing…
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <Sparkles size={16} /> Polish with AI
            </span>
          )}
        </button>

        {/* Console Output */}
        <div
          className="rounded-xl overflow-hidden flex flex-col"
          style={{ backgroundColor: '#090d16', border: '1px solid #1e293b', boxShadow: 'var(--shadow-md)' }}
        >
          {/* Terminal Window Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 14px', backgroundColor: '#111622', borderBottom: '1px solid #1e293b' }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#ff5f56' }} />
            <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#ffbd2e' }} />
            <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#27c93f' }} />
            <span style={{ color: '#475569', fontFamily: 'var(--brand-mono-font, monospace)', fontSize: '10.5px', fontWeight: 600, marginLeft: 8, letterSpacing: '0.02em' }}>
              bash — edsphere-polish
            </span>
          </div>

          <div 
            className="overflow-y-auto dark-scrollbar"
            style={{ minHeight: 160, maxHeight: 280, display: 'flex', flexDirection: 'column', gap: 8, padding: 12 }}
          >
            {consoleLines.map((line) => (
              <ConsoleLineItem key={line.id} line={line} brand={brand} />
            ))}
            {loading && (
              <div className="px-4 py-2 flex items-center gap-2">
                <span style={{ color: '#38bdf8', fontFamily: 'var(--brand-mono-font, monospace)', fontSize: 12 }}>◆</span>
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full animate-bounce"
                      style={{ backgroundColor: '#38bdf8', animationDelay: `${i * 150}ms` }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Result Panel */}
        {result && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              padding: 16,
              backgroundColor: `${brand.colors.accent}08`,
              border: `1px solid ${brand.colors.accent}25`,
              borderRadius: 12,
            }}
          >
            <ATSScoreGauge score={result.atsScore} brand={brand} />

            {result.changes.length > 0 && (
              <div>
                <p className="text-xs font-semibold mb-2" style={{ color: 'var(--brand-text-secondary)', fontFamily: brand.typography.bodyFont, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Changes Applied
                </p>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: 6, listStyle: 'none', paddingLeft: 4 }}>
                  {result.changes.map((change, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--brand-text-secondary)', fontFamily: brand.typography.bodyFont }}>
                      <span style={{ color: brand.colors.success }}>✓</span>
                      {change}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {onAccept && (
              <button
                id="ai-polish-accept-btn"
                onClick={() => onAccept(result.polished)}
                className="py-2.5 px-6 rounded-lg font-bold text-sm self-end transition-all duration-150 hover:scale-[1.03] active:scale-[0.97]"
                style={{
                  background: brand.colors.gradient,
                  color: '#fff',
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: brand.typography.bodyFont,
                }}
              >
                ✅ Accept & Apply
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
