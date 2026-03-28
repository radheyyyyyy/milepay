'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Logo from '@/components/ui/Logo';


export default function VerifyEmailPage() {
    const searchParams = useSearchParams();
    const success = searchParams.get('success');
    const error = searchParams.get('error');
    const token = searchParams.get('token');
    const [verifying, setVerifying] = useState(false);

    useEffect(() => {
        if (token) {
            setVerifying(true);
            fetch(`/api/auth/verify-email?token=${token}`)
                .finally(() => setVerifying(false));
        }
    }, [token]);

    if (verifying) return (
        <div style={{ minHeight: '100vh', background: 'var(--surface-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center' }}>
                <div style={{ width: '40px', height: '40px', border: '2.5px solid var(--accent-primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: '0 auto 16px' }} />
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Verifying your email…</p>
            </div>
        </div>
    );

    return (
        <div style={{ minHeight: '100vh', background: 'var(--surface-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
            <div style={{ maxWidth: '420px', width: '100%', textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '28px' }}>
                    <Logo />
                </div>

                <div className="card" style={{ padding: '36px' }}>
                    {success ? (
                        <>
                            <div style={{
                                width: '48px', height: '48px', borderRadius: '12px', margin: '0 auto 18px',
                                background: 'var(--green-subtle)', border: '1px solid var(--green-border)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'var(--accent-green)',
                            }}>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M20 6L9 17l-5-5" />
                                </svg>
                            </div>
                            <h2 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '8px', letterSpacing: '-0.02em' }}>
                                Email verified!
                            </h2>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '24px', lineHeight: '1.65' }}>
                                Your MilePay account is now active. You can sign in and start using the platform.
                            </p>
                            <Link href="/login" className="btn-primary" style={{ display: 'block', textAlign: 'center' }}>
                                Sign In
                            </Link>
                        </>
                    ) : error ? (
                        <>
                            <div style={{
                                width: '48px', height: '48px', borderRadius: '12px', margin: '0 auto 18px',
                                background: 'var(--red-subtle)', border: '1px solid var(--red-border)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'var(--accent-red)',
                            }}>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10" /><path d="M15 9l-6 6M9 9l6 6" />
                                </svg>
                            </div>
                            <h2 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '8px', letterSpacing: '-0.02em' }}>
                                {error === 'missing_token' ? 'Invalid link' :
                                    error === 'invalid_or_expired' ? 'Link expired' : 'Something went wrong'}
                            </h2>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '24px', lineHeight: '1.65' }}>
                                {error === 'invalid_or_expired'
                                    ? 'This verification link has expired or already been used. Please register again.'
                                    : 'The verification link is invalid. Check your email for the correct link.'}
                            </p>
                            <Link href="/register" className="btn-primary" style={{ display: 'block', textAlign: 'center' }}>
                                Register Again
                            </Link>
                        </>
                    ) : (
                        <>
                            <div style={{
                                width: '48px', height: '48px', borderRadius: '12px', margin: '0 auto 18px',
                                background: 'var(--accent-primary-subtle)', border: '1px solid var(--accent-primary-border)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'var(--accent-primary)',
                            }}>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                                    <polyline points="22,6 12,13 2,6" />
                                </svg>
                            </div>
                            <h2 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '8px', letterSpacing: '-0.02em' }}>
                                Check your email
                            </h2>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '16px', lineHeight: '1.65' }}>
                                We've sent a verification link to your email address. Click it to activate your account.
                            </p>
                            <div className="info-box" style={{ marginBottom: '22px', textAlign: 'left' }}>
                                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.6' }}>
                                    Didn't receive it? Check your spam folder. The link expires in 24 hours.
                                </p>
                            </div>
                            <Link href="/dashboard" className="btn-secondary" style={{ display: 'block', textAlign: 'center' }}>
                                Continue to Dashboard
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
