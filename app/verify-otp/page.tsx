'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { supabase } from '@/utils/supabase';

function VerifyOtpForm() {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const cooldownRef = useRef<NodeJS.Timeout | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';

  useEffect(() => {
    return () => {
      if (cooldownRef.current) clearInterval(cooldownRef.current);
    };
  }, []);

  const startCooldown = () => {
    setCooldown(30);
    cooldownRef.current = setInterval(() => {
      setCooldown(prev => {
        if (prev <= 1) {
          clearInterval(cooldownRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (otp.length !== 6 || !/^\d+$/.test(otp)) {
      setError('Please enter a valid 6-digit OTP.');
      setLoading(false);
      return;
    }

    const { data: { session }, error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: otp,
      type: 'signup',
    });

    if (verifyError) {
      setError(
        verifyError.message.toLowerCase().includes('expired')
          ? 'Your OTP has expired. Please request a new one.'
          : verifyError.message.toLowerCase().includes('invalid')
          ? 'Invalid OTP. Please check the code and try again.'
          : verifyError.message
      );
      setLoading(false);
      return;
    }

    // Create profile record with the stored name
    if (session?.user) {
      const pendingName = sessionStorage.getItem('pending_signup_name') || '';
      if (pendingName) {
        await supabase.from('profiles').upsert({
          id: session.user.id,
          full_name: pendingName,
          updated_at: new Date().toISOString(),
        });
        sessionStorage.removeItem('pending_signup_name');
        sessionStorage.removeItem('pending_signup_email');
      }
    }

    // Wait for the session to be fully hydrated in the browser before navigating
    let sessionConfirmed = false;
    for (let i = 0; i < 5; i++) {
      await new Promise(resolve => setTimeout(resolve, 400));
      const { data: { session: confirmedSession } } = await supabase.auth.getSession();
      if (confirmedSession?.user) {
        sessionConfirmed = true;
        break;
      }
    }

    setLoading(false);
    if (sessionConfirmed) {
      router.push('/dashboard');
    } else {
      // Session didn't hydrate — send to login with a helpful message
      router.push('/login?verified=true');
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resendLoading) return;
    setResendLoading(true);
    setError(null);
    setSuccessMsg(null);

    const { error: resendError } = await supabase.auth.resend({
      type: 'signup',
      email,
    });

    if (resendError) {
      setError('Failed to resend OTP. Please try again.');
    } else {
      setSuccessMsg('OTP resent successfully! Please check your email.');
      startCooldown();
    }

    setResendLoading(false);
  };

  return (
    <div className="card-dominant" style={{ maxWidth: '420px', width: '100%', padding: '40px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📨</div>
        <h1 style={{ marginBottom: '8px' }}>Verify Your Email</h1>
        <p style={{ opacity: 0.6, fontSize: '0.9rem' }}>
          Enter the 6-digit OTP sent to
        </p>
        <p style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.95rem', marginTop: '4px' }}>
          {email || 'your email address'}
        </p>
      </div>

      <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: 700, opacity: 0.7, textAlign: 'center' }}>
            6-Digit OTP Code
          </label>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            value={otp}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '');
              setOtp(val);
            }}
            required
            placeholder="000000"
            autoFocus
            style={{
              padding: '16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--surface-high)',
              backgroundColor: 'var(--surface-low)',
              color: 'var(--on-surface)',
              fontSize: '2rem',
              letterSpacing: '0.4em',
              textAlign: 'center',
              fontWeight: 800,
            }}
          />
        </div>

        {error && (
          <p style={{ color: 'var(--error)', fontSize: '0.85rem', fontWeight: 600, textAlign: 'center' }}>
            {error}
          </p>
        )}

        {successMsg && (
          <p style={{ color: 'var(--tertiary)', fontSize: '0.85rem', fontWeight: 600, textAlign: 'center' }}>
            {successMsg}
          </p>
        )}

        <button
          type="submit"
          className="primary-button"
          style={{ width: '100%' }}
          disabled={loading || otp.length !== 6}
        >
          {loading ? 'Verifying...' : 'Verify & Access Dashboard'}
        </button>
      </form>

      <div style={{ marginTop: '24px', textAlign: 'center', borderTop: '1px solid var(--surface-high)', paddingTop: '24px' }}>
        <p style={{ fontSize: '0.85rem', opacity: 0.6, marginBottom: '12px' }}>
          Didn't receive the code?
        </p>
        <button
          onClick={handleResend}
          disabled={cooldown > 0 || resendLoading}
          style={{
            background: 'none',
            border: '1px solid var(--surface-high)',
            borderRadius: 'var(--radius-md)',
            padding: '8px 20px',
            cursor: cooldown > 0 ? 'not-allowed' : 'pointer',
            color: cooldown > 0 ? 'var(--on-surface)' : 'var(--primary)',
            fontWeight: 600,
            fontSize: '0.85rem',
            opacity: cooldown > 0 ? 0.5 : 1,
            transition: 'all 0.2s ease'
          }}
        >
          {resendLoading
            ? 'Sending...'
            : cooldown > 0
            ? `Resend in ${cooldown}s`
            : 'Resend OTP'}
        </button>
      </div>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <section style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 24px' }}>
        <Suspense fallback={
          <div style={{ textAlign: 'center', opacity: 0.5 }}>Loading verification portal...</div>
        }>
          <VerifyOtpForm />
        </Suspense>
      </section>
      <Footer />
    </main>
  );
}
