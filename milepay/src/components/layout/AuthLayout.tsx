'use client';

import Logo from '@/components/ui/Logo';
import ThemeToggle from '@/components/ui/ThemeToggle';

const trustPoints = [
    'Funds held in escrow until work is approved',
    'Instant UPI payouts via Razorpay',
    'Built-in dispute resolution',
];

function CheckIcon() {
    return (
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
        </svg>
    );
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <style>{`
                @media (max-width: 768px) {
                    .auth-left   { display: none !important; }
                    .auth-mobile-logo { display: flex !important; }
                }
                .auth-input::placeholder { color: #3d4450; }
                .auth-input:focus { outline: none; border-color: #6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.18) !important; }
                .auth-btn-primary { transition: background 0.15s, box-shadow 0.15s; }
                .auth-btn-primary:hover:not(:disabled) { background: #4f46e5 !important; box-shadow: 0 0 22px rgba(99,102,241,0.45); }
                .auth-btn-primary:disabled { opacity: 0.65; cursor: not-allowed; }
                .auth-link { color: #818cf8; text-decoration: none; transition: color 0.12s; }
                .auth-link:hover { color: #a5b4fc; }
            `}</style>

            <div style={{ display: 'flex', minHeight: '100vh' }}>

                {/* ── LEFT PANEL ── */}
                <div className="auth-left" style={{
                    width: '40%',
                    flexShrink: 0,
                    background: [
                        'radial-gradient(ellipse at 20% 55%, rgba(139,92,246,0.20) 0%, transparent 52%)',
                        'radial-gradient(ellipse at 80% 20%, rgba(99,102,241,0.14) 0%, transparent 45%)',
                        'linear-gradient(150deg, #1e1b4b 0%, #2e2a7d 55%, #312e81 100%)',
                    ].join(', '),
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '44px 48px',
                    position: 'relative',
                    overflow: 'hidden',
                }}>
                    {/* Blur orbs */}
                    <div style={{ position: 'absolute', width: '340px', height: '340px', borderRadius: '50%', background: 'rgba(99,102,241,0.10)', filter: 'blur(70px)', top: '-80px', right: '-80px', pointerEvents: 'none' }} />
                    <div style={{ position: 'absolute', width: '220px', height: '220px', borderRadius: '50%', background: 'rgba(139,92,246,0.12)', filter: 'blur(55px)', bottom: '60px', left: '-50px', pointerEvents: 'none' }} />
                    <div style={{ position: 'absolute', width: '160px', height: '160px', borderRadius: '50%', background: 'rgba(99,102,241,0.08)', filter: 'blur(40px)', bottom: '200px', right: '60px', pointerEvents: 'none' }} />

                    {/* Logo */}
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <Logo href="/" />
                    </div>

                    {/* Heading + bullets */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', zIndex: 1, paddingTop: '16px' }}>
                        <h2 style={{
                            fontSize: 'clamp(1.5rem, 2.5vw, 2rem)',
                            fontWeight: '700',
                            color: '#ffffff',
                            lineHeight: '1.18',
                            letterSpacing: '-0.035em',
                            marginBottom: '14px',
                        }}>
                            Get paid for<br />every milestone.
                        </h2>
                        <p style={{ fontSize: '14px', color: 'rgba(199,210,254,0.70)', lineHeight: '1.65', marginBottom: '36px' }}>
                            Secure escrow payments built<br />for Indian freelancers.
                        </p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {trustPoints.map((point, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                    <div style={{
                                        width: '20px', height: '20px', borderRadius: '50%', flexShrink: 0,
                                        background: 'rgba(99,102,241,0.22)',
                                        border: '1px solid rgba(129,140,248,0.35)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: '#a5b4fc', marginTop: '1px',
                                    }}>
                                        <CheckIcon />
                                    </div>
                                    <span style={{ fontSize: '13.5px', color: 'rgba(199,210,254,0.78)', lineHeight: '1.55' }}>
                                        {point}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Razorpay badge */}
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{
                            display: 'inline-flex', alignItems: 'center', gap: '8px',
                            background: 'rgba(255,255,255,0.055)',
                            border: '1px solid rgba(255,255,255,0.10)',
                            borderRadius: '8px',
                            padding: '8px 14px',
                            backdropFilter: 'blur(8px)',
                        }}>
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(167,139,250,0.85)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="11" width="18" height="11" rx="2" />
                                <path d="M7 11V7a5 5 0 0110 0v4" />
                            </svg>
                            <span style={{ fontSize: '12px', color: 'rgba(199,210,254,0.55)', fontWeight: '500', letterSpacing: '0.01em' }}>
                                Secured by Razorpay
                            </span>
                        </div>
                    </div>
                </div>

                {/* ── RIGHT PANEL ── */}
                <div style={{
                    flex: 1,
                    background: '#0d1117',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '60px 24px',
                    position: 'relative',
                    minHeight: '100vh',
                }}>
                    {/* Theme toggle */}
                    <div style={{ position: 'absolute', top: '20px', right: '24px' }}>
                        <ThemeToggle />
                    </div>

                    {/* Mobile-only logo */}
                    <div className="auth-mobile-logo" style={{ display: 'none', marginBottom: '36px' }}>
                        <Logo />
                    </div>

                    <div style={{ width: '100%', maxWidth: '360px' }}>
                        {children}
                    </div>
                </div>
            </div>
        </>
    );
}
