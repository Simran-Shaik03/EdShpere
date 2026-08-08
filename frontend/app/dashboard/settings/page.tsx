'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useBrand } from '@/context/BrandContext';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
  User, KeyRound, Palette, LogOut, Save, Eye, EyeOff,
  CheckCircle, AlertCircle, Cpu, Sparkles, Image, Zap,
  Loader2, Shield, Info, ChevronDown, ChevronUp,
  Camera,
} from 'lucide-react';
import type { BrandId } from '@/config/brands';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';

const TABS = [
  { key: 'profile', label: 'Profile', icon: <User size={15} /> },
  { key: 'ai_providers', label: 'AI Providers', icon: <Cpu size={15} /> },
  { key: 'preferences', label: 'Preferences', icon: <Palette size={15} /> },
];

// ── AI Provider Definitions ──
const AI_PROVIDERS = [
  {
    key: 'groq',
    name: 'Groq',
    description: 'Ultra-fast inference (< 200ms). Best for AI text polish, ATS checker, and caption generation.',
    badge: '✦ Best for Text & AI Features',
    badgeColor: '#16a34a',
    icon: <Zap size={20} />,
    iconColor: '#f97316',
    freeUrl: 'https://console.groq.com/keys',
    usedFor: ['ATS Resume Checker', 'AI Text Polish', 'Slide Generator', 'Caption Writer'],
    recommendation: 5,
  },
  {
    key: 'openRouter',
    name: 'OpenRouter',
    description: 'Access to 50+ AI models including GPT-4o-mini, Claude, and LLaMA for free. Used as intelligent fallback.',
    badge: '✦ Best Fallback Engine',
    badgeColor: '#7c3aed',
    icon: <Cpu size={20} />,
    iconColor: '#8b5cf6',
    freeUrl: 'https://openrouter.ai/keys',
    usedFor: ['Slide Generator (fallback)', 'Caption Writer (fallback)', 'Text Enhancement'],
    recommendation: 4,
  },
  {
    key: 'gemini',
    name: 'Google Gemini',
    description: 'Google\'s multimodal AI. Used for high-quality image generation and content structuring.',
    badge: '✦ Best for Image Generation',
    badgeColor: '#0284c7',
    icon: <Sparkles size={20} />,
    iconColor: '#06b6d4',
    freeUrl: 'https://aistudio.google.com/app/apikey',
    usedFor: ['AI Image Studio', 'Slide Content Generation'],
    recommendation: 4,
  },
  {
    key: 'pollinations',
    name: 'Pollinations AI',
    description: 'Unlimited free image & text generation. No API key required for basic usage but key unlocks higher quality.',
    badge: '🆓 100% Free Tier',
    badgeColor: '#059669',
    icon: <Image size={20} />,
    iconColor: '#10b981',
    freeUrl: 'https://pollinations.ai',
    usedFor: ['Social Post Backgrounds', 'Reel Scene Generation', 'AI Image Fallback'],
    recommendation: 3,
  },
  {
    key: 'unsplash',
    name: 'Unsplash',
    description: 'High-resolution stock photography API. 50 requests/hour free. Used for background images.',
    badge: '📸 Photo Search',
    badgeColor: '#64748b',
    icon: <Camera size={20} />,
    iconColor: '#64748b',
    freeUrl: 'https://unsplash.com/developers',
    usedFor: ['Social Studio Backgrounds', 'AI Image Studio Search'],
    recommendation: 3,
  },
  {
    key: 'adobe',
    name: 'Adobe API',
    description: 'Adobe Express Embed SDK & Photoshop API. Used for advanced design features.',
    badge: '🎨 Design Power',
    badgeColor: '#dc2626',
    icon: <Palette size={20} />,
    iconColor: '#ef4444',
    freeUrl: 'https://developer.adobe.com/console/',
    usedFor: ['Certificate Advanced Export', 'PDF Generation'],
    recommendation: 2,
  },
];

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { brand, allBrands, brandId, switchBrand } = useBrand();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'profile' | 'ai_providers' | 'preferences'>('profile');

  // ── Profile State ──
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);

  // ── API Keys State ──
  const [apiKeyStatus, setApiKeyStatus] = useState<Record<string, { configured: boolean; masked: string | null }>>({});
  const [apiUsage, setApiUsage] = useState<Record<string, number>>({});
  const [keyInputs, setKeyInputs] = useState<Record<string, string>>({});
  const [keyVisibility, setKeyVisibility] = useState<Record<string, boolean>>({});
  const [keySaving, setKeySaving] = useState<Record<string, boolean>>({});
  const [keyMsg, setKeyMsg] = useState<Record<string, { type: 'success' | 'error'; text: string }>>({});
  const [expandedInfo, setExpandedInfo] = useState<Record<string, boolean>>({});

  const { data: session } = useSession();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  // ── Load profile & API key status ──
  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      if ((user as any).avatar) setAvatarUrl((user as any).avatar);
      else if (session?.user?.image) setAvatarUrl(session.user.image);
      loadApiKeyStatus();
      loadApiUsage();
    } else if (session?.user?.image) {
      setAvatarUrl(session.user.image);
    }
  }, [user, session]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      if (evt.target?.result) {
        setAvatarUrl(evt.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const getAuthToken = () => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('edsphere:auth:token');
  };

  const loadApiKeyStatus = async () => {
    const token = getAuthToken();
    if (!token) return;
    try {
      const res = await fetch(`${BACKEND_URL}/api/settings/api-keys`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setApiKeyStatus(data.apiKeys || {});
      }
    } catch {
      // Backend temporarily offline or unreachable
    }
  };

  const loadApiUsage = async () => {
    const token = getAuthToken();
    if (!token) return;
    try {
      const res = await fetch(`${BACKEND_URL}/api/settings/api-usage`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const usage = data.apiUsage || {};
        setApiUsage({
          groq: usage.groqCalls || 0,
          gemini: usage.geminiCalls || 0,
          openRouter: usage.openRouterCalls || 0,
          pollinations: usage.pollinationsCalls || 0,
        });
      }
    } catch {
      // Backend temporarily offline or unreachable
    }
  };

  const handleSaveProfile = async () => {
    setProfileSaving(true);
    setProfileMsg(null);
    const token = getAuthToken();
    if (!token) {
      setProfileMsg({ type: 'error', text: 'Not authenticated' });
      setProfileSaving(false);
      return;
    }
    try {
      const res = await fetch(`${BACKEND_URL}/api/settings/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ username: username.trim(), bio: bio.trim(), avatar: avatarUrl }),
      });
      const data = await res.json();
      if (res.ok) {
        setProfileMsg({ type: 'success', text: 'Profile updated successfully!' });
      } else {
        setProfileMsg({ type: 'error', text: data.error || 'Failed to update profile' });
      }
    } catch {
      setProfileMsg({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setProfileSaving(false);
      setTimeout(() => setProfileMsg(null), 4000);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordMsg({ type: 'error', text: 'Password must be at least 8 characters.' });
      return;
    }
    setPasswordLoading(true);
    setPasswordMsg(null);

    // Verify via localStorage accounts (existing pattern)
    try {
      const stored = localStorage.getItem('edsphere:auth:accounts');
      if (stored && user) {
        const accounts = JSON.parse(stored);
        const account = accounts.find((acc: any) => acc.email.toLowerCase() === user.email.toLowerCase());
        if (!account || account.password !== currentPassword) {
          setPasswordMsg({ type: 'error', text: 'Current password is incorrect.' });
          setPasswordLoading(false);
          return;
        }
        // Update in localStorage
        const updatedAccounts = accounts.map((acc: any) =>
          acc.email.toLowerCase() === user.email.toLowerCase()
            ? { ...acc, password: newPassword }
            : acc
        );
        localStorage.setItem('edsphere:auth:accounts', JSON.stringify(updatedAccounts));
      }

      // Also update in backend
      const res = await fetch(`${BACKEND_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user?.email, password: newPassword }),
      });

      if (res.ok) {
        setPasswordMsg({ type: 'success', text: 'Password changed successfully!' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        const d = await res.json();
        setPasswordMsg({ type: 'error', text: d.error || 'Failed to update password' });
      }
    } catch {
      setPasswordMsg({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setPasswordLoading(false);
      setTimeout(() => setPasswordMsg(null), 4000);
    }
  };

  const handleSaveApiKey = async (providerKey: string) => {
    const inputKey = keyInputs[providerKey]?.trim();
    const token = getAuthToken();
    if (!token) return;

    setKeySaving((p) => ({ ...p, [providerKey]: true }));
    setKeyMsg((p) => ({ ...p, [providerKey]: undefined as any }));

    try {
      const res = await fetch(`${BACKEND_URL}/api/settings/api-keys`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ provider: providerKey, key: inputKey }),
      });
      const data = await res.json();
      if (res.ok) {
        setKeyMsg((p) => ({ ...p, [providerKey]: { type: 'success', text: data.message } }));
        setKeyInputs((p) => ({ ...p, [providerKey]: '' }));
        await loadApiKeyStatus();
      } else {
        setKeyMsg((p) => ({ ...p, [providerKey]: { type: 'error', text: data.error || 'Failed to save key' } }));
      }
    } catch {
      setKeyMsg((p) => ({ ...p, [providerKey]: { type: 'error', text: 'Network error' } }));
    } finally {
      setKeySaving((p) => ({ ...p, [providerKey]: false }));
      setTimeout(() => setKeyMsg((p) => ({ ...p, [providerKey]: undefined as any })), 4000);
    }
  };

  const handleRemoveApiKey = async (providerKey: string) => {
    const token = getAuthToken();
    if (!token) return;
    setKeySaving((p) => ({ ...p, [providerKey]: true }));
    try {
      const res = await fetch(`${BACKEND_URL}/api/settings/api-keys`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ provider: providerKey, key: '' }),
      });
      const data = await res.json();
      if (res.ok) {
        setKeyMsg((p) => ({ ...p, [providerKey]: { type: 'success', text: 'Key removed' } }));
        await loadApiKeyStatus();
      } else {
        setKeyMsg((p) => ({ ...p, [providerKey]: { type: 'error', text: data.error } }));
      }
    } catch {
      setKeyMsg((p) => ({ ...p, [providerKey]: { type: 'error', text: 'Network error' } }));
    } finally {
      setKeySaving((p) => ({ ...p, [providerKey]: false }));
      setTimeout(() => setKeyMsg((p) => ({ ...p, [providerKey]: undefined as any })), 3000);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const starRating = (n: number) => '★'.repeat(n) + '☆'.repeat(5 - n);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', backgroundColor: 'var(--brand-background)' }}>

      {/* ── Header ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 24px',
        backgroundColor: 'var(--brand-surface-elevated)',
        borderBottom: '1px solid var(--brand-surface-border)',
        flexShrink: 0,
      }}>
        <div>
          <h1 style={{
            fontFamily: brand.typography.headingFont,
            fontSize: 22, fontWeight: 600,
            color: 'var(--brand-text-primary)',
            letterSpacing: '-0.02em',
          }}>
            Settings
          </h1>
        </div>
        <button
          onClick={handleLogout}
          style={{
            display: 'flex', alignItems: 'center', gap: 7,
            padding: '8px 14px', borderRadius: 8,
            border: '1px solid var(--brand-surface-border)',
            backgroundColor: 'transparent',
            color: 'var(--brand-text-muted)', fontSize: 13,
            fontWeight: 600, cursor: 'pointer',
            fontFamily: brand.typography.bodyFont,
            transition: 'all 0.18s',
          }}
        >
          <LogOut size={15} />
          Sign Out
        </button>
      </div>

      {/* ── Body ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', backgroundColor: 'var(--brand-background)' }}>

        {/* ── Sidebar Tabs ── */}
        <aside style={{
          width: 200, flexShrink: 0,
          backgroundColor: 'var(--brand-surface-elevated)',
          borderRight: '1px solid var(--brand-surface-border)',
          padding: '16px 8px',
          display: 'flex', flexDirection: 'column', gap: 4,
        }}>
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 12px', borderRadius: 9, width: '100%',
                  border: `1px solid ${isActive ? 'var(--brand-primary)35' : 'transparent'}`,
                  backgroundColor: isActive ? 'rgba(97,135,100,0.08)' : 'transparent',
                  color: isActive ? 'var(--brand-primary-dark)' : 'var(--brand-text-muted)',
                  fontSize: 13, fontWeight: isActive ? 700 : 500,
                  fontFamily: brand.typography.bodyFont,
                  cursor: 'pointer', textAlign: 'left',
                  transition: 'all 0.18s',
                }}
              >
                <span style={{ color: isActive ? 'var(--brand-primary)' : 'var(--brand-text-muted)' }}>
                  {tab.icon}
                </span>
                {tab.label}
              </button>
            );
          })}
        </aside>

        {/* ── Main Content ── */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '28px 32px', backgroundColor: 'var(--brand-background)' }}>

          {/* ══════════════════ PROFILE TAB ══════════════════ */}
          {activeTab === 'profile' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 28, maxWidth: 560 }}>

              {/* User Info Card */}
              <div style={{
                padding: 24, borderRadius: 14,
                border: '1px solid var(--brand-surface-border)',
                backgroundColor: 'var(--brand-surface-elevated)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                  {/* Avatar circle with + mark badge */}
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    <div style={{
                      width: 64, height: 64, borderRadius: '50%',
                      background: avatarUrl ? `url(${avatarUrl}) center/cover` : `linear-gradient(135deg, ${brand.colors.primary}, ${brand.colors.primaryDark})`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff', fontWeight: 800, fontSize: 24,
                      fontFamily: brand.typography.headingFont,
                      overflow: 'hidden',
                      border: '2px solid var(--brand-surface-border)',
                    }}>
                      {!avatarUrl && (user?.username || 'U').charAt(0).toUpperCase()}
                    </div>
                    <label
                      htmlFor="avatar-file-input"
                      style={{
                        position: 'absolute', bottom: -2, right: -2,
                        width: 22, height: 22, borderRadius: '50%',
                        backgroundColor: brand.colors.primary, color: '#ffffff',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 14, fontWeight: 700, cursor: 'pointer',
                        border: '2px solid var(--brand-surface-elevated)',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                      }}
                      title="Add / Change Profile Picture"
                    >
                      +
                    </label>
                    <input
                      id="avatar-file-input"
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleAvatarUpload}
                    />
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: 17, color: 'var(--brand-text-primary)', fontFamily: brand.typography.headingFont }}>
                      {user?.username}
                    </p>
                    <p style={{ fontSize: 13, color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont }}>
                      {user?.email}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <label className="label">Display Name</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Your display name"
                      className="input-base"
                    />
                  </div>
                  <div>
                    <label className="label">Bio <span style={{ color: 'var(--brand-text-muted)', fontSize: 11 }}>({bio.length}/280)</span></label>
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value.slice(0, 280))}
                      placeholder="Tell us a bit about yourself..."
                      rows={3}
                      className="input-base"
                      style={{ resize: 'vertical', lineHeight: 1.5 }}
                    />
                  </div>
                </div>

                {profileMsg && (
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    marginTop: 12, padding: '10px 12px', borderRadius: 8,
                    backgroundColor: profileMsg.type === 'success' ? 'rgba(22,163,74,0.1)' : 'rgba(220,38,38,0.1)',
                    color: profileMsg.type === 'success' ? '#16a34a' : '#dc2626',
                    fontSize: 13,
                  }}>
                    {profileMsg.type === 'success' ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                    {profileMsg.text}
                  </div>
                )}

                <button
                  onClick={handleSaveProfile}
                  disabled={profileSaving}
                  style={{
                    marginTop: 16, display: 'flex', alignItems: 'center', gap: 7,
                    padding: '9px 18px', borderRadius: 9, border: 'none',
                    backgroundColor: brand.colors.primary, color: '#fff',
                    fontSize: 13, fontWeight: 700, cursor: 'pointer',
                    fontFamily: brand.typography.bodyFont,
                    opacity: profileSaving ? 0.7 : 1,
                  }}
                >
                  {profileSaving ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={14} />}
                  Save Profile
                </button>
              </div>

              {/* Change Password Card */}
              <div style={{
                padding: 24, borderRadius: 14,
                border: '1px solid var(--brand-surface-border)',
                backgroundColor: 'var(--brand-surface-elevated)',
              }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--brand-text-primary)', marginBottom: 16, fontFamily: brand.typography.headingFont, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <KeyRound size={16} style={{ color: brand.colors.primary }} />
                  Change Password
                </h3>
                <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <label className="label">Current Password</label>
                    <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="input-base" placeholder="••••••••" />
                  </div>
                  <div>
                    <label className="label">New Password</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showNewPw ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="input-base"
                        placeholder="Min 8 characters"
                        style={{ paddingRight: 40 }}
                      />
                      <button type="button" onClick={() => setShowNewPw(p => !p)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--brand-text-muted)' }}>
                        {showNewPw ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="label">Confirm New Password</label>
                    <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="input-base" placeholder="••••••••" />
                  </div>
                  {passwordMsg && (
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '10px 12px', borderRadius: 8,
                      backgroundColor: passwordMsg.type === 'success' ? 'rgba(22,163,74,0.1)' : 'rgba(220,38,38,0.1)',
                      color: passwordMsg.type === 'success' ? '#16a34a' : '#dc2626',
                      fontSize: 13,
                    }}>
                      {passwordMsg.type === 'success' ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                      {passwordMsg.text}
                    </div>
                  )}
                  <button type="submit" disabled={passwordLoading} style={{
                    alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 7,
                    padding: '9px 18px', borderRadius: 9, border: 'none',
                    backgroundColor: brand.colors.primaryDark, color: '#fff',
                    fontSize: 13, fontWeight: 700, cursor: 'pointer',
                    opacity: passwordLoading ? 0.7 : 1,
                  }}>
                    {passwordLoading ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Shield size={14} />}
                    Update Password
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ══════════════════ AI PROVIDERS TAB ══════════════════ */}
          {activeTab === 'ai_providers' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 660 }}>

              {/* Info Banner */}
              <div style={{
                padding: '14px 16px', borderRadius: 10,
                backgroundColor: 'rgba(97,135,100,0.08)',
                border: '1px solid var(--brand-primary)30',
                display: 'flex', gap: 10, alignItems: 'flex-start',
              }}>
                <Info size={16} style={{ color: brand.colors.primary, flexShrink: 0, marginTop: 2 }} />
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--brand-text-primary)', fontFamily: brand.typography.bodyFont, marginBottom: 4 }}>
                    Your API Keys Override App Defaults
                  </p>
                  <p style={{ fontSize: 12, color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont, lineHeight: 1.5 }}>
                    When you add your own API key, EdSphere uses your personal quota instead of the shared app key.
                    Keys are stored encrypted with AES-256 and never exposed to the browser after saving.
                    <strong style={{ color: brand.colors.primary }}> All recommended keys have free tiers.</strong>
                  </p>
                </div>
              </div>

              {/* Provider Cards */}
              {AI_PROVIDERS.map((provider) => {
                const status = apiKeyStatus[provider.key];
                const usage = apiUsage[provider.key] || 0;
                const isSaving = keySaving[provider.key];
                const msg = keyMsg[provider.key];
                const showKey = keyVisibility[provider.key];
                const inputVal = keyInputs[provider.key] || '';
                const isExpanded = expandedInfo[provider.key];

                return (
                  <div key={provider.key} style={{
                    borderRadius: 12,
                    border: '1px solid var(--brand-surface-border)',
                    backgroundColor: 'var(--brand-surface-elevated)',
                    overflow: 'hidden',
                  }}>
                    {/* Provider Header */}
                    <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: 10,
                        backgroundColor: `${provider.iconColor}15`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: provider.iconColor, flexShrink: 0,
                      }}>
                        {provider.icon}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--brand-text-primary)', fontFamily: brand.typography.headingFont }}>
                            {provider.name}
                          </span>
                          <span style={{
                            fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20,
                            backgroundColor: `${provider.badgeColor}18`,
                            color: provider.badgeColor, letterSpacing: '0.04em',
                          }}>
                            {provider.badge}
                          </span>
                          <span style={{ fontSize: 11, color: '#f59e0b' }}>
                            {starRating(provider.recommendation)}
                          </span>
                        </div>
                        <p style={{ fontSize: 12, color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont, marginTop: 3, lineHeight: 1.4 }}>
                          {provider.description}
                        </p>
                      </div>
                      {/* Status chip */}
                      <div style={{
                        flexShrink: 0,
                        padding: '4px 10px', borderRadius: 20,
                        backgroundColor: status?.configured ? 'rgba(22,163,74,0.12)' : 'rgba(100,116,139,0.1)',
                        color: status?.configured ? '#16a34a' : 'var(--brand-text-muted)',
                        fontSize: 11, fontWeight: 700,
                        display: 'flex', alignItems: 'center', gap: 5,
                      }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: status?.configured ? '#16a34a' : '#94a3b8' }} />
                        {status?.configured ? 'Active' : 'Not Set'}
                      </div>
                    </div>

                    {/* Key Input Section */}
                    <div style={{ padding: '0 20px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>

                      {/* Current key display */}
                      {status?.configured && (
                        <div style={{
                          display: 'flex', alignItems: 'center', gap: 10,
                          padding: '8px 12px', borderRadius: 8,
                          backgroundColor: 'rgba(22,163,74,0.06)',
                          border: '1px solid rgba(22,163,74,0.2)',
                        }}>
                          <Shield size={13} style={{ color: '#16a34a', flexShrink: 0 }} />
                          <code style={{ fontSize: 12, color: '#16a34a', letterSpacing: '0.05em', flex: 1 }}>
                            {status.masked}
                          </code>
                          <button
                            onClick={() => handleRemoveApiKey(provider.key)}
                            disabled={isSaving}
                            style={{
                              fontSize: 11, padding: '3px 10px', borderRadius: 6,
                              border: '1px solid rgba(220,38,38,0.3)',
                              backgroundColor: 'transparent', color: '#dc2626',
                              cursor: 'pointer', fontWeight: 600,
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      )}

                      {/* New key input */}
                      <div style={{ display: 'flex', gap: 8 }}>
                        <div style={{ flex: 1, position: 'relative' }}>
                          <input
                            type={showKey ? 'text' : 'password'}
                            value={inputVal}
                            onChange={(e) => setKeyInputs((p) => ({ ...p, [provider.key]: e.target.value }))}
                            placeholder={status?.configured ? 'Paste new key to update...' : `Paste your ${provider.name} API key...`}
                            className="input-base"
                            style={{ paddingRight: 36, fontFamily: 'monospace', fontSize: 12 }}
                          />
                          <button
                            type="button"
                            onClick={() => setKeyVisibility((p) => ({ ...p, [provider.key]: !showKey }))}
                            style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--brand-text-muted)' }}
                          >
                            {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                        </div>
                        <button
                          onClick={() => handleSaveApiKey(provider.key)}
                          disabled={isSaving || !inputVal.trim()}
                          style={{
                            padding: '0 16px', borderRadius: 8, border: 'none',
                            backgroundColor: inputVal.trim() ? brand.colors.primary : 'var(--brand-surface-border)',
                            color: inputVal.trim() ? '#fff' : 'var(--brand-text-muted)',
                            fontSize: 13, fontWeight: 700, cursor: inputVal.trim() ? 'pointer' : 'not-allowed',
                            display: 'flex', alignItems: 'center', gap: 6,
                            transition: 'all 0.15s', whiteSpace: 'nowrap',
                          }}
                        >
                          {isSaving ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={13} />}
                          Save
                        </button>
                      </div>

                      {/* Feedback message */}
                      {msg && (
                        <div style={{
                          display: 'flex', alignItems: 'center', gap: 7,
                          fontSize: 12, padding: '7px 10px', borderRadius: 7,
                          backgroundColor: msg.type === 'success' ? 'rgba(22,163,74,0.1)' : 'rgba(220,38,38,0.1)',
                          color: msg.type === 'success' ? '#16a34a' : '#dc2626',
                        }}>
                          {msg.type === 'success' ? <CheckCircle size={12} /> : <AlertCircle size={12} />}
                          {msg.text}
                        </div>
                      )}

                      {/* Usage + Info toggle */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          {usage > 0 && (
                            <span style={{ fontSize: 11, color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont }}>
                              📊 {usage} calls this month
                            </span>
                          )}
                          <a
                            href={provider.freeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontSize: 11, color: brand.colors.primary, textDecoration: 'none', fontWeight: 600 }}
                          >
                            Get free key →
                          </a>
                        </div>
                        <button
                          onClick={() => setExpandedInfo((p) => ({ ...p, [provider.key]: !isExpanded }))}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 5,
                            fontSize: 11, color: 'var(--brand-text-muted)',
                            background: 'none', border: 'none', cursor: 'pointer',
                          }}
                        >
                          Used for {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                        </button>
                      </div>

                      {/* Expanded feature list */}
                      {isExpanded && (
                        <div style={{
                          padding: '10px 12px', borderRadius: 8,
                          backgroundColor: 'var(--brand-background)',
                          border: '1px solid var(--brand-surface-border)',
                        }}>
                          <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--brand-text-secondary)', marginBottom: 6, fontFamily: brand.typography.bodyFont }}>
                            Features using {provider.name}:
                          </p>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {provider.usedFor.map((feature) => (
                              <span key={feature} style={{
                                fontSize: 11, padding: '3px 8px', borderRadius: 6,
                                backgroundColor: `${provider.iconColor}12`,
                                color: provider.iconColor, fontWeight: 600,
                              }}>
                                {feature}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ══════════════════ PREFERENCES TAB ══════════════════ */}
          {activeTab === 'preferences' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 500 }}>
              <div style={{
                padding: 24, borderRadius: 14,
                border: '1px solid var(--brand-surface-border)',
                backgroundColor: 'var(--brand-surface-elevated)',
              }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--brand-text-primary)', marginBottom: 18, fontFamily: brand.typography.headingFont }}>
                  Brand & Theme
                </h3>
                <div>
                  <label className="label">Active Brand</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
                    {allBrands.map((b) => {
                      const isActive = brandId === b.id;
                      return (
                        <button
                          key={b.id}
                          onClick={() => switchBrand(b.id as BrandId)}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 14,
                            padding: '12px 16px', borderRadius: 10, cursor: 'pointer',
                            border: `2px solid ${isActive ? brand.colors.primary : 'var(--brand-surface-border)'}`,
                            backgroundColor: isActive ? 'rgba(97,135,100,0.08)' : 'var(--brand-background)',
                            transition: 'all 0.18s', textAlign: 'left', width: '100%',
                          }}
                        >
                          <div style={{ width: 32, height: 32, borderRadius: 8, background: `linear-gradient(135deg, ${b.colors.primary}, ${b.colors.primaryDark})` }} />
                          <div>
                            <p style={{ fontWeight: 700, fontSize: 14, color: 'var(--brand-text-primary)', fontFamily: brand.typography.headingFont }}>
                              {b.displayName}
                            </p>
                            <p style={{ fontSize: 11, color: 'var(--brand-text-muted)' }}>{b.id}</p>
                          </div>
                          {isActive && (
                            <CheckCircle size={16} style={{ marginLeft: 'auto', color: brand.colors.primary }} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      <style>{`
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
