import Link from 'next/link';
import ThemeToggle from '@/components/ui/ThemeToggle';
import Logo from '@/components/ui/Logo';
import ThreeBackground from '@/components/ui/ThreeBackground';

const features = [
    {
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
            </svg>
        ),
        title: 'Escrow Protection',
        desc: 'Client funds are locked upfront. Neither party can touch the money until milestones are approved — guaranteed.',
    },
    {
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
        ),
        title: 'Instant Payouts',
        desc: 'Once approved, Razorpay transfers funds directly to your bank or UPI — no delays, no manual requests.',
    },
    {
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
            </svg>
        ),
        title: 'Milestone Tracking',
        desc: 'Break projects into clear deliverables with due dates and payout amounts. Submit, review, approve.',
    },
    {
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
        ),
        title: 'Dispute Resolution',
        desc: 'Either party can raise a dispute with evidence. A structured discussion process keeps everything fair.',
    },
    {
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
            </svg>
        ),
        title: 'Two-Sided Platform',
        desc: 'Separate flows for clients and freelancers. Each role has a tailored dashboard and action set.',
    },
    {
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
        ),
        title: 'Built for India',
        desc: 'Powered by Razorpay. Supports UPI, IMPS, and all Indian bank accounts. Indian Rupee (₹) native.',
    },
];

const steps = [
    { who: 'Client', title: 'Create a project', desc: 'Set a title, total budget, and invite your freelancer by email.' },
    { who: 'Client', title: 'Deposit into escrow', desc: 'Pay the full project amount upfront via Razorpay. Funds are secured immediately.' },
    { who: 'Client', title: 'Define milestones', desc: 'Break the project into deliverables — each with a due date and payout amount.' },
    { who: 'Freelancer', title: 'Submit work', desc: 'Upload files or paste links with a delivery note when each milestone is ready.' },
    { who: 'Client', title: 'Approve & release', desc: 'Review the submission and click Approve. Razorpay transfers funds instantly.' },
];

