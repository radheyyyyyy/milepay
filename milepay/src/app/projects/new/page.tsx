'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import AppLayout from '@/components/layout/AppLayout';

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
        <AppLayout>
          <div style={{ maxWidth: '500px', margin: '60px auto', padding: '0 28px', textAlign: 'center' }}>
            <div className="card" style={{ padding: '48px' }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '10px' }}>Clients only</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '24px' }}>Only clients can create new projects.</p>
              <Link href="/dashboard" className="btn-secondary">Back to Dashboard</Link>
            </div>
          </div>
        </AppLayout>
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
      <AppLayout>
        <div style={{ maxWidth: '640px', margin: '0 auto', padding: '32px 28px' }}>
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
            New Project
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '24px' }}>
            Define your project scope, budget, and invite your freelancer.
          </p>

          <div className="card" style={{ padding: '28px' }}>
            <form onSubmit={handleSubmit} className="form-grid">
              <div>
                <label className="label">Project Title</label>
                <input
                    className="input-field"
                    type="text"
                    placeholder="e.g. E-commerce Website Redesign"
                    required
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea
                    className="input-field"
                    placeholder="Describe what you need built, the scope, and any specific requirements…"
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
                  <span style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', fontSize: '14px', fontFamily: 'var(--font-mono)' }}>₹</span>
                  <input
                      className="input-field"
                      type="number"
                      min="100"
                      step="100"
                      placeholder="50000"
                      required
                      style={{ paddingLeft: '30px' }}
                      value={form.budget}
                      onChange={e => setForm({ ...form, budget: e.target.value })}
                  />
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '5px' }}>
                  This full amount will be deposited into escrow when you fund the project.
                </p>
              </div>

              <div>
                <label className="label">Freelancer Email <span style={{ color: 'var(--text-muted)', fontWeight: '400' }}>(Optional)</span></label>
                <input
                    className="input-field"
                    type="email"
                    placeholder="freelancer@example.com"
                    value={form.freelancerEmail}
                    onChange={e => setForm({ ...form, freelancerEmail: e.target.value })}
                />
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '5px' }}>
                  Invite by their registered MilePay email. You can add them later.
                </p>
              </div>

              <div className="info-box">
                <h4 style={{ fontSize: '12.5px', fontWeight: '600', color: 'var(--accent-primary)', marginBottom: '8px' }}>What happens next?</h4>
                <ol style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.8', paddingLeft: '16px', margin: 0 }}>
                  <li>Project created in <strong style={{ color: 'var(--text-primary)' }}>DRAFT</strong> status</li>
                  <li>Add milestones with amounts and due dates</li>
                  <li>Deposit total budget to <strong style={{ color: 'var(--text-primary)' }}>fund escrow</strong></li>
                  <li>Freelancer submits work → you approve → they get paid</li>
                </ol>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <Link href="/dashboard" className="btn-secondary" style={{ flex: 1, textAlign: 'center' }}>Cancel</Link>
                <button type="submit" className="btn-primary" style={{ flex: 2 }} disabled={loading}>
                  {loading ? 'Creating…' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </AppLayout>
  );
}
