'use client';

import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function ResetPasswordPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const token = searchParams.get('token') || '';
    const [form, setForm] = useState({ password: '', confirm: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (form.password !== form.confirm) return toast.error('Passwords do not match');
        if (form.password.length < 8) return toast.error('Password must be at least 8 characters');
        setLoading(true);
        try {
            const res = await fetch('/api/auth/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, password: form.password }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            toast.success('Password reset! Please sign in.');
            router.push('/login');
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (!token) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div className="card" style={{ padding: '40px', textAlign: 'center', maxWidth: '400px' }}>
    <div style={{ fontSize: '40px', marginBottom: '16px' }}>❌</div>
    <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '12px' }}>Invalid Link</h2>
    <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>This reset link is invalid or has expired.</p>
    <Link href="/forgot-password" className="btn-primary">Request New Link</Link>
    </div>
    </div>
);

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
    <div style={{ width: '100%', maxWidth: '440px' }}>
    <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '40px' }}>
    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#0a1020' }}>M</div>
    <span className="logo-text">MilePay</span>
        </Link>
        <div className="card animate-slide-up" style={{ padding: '40px' }}>
    <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: '600', marginBottom: '8px' }}>Set new password</h1>
    <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '28px' }}>Choose a strong password for your account.</p>
    <form onSubmit={handleSubmit} className="form-grid">
    <div>
        <label className="label">New Password</label>
    <input className="input-field" type="password" placeholder="Min. 8 characters" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
    </div>
    <div>
    <label className="label">Confirm Password</label>
    <input
    className="input-field"
    type="password"
    placeholder="Repeat password"
    required
    value={form.confirm}
    onChange={e => setForm({ ...form, confirm: e.target.value })}
    style={{ borderColor: form.confirm && form.password !== form.confirm ? 'rgba(244,63,94,0.5)' : undefined }}
    />
    </div>
    <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={loading}>
        {loading ? 'Resetting…' : 'Reset Password'}
        </button>
        </form>
        </div>
        </div>
        </div>
);
}