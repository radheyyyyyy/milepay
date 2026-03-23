'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
export default function VerifyEmailPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const success = searchParams.get('success');
    const error = searchParams.get('error');
    const token = searchParams.get('token');
    const [verifying, setVerifying] = useState(false);

    useEffect(() => {
        if (token) {
            setVerifying(true);
            // Hit the verify endpoint
            fetch(`/api/auth/verify-email?token=${token}`)
                .finally(() => setVerifying(false));
        }
    }, [token]);

    if (verifying) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
                <p style={{ color: 'var(--text-secondary)' }}>Verifying your email…</p>
            </div>
        </div>
    );

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
            <div style={{ maxWidth: '480px', width: '100%', textAlign: 'center' }}>
                <Link href="/" style={{ textDecoration: 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '40px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#0a1020' }}>M</div>
                        <span className="logo-text">MilePay</span>
                    </div>
                </Link>

                <div className="card" style={{ padding: '48px' }}>
                    {success ? (
                        <>
                            <div style={{ fontSize: '56px', marginBottom: '20px' }}>🎉</div>
                            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', marginBottom: '12px' }}>Email Verified!</h2>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px', lineHeight: '1.6' }}>
                                Your MilePay account is now active. You can sign in and start using the platform.
                            </p>
                            <Link href="/login" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                                Sign In →
                            </Link>
                        </>
                    ) : error ? (
                        <>
                            <div style={{ fontSize: '56px', marginBottom: '20px' }}>❌</div>
                            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', marginBottom: '12px' }}>
                                {error === 'missing_token' ? 'Invalid Link' :
                                    error === 'invalid_or_expired' ? 'Link Expired' :
                                        'Something went wrong'}
                            </h2>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px', lineHeight: '1.6' }}>
                                {error === 'invalid_or_expired'
                                    ? 'This verification link has expired or already been used. Please register again or contact support.'
                                    : 'The verification link is invalid. Please check your email for the correct link.'}
                            </p>
                            <Link href="/register" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                                Register Again
                            </Link>
                        </>
                    ) : (
                        <>
                            <div style={{ fontSize: '56px', marginBottom: '20px' }}>📧</div>
                            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', marginBottom: '12px' }}>Check your email</h2>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', lineHeight: '1.6' }}>
                                We've sent a verification link to your email address. Click it to activate your account.
                            </p>
                            <div style={{ background: 'rgba(96,165,250,0.06)', border: '1px solid rgba(96,165,250,0.15)', borderRadius: '10px', padding: '16px', marginBottom: '28px' }}>
                                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.6' }}>
                                    Didn't receive it? Check your spam folder. The link expires in 24 hours.
                                </p>
                            </div>
                            <Link href="/dashboard" className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                                Continue to Dashboard →
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}