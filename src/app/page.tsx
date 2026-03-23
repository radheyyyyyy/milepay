import Link from 'next/link';

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--surface-primary)', position: 'relative', overflow: 'hidden' }}>
      {/* Hero background gradient */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse 80% 60% at 50% -20%, rgba(58,90,168,0.15) 0%, transparent 60%)',
          pointerEvents: 'none',
        }}
      />

      {/* Nav */}
      <nav style={{ padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '10px',
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '18px', fontWeight: 'bold', color: '#0a1020',
          }}>M</div>
          <span className="logo-text" style={{ fontSize: '1.75rem' }}>MilePay</span>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link href="/login" className="btn-secondary">Sign In</Link>
          <Link href="/register" className="btn-primary">Get Started Free</Link>
        </div>
      </nav>

      {/* Hero */}
      <div style={{
        maxWidth: '900px', margin: '0 auto', textAlign: 'center',
        padding: '80px 24px 60px', position: 'relative', zIndex: 10,
      }}>
        {/* Badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)',
          borderRadius: '20px', padding: '6px 16px', marginBottom: '32px',
          fontSize: '13px', color: '#fcd34d', fontWeight: '500',
        }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#fbbf24', display: 'block', animation: 'pulse-dot 2s infinite' }} />
          Secure milestone-based payments — now in India
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)', fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
          fontWeight: '700', color: 'var(--text-primary)', lineHeight: '1.1',
          letterSpacing: '-0.02em', marginBottom: '24px',
        }}>
          Freelance with confidence.{' '}
          <span style={{
            background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
            WebkitBackgroundClip: 'text', backgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>Get paid every step.</span>
        </h1>

        <p style={{
          fontSize: '1.2rem', color: 'var(--text-secondary)', lineHeight: '1.7',
          maxWidth: '600px', margin: '0 auto 40px',
        }}>
          MilePay locks project funds in escrow and releases them automatically when you approve each milestone. No disputes, no delays, no trust issues.
        </p>

        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/register" className="btn-primary" style={{ padding: '14px 32px', fontSize: '16px' }}>
            Start for Free →
          </Link>
          <Link href="/login" className="btn-secondary" style={{ padding: '14px 32px', fontSize: '16px' }}>
            Sign in
          </Link>
        </div>
      </div>

      {/* Feature cards */}
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '20px 24px 80px', position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          {[
            { icon: '🔒', title: 'Escrow Protection', desc: 'Client funds are locked upfront. Neither party can touch the money until milestones are approved.' },
            { icon: '⚡', title: 'Instant Payouts', desc: 'Once a milestone is approved, Razorpay transfers funds directly to the freelancer\'s bank or UPI.' },
            { icon: '📋', title: 'Milestone Tracking', desc: 'Break projects into clear deliverables. Submit work, get reviewed, get paid — all in one place.' },
            { icon: '🛡️', title: 'Dispute Resolution', desc: 'Either party can raise a dispute with evidence. Neutral resolution keeps everything fair.' },
            { icon: '💼', title: 'Two-Sided Roles', desc: 'Whether you\'re hiring or building, MilePay has a tailored flow for clients and freelancers alike.' },
            { icon: '🇮🇳', title: 'Built for India', desc: 'Powered by Razorpay. Supports UPI, IMPS, and all major Indian bank accounts for payouts.' },
          ].map((f, i) => (
            <div key={i} className="card card-hover" style={{ padding: '28px' }}>
              <div style={{ fontSize: '28px', marginBottom: '14px' }}>{f.icon}</div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '10px' }}>
                {f.title}
              </h3>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.65' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 24px 100px', textAlign: 'center', position: 'relative', zIndex: 10 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '48px' }}>
          How it works
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
          {[
            { step: '01', who: 'Client', title: 'Create a project', desc: 'Set a title, total budget, and invite your freelancer by email.' },
            { step: '02', who: 'Client', title: 'Deposit into escrow', desc: 'Pay the full project amount upfront. Funds are locked and safe.' },
            { step: '03', who: 'Client', title: 'Define milestones', desc: 'Break the project into deliverables, each with a due date and payout amount.' },
            { step: '04', who: 'Freelancer', title: 'Submit work', desc: 'Upload files or paste links with notes when each milestone is ready.' },
            { step: '05', who: 'Client', title: 'Approve & release', desc: 'Review the work and click Approve. Razorpay instantly transfers the funds.' },
          ].map((s, i) => (
            <div key={i} style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', padding: '24px', position: 'relative' }}>
              {i < 4 && (
                <div style={{
                  position: 'absolute', left: '35px', top: '70px', width: '2px', height: 'calc(100% - 20px)',
                  background: 'linear-gradient(to bottom, rgba(251,191,36,0.3), transparent)',
                }} />
              )}
              <div style={{
                width: '48px', height: '48px', borderRadius: '50%', flexShrink: 0,
                background: 'linear-gradient(135deg, rgba(251,191,36,0.15), rgba(251,191,36,0.05))',
                border: '1px solid rgba(251,191,36,0.25)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '500', color: '#fbbf24',
              }}>
                {s.step}
              </div>
              <div style={{ textAlign: 'left', flex: 1 }}>
                <div style={{ fontSize: '11px', color: s.who === 'Client' ? '#60a5fa' : '#34d399', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
                  {s.who}
                </div>
                <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '6px' }}>{s.title}</h4>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{
        textAlign: 'center', padding: '60px 24px 80px', position: 'relative', zIndex: 10,
        borderTop: '1px solid rgba(170,185,221,0.08)',
      }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2.25rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '16px' }}>
          Ready to get started?
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px', fontSize: '16px' }}>
          Join freelancers and clients who trust MilePay with every project.
        </p>
        <Link href="/register" className="btn-primary" style={{ padding: '14px 40px', fontSize: '16px' }}>
          Create Free Account →
        </Link>
      </div>
    </div>
  );
}
