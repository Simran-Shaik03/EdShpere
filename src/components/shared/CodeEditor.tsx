'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useBrand } from '@/context/BrandContext';

// ──────────────────────────────────────────────────────────────
//  Types
// ──────────────────────────────────────────────────────────────
export interface CodeEditorProps {
  /** Current JSON string value */
  value: string;
  /** Called when value changes with the new raw string */
  onChange: (raw: string) => void;
  /** Called when JSON is successfully parsed */
  onParsed?: (parsed: Record<string, unknown>) => void;
  /** Placeholder displayed when editor is empty */
  placeholder?: string;
  /** Min editor height in px */
  minHeight?: number;
  /** Label shown above editor */
  label?: string;
  /** Whether the editor is read-only */
  readOnly?: boolean;
}

interface ParseState {
  ok: boolean;
  error: string | null;
  lineNumber: number | null;
  columnNumber: number | null;
}

// ──────────────────────────────────────────────────────────────
//  JSON Parse Utility
// ──────────────────────────────────────────────────────────────
function parseJSON(raw: string): ParseState {
  if (!raw.trim()) return { ok: true, error: null, lineNumber: null, columnNumber: null };
  try {
    JSON.parse(raw);
    return { ok: true, error: null, lineNumber: null, columnNumber: null };
  } catch (e) {
    if (e instanceof SyntaxError) {
      const msg = e.message;
      // Extract line/col from V8 error messages like "at position 42"
      const posMatch = msg.match(/position (\d+)/);
      let line: number | null = null;
      let col: number | null = null;
      if (posMatch) {
        const pos = parseInt(posMatch[1], 10);
        const before = raw.substring(0, pos);
        line = (before.match(/\n/g) || []).length + 1;
        col = pos - before.lastIndexOf('\n');
      }
      return { ok: false, error: msg, lineNumber: line, columnNumber: col };
    }
    return { ok: false, error: String(e), lineNumber: null, columnNumber: null };
  }
}

// ──────────────────────────────────────────────────────────────
//  Line Numbers Renderer
// ──────────────────────────────────────────────────────────────
function LineNumbers({ count, errorLine }: { count: number; errorLine: number | null }) {
  return (
    <div
      className="select-none text-right"
      style={{
        fontFamily: 'var(--brand-mono-font, "JetBrains Mono", monospace)',
        fontSize: '13px',
        lineHeight: '1.6',
        color: '#4b5563',
        borderRight: '1px solid #1e293b',
        backgroundColor: '#111622',
        borderRadius: '12px 0 0 12px',
        paddingRight: 12,
        paddingTop: 16,
        paddingBottom: 16,
        minWidth: '3.2rem',
      }}
    >
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          style={{
            color:
              errorLine === i + 1
                ? '#ef4444'
                : '#4b5563',
            fontWeight: errorLine === i + 1 ? 700 : 400,
            backgroundColor:
              errorLine === i + 1
                ? 'rgba(239, 68, 68, 0.15)'
                : 'transparent',
            paddingLeft: '8px',
            paddingRight: '8px',
          }}
        >
          {i + 1}
        </div>
      ))}
    </div>
  );
}

