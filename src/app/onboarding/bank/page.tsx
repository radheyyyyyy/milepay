'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import Navbar from '@/components/layout/Navbar';

export default function BankOnboardingPage() {
  const { token, user, _hasHydrated } = useAuthStore();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [razorpayLinked, setRazorpayLinked] = useState(false);
  const [form, setForm] = useState({
    accountNumber: '', confirmAccountNumber: '',
    ifsc: '', accountName: '', pan: '',
    upiId: '', city: '', state: '', postal_code: '',
  });

  useEffect(() => {
    if (!_hasHydrated) return;
    if (!token) { router.push('/login'); return; }
    if (user?.role !== 'FREELANCER') { router.push('/dashboard'); return; }
  }, [token, user, _hasHydrated]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.accountNumber !== form.confirmAccountNumber) return toast.error('Account numbers do not match');
    if (form.pan && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(form.pan)) return toast.error('Invalid PAN (e.g. ABCDE1234F)');
    setLoading(true);
    try {
      const res = await fetch('/api/users/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setRazorpayLinked(!!data.razorpayLinked);
      setSuccess(true);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!_hasHydrated || !user) return null;

  if (success) return (
      <div style={{ minHeight: '100vh' }}>
        <Navbar />
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: '40px 24px' }}>

          <div className="card" style={{ padding: '36px', textAlign: 'center', marginBottom: '20px', background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.2)' }}>
            <div style={{ fontSize: '52px', marginBottom: '16px' }}>🎉</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', marginBottom: '10px' }}>Bank Account Connected!</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
              {razorpayLinked
                  ? 'Linked with Razorpay. Payments transfer automatically when milestones are approved.'
                  : 'Bank details saved. Payments will be sent when milestones are approved.'}
            </p>
          </div>

          {/* How withdrawals work */}
          <div className="card" style={{ padding: '28px', marginBottom: '20px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', marginBottom: '20px' }}>💸 How you receive payments</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {[
                { icon: '📋', title: 'Client approves your milestone', desc: 'Once you submit work and the client clicks Approve, the payment triggers automatically — no action needed from you.' },
                { icon: '⚡', title: 'Razorpay transfers the amount', desc: razorpayLinked ? 'Funds go directly to your linked bank via Razorpay Route. Usually instant or within minutes.' : 'Funds are sent to your bank via IMPS/NEFT within 1–2 business days.' },
                { icon: '🏦', title: 'Money lands in your account', desc: `Your account (${form.accountName || 'registered account'}) receives the milestone amount minus any platform fees.` },
              ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', flexShrink: 0, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
                      {item.icon}
                    </div>
                    <div>
                      <div style={{ fontWeight: '600', fontSize: '14px', color: 'var(--text-primary)', marginBottom: '4px' }}>{item.title}</div>
                      <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>{item.desc}</div>
                    </div>
                  </div>
              ))}
            </div>
          </div>

          {form.upiId && (
              <div className="card" style={{ padding: '18px', marginBottom: '20px', background: 'rgba(96,165,250,0.04)', border: '1px solid rgba(96,165,250,0.15)' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <span style={{ fontSize: '22px' }}>⚡</span>
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '14px', color: '#60a5fa', marginBottom: '2px' }}>UPI Payout Active</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Instant payouts to <strong style={{ color: 'var(--text-primary)' }}>{form.upiId}</strong> for smaller amounts.</div>
                  </div>
                </div>
              </div>
          )}

          <div className="card" style={{ padding: '20px', marginBottom: '24px', background: 'rgba(251,191,36,0.03)', border: '1px solid rgba(251,191,36,0.12)' }}>
            <h4 style={{ fontSize: '13px', fontWeight: '600', color: '#fcd34d', marginBottom: '12px' }}>📌 Important to know</h4>
            <ul style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '2.1', paddingLeft: '18px' }}>
              <li>You do <strong style={{ color: 'var(--text-primary)' }}>not</strong> need to manually request withdrawals</li>
              <li>Payments are fully automatic on milestone approval</li>
              <li>You receive the milestone amount minus MilePay's platform fee</li>
              <li>Bank statement reference: <code style={{ background: 'rgba(255,255,255,0.06)', padding: '2px 6px', borderRadius: '4px', fontSize: '12px' }}>MILEPAY</code></li>
              <li>Payment issues? Email <a href="mailto:support@milepay.in" style={{ color: '#60a5fa' }}>support@milepay.in</a></li>
            </ul>
          </div>

          <Link href="/dashboard" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px' }}>
            Go to Dashboard →
          </Link>
        </div>
      </div>
  );

  return (
      <div style={{ minHeight: '100vh' }}>
        <Navbar />
        <div style={{ maxWidth: '640px', margin: '0 auto', padding: '40px 24px' }}>
          <Link href="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '14px', marginBottom: '32px' }}>
            ← Back to Dashboard
          </Link>

          <div className="page-header animate-slide-up">
            <h1 className="page-title">Bank Account Setup</h1>
            <p className="page-subtitle">Connect your bank so milestone payments are sent directly to you when approved.</p>
          </div>

          <div className="card" style={{ padding: '18px', marginBottom: '24px', background: 'rgba(16,185,129,0.03)', border: '1px solid rgba(16,185,129,0.12)' }}>
            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <span style={{ fontSize: '22px' }}>🔑</span>
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: '600', color: '#34d399', marginBottom: '4px' }}>One-time setup — payments are automatic after this</h4>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>Once done, every approved milestone sends money directly to your account. You never need to request a payout.</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {/* UPI */}
            <div className="card animate-slide-up" style={{ padding: '28px', marginBottom: '20px', border: '1px solid rgba(96,165,250,0.2)' }}>
              <h3 className="section-title" style={{ color: '#60a5fa' }}>⚡ UPI ID — Recommended</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>Instant payouts. Works with GPay, PhonePe, Paytm. Easiest option.</p>
              <label className="label">UPI ID</label>
              <input className="input-field" type="text" placeholder="yourname@paytm or yourname@oksbi" value={form.upiId} onChange={e => setForm({ ...form, upiId: e.target.value })} />
            </div>

            {/* Bank */}
            <div className="card animate-slide-up" style={{ padding: '28px', marginBottom: '20px' }}>
              <h3 className="section-title">🏦 Bank Account</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>Required for larger transfers and as backup to UPI.</p>
              <div className="form-grid">
                <div>
                  <label className="label">Account Holder Name</label>
                  <input className="input-field" type="text" placeholder="As it appears on your bank account" required value={form.accountName} onChange={e => setForm({ ...form, accountName: e.target.value })} />
                </div>
                <div>
                  <label className="label">Account Number</label>
                  <input className="input-field" type="text" placeholder="Your bank account number" required value={form.accountNumber} onChange={e => setForm({ ...form, accountNumber: e.target.value })} />
                </div>
                <div>
                  <label className="label">Confirm Account Number</label>
                  <input className="input-field" type="text" placeholder="Re-enter account number" required value={form.confirmAccountNumber} onChange={e => setForm({ ...form, confirmAccountNumber: e.target.value })} style={{ borderColor: form.confirmAccountNumber && form.accountNumber !== form.confirmAccountNumber ? 'rgba(244,63,94,0.5)' : undefined }} />
                  {form.confirmAccountNumber && form.accountNumber !== form.confirmAccountNumber && <p style={{ fontSize: '12px', color: '#fb7185', marginTop: '4px' }}>Account numbers don't match</p>}
                </div>
                <div>
                  <label className="label">IFSC Code</label>
                  <input className="input-field" type="text" placeholder="HDFC0001234" required value={form.ifsc} onChange={e => setForm({ ...form, ifsc: e.target.value.toUpperCase() })} />
                </div>
              </div>
            </div>

            {/* KYC */}
            <div className="card animate-slide-up" style={{ padding: '28px', marginBottom: '20px' }}>
              <h3 className="section-title">🪪 KYC Information</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>Required by Razorpay for linked account creation.</p>
              <div className="form-grid">
                <div>
                  <label className="label">PAN Number</label>
                  <input className="input-field" type="text" placeholder="ABCDE1234F" maxLength={10} value={form.pan} onChange={e => setForm({ ...form, pan: e.target.value.toUpperCase() })} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="label">City</label>
                    <input className="input-field" type="text" placeholder="Mumbai" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">State</label>
                    <input className="input-field" type="text" placeholder="Maharashtra" value={form.state} onChange={e => setForm({ ...form, state: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">PIN Code</label>
                    <input className="input-field" type="text" placeholder="400001" maxLength={6} value={form.postal_code} onChange={e => setForm({ ...form, postal_code: e.target.value })} />
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '24px', padding: '14px 18px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: '10px' }}>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.7' }}>
                By submitting, you authorize MilePay and Razorpay to store your bank details for payment processing. Encrypted and handled per RBI guidelines.
              </p>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '16px', fontSize: '16px' }} disabled={loading}>
              {loading ? 'Setting up…' : '🏦 Connect Bank Account'}
            </button>
          </form>
        </div>
      </div>
  );
}