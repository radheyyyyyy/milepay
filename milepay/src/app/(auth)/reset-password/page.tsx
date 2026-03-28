'use client';

import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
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

function inputStyle(focused: boolean, error = false): React.CSSProperties {
    return {
        width: '100%', height: '44px',
        background: '#161b22',
        border: `1px solid ${error ? '#ef4444' : focused ? '#6366f1' : '#21262d'}`,
        boxShadow: focused ? '0 0 0 3px rgba(99,102,241,0.18)' : 'none',
        borderRadius: '8px', color: '#ffffff', fontSize: '14px',
        padding: '0 12px', outline: 'none', boxSizing: 'border-box',
        transition: 'border-color 0.15s, box-shadow 0.15s',
    };
}

function EyeIcon({ off }: { off?: boolean }) {
    return off ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
            <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
    ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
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

export default function ResetPasswordPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const token = searchParams.get('token') || '';
    const [form, setForm] = useState({ password: '', confirm: '' });
    const [loading, setLoading] = useState(false);
    const [showPw, setShowPw] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [focused, setFocused] = useState('');

    const pwMismatch = form.confirm.length > 0 && form.password !== form.confirm;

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

    /* ── Invalid / missing token ── */
    if (!token) return (
        <AuthLayout>
            <div style={{ textAlign: 'center' }}>
                <div style={{
                    width: '52px', height: '52px', borderRadius: '14px', margin: '0 auto 20px',
                    background: 'rgba(239,68,68,0.12)',
                    border: '1px solid rgba(239,68,68,0.25)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" /><path d="M15 9l-6 6M9 9l6 6" />
                    </svg>
                </div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#f1f5f9', marginBottom: '10px', letterSpacing: '-0.02em' }}>
                    Invalid link
                </h2>
                <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.65', marginBottom: '28px' }}>
                    This reset link is invalid or has expired. Request a new one.
                </p>
                <Link
                    href="/forgot-password"
                    style={{
                        display: 'block', width: '100%', height: '44px',
                        background: '#6366f1', borderRadius: '8px',
                        color: '#fff', fontWeight: '500', fontSize: '14px',
                        textDecoration: 'none', lineHeight: '44px', textAlign: 'center',
                    }}
                >
                    Request New Link
                </Link>
            </div>
        </AuthLayout>
    );

    return (
        <AuthLayout>
            <h1 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#f1f5f9', marginBottom: '6px', letterSpacing: '-0.025em' }}>
                Set new password
            </h1>
            <p style={{ fontSize: '13.5px', color: '#475569', marginBottom: '32px' }}>
                Choose a strong password for your account.
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {/* New password */}
                <div>
                    <FieldLabel>New Password</FieldLabel>
                    <div style={{ position: 'relative' }}>
                        <input
                            className="auth-input"
                            type={showPw ? 'text' : 'password'}
                            placeholder="Min. 8 characters"
                            required
                            value={form.password}
                            onChange={e => setForm({ ...form, password: e.target.value })}
                            onFocus={() => setFocused('pw')}
                            onBlur={() => setFocused('')}
                            style={{ ...inputStyle(focused === 'pw'), paddingRight: '42px' }}
                        />
                        <button type="button" onClick={() => setShowPw(v => !v)} tabIndex={-1} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: 0, display: 'flex', alignItems: 'center' }}>
                            <EyeIcon off={showPw} />
                        </button>
                    </div>
                </div>

                {/* Confirm password */}
                <div>
                    <FieldLabel>Confirm Password</FieldLabel>
                    <div style={{ position: 'relative' }}>
                        <input
                            className="auth-input"
                            type={showConfirm ? 'text' : 'password'}
                            placeholder="Repeat password"
                            required
                            value={form.confirm}
                            onChange={e => setForm({ ...form, confirm: e.target.value })}
                            onFocus={() => setFocused('confirm')}
                            onBlur={() => setFocused('')}
                            style={{ ...inputStyle(focused === 'confirm', pwMismatch), paddingRight: '42px' }}
                        />
                        <button type="button" onClick={() => setShowConfirm(v => !v)} tabIndex={-1} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: 0, display: 'flex', alignItems: 'center' }}>
                            <EyeIcon off={showConfirm} />
                        </button>
                    </div>
                    {pwMismatch && <p style={{ fontSize: '11.5px', color: '#ef4444', marginTop: '5px' }}>Passwords don't match</p>}
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    className="auth-btn-primary"
                    disabled={loading}
                    style={{
                        width: '100%', height: '44px', marginTop: '4px',
                        background: '#6366f1', border: 'none', borderRadius: '8px',
                        color: '#fff', fontWeight: '500', fontSize: '14.5px',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                    }}
                >
                    {loading ? <><Spinner />Resetting…</> : 'Reset Password'}
                </button>
            </form>

            <p style={{ fontSize: '11.5px', color: '#334155', textAlign: 'center', marginTop: '22px' }}>
                🔒 256-bit SSL encrypted · Protected by escrow
            </p>
        </AuthLayout>
    );
}