// ──────────────────────────────────────────────────────────────
//  Main Component
// ──────────────────────────────────────────────────────────────
export default function CodeEditor({
  value,
  onChange,
  onParsed,
  placeholder = '{\n  "recipientName": "Jane Doe",\n  "courseName": "Advanced React",\n  "issueDate": "2025-01-15"\n}',
  minHeight = 280,
  label = 'JSON Payload Schema',
  readOnly = false,
}: CodeEditorProps) {
  const { brand } = useBrand();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [parseState, setParseState] = useState<ParseState>({
    ok: true,
    error: null,
    lineNumber: null,
    columnNumber: null,
  });
  const [isFocused, setIsFocused] = useState(false);
  const [lineCount, setLineCount] = useState(1);

  // ── Parse on value change ──
  useEffect(() => {
    const state = parseJSON(value);
    setParseState(state);
    setLineCount((value || placeholder).split('\n').length);
    if (state.ok && value.trim() && onParsed) {
      try {
        onParsed(JSON.parse(value) as Record<string, unknown>);
      } catch {
        // Already validated above
      }
    }
  }, [value, placeholder, onParsed]);

  // ── Tab key support ──
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const ta = textareaRef.current;
        if (!ta) return;
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        const newVal = value.substring(0, start) + '  ' + value.substring(end);
        onChange(newVal);
        requestAnimationFrame(() => {
          ta.selectionStart = ta.selectionEnd = start + 2;
        });
      }
    },
    [value, onChange]
  );

  // ── Auto-format ──
  const handleFormat = useCallback(() => {
    try {
      const parsed = JSON.parse(value);
      onChange(JSON.stringify(parsed, null, 2));
    } catch {
      // If it's invalid JSON we can't format
    }
  }, [value, onChange]);

  const borderColor = parseState.ok
    ? isFocused
      ? brand.colors.primary
      : '#2e3748'
    : '#ef4444';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
        <label
          htmlFor="code-editor-textarea"
          style={{
            fontFamily: brand.typography.bodyFont,
            color: 'var(--brand-text-secondary)',
            fontSize: '12px',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          {label}
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Status Pill */}
          <div
            className="flex items-center gap-1.5 px-3 py-1 rounded-full backdrop-blur-md"
            style={{
              backgroundColor: parseState.ok
                ? 'rgba(34,209,138,0.08)'
                : 'rgba(239,68,68,0.08)',
              border: `1px solid ${parseState.ok ? 'rgba(34,209,138,0.2)' : 'rgba(239,68,68,0.2)'}`,
            }}
          >
            <div
              className="w-1.5 h-1.5 rounded-full"
              style={{
                backgroundColor: parseState.ok
                  ? '#10b981'
                  : '#ef4444',
                boxShadow: parseState.ok
                  ? '0 0 8px #10b981'
                  : '0 0 8px #ef4444',
              }}
            />
            <span
              style={{
                fontFamily: brand.typography.monoFont,
                fontSize: '10px',
                color: parseState.ok ? '#10b981' : '#ef4444',
                fontWeight: 700,
                letterSpacing: '0.02em',
              }}
            >
              {parseState.ok ? 'VALID JSON' : 'SYNTAX ERROR'}
            </span>
          </div>
          {/* Format Button */}
          {!readOnly && (
            <button
              onClick={handleFormat}
              disabled={!parseState.ok || !value.trim()}
              className="rounded-lg text-xs font-bold transition-all duration-200 hover:scale-[1.03] active:scale-[0.97]"
              style={{
                padding: '6px 12px',
                backgroundColor: 'var(--brand-surface-elevated)',
                border: '1px solid var(--brand-surface-border)',
                color: 'var(--brand-text-secondary)',
                fontFamily: brand.typography.bodyFont,
                cursor: parseState.ok && value.trim() ? 'pointer' : 'not-allowed',
                opacity: parseState.ok && value.trim() ? 1 : 0.5,
                boxShadow: 'var(--shadow-xs)',
              }}
              id="code-editor-format-btn"
            >
              ✨ Format
            </button>
          )}
        </div>
      </div>

      {/* Editor Container */}
      <div
        className="relative rounded-xl overflow-hidden transition-all duration-300"
        style={{
          border: `1.5px solid ${borderColor}`,
          boxShadow: isFocused
            ? `0 0 0 3px ${parseState.ok ? 'rgba(97, 135, 100, 0.2)' : 'rgba(239,68,68,0.2)'}`
            : 'var(--shadow-sm)',
          backgroundColor: '#0e131f',
        }}
      >
        <div className="flex" style={{ minHeight }}>
          <LineNumbers count={lineCount} errorLine={parseState.lineNumber} />
          <textarea
            ref={textareaRef}
            id="code-editor-textarea"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            readOnly={readOnly}
            placeholder={placeholder}
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            className="dark-scrollbar"
            style={{
              flex: 1,
              resize: 'none',
              outline: 'none',
              padding: '16px',
              backgroundColor: 'transparent',
              width: '100%',
              border: 'none',
              fontFamily: 'var(--brand-mono-font, "JetBrains Mono", monospace)',
              fontSize: '13px',
              lineHeight: '1.65',
              color: '#e2e8f0',
              caretColor: '#38bdf8',
              minHeight,
            }}
          />
        </div>

        {/* Error Banner */}
        {!parseState.ok && parseState.error && (
          <div
            className="flex items-start gap-3 px-4 py-3 border-t"
            style={{
              backgroundColor: 'rgba(255,77,109,0.08)',
              borderColor: 'rgba(255,77,109,0.2)',
            }}
          >
            <span className="text-lg mt-0.5">⚠️</span>
            <div className="flex flex-col gap-0.5">
              <span
                style={{
                  fontFamily: brand.typography.monoFont,
                  fontSize: '12px',
                  color: 'var(--brand-error)',
                  fontWeight: 600,
                }}
              >
                {parseState.lineNumber !== null
                  ? `Line ${parseState.lineNumber}${parseState.columnNumber !== null ? `, Col ${parseState.columnNumber}` : ''}: `
                  : ''}
                {parseState.error}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Character count */}
      <div
        className="text-right"
        style={{
          fontFamily: brand.typography.monoFont,
          fontSize: '11px',
          color: 'var(--brand-text-muted)',
        }}
      >
        {value.length} chars · {lineCount} lines
      </div>
    </div>
  );
}
