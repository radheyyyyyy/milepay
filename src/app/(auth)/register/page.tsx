'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '' as 'CLIENT' | 'FREELANCER' | '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.role) return toast.error('Please select your role');
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match');
    if (form.password.length < 8) return toast.error('Password must be at least 8 characters');

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');

      toast.success('Account created! Check your email to verify.');
      router.push('/verify-email'); // ✅ shows 📧 "Check your inbox" state
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
      <div style={{ width: '100%', maxWidth: '480px' }}>
        {/* Logo */}
        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '40px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 'bold', color: '#0a1020' }}>M</div>
          <span className="logo-text">MilePay</span>
        </Link>

        <div className="card animate-slide-up" style={{ padding: '40px' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: '600', marginBottom: '8px' }}>Create account</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '32px' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color: 'var(--accent-gold)', textDecoration: 'none' }}>Sign in</Link>
          </p>

          {/* Role selector */}
          <div style={{ marginBottom: '24px' }}>
            <label className="label">I am a</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {(['CLIENT', 'FREELANCER'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setForm({ ...form, role: r })}
                  style={{
                    padding: '16px', borderRadius: '12px', border: `2px solid ${form.role === r ? 'var(--accent-gold)' : 'var(--border-default)'}`,
                    background: form.role === r ? 'rgba(251,191,36,0.06)' : 'transparent',
                    cursor: 'pointer', transition: 'all 0.2s ease', textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '24px', marginBottom: '8px' }}>{r === 'CLIENT' ? '💼' : '🛠️'}</div>
                  <div style={{ fontWeight: '600', fontSize: '14px', color: form.role === r ? 'var(--accent-gold)' : 'var(--text-primary)' }}>
                    {r === 'CLIENT' ? 'Client' : 'Freelancer'}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                    {r === 'CLIENT' ? 'I hire freelancers' : 'I do the work'}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="form-grid">
            <div>
              <label className="label">Full Name</label>
              <input className="input-field" type="text" placeholder="Arjun Sharma" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input-field" type="email" placeholder="arjun@example.com" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input-field" type="password" placeholder="Min. 8 characters" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>
            <div>
              <label className="label">Confirm Password</label>
              <input className="input-field" type="password" placeholder="Repeat password" required value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '8px' }} disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account →'}
            </button>
          </form>

          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '20px', textAlign: 'center', lineHeight: '1.6' }}>
            By creating an account, you agree to MilePay's Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
