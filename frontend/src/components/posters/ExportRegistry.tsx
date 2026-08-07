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
  fullData?: any; // The full poster data payload
}

import { workspaceService, WorkspaceAssetPayload } from '@/services/workspaceService';

// ──────────────────────────────────────────────────────────────
//  Registry Persistence (Backend API)
// ──────────────────────────────────────────────────────────────
export async function loadRegistry(): Promise<ExportRecord[]> {
  try {
    const assets = await workspaceService.getAssets();
    return assets.map((a: any) => ({
      id: a._id,
      timestamp: new Date(a.updatedAt || a.createdAt),
      recipientName: a.payload.recipientName,
      title: a.payload.title,
      brandId: a.payload.brandId,
      aspectRatio: a.payload.aspectRatio,
      dataUrl: a.thumbnailUrl || a.payload.dataUrl,
      verificationCode: a.payload.verificationCode,
      fileSize: a.payload.fileSize,
      fullData: a.payload.fullData,
    }));
  } catch {
    return [];
  }
}

export async function saveToRegistry(record: ExportRecord, assetId?: string): Promise<void> {
  try {
    const payload: WorkspaceAssetPayload = {
      id: assetId,
      assetType: 'poster',
      name: `${record.title} - ${record.recipientName}`,
      thumbnailUrl: record.dataUrl,
      payload: record,
    };
    await workspaceService.saveAsset(payload);
  } catch (error) {
    console.error('Failed to save to backend registry', error);
  }
}


