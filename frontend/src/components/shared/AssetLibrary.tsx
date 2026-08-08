'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useBrand } from '@/context/BrandContext';
import { Loader2, FolderOpen, Trash2, Edit3, Download, MoreHorizontal, Clock, Plus } from 'lucide-react';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';

export type LibraryAssetType = 'badge' | 'social_post' | 'reel' | 'resume' | 'certificate' | 'poster';

export interface LibraryAsset {
  _id: string;
  name: string;
  assetType: LibraryAssetType;
  payload: any;
  thumbnailUrl?: string;
  createdAt: string;
  updatedAt: string;
}

interface AssetLibraryProps {
  assetType: LibraryAssetType;
  /** Called when user clicks Load on an asset. Receives the full payload. */
  onLoad?: (asset: LibraryAsset) => void;
  /** Optional: custom thumbnail renderer. Gets the full asset. */
  renderThumbnail?: (asset: LibraryAsset) => React.ReactNode;
  /** Empty-state action label (e.g., "Create your first badge") */
  emptyLabel?: string;
}

export default function AssetLibrary({
  assetType,
  onLoad,
  renderThumbnail,
  emptyLabel,
}: AssetLibraryProps) {
  const { brand } = useBrand();
  const [assets, setAssets] = useState<LibraryAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const getToken = () =>
    typeof window !== 'undefined' ? localStorage.getItem('edsphere:auth:token') : null;

  const showNotif = (type: 'success' | 'error', text: string) => {
    setNotification({ type, text });
    setTimeout(() => setNotification(null), 3000);
  };

  const loadAssets = useCallback(async () => {
    setLoading(true);
    setError(null);
    const token = getToken();
    if (!token) {
      setError('You must be logged in to view your library.');
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`${BACKEND_URL}/api/workspaces?type=${assetType}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to load library');
      const data = await res.json();
      setAssets(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load library');
    } finally {
      setLoading(false);
    }
  }, [assetType]);

  useEffect(() => {
    loadAssets();
  }, [loadAssets]);

  const handleDelete = async (assetId: string) => {
    const token = getToken();
    if (!token) return;
    try {
      const res = await fetch(`${BACKEND_URL}/api/workspaces/${assetId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Delete failed');
      setAssets((prev) => prev.filter((a) => a._id !== assetId));
      showNotif('success', 'Deleted from library');
    } catch {
      showNotif('error', 'Failed to delete');
    } finally {
      setOpenMenuId(null);
    }
  };

  const handleRename = async (assetId: string) => {
    const token = getToken();
    if (!token || !renameValue.trim()) return;
    try {
      const res = await fetch(`${BACKEND_URL}/api/workspaces/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id: assetId, name: renameValue.trim() }),
      });
      if (!res.ok) throw new Error('Rename failed');
      setAssets((prev) =>
        prev.map((a) => (a._id === assetId ? { ...a, name: renameValue.trim() } : a))
      );
      showNotif('success', 'Renamed successfully');
    } catch {
      showNotif('error', 'Failed to rename');
    } finally {
      setRenamingId(null);
      setRenameValue('');
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: 40 }}>
        <Loader2 size={24} style={{ animation: 'spin 1s linear infinite', color: brand.colors.primary }} />
        <p style={{ fontSize: 13, color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont }}>Loading library...</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 24, textAlign: 'center', color: '#dc2626', fontSize: 13 }}>
        {error}
      </div>
    );
  }

  if (assets.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: '48px 24px', textAlign: 'center' }}>
        <div style={{
          width: 64, height: 64, borderRadius: 16,
          backgroundColor: 'var(--brand-surface-border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <FolderOpen size={28} style={{ color: 'var(--brand-text-muted)' }} />
        </div>
        <div>
          <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--brand-text-primary)', fontFamily: brand.typography.headingFont, marginBottom: 6 }}>
            No saved items yet
          </p>
          <p style={{ fontSize: 13, color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont }}>
            {emptyLabel || 'Create and save items to see them here.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 4, position: 'relative' }}>

      {/* Notification */}
      {notification && (
        <div style={{
          position: 'fixed', top: 80, right: 24, zIndex: 999,
          padding: '10px 18px', borderRadius: 10,
          backgroundColor: notification.type === 'success' ? '#16a34a' : '#dc2626',
          color: '#fff', fontSize: 13, fontWeight: 600,
          boxShadow: 'var(--shadow-lg)',
          animation: 'slideInRight 0.25s ease',
        }}>
          {notification.text}
        </div>
      )}

      {/* Refresh button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 4 }}>
        <button
          onClick={loadAssets}
          style={{
            fontSize: 11, color: 'var(--brand-text-muted)',
            background: 'none', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 5,
          }}
        >
          ↻ Refresh
        </button>
      </div>

      {/* Asset Grid */}
      {assets.map((asset) => (
        <div
          key={asset._id}
          style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '10px 12px', borderRadius: 10,
            border: '1px solid var(--brand-surface-border)',
            backgroundColor: 'var(--brand-background)',
            transition: 'border-color 0.18s',
            position: 'relative',
          }}
        >
          {/* Thumbnail */}
          <div style={{
            width: 48, height: 48, borderRadius: 8, flexShrink: 0,
            backgroundColor: 'var(--brand-surface-elevated)',
            border: '1px solid var(--brand-surface-border)',
            overflow: 'hidden',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {renderThumbnail ? (
              renderThumbnail(asset)
            ) : asset.thumbnailUrl ? (
              <img src={asset.thumbnailUrl} alt={asset.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <FolderOpen size={20} style={{ color: 'var(--brand-text-muted)' }} />
            )}
          </div>

          {/* Info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {renamingId === asset._id ? (
              <input
                autoFocus
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onBlur={() => handleRename(asset._id)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleRename(asset._id); if (e.key === 'Escape') { setRenamingId(null); setRenameValue(''); } }}
                style={{
                  width: '100%', fontSize: 13, fontWeight: 600,
                  border: `1px solid ${brand.colors.primary}`,
                  borderRadius: 6, padding: '4px 8px',
                  backgroundColor: 'var(--brand-background)',
                  color: 'var(--brand-text-primary)', outline: 'none',
                }}
              />
            ) : (
              <p style={{
                fontSize: 13, fontWeight: 600, color: 'var(--brand-text-primary)',
                fontFamily: brand.typography.bodyFont,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {asset.name}
              </p>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
              <Clock size={10} style={{ color: 'var(--brand-text-muted)' }} />
              <span style={{ fontSize: 11, color: 'var(--brand-text-muted)' }}>
                {formatDate(asset.updatedAt)}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            {onLoad && (
              <button
                onClick={() => onLoad(asset)}
                title="Load this asset"
                style={{
                  padding: '5px 12px', borderRadius: 7,
                  border: `1px solid ${brand.colors.primary}40`,
                  backgroundColor: 'transparent', color: brand.colors.primary,
                  fontSize: 12, fontWeight: 700, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 5,
                  transition: 'all 0.15s',
                }}
              >
                Load
              </button>
            )}

            {/* 3-dot menu */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setOpenMenuId(openMenuId === asset._id ? null : asset._id)}
                style={{
                  width: 28, height: 28, borderRadius: 7, border: 'none',
                  backgroundColor: openMenuId === asset._id ? 'var(--brand-surface-elevated)' : 'transparent',
                  color: 'var(--brand-text-muted)', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <MoreHorizontal size={15} />
              </button>
              {openMenuId === asset._id && (
                <div style={{
                  position: 'absolute', right: 0, top: 32, zIndex: 100,
                  backgroundColor: 'var(--brand-surface-elevated)',
                  border: '1px solid var(--brand-surface-border)',
                  borderRadius: 10, padding: '4px',
                  boxShadow: 'var(--shadow-lg)',
                  minWidth: 130,
                }}>
                  <button
                    onClick={() => { setRenamingId(asset._id); setRenameValue(asset.name); setOpenMenuId(null); }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      width: '100%', padding: '8px 10px', borderRadius: 7,
                      border: 'none', background: 'none', cursor: 'pointer',
                      fontSize: 13, color: 'var(--brand-text-secondary)',
                    }}
                  >
                    <Edit3 size={13} /> Rename
                  </button>
                  <button
                    onClick={() => handleDelete(asset._id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      width: '100%', padding: '8px 10px', borderRadius: 7,
                      border: 'none', background: 'none', cursor: 'pointer',
                      fontSize: 13, color: '#dc2626',
                    }}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}

      <style>{`
        @keyframes slideInRight { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
      `}</style>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
//  Helper: Save an asset to the library
// ─────────────────────────────────────────────────────────────────
export async function saveToLibrary(
  assetType: LibraryAssetType,
  name: string,
  payload: any,
  thumbnailUrl?: string,
  existingId?: string,
): Promise<{ success: boolean; id?: string; error?: string }> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('edsphere:auth:token') : null;
  if (!token) return { success: false, error: 'Not authenticated' };

  try {
    const res = await fetch(`${BACKEND_URL}/api/workspaces/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        id: existingId,
        assetType,
        name,
        payload,
        thumbnailUrl,
      }),
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error };
    return { success: true, id: data._id };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}
