'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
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

function inputStyle(focused: boolean, error = false): React.CSSProperties {
    return {
        width: '100%', height: '44px',
        background: '#161b22',
        border: `1px solid ${error ? '#ef4444' : focused ? '#6366f1' : '#21262d'}`,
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

function BriefcaseIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="7" width="20" height="14" rx="2" />
            <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" />
        </svg>
    );
}

function CodeIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
        </svg>
    );
}

/* ── Page ──────────────────────────────────────────────────────── */
export default function RegisterPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [showPw, setShowPw] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [focused, setFocused] = useState('');
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: '' as 'CLIENT' | 'FREELANCER' | '',
    });

    const pwMismatch = form.confirmPassword.length > 0 && form.password !== form.confirmPassword;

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
                body: JSON.stringify({ name: form.name, email: form.email, password: form.password, role: form.role }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Registration failed');
            toast.success('Account created! Check your email to verify.');
            router.push('/verify-email');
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
                Create account
            </h1>
            <p style={{ fontSize: '13.5px', color: '#475569', marginBottom: '28px' }}>
                Already have one?{' '}
                <Link href="/login" className="auth-link">Sign in</Link>
            </p>

            {/* Role segmented control */}
            <div style={{ marginBottom: '22px' }}>
                <FieldLabel>I am a</FieldLabel>
                <div style={{
                    background: '#161b22',
                    border: '1px solid #21262d',
                    borderRadius: '10px',
                    padding: '4px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '4px',
                }}>
                    {(['CLIENT', 'FREELANCER'] as const).map((r) => {
                        const active = form.role === r;
                        return (
                            <button
                                key={r}
                                type="button"
                                onClick={() => setForm({ ...form, role: r })}
                                style={{
                                    padding: '9px 12px',
                                    borderRadius: '7px',
                                    border: 'none',
                                    background: active ? '#4f46e5' : 'transparent',
                                    boxShadow: active ? '0 1px 6px rgba(79,70,229,0.45)' : 'none',
                                    color: active ? '#ffffff' : '#64748b',
                                    cursor: 'pointer',
                                    fontWeight: '500',
                                    fontSize: '13.5px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '7px',
                                    transition: 'background 0.15s, color 0.15s, box-shadow 0.15s',
                                }}
                            >
                                {r === 'CLIENT' ? <BriefcaseIcon /> : <CodeIcon />}
                                {r === 'CLIENT' ? 'Client' : 'Freelancer'}
                            </button>
                        );
                    })}
                </div>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Name */}
                <div>
                    <FieldLabel>Full Name</FieldLabel>
                    <input
                        className="auth-input"
                        type="text"
                        placeholder="Arjun Sharma"
                        required
                        value={form.name}
                        onChange={e => setForm({ ...form, name: e.target.value })}
                        onFocus={() => setFocused('name')}
                        onBlur={() => setFocused('')}
                        style={inputStyle(focused === 'name')}
                    />
                </div>

                {/* Email */}
                <div>
                    <FieldLabel>Email</FieldLabel>
                    <input
                        className="auth-input"
                        type="email"
                        placeholder="arjun@example.com"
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
                    <FieldLabel>Password</FieldLabel>
                    <div style={{ position: 'relative' }}>
                        <input
                            className="auth-input"
                            type={showPw ? 'text' : 'password'}
                            placeholder="Min. 8 characters"
                            required
                            value={form.password}
                            onChange={e => setForm({ ...form, password: e.target.value })}
                            onFocus={() => setFocused('password')}
                            onBlur={() => setFocused('')}
                            style={{ ...inputStyle(focused === 'password'), paddingRight: '42px' }}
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
                            value={form.confirmPassword}
                            onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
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
                    {loading ? <><Spinner />Creating account…</> : 'Create Account'}
                </button>
            </form>

            {/* Trust + terms */}
            <p style={{ fontSize: '11.5px', color: '#334155', textAlign: 'center', marginTop: '18px' }}>
                🔒 256-bit SSL encrypted · Protected by escrow
            </p>
            <p style={{ fontSize: '11.5px', color: '#334155', textAlign: 'center', marginTop: '8px', lineHeight: '1.6' }}>
                By continuing you agree to MilePay's{' '}
                <span style={{ color: '#475569' }}>Terms of Service</span>
                {' '}and{' '}
                <span style={{ color: '#475569' }}>Privacy Policy</span>.
            </p>
        </AuthLayout>
    );
}
