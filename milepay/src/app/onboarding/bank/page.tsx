'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import AppLayout from '@/components/layout/AppLayout';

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
      <AppLayout>
        <div style={{ maxWidth: '580px', margin: '0 auto', padding: '32px 28px' }}>
          <div className="card" style={{ padding: '28px', textAlign: 'center', marginBottom: '16px', borderColor: 'var(--green-border)' }}>
            <div style={{
              width: '48px', height: '48px', borderRadius: '12px', margin: '0 auto 16px',
              background: 'var(--green-subtle)', border: '1px solid var(--green-border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-green)',
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '8px', letterSpacing: '-0.02em' }}>
              Bank Account Connected!
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', lineHeight: '1.65' }}>
              {razorpayLinked
                  ? 'Linked with Razorpay. Payments transfer automatically when milestones are approved.'
                  : 'Bank details saved. Payments will be sent when milestones are approved.'}
            </p>
          </div>

          <div className="card" style={{ padding: '22px', marginBottom: '14px' }}>
            <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '16px' }}>
              How You Receive Payments
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { title: 'Client approves your milestone', desc: 'Once you submit work and the client clicks Approve, the payment triggers automatically.' },
                { title: 'Razorpay transfers the amount', desc: razorpayLinked ? 'Funds go directly to your linked bank via Razorpay Route — usually instant.' : 'Funds sent to your bank via IMPS/NEFT within 1–2 business days.' },
                { title: 'Money lands in your account', desc: `Your account receives the milestone amount minus platform fees.` },
              ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                    <div style={{
                      width: '26px', height: '26px', borderRadius: '50%', flexShrink: 0,
                      background: 'var(--green-subtle)', border: '1px solid var(--green-border)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '600', color: 'var(--accent-green)',
                    }}>
                      {String(i + 1).padStart(2, '0')}
                    </div>
                    <div>
                      <div style={{ fontWeight: '600', fontSize: '13.5px', color: 'var(--text-primary)', marginBottom: '3px' }}>{item.title}</div>
                      <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>{item.desc}</div>
                    </div>
                  </div>
              ))}
            </div>
          </div>

          {form.upiId && (
              <div className="info-box" style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--accent-primary)', marginBottom: '3px' }}>UPI Payout Active</div>
                <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                  Instant payouts to <strong style={{ color: 'var(--text-primary)' }}>{form.upiId}</strong>
                </div>
              </div>
          )}

          <div className="warning-box" style={{ marginBottom: '20px' }}>
            <div style={{ fontSize: '12.5px', fontWeight: '600', color: 'var(--accent-amber)', marginBottom: '8px' }}>Important to Know</div>
            <ul style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '2', paddingLeft: '16px', margin: 0 }}>
              <li>You do <strong>not</strong> need to manually request withdrawals</li>
              <li>Payments are fully automatic on milestone approval</li>
              <li>You receive the milestone amount minus MilePay's platform fee</li>
              <li>Payment issues? Email <a href="mailto:support@milepay.in" style={{ color: 'var(--accent-primary)' }}>support@milepay.in</a></li>
            </ul>
          </div>

          <Link href="/dashboard" className="btn-primary" style={{ display: 'block', textAlign: 'center', padding: '12px' }}>
            Go to Dashboard
          </Link>
        </div>
      </AppLayout>
  );

  return (
      <AppLayout>
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: '32px 28px' }}>
          <Link href="/dashboard" style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            color: 'var(--text-muted)', textDecoration: 'none', fontSize: '13px', marginBottom: '24px',
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            Dashboard
          </Link>

          <h1 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px', letterSpacing: '-0.025em' }}>
            Bank Account Setup
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '22px' }}>
            Connect your bank so milestone payments are sent directly to you when approved.
          </p>

          <div className="success-box" style={{ marginBottom: '22px' }}>
            <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--accent-green)', marginBottom: '3px' }}>
              One-time setup — payments are automatic after this
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6', margin: 0 }}>
              Once done, every approved milestone sends money directly to your account. You never need to request a payout.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* UPI */}
            <div className="card" style={{ padding: '22px', marginBottom: '14px', borderColor: 'var(--accent-primary-border)' }}>
              <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '5px' }}>
                UPI ID — Recommended
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                Instant payouts. Works with GPay, PhonePe, Paytm.
              </p>
              <label className="label">UPI ID</label>
              <input
                  className="input-field"
                  type="text"
                  placeholder="yourname@paytm or yourname@oksbi"
                  value={form.upiId}
                  onChange={e => setForm({ ...form, upiId: e.target.value })}
              />
            </div>

            {/* Bank */}
            <div className="card" style={{ padding: '22px', marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '5px' }}>
                Bank Account
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                Required for larger transfers and as backup to UPI.
              </p>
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
                  <input
                      className="input-field"
                      type="text"
                      placeholder="Re-enter account number"
                      required
                      value={form.confirmAccountNumber}
                      onChange={e => setForm({ ...form, confirmAccountNumber: e.target.value })}
                      style={{ borderColor: form.confirmAccountNumber && form.accountNumber !== form.confirmAccountNumber ? 'var(--accent-red)' : undefined }}
                  />
                  {form.confirmAccountNumber && form.accountNumber !== form.confirmAccountNumber && (
                      <p style={{ fontSize: '12px', color: 'var(--accent-red)', marginTop: '4px' }}>Account numbers don't match</p>
                  )}
                </div>
                <div>
                  <label className="label">IFSC Code</label>
                  <input className="input-field" type="text" placeholder="HDFC0001234" required value={form.ifsc} onChange={e => setForm({ ...form, ifsc: e.target.value.toUpperCase() })} />
                </div>
              </div>
            </div>

            {/* KYC */}
            <div className="card" style={{ padding: '22px', marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '5px' }}>
                KYC Information
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                Required by Razorpay for linked account creation.
              </p>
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

            <div style={{ marginBottom: '18px', padding: '12px 16px', background: 'var(--surface-primary)', border: '1px solid var(--border-subtle)', borderRadius: '8px' }}>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.7', margin: 0 }}>
                By submitting, you authorize MilePay and Razorpay to store your bank details for payment processing. Encrypted and handled per RBI guidelines.
              </p>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '13px', fontSize: '14.5px' }} disabled={loading}>
              {loading ? 'Setting up…' : 'Connect Bank Account'}
            </button>
          </form>
        </div>
      </AppLayout>
  );
}
