'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import Navbar from '@/components/layout/Navbar';

export default function NewMilestonePage() {
  const params = useParams();
  const router = useRouter();
  const { token, user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [project, setProject] = useState<{ title: string; budget: number; milestones: Array<{ amount: number }> } | null>(null);
  const [form, setForm] = useState({ title: '', description: '', amount: '', dueDate: '' });

  useEffect(() => {
    if (!token) { router.push('/login'); return; }
    if (user?.role !== 'CLIENT') { router.push('/dashboard'); return; }
    fetch(`/api/projects/${params.id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(setProject);
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.amount || parseFloat(form.amount) <= 0) return toast.error('Enter a valid amount');
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${params.id}/milestones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, amount: parseFloat(form.amount) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success('Milestone added!');
      router.push(`/projects/${params.id}`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const allocatedAmount = project?.milestones
      ?.filter((m: any) => m.status !== 'CANCELLED')
      .reduce((s: number, m: any) => s + m.amount, 0) || 0;
  const remaining = (project?.budget || 0) - allocatedAmount;

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: '640px', margin: '0 auto', padding: '40px 24px' }}>
        <Link href={`/projects/${params.id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '14px', marginBottom: '32px' }}>
          ← Back to Project
        </Link>

        <div className="page-header animate-slide-up">
          <h1 className="page-title">Add Milestone</h1>
          {project && (
            <p className="page-subtitle">
              For <strong style={{ color: 'var(--text-primary)' }}>{project.title}</strong> — ₹{remaining.toLocaleString('en-IN')} remaining to allocate
            </p>
          )}
        </div>

        <div className="card animate-slide-up" style={{ padding: '36px' }}>
          <form onSubmit={handleSubmit} className="form-grid">
            <div>
              <label className="label">Milestone Title</label>
              <input className="input-field" type="text" placeholder="e.g. UI Wireframes & Design System" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="label">Deliverable Description</label>
              <textarea
                className="input-field"
                placeholder="What exactly needs to be delivered? Be specific — this will be shown to the freelancer."
                rows={4}
                required
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                style={{ resize: 'vertical' }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label className="label">Amount (INR)</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>₹</span>
                  <input
                    className="input-field"
                    type="number"
                    min="100"
                    step="100"
                    placeholder="10000"
                    required
                    style={{ paddingLeft: '32px' }}
                    value={form.amount}
                    onChange={e => setForm({ ...form, amount: e.target.value })}
                  />
                </div>
                {remaining > 0 && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, amount: remaining.toString() })}
                    style={{ fontSize: '12px', color: '#60a5fa', background: 'none', border: 'none', cursor: 'pointer', marginTop: '6px', padding: 0 }}
                  >
                    Use remaining ₹{remaining.toLocaleString('en-IN')}
                  </button>
                )}
              </div>
              <div>
                <label className="label">Due Date</label>
                <input
                  className="input-field"
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={form.dueDate}
                  onChange={e => setForm({ ...form, dueDate: e.target.value })}
                />
              </div>
            </div>

            {form.amount && project && parseFloat(form.amount) + allocatedAmount > project.budget && (
              <div style={{ background: 'rgba(244,63,94,0.07)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: '10px', padding: '12px 16px' }}>
                <p style={{ fontSize: '13px', color: '#fb7185' }}>
                  ⚠️ This exceeds your remaining budget by ₹{(parseFloat(form.amount) + allocatedAmount - project.budget).toLocaleString('en-IN')}
                </p>
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <Link href={`/projects/${params.id}`} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</Link>
              <button type="submit" className="btn-primary" style={{ flex: 2 }} disabled={loading}>
                {loading ? 'Adding…' : 'Add Milestone →'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
