'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import AuthLayout from '@/components/layout/AuthLayout';

/* ── Shared primitives ─────────────────────────────────────────── */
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

function inputStyle(focused: boolean): React.CSSProperties {
    return {
        width: '100%', height: '44px',
        background: '#161b22',
        border: `1px solid ${focused ? '#6366f1' : '#21262d'}`,
        boxShadow: focused ? '0 0 0 3px rgba(99,102,241,0.18)' : 'none',
        borderRadius: '8px',
        color: '#ffffff',
        fontSize: '14px',
        padding: '0 12px',
        outline: 'none',
        boxSizing: 'border-box',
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

/* ── Page ──────────────────────────────────────────────────────── */
export default function LoginPage() {
    const router = useRouter();
    const { setAuth } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPw, setShowPw] = useState(false);
    const [focused, setFocused] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Login failed');
            setAuth(data.user, data.token);
            toast.success(`Welcome back, ${data.user.name.split(' ')[0]}!`);
            router.push('/dashboard');
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            {/* Title */}
            <h1 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#f1f5f9', marginBottom: '6px', letterSpacing: '-0.025em' }}>
                Welcome back
            </h1>
            <p style={{ fontSize: '13.5px', color: '#475569', marginBottom: '32px' }}>
                No account?{' '}
                <Link href="/register" className="auth-link">Create one free</Link>
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {/* Email */}
                <div>
                    <FieldLabel>Email</FieldLabel>
                    <input
                        className="auth-input"
                        type="email"
                        placeholder="you@example.com"
                        required
                        value={form.email}
                        onChange={e => setForm({ ...form, email: e.target.value })}
                        onFocus={() => setFocused('email')}
                        onBlur={() => setFocused('')}
                        style={inputStyle(focused === 'email')}
                    />
                </div>

                {/* Password */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '7px' }}>
                        <FieldLabel>Password</FieldLabel>
                        <Link href="/forgot-password" style={{ fontSize: '12px', color: '#475569', textDecoration: 'none' }}>
                            Forgot password?
                        </Link>
                    </div>
                    <div style={{ position: 'relative' }}>
                        <input
                            className="auth-input"
                            type={showPw ? 'text' : 'password'}
                            placeholder="Your password"
                            required
                            value={form.password}
                            onChange={e => setForm({ ...form, password: e.target.value })}
                            onFocus={() => setFocused('password')}
                            onBlur={() => setFocused('')}
                            style={{ ...inputStyle(focused === 'password'), paddingRight: '42px' }}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPw(v => !v)}
                            style={{
                                position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                                background: 'none', border: 'none', cursor: 'pointer',
                                color: '#475569', padding: 0, display: 'flex', alignItems: 'center',
                            }}
                            tabIndex={-1}
                        >
                            <EyeIcon off={showPw} />
                        </button>
                    </div>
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
                    {loading ? <><Spinner />Signing in…</> : 'Sign In'}
                </button>
            </form>

            {/* Trust line */}
            <p style={{ fontSize: '11.5px', color: '#334155', textAlign: 'center', marginTop: '22px' }}>
                🔒 256-bit SSL encrypted · Protected by escrow
            </p>
        </AuthLayout>
    );
}