export function generateVerificationCode(brandPrefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const seg = () =>
    Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${brandPrefix}-${seg()}-${seg()}-${seg()}`;
}

function ExportCard({
  record,
  brand,
  onClick,
  onEdit,
  onDownload,
  onDelete,
}: {
  record: ExportRecord;
  brand: ReturnType<typeof useBrand>['brand'];
  onClick: (r: ExportRecord) => void;
  onEdit?: (r: ExportRecord) => void;
  onDownload: (r: ExportRecord) => void;
  onDelete: (id: string) => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: 'var(--brand-surface)',
        border: '1px solid var(--brand-surface-border)',
        boxShadow: hovered ? '0 12px 24px -8px rgba(0,0,0,0.15)' : '0 2px 8px rgba(0,0,0,0.04)',
        transform: hovered ? 'translateY(-2px)' : 'none',
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        cursor: 'pointer',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onClick(record)}
    >
      {/* Thumbnail Area */}
      <div 
        style={{ 
          position: 'relative', 
          aspectRatio: '4/3', 
          overflow: 'hidden', 
          backgroundColor: 'var(--brand-background-deep)',
          borderBottom: '1px solid var(--brand-surface-border)'
        }}
      >
        <img
          src={record.dataUrl}
          alt={`${record.title} — ${record.recipientName}`}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: hovered ? 'scale(1.04)' : 'scale(1)',
            transition: 'transform 0.5s ease',
          }}
        />
        
        {/* Overlay Gradients */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: 12,
            background: hovered 
              ? 'linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, transparent 40%, transparent 60%, rgba(0,0,0,0.7) 100%)' 
              : 'linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, transparent 30%, transparent 70%, rgba(0,0,0,0.3) 100%)',
            transition: 'background 0.3s ease',
          }}
        >
          {/* Top Badges */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ 
              padding: '4px 8px', 
              borderRadius: 6, 
              fontSize: 10, 
              fontWeight: 800, 
              letterSpacing: 0.5,
              textTransform: 'uppercase',
              color: '#fff', 
              backgroundColor: 'rgba(0,0,0,0.4)', 
              backdropFilter: 'blur(4px)',
              border: '1px solid rgba(255,255,255,0.15)',
              fontFamily: brand.typography.monoFont
            }}>
              {record.brandId}
            </span>
            <span style={{ 
              padding: '4px 8px', 
              borderRadius: 6, 
              fontSize: 10, 
              fontWeight: 600, 
              color: 'rgba(255,255,255,0.9)', 
              backgroundColor: 'rgba(0,0,0,0.3)', 
              backdropFilter: 'blur(4px)',
              fontFamily: brand.typography.monoFont
            }}>
              {record.aspectRatio}
            </span>
          </div>

          {/* Hover Actions */}
          <div 
            style={{ 
              display: 'flex', 
              gap: 8, 
              justifyContent: 'center',
              opacity: hovered ? 1 : 0, 
              transform: hovered ? 'translateY(0)' : 'translateY(10px)',
              transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {onEdit && (
              <button
                onClick={(e) => { e.stopPropagation(); onEdit(record); }}
                style={{
                  padding: '8px 12px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--brand-primary-dark)',
                  backgroundColor: 'var(--brand-surface)',
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: brand.typography.bodyFont,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                }}
              >
                Edit
              </button>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); onDownload(record); }}
              style={{
                flex: 1,
                padding: '8px 0',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                color: '#fff',
                backgroundColor: 'var(--brand-primary)',
                border: 'none',
                cursor: 'pointer',
                fontFamily: brand.typography.bodyFont,
                boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
              }}
            >
              Download
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(record.id); }}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                color: '#fff',
                backgroundColor: 'rgba(220, 38, 38, 0.9)', // Clean red
                border: 'none',
                cursor: 'pointer',
                fontFamily: brand.typography.bodyFont,
                boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
              }}
            >
              Delete
            </button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <h3 
          style={{ 
            margin: 0, 
            fontSize: 14, 
            fontWeight: 700, 
            color: 'var(--brand-text-primary)', 
            whiteSpace: 'nowrap', 
            overflow: 'hidden', 
            textOverflow: 'ellipsis',
            fontFamily: brand.typography.headingFont 
          }}
        >
          {record.recipientName}
        </h3>
        <p 
          style={{ 
            margin: 0, 
            fontSize: 12, 
            color: 'var(--brand-text-secondary)', 
            whiteSpace: 'nowrap', 
            overflow: 'hidden', 
            textOverflow: 'ellipsis',
            fontFamily: brand.typography.bodyFont 
          }}
        >
          {record.title}
        </p>
        
        <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <time 
            dateTime={record.timestamp.toISOString()}
            style={{ fontSize: 11, color: 'var(--brand-text-muted)', fontFamily: brand.typography.monoFont }}
          >
            {record.timestamp.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
          </time>
          {record.fileSize && (
            <span style={{ fontSize: 11, color: 'var(--brand-text-muted)', fontFamily: brand.typography.monoFont }}>
              {(record.fileSize / 1024).toFixed(0)} KB
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────
//  Export Registry
// ──────────────────────────────────────────────────────────────
export default function ExportRegistry({ onEdit }: { onEdit?: (record: ExportRecord) => void }) {
  const { brand } = useBrand();
  const [records, setRecords] = useState<ExportRecord[]>([]);
  const [filter, setFilter] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState<ExportRecord | null>(null);

  React.useEffect(() => {
    loadRegistry().then(fetched => {
      setRecords(fetched);
      setLoading(false);
    });
  }, []);

  const handleDownload = (record: ExportRecord) => {
    const a = document.createElement('a');
    a.href = record.dataUrl;
    a.download = `${record.brandId}-${record.verificationCode}.png`;
    a.click();
  };

  const handleDelete = async (id: string) => {
    const updated = records.filter((r) => r.id !== id);
    setRecords(updated);
    try {
      await workspaceService.deleteAsset(id);
    } catch {
      // Ignore
    }
  };


  const filtered = records.filter(
    (r) =>
      r.recipientName.toLowerCase().includes(filter.toLowerCase()) ||
      r.title.toLowerCase().includes(filter.toLowerCase()) ||
      r.verificationCode.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '0 12px' }}>
      {/* Header */}
      <div
        style={{ 
          display: 'flex', 
          flexWrap: 'wrap',
          alignItems: 'center', 
          justifyContent: 'space-between', 
          padding: '20px 12px',
          gap: 16,
          flexShrink: 0 
        }}
      >
        <div style={{ flex: '1 1 min-content' }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: 'var(--brand-text-primary)', fontFamily: brand.typography.headingFont, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            Workspace
            <span
              style={{ 
                fontSize: 11, 
                fontWeight: 600, 
                padding: '4px 8px', 
                borderRadius: 20, 
                backgroundColor: 'var(--brand-surface-border)', 
                color: 'var(--brand-text-secondary)',
                fontFamily: brand.typography.bodyFont,
                whiteSpace: 'nowrap'
              }}
            >
              {records.length} {records.length === 1 ? 'item' : 'items'}
            </span>
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: 13, color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont }}>
            Your securely saved generated posters.
          </p>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', flex: '1 1 240px', maxWidth: '100%' }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 14, opacity: 0.5, pointerEvents: 'none' }}>🔍</span>
            <input
              type="text"
              placeholder="Search posters..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '10px 12px 10px 36px',
                fontSize: 13,
                borderRadius: 12,
                border: '1px solid var(--brand-surface-border)',
                backgroundColor: 'var(--brand-surface-elevated)',
                color: 'var(--brand-text-primary)',
                fontFamily: brand.typography.bodyFont,
                outline: 'none',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.02)',
                transition: 'all 0.2s ease',
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--brand-primary)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--brand-surface-border)'}
            />
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '0 12px 24px 12px' }}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 16 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', border: '3px solid var(--brand-surface-border)', borderTopColor: 'var(--brand-primary)', animation: 'spin 1s cubic-bezier(0.5, 0.1, 0.4, 0.9) infinite' }} />
            <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--brand-text-secondary)', fontFamily: brand.typography.bodyFont }}>Syncing with Cloud Workspace...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center', 
              height: '100%',
              color: 'var(--brand-text-muted)', 
              fontFamily: brand.typography.bodyFont,
              animation: 'fade-in 0.5s ease',
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 16, filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.05))', opacity: 0.8 }}>
              ✨
            </div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: 'var(--brand-text-primary)' }}>
              {records.length === 0 ? 'Your Workspace is Empty' : 'No matches found'}
            </h3>
            <p style={{ fontSize: 14, color: 'var(--brand-text-secondary)', maxWidth: 320, textAlign: 'center', margin: '8px 0 0 0', lineHeight: 1.5 }}>
              {records.length === 0
                ? 'Generate and export your first poster to securely save it to your cloud account.'
                : `We couldn't find any posters matching "${filter}".`}
            </p>
          </div>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', 
            gap: 20,
            alignItems: 'start'
          }}>
            {filtered.map((record) => (
              <ExportCard
                key={record.id}
                record={record}
                brand={brand}
                onClick={setSelectedRecord}
                onEdit={onEdit}
                onDownload={handleDownload}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {selectedRecord && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(8px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 40,
            animation: 'fade-in 0.2s ease-out'
          }}
          onClick={() => setSelectedRecord(null)}
        >
          <div 
            style={{ position: 'relative', maxWidth: '100%', maxHeight: '100%' }}
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking the image
          >
            <button
              onClick={() => setSelectedRecord(null)}
              style={{
                position: 'absolute',
                top: -40,
                right: -40,
                background: 'none',
                border: 'none',
                color: 'white',
                fontSize: 32,
                cursor: 'pointer',
                opacity: 0.7,
                transition: 'opacity 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
              onMouseLeave={(e) => e.currentTarget.style.opacity = '0.7'}
            >
              ×
            </button>
            <img 
              src={selectedRecord.dataUrl} 
              alt={selectedRecord.title} 
              style={{
                maxWidth: '100%',
                maxHeight: '85vh',
                objectFit: 'contain',
                borderRadius: 12,
                boxShadow: '0 24px 48px rgba(0,0,0,0.5)',
              }}
            />
            <div style={{ position: 'absolute', bottom: -50, left: 0, right: 0, textAlign: 'center', color: 'white', fontFamily: brand.typography.bodyFont }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>{selectedRecord.recipientName}</h3>
              <p style={{ margin: '4px 0 0 0', fontSize: 13, opacity: 0.8 }}>{selectedRecord.title}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
