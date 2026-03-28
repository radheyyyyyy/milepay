'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import AppLayout from '@/components/layout/AppLayout';

export default function NewMilestonePage() {
  const params = useParams();
  const router = useRouter();
  const { token, user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [project, setProject] = useState<{ title: string; budget: number; milestones: Array<{ amount: number; status: string }> } | null>(null);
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
  const enteredAmount = parseFloat(form.amount) || 0;
  const overBudget = enteredAmount > 0 && project && enteredAmount + allocatedAmount > project.budget;

  return (
      <AppLayout>
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: '32px 28px' }}>
          <Link href={`/projects/${params.id}`} style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            color: 'var(--text-muted)', textDecoration: 'none', fontSize: '13px', marginBottom: '24px',
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            Back to Project
          </Link>

          <h1 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px', letterSpacing: '-0.025em' }}>
            Add Milestone
          </h1>
          {project && (
              <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '24px' }}>
                <strong style={{ color: 'var(--text-primary)' }}>{project.title}</strong>
                {remaining > 0 && (
                    <span> — <span style={{ fontFamily: 'var(--font-mono)' }}>₹{remaining.toLocaleString('en-IN')}</span> remaining to allocate</span>
                )}
              </p>
          )}

          <div className="card" style={{ padding: '28px' }}>
            <form onSubmit={handleSubmit} className="form-grid">
              <div>
                <label className="label">Milestone Title</label>
                <input
                    className="input-field"
                    type="text"
                    placeholder="e.g. UI Wireframes & Design System"
                    required
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                />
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
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label className="label">Amount (INR)</label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', fontSize: '14px', fontFamily: 'var(--font-mono)' }}>₹</span>
                    <input
                        className="input-field"
                        type="number"
                        min="100"
                        step="100"
                        placeholder="10000"
                        required
                        style={{ paddingLeft: '30px' }}
                        value={form.amount}
                        onChange={e => setForm({ ...form, amount: e.target.value })}
                    />
                  </div>
                  {remaining > 0 && (
                      <button
                          type="button"
                          onClick={() => setForm({ ...form, amount: remaining.toString() })}
                          style={{ fontSize: '12px', color: 'var(--accent-primary)', background: 'none', border: 'none', cursor: 'pointer', marginTop: '5px', padding: 0 }}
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

              {overBudget && (
                  <div className="error-box">
                    <p style={{ fontSize: '13px', color: 'var(--accent-red)', margin: 0 }}>
                      Exceeds budget by ₹{(enteredAmount + allocatedAmount - (project?.budget || 0)).toLocaleString('en-IN')}
                    </p>
                  </div>
              )}

              <div style={{ display: 'flex', gap: '10px' }}>
                <Link href={`/projects/${params.id}`} className="btn-secondary" style={{ flex: 1, textAlign: 'center' }}>Cancel</Link>
                <button type="submit" className="btn-primary" style={{ flex: 2 }} disabled={loading}>
                  {loading ? 'Adding…' : 'Add Milestone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </AppLayout>
  );
}
