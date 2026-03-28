'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import AppLayout from '@/components/layout/AppLayout';

export default function ProfilePage() {
  const { token, user, setAuth } = useAuthStore();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    bio: '',
    portfolioLink: '',
    upiId: '',
    bankAccountName: '',
    bankAccountNumber: '',
    bankIfsc: '',
  });

  useEffect(() => {
    if (!token) { router.push('/login'); return; }
    fetch('/api/users/profile', { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json())
        .then(data => {
          setForm({
            name: data.name || '',
            bio: data.bio || '',
            portfolioLink: data.portfolioLink || '',
            upiId: data.upiId || '',
            bankAccountName: data.bankAccountName || '',
            bankAccountNumber: data.bankAccountNumber || '',
            bankIfsc: data.bankIfsc || '',
          });
        });
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (user) setAuth({ ...user, name: data.name, bio: data.bio, portfolioLink: data.portfolioLink, upiId: data.upiId }, token!);
      toast.success('Profile updated!');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  const isBankSetup = form.upiId || form.bankAccountNumber;

  return (
      <AppLayout>
        <div style={{ maxWidth: '620px', margin: '0 auto', padding: '32px 28px' }}>
          <h1 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px', letterSpacing: '-0.025em' }}>
            Profile
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '24px' }}>
            Manage your account details and payment information.
          </p>

          {/* Avatar card */}
          <div className="card" style={{ padding: '20px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '56px', height: '56px', borderRadius: '50%', flexShrink: 0,
              background: user.role === 'CLIENT' ? 'var(--accent-primary-subtle)' : 'var(--green-subtle)',
              border: `2px solid ${user.role === 'CLIENT' ? 'var(--accent-primary-border)' : 'var(--green-border)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '22px', fontWeight: '700',
              color: user.role === 'CLIENT' ? 'var(--accent-primary)' : 'var(--accent-green)',
            }}>
              {(form.name || user.name).charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '3px', letterSpacing: '-0.01em' }}>
                {form.name || user.name}
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginBottom: '6px' }}>{user.email}</div>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '5px',
                fontSize: '10px', fontWeight: '600', padding: '3px 8px', borderRadius: '20px',
                letterSpacing: '0.05em', textTransform: 'uppercase',
                background: user.role === 'CLIENT' ? 'var(--accent-primary-subtle)' : 'var(--green-subtle)',
                color: user.role === 'CLIENT' ? 'var(--accent-primary)' : 'var(--accent-green)',
                border: `1px solid ${user.role === 'CLIENT' ? 'var(--accent-primary-border)' : 'var(--green-border)'}`,
              }}>
                {user.role === 'CLIENT' ? 'Client' : 'Freelancer'}
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Basic Info */}
            <div className="card" style={{ padding: '22px', marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '16px' }}>
                Basic Information
              </div>
              <div className="form-grid">
                <div>
                  <label className="label">Full Name</label>
                  <input
                      className="input-field"
                      type="text"
                      required
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Bio</label>
                  <textarea
                      className="input-field"
                      placeholder={user.role === 'FREELANCER'
                          ? 'e.g. Full-stack developer with 5 years in React & Node.js'
                          : 'e.g. Product manager building SaaS tools'}
                      rows={3}
                      value={form.bio}
                      onChange={e => setForm({ ...form, bio: e.target.value })}
                      style={{ resize: 'vertical' }}
                  />
                </div>
                {user.role === 'FREELANCER' && (
                    <div>
                      <label className="label">Portfolio Link</label>
                      <input
                          className="input-field"
                          type="url"
                          placeholder="https://yourportfolio.com"
                          value={form.portfolioLink}
                          onChange={e => setForm({ ...form, portfolioLink: e.target.value })}
                      />
                    </div>
                )}
              </div>
            </div>

            {/* Payment Info */}
            {user.role === 'FREELANCER' && (
                <div className="card" style={{ padding: '22px', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                      Payment Information
                    </div>
                    {isBankSetup ? (
                        <span className="badge badge-completed">Connected</span>
                    ) : (
                        <span className="badge badge-disputed">Not Set Up</span>
                    )}
                  </div>
                  <div className="form-grid">
                    <div>
                      <label className="label">UPI ID</label>
                      <input
                          className="input-field"
                          type="text"
                          placeholder="yourname@upi"
                          value={form.upiId}
                          onChange={e => setForm({ ...form, upiId: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="label">Account Holder Name</label>
                      <input
                          className="input-field"
                          type="text"
                          placeholder="As per bank records"
                          value={form.bankAccountName}
                          onChange={e => setForm({ ...form, bankAccountName: e.target.value })}
                      />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label className="label">Account Number</label>
                        <input
                            className="input-field"
                            type="text"
                            placeholder="XXXXXXXXXXXX"
                            value={form.bankAccountNumber}
                            onChange={e => setForm({ ...form, bankAccountNumber: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="label">IFSC Code</label>
                        <input
                            className="input-field"
                            type="text"
                            placeholder="HDFC0001234"
                            value={form.bankIfsc}
                            onChange={e => setForm({ ...form, bankIfsc: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
            )}

            <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </div>
      </AppLayout>
  );
}
