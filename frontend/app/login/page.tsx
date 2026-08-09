'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useBrand } from '@/context/BrandContext';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { Eye, EyeOff } from 'lucide-react';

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
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  const clearMessages = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleGoogleLogin = () => {
    signIn('google', { callbackUrl: '/dashboard' });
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
      const res = await login(email.trim(), password);
      if (res.success) {
        router.push('/dashboard');
      } else {
        setErrorMsg(res.error || 'Invalid email/username or password.');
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
      const res = await signup(username.trim(), email.toLowerCase().trim(), password);
      if (res.success) {
        setSuccessMsg('Account created successfully! Redirecting...');
        setTimeout(() => {
          router.push('/dashboard');
        }, 1200);
      } else {
        setErrorMsg(res.error || 'Username or Email already exists.');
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
      const res = await resetPassword(email.trim(), password);
      if (res.success) {
        setSuccessMsg('Password reset successfully! You can now log in.');
        setTimeout(() => {
          setScreen('login');
          setPassword('');
          setConfirmPassword('');
          clearMessages();
        }, 2000);
      } else {
        setErrorMsg(res.error || 'Account with this email was not found.');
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
    width: '100%',
    maxWidth: '400px',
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

      {/* Top Left Logo (Exactly matching landing page nav alignment) */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', zIndex: 50 }}>
        <div className="responsive-nav-inner">
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Link href="/">
              <img src="/logos/edsphere-logo.png" alt="EdSphere Logo" style={{ width: 170, height: 'auto', objectFit: 'contain', cursor: 'pointer', marginTop: '-15px', marginBottom: '-15px' }} />
            </Link>
          </div>
        </div>
      </div>

      <div style={glassCardStyle}>

        <h2 style={{ fontFamily: brand.typography.headingFont, fontSize: '22px', fontWeight: '700', color: 'var(--brand-text-primary)', margin: '0 0 8px', textAlign: 'center' }}>
          {screen === 'login' && 'Sign In'}
          {screen === 'signup' && 'Create Account'}
          {screen === 'reset' && 'Reset Password'}
        </h2>

        {screen !== 'login' && (
          <p style={{ fontSize: '13px', color: 'var(--brand-text-muted)', margin: '0 0 24px', textAlign: 'center' }}>
            {screen === 'signup' && 'Sign up to build and automate creative assets'}
            {screen === 'reset' && 'Enter account email to reset password'}
          </p>
        )}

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
              <input suppressHydrationWarning
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="username"
                style={inputStyle}
                required
              />
            </div>
          )}

          <div>
            <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--brand-text-secondary)', display: 'block', marginBottom: '5px' }}>
              {screen === 'login' ? 'Email or Username' : 'Email Address'}
            </label>
            <input suppressHydrationWarning
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={screen === 'login' ? 'Email or Username' : 'Email ID'}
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
            <div style={{ position: 'relative' }}>
              <input suppressHydrationWarning
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{ ...inputStyle, paddingRight: '40px' }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--brand-text-muted)', display: 'flex', alignItems: 'center', padding: 0 }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {(screen === 'signup' || screen === 'reset') && (
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--brand-text-secondary)', display: 'block', marginBottom: '5px' }}>Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <input suppressHydrationWarning
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{ ...inputStyle, paddingRight: '40px' }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--brand-text-muted)', display: 'flex', alignItems: 'center', padding: 0 }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} style={submitButtonStyle}>
            {loading ? 'Processing...' : screen === 'login' ? 'Sign In' : screen === 'signup' ? 'Sign Up' : 'Update Password'}
          </button>
        </form>

        {/* Google OAuth Login Button */}
        {screen === 'login' && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0 10px' }}>
              <hr style={{ flex: 1, border: 'none', borderTop: '1px solid var(--brand-surface-border)' }} />
              <span style={{ padding: '0 10px', color: 'var(--brand-text-muted)', fontSize: '12px', fontWeight: '500' }}>or</span>
              <hr style={{ flex: 1, border: 'none', borderTop: '1px solid var(--brand-surface-border)' }} />
            </div>

            <button
              onClick={handleGoogleLogin}
              type="button"
              style={{
                width: '100%', padding: '10px', borderRadius: '10px',
                backgroundColor: '#fff', color: '#3c4043',
                border: '1px solid #dadce0', fontWeight: '600',
                fontSize: '14px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                boxShadow: '0 1px 2px 0 rgba(60,64,67,0.3)',
                fontFamily: 'Roboto, arial, sans-serif'
              }}
            >
              <svg width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                <path fill="none" d="M0 0h48v48H0z" />
              </svg>
              Continue with Google
            </button>
          </>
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



      </div>
    </div>
  );
}