export default function LandingPage() {
    return (
        <div style={{ minHeight: '100vh', position: 'relative', zIndex: 0 }}>
            <ThreeBackground />
            {/* Nav */}
            <nav style={{
                position: 'sticky', top: 0, zIndex: 50,
                background: 'var(--nav-bg)', borderBottom: '1px solid var(--nav-border)',
                backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
            }}>
                <div style={{ maxWidth: '1160px', margin: '0 auto', padding: '0 28px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Logo />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <ThemeToggle />
                        <Link href="/login" className="btn-secondary btn-sm">Sign In</Link>
                        <Link href="/register" className="btn-primary btn-sm">Get Started Free</Link>
                    </div>
                </div>
            </nav>

            {/* Hero */}
            <div style={{ maxWidth: '860px', margin: '0 auto', padding: '96px 28px 72px', textAlign: 'center' }}>
                <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '7px',
                    background: 'var(--accent-primary-subtle)', border: '1px solid var(--accent-primary-border)',
                    borderRadius: '20px', padding: '5px 14px', marginBottom: '32px',
                    fontSize: '12px', color: 'var(--accent-primary)', fontWeight: '600', letterSpacing: '0.02em',
                }}>
                    <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'var(--accent-primary)', animation: 'pulseDot 2s infinite', display: 'block' }} />
                    Secure escrow payments — built for Indian freelancers
                </div>

                <h1 style={{
                    fontSize: 'clamp(2.25rem, 5.5vw, 3.75rem)',
                    fontWeight: '800', color: 'var(--text-primary)', lineHeight: '1.08',
                    letterSpacing: '-0.04em', marginBottom: '22px',
                }}>
                    Freelance with confidence.
                    <br />
                    <span style={{ color: 'var(--accent-primary)' }}>Get paid every step.</span>
                </h1>

                <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', lineHeight: '1.7', maxWidth: '560px', margin: '0 auto 36px', fontWeight: '400' }}>
                    MilePay locks project funds in escrow and releases them automatically when each milestone is approved. No disputes, no payment delays.
                </p>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Link href="/register" className="btn-primary" style={{ padding: '11px 28px', fontSize: '14.5px' }}>
                        Create Free Account
                    </Link>
                    <Link href="/login" className="btn-secondary" style={{ padding: '11px 28px', fontSize: '14.5px' }}>
                        Sign In
                    </Link>
                </div>
            </div>

            {/* Trust bar */}
            <div style={{ maxWidth: '1160px', margin: '0 auto', padding: '0 28px 64px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1px', background: 'var(--border-subtle)', border: '1px solid var(--border-default)', borderRadius: '12px', overflow: 'hidden' }}>
                    {[
                        { label: 'Escrow Protection', value: '100%' },
                        { label: 'Instant UPI Payouts', value: 'Razorpay' },
                        { label: 'Dispute Resolution', value: 'Built-in' },
                        { label: 'Platform Fee', value: '2%' },
                    ].map((item) => (
                        <div key={item.label} style={{ background: 'var(--surface-card)', padding: '20px 24px', textAlign: 'center' }}>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: '600', color: 'var(--accent-primary)', marginBottom: '4px', letterSpacing: '-0.02em' }}>{item.value}</div>
                            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: '500' }}>{item.label}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Features */}
            <div style={{ maxWidth: '1160px', margin: '0 auto', padding: '0 28px 80px' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '32px', textAlign: 'center', letterSpacing: '-0.03em' }}>
                    Everything you need for secure freelance work
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
                    {features.map((f) => (
                        <div key={f.title} className="card" style={{ padding: '24px' }}>
                            <div style={{
                                width: '38px', height: '38px', borderRadius: '9px',
                                background: 'var(--accent-primary-subtle)',
                                border: '1px solid var(--accent-primary-border)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'var(--accent-primary)', marginBottom: '14px',
                            }}>
                                {f.icon}
                            </div>
                            <h3 style={{ fontSize: '0.9375rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '7px', letterSpacing: '-0.01em' }}>{f.title}</h3>
                            <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: '1.65' }}>{f.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* How it works */}
            <div style={{ background: 'var(--hiw-bg)', padding: '80px 0' }}>
                <div style={{ maxWidth: '980px', margin: '0 auto', padding: '0 28px' }}>

                    {/* Section header */}
                    <div style={{ textAlign: 'center', marginBottom: '52px' }}>
                        <div style={{
                            display: 'inline-flex', alignItems: 'center', gap: '6px',
                            background: 'var(--accent-primary-subtle)',
                            border: '1px solid var(--accent-primary-border)',
                            borderRadius: '20px', padding: '4px 12px', marginBottom: '16px',
                            fontSize: '10.5px', fontWeight: '700', letterSpacing: '0.09em',
                            textTransform: 'uppercase', color: 'var(--accent-primary)',
                        }}>
                            Simple Process
                        </div>
                        <h2 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '10px', letterSpacing: '-0.035em' }}>
                            How it works
                        </h2>
                        <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)' }}>
                            From project creation to payout in 5 simple steps
                        </p>
                    </div>

                    {/* Row 1 — steps 01 02 03 */}
                    <div style={{ display: 'flex', alignItems: 'stretch', marginBottom: '12px' }}>
                        {steps.slice(0, 3).flatMap((step, i) => {
                            const stepNum = String(i + 1).padStart(2, '0');
                            const card = (
                                <div key={`c${i}`} style={{
                                    flex: 1,
                                    background: 'var(--hiw-card-bg)',
                                    border: '1px solid var(--hiw-card-border)',
                                    borderRadius: '12px', padding: '24px',
                                    boxShadow: 'var(--hiw-card-shadow)',
                                    display: 'flex', flexDirection: 'column',
                                }}>
                                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', fontWeight: '700', lineHeight: 1, color: 'rgba(129,140,248,0.42)', letterSpacing: '-0.03em', marginBottom: '16px' }}>
                                        {stepNum}
                                    </div>
                                    <h4 style={{ fontSize: '14.5px', fontWeight: '600', color: 'var(--text-primary)', letterSpacing: '-0.01em', marginBottom: '8px' }}>
                                        {step.title}
                                    </h4>
                                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.65', flex: 1, marginBottom: '18px' }}>
                                        {step.desc}
                                    </p>
                                    <span style={{
                                        display: 'inline-flex', alignSelf: 'flex-start',
                                        fontSize: '10px', fontWeight: '700', padding: '3px 9px', borderRadius: '20px',
                                        letterSpacing: '0.06em', textTransform: 'uppercase',
                                        background: step.who === 'Client' ? 'var(--accent-primary-subtle)' : 'var(--green-subtle)',
                                        color: step.who === 'Client' ? 'var(--accent-primary)' : 'var(--accent-green)',
                                        border: `1px solid ${step.who === 'Client' ? 'var(--accent-primary-border)' : 'var(--green-border)'}`,
                                    }}>
                                        {step.who}
                                    </span>
                                </div>
                            );
                            const arrow = i < 2 ? (
                                <div key={`a${i}`} style={{ width: '36px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)', fontSize: '18px', opacity: 0.4 }}>
                                    →
                                </div>
                            ) : null;
                            return arrow ? [card, arrow] : [card];
                        })}
                    </div>

                    {/* Inter-row connector */}
                    <div style={{ textAlign: 'center', padding: '6px 0 10px', color: 'var(--accent-primary)', fontSize: '16px', opacity: 0.32, lineHeight: 1 }}>
                        ↓
                    </div>

                    {/* Row 2 — steps 04 05, centered */}
                    <div style={{ display: 'flex', alignItems: 'stretch', justifyContent: 'center' }}>
                        {steps.slice(3).flatMap((step, i) => {
                            const stepNum = String(i + 4).padStart(2, '0');
                            const card = (
                                <div key={`c${i + 3}`} style={{
                                    flex: '0 0 calc(33.333% - 24px)',
                                    background: 'var(--hiw-card-bg)',
                                    border: '1px solid var(--hiw-card-border)',
                                    borderRadius: '12px', padding: '24px',
                                    boxShadow: 'var(--hiw-card-shadow)',
                                    display: 'flex', flexDirection: 'column',
                                }}>
                                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', fontWeight: '700', lineHeight: 1, color: 'rgba(129,140,248,0.42)', letterSpacing: '-0.03em', marginBottom: '16px' }}>
                                        {stepNum}
                                    </div>
                                    <h4 style={{ fontSize: '14.5px', fontWeight: '600', color: 'var(--text-primary)', letterSpacing: '-0.01em', marginBottom: '8px' }}>
                                        {step.title}
                                    </h4>
                                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.65', flex: 1, marginBottom: '18px' }}>
                                        {step.desc}
                                    </p>
                                    <span style={{
                                        display: 'inline-flex', alignSelf: 'flex-start',
                                        fontSize: '10px', fontWeight: '700', padding: '3px 9px', borderRadius: '20px',
                                        letterSpacing: '0.06em', textTransform: 'uppercase',
                                        background: step.who === 'Client' ? 'var(--accent-primary-subtle)' : 'var(--green-subtle)',
                                        color: step.who === 'Client' ? 'var(--accent-primary)' : 'var(--accent-green)',
                                        border: `1px solid ${step.who === 'Client' ? 'var(--accent-primary-border)' : 'var(--green-border)'}`,
                                    }}>
                                        {step.who}
                                    </span>
                                </div>
                            );
                            const arrow = i < 1 ? (
                                <div key={`a${i + 3}`} style={{ width: '36px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)', fontSize: '18px', opacity: 0.4 }}>
                                    →
                                </div>
                            ) : null;
                            return arrow ? [card, arrow] : [card];
                        })}
                    </div>

                </div>
            </div>

            {/* CTA */}
            <div style={{
                borderTop: '1px solid var(--border-subtle)',
                padding: '64px 28px 80px',
                textAlign: 'center',
            }}>
                <h2 style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '12px', letterSpacing: '-0.03em' }}>
                    Ready to get started?
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '28px', fontSize: '14.5px' }}>
                    Join freelancers and clients who use MilePay for every project.
                </p>
                <Link href="/register" className="btn-primary" style={{ padding: '11px 32px', fontSize: '14.5px' }}>
                    Create Free Account
                </Link>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '16px' }}>
                    No credit card required. Free to get started.
                </p>
            </div>

            {/* Footer */}
            <footer style={{ borderTop: '1px solid var(--border-subtle)', background: 'var(--surface-card)' }}>
                <div style={{ maxWidth: '1160px', margin: '0 auto', padding: '56px 28px 40px' }}>
                    {/* Top row */}
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '40px', marginBottom: '48px' }}>
                        {/* Brand */}
                        <div>
                            <div style={{ marginBottom: '14px' }}>
                                <Logo />
                            </div>
                            <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: '1.7', maxWidth: '280px', marginBottom: '20px' }}>
                                Secure milestone-based escrow payments for Indian freelancers and clients. Get paid every step of the way.
                            </p>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                {/* Razorpay badge */}
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--accent-primary-subtle)', border: '1px solid var(--accent-primary-border)', borderRadius: '6px', padding: '5px 10px', fontSize: '11.5px', color: 'var(--accent-primary)', fontWeight: '600' }}>
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
                                    </svg>
                                    Razorpay Escrow
                                </div>
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--green-subtle)', border: '1px solid var(--green-border)', borderRadius: '6px', padding: '5px 10px', fontSize: '11.5px', color: 'var(--accent-green)', fontWeight: '600' }}>
                                    UPI · IMPS
                                </div>
                            </div>
                        </div>

                        {/* Product */}
                        <div>
                            <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '16px' }}>Product</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {[
                                    { label: 'How it works', href: '#how-it-works' },
                                    { label: 'Escrow protection', href: '#features' },
                                    { label: 'Pricing', href: '#pricing' },
                                    { label: 'Sign up', href: '/register' },
                                    { label: 'Sign in', href: '/login' },
                                ].map(link => (
                                    <Link key={link.label} href={link.href} style={{ fontSize: '13.5px', color: 'var(--text-secondary)', textDecoration: 'none' }}>
                                        {link.label}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* For */}
                        <div>
                            <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '16px' }}>For</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {[
                                    { label: 'Freelancers', href: '/register' },
                                    { label: 'Clients', href: '/register' },
                                    { label: 'Agencies', href: '/register' },
                                    { label: 'Startups', href: '/register' },
                                ].map(link => (
                                    <Link key={link.label} href={link.href} style={{ fontSize: '13.5px', color: 'var(--text-secondary)', textDecoration: 'none' }}>
                                        {link.label}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Legal */}
                        <div>
                            <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '16px' }}>Legal</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {[
                                    { label: 'Privacy Policy', href: '#' },
                                    { label: 'Terms of Service', href: '#' },
                                    { label: 'Refund Policy', href: '#' },
                                    { label: 'Contact Us', href: 'mailto:support@milepay.in' },
                                ].map(link => (
                                    <Link key={link.label} href={link.href} style={{ fontSize: '13.5px', color: 'var(--text-secondary)', textDecoration: 'none' }}>
                                        {link.label}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Bottom bar */}
                    <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                        <p style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                            © 2025 MilePay Technologies. All rights reserved.
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>Made in India</span>
                            <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>·</span>
                            <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>Powered by Razorpay</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
