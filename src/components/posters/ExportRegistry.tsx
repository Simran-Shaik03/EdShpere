'use client';

import React, { useState } from 'react';
import { useBrand } from '@/context/BrandContext';

// ──────────────────────────────────────────────────────────────
//  Types
// ──────────────────────────────────────────────────────────────
export interface ExportRecord {
  id: string;
  timestamp: Date;
  recipientName: string;
  title: string;
  brandId: string;
  aspectRatio: string;
  dataUrl: string; // base64 PNG thumbnail
  verificationCode: string;
  fileSize?: number; // bytes
}

const LS_REGISTRY_KEY = 'edsphere:exportRegistry';
const MAX_REGISTRY_ENTRIES = 24;

// ──────────────────────────────────────────────────────────────
//  Registry Persistence
// ──────────────────────────────────────────────────────────────
export function loadRegistry(): ExportRecord[] {
  try {
    const raw = localStorage.getItem(LS_REGISTRY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<Omit<ExportRecord, 'timestamp'> & { timestamp: string }>;
    return parsed.map((r) => ({ ...r, timestamp: new Date(r.timestamp) }));
  } catch {
    return [];
  }
}

export function saveToRegistry(record: ExportRecord): void {
  try {
    const existing = loadRegistry();
    const updated = [record, ...existing].slice(0, MAX_REGISTRY_ENTRIES);
    localStorage.setItem(LS_REGISTRY_KEY, JSON.stringify(updated));
  } catch {
    // LocalStorage quota exceeded — ignore
  }
}

export function clearRegistry(): void {
  try {
    localStorage.removeItem(LS_REGISTRY_KEY);
  } catch {
    // Ignore
  }
}

export function generateVerificationCode(brandPrefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const seg = () =>
    Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${brandPrefix}-${seg()}-${seg()}-${seg()}`;
}

// ──────────────────────────────────────────────────────────────
//  Export Card
// ──────────────────────────────────────────────────────────────
function ExportCard({
  record,
  brand,
  onDownload,
  onDelete,
}: {
  record: ExportRecord;
  brand: ReturnType<typeof useBrand>['brand'];
  onDownload: (r: ExportRecord) => void;
  onDelete: (id: string) => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative rounded-xl overflow-hidden transition-all cursor-pointer group"
      style={{
        border: `1px solid ${hovered ? brand.colors.primary + '55' : 'var(--brand-surface-border)'}`,
        backgroundColor: 'var(--brand-surface-elevated)',
        transform: hovered ? 'translateY(-4px)' : 'none',
        boxShadow: hovered ? `0 12px 24px -4px ${brand.colors.accentGlow}, var(--shadow-md)` : 'var(--shadow-sm)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Thumbnail */}
      <div className="relative aspect-square overflow-hidden" style={{ backgroundColor: 'var(--brand-background-deep)' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={record.dataUrl}
          alt={`${record.title} — ${record.recipientName}`}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {/* Hover Overlay */}
        <div
          className="absolute inset-0 flex items-center justify-center gap-2 transition-opacity duration-200"
          style={{ opacity: hovered ? 1 : 0, backgroundColor: 'rgba(0,0,0,0.55)' }}
        >
          <button
            onClick={(e) => { e.stopPropagation(); onDownload(record); }}
            id={`export-download-${record.id}`}
            className="px-3 py-2 rounded-lg text-xs font-bold transition-all duration-150 hover:scale-105 active:scale-95"
            style={{ background: 'var(--brand-gradient)', color: '#fff', border: 'none', cursor: 'pointer', fontFamily: brand.typography.bodyFont }}
          >
            ⬇ Download
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(record.id); }}
            id={`export-delete-${record.id}`}
            className="px-3 py-2 rounded-lg text-xs font-bold transition-all duration-150 hover:scale-105 active:scale-95"
            style={{ backgroundColor: 'rgba(255,77,109,0.2)', color: 'var(--brand-error)', border: '1px solid rgba(255,77,109,0.4)', cursor: 'pointer', fontFamily: brand.typography.bodyFont }}
          >
            🗑 Delete
          </button>
        </div>

        {/* Brand Badge */}
        <div
          className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-bold"
          style={{
            backgroundColor: 'rgba(0,0,0,0.6)',
            color: brand.colors.primary,
            fontFamily: brand.typography.monoFont,
            backdropFilter: 'blur(8px)',
            border: `1px solid ${brand.colors.primary}44`,
          }}
        >
          {record.brandId.toUpperCase()}
        </div>

        {/* Aspect Ratio Badge */}
        <div
          className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-xs"
          style={{
            backgroundColor: 'rgba(0,0,0,0.6)',
            color: 'var(--brand-text-muted)',
            fontFamily: brand.typography.monoFont,
            backdropFilter: 'blur(8px)',
          }}
        >
          {record.aspectRatio}
        </div>
      </div>

      {/* Meta */}
      <div className="p-3">
        <p
          className="font-bold text-sm truncate"
          style={{ color: 'var(--brand-text-primary)', fontFamily: brand.typography.bodyFont }}
        >
          {record.recipientName}
        </p>
        <p
          className="text-xs truncate mt-0.5"
          style={{ color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont }}
        >
          {record.title}
        </p>
        <div className="flex items-center justify-between mt-2">
          <code
            className="text-xs"
            style={{ color: 'var(--brand-text-muted)', fontFamily: brand.typography.monoFont }}
          >
            {record.timestamp.toLocaleDateString()}
          </code>
          {record.fileSize && (
            <span
              className="text-xs"
              style={{ color: 'var(--brand-text-muted)', fontFamily: brand.typography.monoFont }}
            >
              {(record.fileSize / 1024).toFixed(1)} KB
            </span>
          )}
        </div>
        <code
          className="text-xs block mt-1 truncate"
          style={{ color: brand.colors.primary + '99', fontFamily: brand.typography.monoFont }}
        >
          {record.verificationCode}
        </code>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────
//  Export Registry
// ──────────────────────────────────────────────────────────────
export default function ExportRegistry() {
  const { brand } = useBrand();
  const [records, setRecords] = useState<ExportRecord[]>(() => loadRegistry());
  const [filter, setFilter] = useState<string>('');

  const handleDownload = (record: ExportRecord) => {
    const a = document.createElement('a');
    a.href = record.dataUrl;
    a.download = `${record.brandId}-${record.verificationCode}.png`;
    a.click();
  };

  const handleDelete = (id: string) => {
    const updated = records.filter((r) => r.id !== id);
    setRecords(updated);
    try {
      localStorage.setItem(LS_REGISTRY_KEY, JSON.stringify(updated));
    } catch {
      // Ignore
    }
  };

  const handleClearAll = () => {
    clearRegistry();
    setRecords([]);
  };

  const filtered = records.filter(
    (r) =>
      r.recipientName.toLowerCase().includes(filter.toLowerCase()) ||
      r.title.toLowerCase().includes(filter.toLowerCase()) ||
      r.verificationCode.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ border: '1px solid var(--brand-surface-border)', backgroundColor: 'var(--brand-surface)' }}
    >
      {/* Header */}
      <div
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid var(--brand-surface-border)', backgroundColor: 'var(--brand-surface-elevated)' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="text-lg">📦</span>
          <span className="font-bold text-sm" style={{ color: 'var(--brand-text-primary)', fontFamily: brand.typography.bodyFont }}>
            Export Registry
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded-full font-mono font-bold"
            style={{ backgroundColor: 'rgba(108,71,255,0.15)', color: 'var(--brand-primary-light)', border: '1px solid rgba(108,71,255,0.3)' }}
          >
            {records.length}/{MAX_REGISTRY_ENTRIES}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            id="export-registry-search"
            type="text"
            placeholder="Search…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="input-base"
            style={{
              width: 160,
              padding: '6px 12px',
              fontSize: '13px',
            }}
          />
          {records.length > 0 && (
            <button
              id="export-registry-clear-btn"
              onClick={handleClearAll}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 hover:scale-105 active:scale-95"
              style={{
                backgroundColor: 'rgba(255,77,109,0.08)',
                border: '1px solid rgba(255,77,109,0.2)',
                color: 'var(--brand-error)',
                cursor: 'pointer',
                fontFamily: brand.typography.bodyFont,
              }}
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      <div className="p-4">
        {filtered.length === 0 ? (
          <div
            className="text-center py-12 px-6 flex flex-col items-center justify-center gap-2 animate-fade-in"
            style={{ color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont }}
          >
            <div style={{ fontSize: 44, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.03))', animation: 'float 4s ease-in-out infinite' }}>
              📭
            </div>
            <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--brand-text-secondary)', maxWidth: 280, margin: '8px 0 0 0', lineHeight: 1.5 }}>
              {records.length === 0
                ? 'No exports yet. Generate your first poster to populate the registry.'
                : 'No results match your search.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {filtered.map((record) => (
              <ExportCard
                key={record.id}
                record={record}
                brand={brand}
                onDownload={handleDownload}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
