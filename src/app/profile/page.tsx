'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import Navbar from '@/components/layout/Navbar';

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
      // Update local user store name
      if (user) setAuth({ ...user, name: data.name, bio: data.bio, portfolioLink: data.portfolioLink, upiId: data.upiId }, token!);
      toast.success('Profile updated!');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: '680px', margin: '0 auto', padding: '40px 24px' }}>
        <div className="page-header animate-slide-up">
          <h1 className="page-title">Profile Settings</h1>
          <p className="page-subtitle">Manage your account details and payment information.</p>
        </div>

        {/* Avatar section */}
        <div className="card animate-slide-up" style={{ padding: '28px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{
            width: '72px', height: '72px', borderRadius: '50%', flexShrink: 0,
            background: `linear-gradient(135deg, ${user.role === 'CLIENT' ? '#3a5aa8, #1e2f5e' : '#059669, #065f46'})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '28px', fontWeight: '700', color: 'white',
            border: '3px solid rgba(255,255,255,0.08)',
          }}>
            {form.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', marginBottom: '4px' }}>{form.name || user.name}</h2>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '6px' }}>{user.email}</p>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              fontSize: '12px', fontWeight: '600', padding: '4px 10px', borderRadius: '20px',
              background: user.role === 'CLIENT' ? 'rgba(96,165,250,0.1)' : 'rgba(16,185,129,0.1)',
              color: user.role === 'CLIENT' ? '#60a5fa' : '#34d399',
              border: `1px solid ${user.role === 'CLIENT' ? 'rgba(96,165,250,0.2)' : 'rgba(16,185,129,0.2)'}`,
            }}>
              {user.role === 'CLIENT' ? '💼' : '🛠️'} {user.role}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Basic Info */}
          <div className="card animate-slide-up" style={{ padding: '28px', marginBottom: '20px' }}>
            <h3 className="section-title">Basic Information</h3>
            <div className="form-grid">
              <div>
                <label className="label">Full Name</label>
                <input className="input-field" type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="label">Bio</label>
                <textarea
                  className="input-field"
                  placeholder={user.role === 'FREELANCER' ? 'e.g. Full-stack developer with 5 years experience in React & Node.js' : 'e.g. Product manager building SaaS tools'}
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

          {/* Payment Info for freelancers */}
          {user.role === 'FREELANCER' && (
            <div className="card animate-slide-up" style={{ padding: '28px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 className="section-title" style={{ marginBottom: 0 }}>Payment Information</h3>
                {user.upiId || user.bankAccountNumber ? (
                    <span className="badge badge-approved">✅ Bank Connected</span>
                ) : (
                    <span className="badge badge-disputed">⚠️ Not Set Up</span>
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
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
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
    </div>
  );
}
