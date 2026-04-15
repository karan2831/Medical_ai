'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { supabase } from '@/utils/supabase';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (loginError) {
      setError(loginError.message);
      setLoading(false);
    } else {
      setLoading(false); // Reset loading state before navigation
      router.push('/dashboard');
      setTimeout(() => router.refresh(), 100); // Small delay to ensure session is detected
    }
  };

  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <section style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
        <div className="card-dominant" style={{ maxWidth: '400px', width: '100%', padding: '40px' }}>
          <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>Welcome Back</h1>
          <p style={{ textAlign: 'center', opacity: 0.6, fontSize: '0.9rem', marginBottom: '32px' }}>
            Enter your credentials to access your dashboard.
          </p>
          
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, opacity: 0.7 }}>Email Address</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="doctor@mediscan.ai"
                style={{ 
                  padding: '12px', 
                  borderRadius: 'var(--radius-md)', 
                  border: '1px solid var(--surface-high)',
                  backgroundColor: 'var(--surface-low)',
                  color: 'var(--on-surface)'
                }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, opacity: 0.7 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  style={{ 
                    padding: '12px',
                    paddingRight: '45px',
                    width: '100%',
                    borderRadius: 'var(--radius-md)', 
                    border: '1px solid var(--surface-high)',
                    backgroundColor: 'var(--surface-low)',
                    color: 'var(--on-surface)'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    opacity: 0.5
                  }}
                >
                  {showPassword ? '👁️' : '🔒'}
                </button>
              </div>
            </div>

            {error && (
              <p style={{ color: 'var(--error)', fontSize: '0.85rem', fontWeight: 600 }}>
                {error}
              </p>
            )}

            <button 
              className="primary-button" 
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
          
          <p style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.85rem', opacity: 0.6 }}>
            Don't have an account? <Link href="/signup" style={{ color: 'var(--primary)', fontWeight: 700 }}>Sign Up</Link>
          </p>
        </div>
      </section>
      <Footer />
    </main>
  );
}
