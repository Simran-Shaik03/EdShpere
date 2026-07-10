'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useBrand } from '@/context/BrandContext';
import { useRouter } from 'next/navigation';
import { LogOut, User, Key, AlertCircle, CheckCircle } from 'lucide-react';

export default function ProfilePage() {
  const { user, resetPassword, logout } = useAuth();
  const { brand } = useBrand();
  const router = useRouter();

  // Reset fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Messages
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const [profilePassword, setProfilePassword] = useState('');
  const [showProfilePassword, setShowProfilePassword] = useState(true);

  React.useEffect(() => {
    if (typeof window !== 'undefined' && user) {
      try {
        const stored = localStorage.getItem('edsphere:auth:accounts');
        if (stored) {
          const accounts = JSON.parse(stored);
          const match = accounts.find((acc: any) => acc.email.toLowerCase() === user.email.toLowerCase());
          if (match) {
            setProfilePassword(match.password);
          }
        }
      } catch (e) {
        console.error('Failed to read password from localStorage:', e);
      }
    }
  }, [user]);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    if (!user) {
      setErrorMsg('No active user session found.');
      setLoading(false);
      return;
    }

    if (!currentPassword || !newPassword) {
      setErrorMsg('All password fields are required.');
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('New passwords do not match.');
      setLoading(false);
      return;
    }

    // Verify current password by checking accounts db in localStorage
    try {
      const stored = localStorage.getItem('edsphere:auth:accounts');
      if (stored) {
        const accounts = JSON.parse(stored);
        const account = accounts.find((acc: any) => acc.email.toLowerCase() === user.email.toLowerCase());
        if (!account || account.password !== currentPassword) {
          setErrorMsg('Current password is incorrect.');
          setLoading(false);
          return;
        }
      }
    } catch {
      setErrorMsg('Error accessing accounts database.');
      setLoading(false);
      return;
    }

    // Update the password in database
    const success = await resetPassword(user.email, newPassword);
    if (success) {
      setSuccessMsg('Password updated successfully!');
      setProfilePassword(newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setErrorMsg('Failed to update password.');
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (!user) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* ── Header ── */}
      <header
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
            User Profile Settings
          </h1>
          <p style={{ fontSize: 12.5, color: 'var(--brand-text-muted)', fontFamily: brand.typography.bodyFont }}>
            Manage your credentials, update your password, and control your active session
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="btn-secondary"
          style={{ fontSize: 12.5, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6, color: 'var(--brand-error)', borderColor: 'rgba(181, 94, 82, 0.2)' }}
        >
          <LogOut size={14} /> Log Out
        </button>
      </header>

      {/* ── Profile Body ── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '32px' }}>
        <div style={{ maxWidth: '600px', display: 'flex', flexDirection: 'column', gap: 24 }}>

          {/* Account Details Container */}
          <div
            className="card"
            style={{
              padding: '24px',
              backgroundColor: 'var(--brand-surface-elevated)',
              border: '1px solid var(--brand-surface-border)',
            }}
          >
            <h3 style={{ fontFamily: brand.typography.headingFont, fontSize: 15.5, fontWeight: 700, margin: '0 0 16px', color: 'var(--brand-text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <User size={18} style={{ color: brand.colors.primary }} /> Account details
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--brand-surface-border)', paddingBottom: 8 }}>
                <span style={{ fontSize: 12.5, color: 'var(--brand-text-secondary)' }}>Username</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--brand-text-primary)', fontFamily: brand.typography.monoFont }}>
                  {user.username}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--brand-surface-border)', paddingBottom: 8 }}>
                <span style={{ fontSize: 12.5, color: 'var(--brand-text-secondary)' }}>Email address</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--brand-text-primary)', fontFamily: brand.typography.monoFont }}>
                  {user.email}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--brand-surface-border)', paddingBottom: 8 }}>
                <span style={{ fontSize: 12.5, color: 'var(--brand-text-secondary)' }}>Password</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--brand-text-primary)', fontFamily: brand.typography.monoFont, display: 'flex', alignItems: 'center', gap: 6 }}>
                  {showProfilePassword ? (profilePassword || '••••••••') : '••••••••'}
                  <button
                    type="button"
                    onClick={() => setShowProfilePassword(!showProfilePassword)}
                    style={{
                      border: 'none', background: 'transparent', cursor: 'pointer',
                      fontSize: 11, color: 'var(--brand-primary)', padding: 0,
                      fontFamily: brand.typography.bodyFont, fontWeight: 600
                    }}
                  >
                    {showProfilePassword ? 'Hide' : 'Show'}
                  </button>
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8 }}>
                <span style={{ fontSize: 12.5, color: 'var(--brand-text-secondary)' }}>Status</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: brand.colors.primaryDark, backgroundColor: `${brand.colors.primary}1A`, padding: '2px 8px', borderRadius: 4 }}>
                  ✓ LOGGED IN
                </span>
              </div>
            </div>
          </div>

          {/* Change Password Container */}
          <div
            className="card"
            style={{
              padding: '24px',
              backgroundColor: 'var(--brand-surface-elevated)',
              border: '1px solid var(--brand-surface-border)',
            }}
          >
            <h3 style={{ fontFamily: brand.typography.headingFont, fontSize: 15.5, fontWeight: 700, margin: '0 0 16px', color: 'var(--brand-text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Key size={18} style={{ color: brand.colors.primary }} /> Update Password
            </h3>

            {errorMsg && (
              <div style={{ padding: '10px 14px', borderRadius: '8px', backgroundColor: 'rgba(181, 94, 82, 0.1)', border: '1px solid rgba(181, 94, 82, 0.2)', color: 'var(--brand-error)', fontSize: '12.5px', marginBottom: '18px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: 6 }}>
                <AlertCircle size={15} style={{ flexShrink: 0 }} /> {errorMsg}
              </div>
            )}

            {successMsg && (
              <div style={{ padding: '10px 14px', borderRadius: '8px', backgroundColor: 'rgba(97, 135, 100, 0.1)', border: '1px solid rgba(97, 135, 100, 0.2)', color: brand.colors.primaryDark, fontSize: '12.5px', marginBottom: '18px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle size={15} style={{ flexShrink: 0 }} /> {successMsg}
              </div>
            )}

            <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label className="label" htmlFor="current-password-input">Current Password</label>
                <input
                  id="current-password-input"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    width: '100%', padding: '8px 11px',
                    borderRadius: 8, border: '1px solid var(--brand-surface-border)',
                    backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                    fontFamily: brand.typography.bodyFont, fontSize: 13, outline: 'none',
                  }}
                  required
                />
              </div>

              <div>
                <label className="label" htmlFor="new-password-input">New Password</label>
                <input
                  id="new-password-input"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    width: '100%', padding: '8px 11px',
                    borderRadius: 8, border: '1px solid var(--brand-surface-border)',
                    backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                    fontFamily: brand.typography.bodyFont, fontSize: 13, outline: 'none',
                  }}
                  required
                />
              </div>

              <div>
                <label className="label" htmlFor="confirm-new-password-input">Confirm New Password</label>
                <input
                  id="confirm-new-password-input"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    width: '100%', padding: '8px 11px',
                    borderRadius: 8, border: '1px solid var(--brand-surface-border)',
                    backgroundColor: 'var(--brand-background)', color: 'var(--brand-text-primary)',
                    fontFamily: brand.typography.bodyFont, fontSize: 13, outline: 'none',
                  }}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
                style={{ alignSelf: 'flex-start', padding: '10px 24px', fontSize: 13, marginTop: 4 }}
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
