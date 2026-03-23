'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import Navbar from '@/components/layout/Navbar';

export default function NewProjectPage() {
  const router = useRouter();
  const { token, user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    budget: '',
    freelancerEmail: '',
  });

  if (user?.role !== 'CLIENT') {
    return (
      <div style={{ minHeight: '100vh' }}>
        <Navbar />
        <div style={{ maxWidth: '600px', margin: '80px auto', padding: '0 24px', textAlign: 'center' }}>
          <div className="card" style={{ padding: '48px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🚫</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: '12px' }}>Clients Only</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Only clients can create new projects.</p>
            <Link href="/dashboard" className="btn-secondary">← Back to Dashboard</Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.budget || parseFloat(form.budget) <= 0) return toast.error('Enter a valid budget');
    setLoading(true);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, budget: parseFloat(form.budget) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success('Project created!');
      router.push(`/projects/${data.id}`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: '680px', margin: '0 auto', padding: '40px 24px' }}>
        <Link href="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '14px', marginBottom: '32px' }}>
          ← Back to Dashboard
        </Link>

        <div className="page-header animate-slide-up">
          <h1 className="page-title">Create a New Project</h1>
          <p className="page-subtitle">Define your project scope, budget, and invite your freelancer.</p>
        </div>

        <div className="card animate-slide-up" style={{ padding: '36px' }}>
          <form onSubmit={handleSubmit} className="form-grid">
            <div>
              <label className="label">Project Title</label>
              <input className="input-field" type="text" placeholder="e.g. E-commerce Website Redesign" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea
                className="input-field"
                placeholder="Describe what you need built, the scope, and any specific requirements..."
                required
                rows={4}
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                style={{ resize: 'vertical' }}
              />
            </div>
            <div>
              <label className="label">Total Budget (INR)</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', fontSize: '15px' }}>₹</span>
                <input
                  className="input-field"
                  type="number"
                  min="100"
                  step="100"
                  placeholder="50000"
                  required
                  style={{ paddingLeft: '32px' }}
                  value={form.budget}
                  onChange={e => setForm({ ...form, budget: e.target.value })}
                />
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>This full amount will be deposited into escrow when you fund the project.</p>
            </div>

            <div>
              <label className="label">Freelancer Email (Optional)</label>
              <input
                className="input-field"
                type="email"
                placeholder="freelancer@example.com"
                value={form.freelancerEmail}
                onChange={e => setForm({ ...form, freelancerEmail: e.target.value })}
              />
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>Invite a freelancer by their registered MilePay email. You can add them later.</p>
            </div>

            {/* Info box */}
            <div style={{ background: 'rgba(96,165,250,0.05)', border: '1px solid rgba(96,165,250,0.15)', borderRadius: '12px', padding: '16px 20px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: '600', color: '#60a5fa', marginBottom: '8px' }}>💡 What happens next?</h4>
              <ol style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.8', paddingLeft: '18px' }}>
                <li>Your project is created in <strong style={{ color: 'var(--text-primary)' }}>DRAFT</strong> status</li>
                <li>Add milestones with amounts and due dates</li>
                <li>Deposit total budget to <strong style={{ color: 'var(--text-primary)' }}>fund escrow</strong></li>
                <li>Freelancer submits work → you approve → they get paid</li>
              </ol>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <Link href="/dashboard" className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</Link>
              <button type="submit" className="btn-primary" style={{ flex: 2 }} disabled={loading}>
                {loading ? 'Creating…' : 'Create Project →'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
