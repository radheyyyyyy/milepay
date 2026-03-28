'use client';

import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import AuthLayout from '@/components/layout/AuthLayout';

function FieldLabel({ children }: { children: React.ReactNode }) {
    return (
        <div style={{
            fontSize: '10.5px', fontWeight: '600', color: '#64748b',
            textTransform: 'uppercase', letterSpacing: '0.095em', marginBottom: '7px',
        }}>
            {children}
        </div>
    );
}

function Spinner() {
    return (
        <div style={{
            width: '15px', height: '15px', borderRadius: '50%', flexShrink: 0,
            border: '2px solid rgba(255,255,255,0.28)',
            borderTopColor: '#fff',
            animation: 'spin 0.7s linear infinite',
        }} />
    );
}

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [focused, setFocused] = useState(false);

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
        <AuthLayout>
            {sent ? (
                /* ── Success state ── */
                <div style={{ textAlign: 'center' }}>
                    <div style={{
                        width: '52px', height: '52px', borderRadius: '14px', margin: '0 auto 20px',
                        background: 'rgba(99,102,241,0.15)',
                        border: '1px solid rgba(129,140,248,0.3)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                            <polyline points="22,6 12,13 2,6" />
                        </svg>
                    </div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#f1f5f9', marginBottom: '10px', letterSpacing: '-0.02em' }}>
                        Check your inbox
                    </h2>
                    <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.65', marginBottom: '28px' }}>
                        If <strong style={{ color: '#94a3b8' }}>{email}</strong> is registered, you'll receive a reset link shortly. Check your spam folder too.
                    </p>
                    <Link
                        href="/login"
                        style={{
                            display: 'block', width: '100%', height: '44px',
                            background: '#1c2028', border: '1px solid #21262d', borderRadius: '8px',
                            color: '#94a3b8', fontWeight: '500', fontSize: '14px',
                            textDecoration: 'none', lineHeight: '44px', textAlign: 'center',
                            transition: 'border-color 0.15s, color 0.15s',
                        }}
                    >
                        ← Back to Sign In
                    </Link>
                </div>
            ) : (
                /* ── Form state ── */
                <>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#f1f5f9', marginBottom: '6px', letterSpacing: '-0.025em' }}>
                        Forgot password?
                    </h1>
                    <p style={{ fontSize: '13.5px', color: '#475569', marginBottom: '32px' }}>
                        Enter your email and we'll send a reset link.{' '}
                        <Link href="/login" className="auth-link">Back to login</Link>
                    </p>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                        <div>
                            <FieldLabel>Email</FieldLabel>
                            <input
                                className="auth-input"
                                type="email"
                                placeholder="you@example.com"
                                required
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                onFocus={() => setFocused(true)}
                                onBlur={() => setFocused(false)}
                                style={{
                                    width: '100%', height: '44px',
                                    background: '#161b22',
                                    border: `1px solid ${focused ? '#6366f1' : '#21262d'}`,
                                    boxShadow: focused ? '0 0 0 3px rgba(99,102,241,0.18)' : 'none',
                                    borderRadius: '8px', color: '#ffffff', fontSize: '14px',
                                    padding: '0 12px', outline: 'none', boxSizing: 'border-box',
                                    transition: 'border-color 0.15s, box-shadow 0.15s',
                                }}
                            />
                        </div>

                        <button
                            type="submit"
                            className="auth-btn-primary"
                            disabled={loading}
                            style={{
                                width: '100%', height: '44px',
                                background: '#6366f1', border: 'none', borderRadius: '8px',
                                color: '#fff', fontWeight: '500', fontSize: '14.5px',
                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                            }}
                        >
                            {loading ? <><Spinner />Sending…</> : 'Send Reset Link'}
                        </button>
                    </form>

                    <p style={{ fontSize: '11.5px', color: '#334155', textAlign: 'center', marginTop: '22px' }}>
                        🔒 256-bit SSL encrypted · Protected by escrow
                    </p>
                </>
            )}
        </AuthLayout>
    );
}
