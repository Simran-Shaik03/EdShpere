'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useBrand } from '@/context/BrandContext';
import Link from 'next/link';

type AuthScreen = 'login' | 'signup' | 'reset';

export default function LoginPage() {
  const { user, login, signup, resetPassword } = useAuth();
  const { brand } = useBrand();
  const router = useRouter();

  const [screen, setScreen] = useState<AuthScreen>('login');

  // Fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // States
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // If already logged in, go to dashboard profile
  useEffect(() => {
    if (user) {
      router.push('/dashboard/profile');
    }
  }, [user, router]);

  const clearMessages = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleGuestLogin = async () => {
    clearMessages();
    setLoading(true);
    const success = await login('guest@edsphere.com', 'password123');
    if (success) {
      router.push('/dashboard/profile');
    } else {
      setErrorMsg('Failed to log in as guest.');
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setLoading(true);

    if (screen === 'login') {
      if (!email.trim() || !password) {
        setErrorMsg('Please enter both credentials.');
        setLoading(false);
        return;
      }
      const success = await login(email.trim(), password);
      if (success) {
        router.push('/dashboard/profile');
      } else {
        setErrorMsg('Invalid email/username or password.');
        setLoading(false);
      }
    } else if (screen === 'signup') {
      if (!username.trim() || !email.trim() || !password) {
        setErrorMsg('All fields are required.');
        setLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        setLoading(false);
        return;
      }
      const success = await signup(username.trim(), email.toLowerCase().trim(), password);
      if (success) {
        setSuccessMsg('Account created successfully! Redirecting...');
        setTimeout(() => {
          router.push('/dashboard/profile');
        }, 1200);
      } else {
        setErrorMsg('Username or Email already exists.');
        setLoading(false);
      }
    } else if (screen === 'reset') {
      if (!email.trim() || !password) {
        setErrorMsg('Please enter both email and new password.');
        setLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        setLoading(false);
        return;
      }
      const success = await resetPassword(email.trim(), password);
      if (success) {
        setSuccessMsg('Password reset successfully! You can now log in.');
        setTimeout(() => {
          setScreen('login');
          setPassword('');
          setConfirmPassword('');
          clearMessages();
        }, 2000);
      } else {
        setErrorMsg('Account with this email was not found.');
      }
      setLoading(false);
    }
  };

  const containerStyle: React.CSSProperties = {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'var(--brand-background)',
    fontFamily: brand.typography.bodyFont,
    padding: '24px',
    boxSizing: 'border-box',
    position: 'relative',
    overflow: 'hidden',
  };

  const glassCardStyle: React.CSSProperties = {
    maxWidth: '400px',
    width: '100%',
    padding: '40px 32px',
    borderRadius: '24px',
    backgroundColor: 'var(--brand-surface-elevated)',
    border: '1px solid var(--brand-surface-border)',
    boxShadow: '0 32px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(255,255,255,0.06)',
    zIndex: 10,
    display: 'flex',
    flexDirection: 'column',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 14px',
    borderRadius: '10px',
    border: '1px solid var(--brand-surface-border)',
    backgroundColor: 'var(--brand-background)',
    color: 'var(--brand-text-primary)',
    fontFamily: brand.typography.bodyFont,
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
  };

  const submitButtonStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px',
    borderRadius: '10px',
    backgroundColor: brand.colors.primary,
    color: '#FFF',
    border: 'none',
    fontWeight: '700',
    fontFamily: brand.typography.bodyFont,
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    marginTop: '12px',
  };

  return (
    <div style={containerStyle}>
      {/* Background shapes */}
      <div style={{ position: 'absolute', top: '-200px', right: '-200px', width: '600px', height: '600px', borderRadius: '50%', background: `radial-gradient(circle, ${brand.colors.secondary}15 0%, transparent 75%)` }} />
      <div style={{ position: 'absolute', bottom: '-200px', left: '-200px', width: '600px', height: '600px', borderRadius: '50%', background: `radial-gradient(circle, ${brand.colors.primary}0D 0%, transparent 75%)` }} />

      <div style={glassCardStyle}>
        
        {/* Title branding logo */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '24px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: brand.colors.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF', fontSize: '15px' }}>
            ✦
          </div>
          <span style={{ fontFamily: brand.typography.headingFont, fontSize: '20px', fontWeight: '700', color: 'var(--brand-text-primary)', letterSpacing: '-0.02em' }}>
            EdSphere
          </span>
        </div>

        <h2 style={{ fontFamily: brand.typography.headingFont, fontSize: '22px', fontWeight: '700', color: 'var(--brand-text-primary)', margin: '0 0 8px', textAlign: 'center' }}>
          {screen === 'login' && 'Welcome Back'}
          {screen === 'signup' && 'Create Account'}
          {screen === 'reset' && 'Reset Password'}
        </h2>
        
        <p style={{ fontSize: '13px', color: 'var(--brand-text-muted)', margin: '0 0 24px', textAlign: 'center' }}>
          {screen === 'login' && 'Access your automation suite workspaces'}
          {screen === 'signup' && 'Sign up to build and automate creative assets'}
          {screen === 'reset' && 'Enter account email to reset password'}
        </p>

        {errorMsg && (
          <div style={{ padding: '10px 14px', borderRadius: '8px', backgroundColor: 'rgba(181, 94, 82, 0.1)', border: '1px solid rgba(181, 94, 82, 0.2)', color: 'var(--brand-error)', fontSize: '12.5px', marginBottom: '18px', fontWeight: '600' }}>
            ⚠️ {errorMsg}
          </div>
        )}

        {successMsg && (
          <div style={{ padding: '10px 14px', borderRadius: '8px', backgroundColor: 'rgba(97, 135, 100, 0.1)', border: '1px solid rgba(97, 135, 100, 0.2)', color: brand.colors.primaryDark, fontSize: '12.5px', marginBottom: '18px', fontWeight: '600' }}>
            ✓ {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          
          {screen === 'signup' && (
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--brand-text-secondary)', display: 'block', marginBottom: '5px' }}>Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="guestuser"
                style={inputStyle}
                required
              />
            </div>
          )}

          <div>
            <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--brand-text-secondary)', display: 'block', marginBottom: '5px' }}>
              {screen === 'login' ? 'Email or Username' : 'Email Address'}
            </label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={screen === 'login' ? 'guest@edsphere.com' : 'you@example.com'}
              style={inputStyle}
              required
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--brand-text-secondary)' }}>
                {screen === 'reset' ? 'New Password' : 'Password'}
              </label>
              {screen === 'login' && (
                <button type="button" onClick={() => { setScreen('reset'); clearMessages(); }} style={{ background: 'none', border: 'none', color: brand.colors.primary, fontSize: '11px', fontWeight: '600', cursor: 'pointer' }}>
                  Forgot?
                </button>
              )}
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={inputStyle}
              required
            />
          </div>

          {(screen === 'signup' || screen === 'reset') && (
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--brand-text-secondary)', display: 'block', marginBottom: '5px' }}>Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                style={inputStyle}
                required
              />
            </div>
          )}

          <button type="submit" disabled={loading} style={submitButtonStyle}>
            {loading ? 'Processing...' : screen === 'login' ? 'Sign In' : screen === 'signup' ? 'Sign Up' : 'Update Password'}
          </button>
        </form>

        {/* Guest Demo Login button for testing */}
        {screen === 'login' && (
          <button
            onClick={handleGuestLogin}
            type="button"
            style={{
              width: '100%', padding: '10px', borderRadius: '10px',
              backgroundColor: 'transparent', color: brand.colors.primaryDark,
              border: `1.5px dashed ${brand.colors.primary}`, fontWeight: '700',
              fontSize: '12.5px', cursor: 'pointer', marginTop: '12px',
              transition: 'background-color 0.15s',
            }}
          >
            ⚡ Quick Guest Sign-In
          </button>
        )}

        {/* Footer toggles */}
        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '12px', color: 'var(--brand-text-muted)' }}>
          {screen === 'login' ? (
            <>
              Don't have an account?{' '}
              <button onClick={() => { setScreen('signup'); clearMessages(); }} style={{ background: 'none', border: 'none', color: brand.colors.primary, fontWeight: '700', cursor: 'pointer', padding: 0 }}>
                Sign Up
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button onClick={() => { setScreen('login'); clearMessages(); }} style={{ background: 'none', border: 'none', color: brand.colors.primary, fontWeight: '700', cursor: 'pointer', padding: 0 }}>
                Sign In
              </button>
            </>
          )}
        </div>

        <div style={{ marginTop: '16px', textAlign: 'center' }}>
          <Link href="/" style={{ fontSize: '11px', color: 'var(--brand-text-muted)', textDecoration: 'none' }}>
            ← Back to Homepage
          </Link>
        </div>

      </div>
    </div>
  );
}
