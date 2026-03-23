'use client';

import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });
            await res.json();
            setSent(true);
        } catch {
            toast.error('Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
            <div style={{ width: '100%', maxWidth: '440px' }}>
                <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '40px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#0a1020' }}>M</div>
                    <span className="logo-text">MilePay</span>
                </Link>

                <div className="card animate-slide-up" style={{ padding: '40px' }}>
                    {sent ? (
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📧</div>
                            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: '12px' }}>Check your inbox</h2>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '28px', lineHeight: '1.6' }}>
                                If <strong style={{ color: 'var(--text-primary)' }}>{email}</strong> is registered, you'll receive a reset link shortly.
                            </p>
                            <Link href="/login" className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                                Back to Sign In
                            </Link>
                        </div>
                    ) : (
                        <>
                            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: '600', marginBottom: '8px' }}>Forgot password?</h1>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '28px' }}>
                                Enter your email and we'll send a reset link.{' '}
                                <Link href="/login" style={{ color: 'var(--accent-gold)', textDecoration: 'none' }}>Back to login</Link>
                            </p>
                            <form onSubmit={handleSubmit} className="form-grid">
                                <div>
                                    <label className="label">Email</label>
                                    <input
                                        className="input-field"
                                        type="email"
                                        placeholder="you@example.com"
                                        required
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                    />
                                </div>
                                <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={loading}>
                                    {loading ? 'Sending…' : 'Send Reset Link'}
                                </button>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}