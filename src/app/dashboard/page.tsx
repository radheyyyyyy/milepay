'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import Navbar from '@/components/layout/Navbar';

interface Project {
  id: string;
  title: string;
  description: string;
  budget: number;
  status: string;
  createdAt: string;
  client: { name: string; email: string };
  freelancer?: { name: string; email: string };
  milestones: Array<{ id: string; amount: number; status: string }>;
  payment?: { escrowStatus: string; totalAmount: number };
}

function StatusBadge({ status }: { status: string }) {
  const cls = {
    ACTIVE: 'badge-active', DRAFT: 'badge-draft', COMPLETED: 'badge-approved', CANCELLED: 'badge-cancelled',
  }[status] || 'badge-pending';
  return <span className={`badge ${cls}`}>{status}</span>;
}

function EscrowBadge({ status }: { status?: string }) {
  if (!status) return <span className="badge badge-pending">Not Funded</span>;
  const map: Record<string, string> = { PENDING: 'badge-pending', FUNDED: 'badge-approved', PARTIALLY_RELEASED: 'badge-submitted', FULLY_RELEASED: 'badge-approved' };
  return <span className={`badge ${map[status] || 'badge-pending'}`}>{status.replace('_', ' ')}</span>;
}

export default function DashboardPage() {
  const { user, token, _hasHydrated } = useAuthStore();
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!_hasHydrated) return;                          // ← wait for store to load
    if (!token) { router.push('/login'); return; }
    fetch('/api/projects', { headers: { Authorization: `Bearer ${token}` } })
        .then(r => { console.log(r);return r.json()})
        .then(setProjects)
        .finally(() => setLoading(false));
  }, [token, _hasHydrated]);                            // ← _hasHydrated in deps

  // Show nothing until store is ready
  if (!_hasHydrated) return null;
  if (!user) return null;

  const totalBudget = projects.reduce((s, p) => s + p.budget, 0);
  const activeProjects = projects.filter(p => p.status === 'ACTIVE').length;
  const completedProjects = projects.filter(p => p.status === 'COMPLETED').length;
  const pendingApprovals = projects.flatMap(p => p.milestones).filter(m => m.status === 'SUBMITTED').length;

  const totalEarned = user.role === 'FREELANCER'
      ? projects.flatMap(p => p.milestones).filter(m => m.status === 'APPROVED').reduce((s, m) => s + m.amount, 0)
      : 0;
  const totalSpent = user.role === 'CLIENT'
      ? projects.flatMap(p => p.milestones).filter(m => m.status === 'APPROVED').reduce((s, m) => s + m.amount, 0)
      : 0;

  return (
      <div style={{ minHeight: '100vh' }}>
        <Navbar />
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
          {/* Header */}
          <div className="page-header animate-slide-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1 className="page-title">Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {user.name.split(' ')[0]} 👋</h1>
              <p className="page-subtitle">
                {user.role === 'CLIENT' ? 'Manage your projects and milestone approvals.' : 'Track your work submissions and payouts.'}
              </p>
            </div>
            {user.role === 'CLIENT' && (
                <Link href="/projects/new" className="btn-primary">+ New Project</Link>
            )}
          </div>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '40px' }}>
            {[
              { label: 'Active Projects', value: activeProjects, sub: `${completedProjects} completed` },
              { label: 'Total Budget', value: `₹${totalBudget.toLocaleString('en-IN')}`, sub: 'across all projects' },
              { label: user.role === 'CLIENT' ? 'Total Spent' : 'Total Earned', value: `₹${(user.role === 'CLIENT' ? totalSpent : totalEarned).toLocaleString('en-IN')}`, sub: 'released from escrow' },
              { label: 'Pending Approvals', value: pendingApprovals, sub: 'milestones awaiting review', highlight: pendingApprovals > 0 },
            ].map((stat, i) => (
                <div key={i} className="card stat-card animate-slide-up" style={{ animationDelay: `${i * 80}ms`, border: stat.highlight ? '1px solid rgba(251,191,36,0.3)' : undefined }}>
                  <div className="stat-label">{stat.label}</div>
                  <div className="stat-value" style={{ fontSize: '1.6rem', color: stat.highlight ? 'var(--accent-gold)' : undefined }}>{stat.value}</div>
                  <div className="stat-sub">{stat.sub}</div>
                </div>
            ))}
          </div>

          {/* Projects list */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 className="section-title" style={{ marginBottom: 0 }}>Your Projects</h2>
              {user.role === 'FREELANCER' && (
                  <div className="badge badge-submitted">
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#fcd34d', display: 'inline-block' }} />
                    Freelancer View
                  </div>
              )}
            </div>

            {loading ? (
                <div style={{ display: 'grid', gap: '16px' }}>
                  {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: '120px', borderRadius: '16px' }} />)}
                </div>
            ) : projects.length === 0 ? (
                <div className="card" style={{ padding: '60px', textAlign: 'center' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: 'var(--text-primary)', marginBottom: '10px' }}>No projects yet</h3>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                    {user.role === 'CLIENT' ? 'Create your first project and invite a freelancer.' : "You'll appear here once a client invites you to a project."}
                  </p>
                  {user.role === 'CLIENT' && <Link href="/projects/new" className="btn-primary">Create First Project →</Link>}
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '16px' }}>
                  {projects.map((project, i) => {
                    const approved = project.milestones.filter(m => m.status === 'APPROVED').length;
                    const submitted = project.milestones.filter(m => m.status === 'SUBMITTED').length;
                    const progress = project.milestones.length ? (approved / project.milestones.length) * 100 : 0;
                    return (
                        <Link key={project.id} href={`/projects/${project.id}`} style={{ textDecoration: 'none', animationDelay: `${i * 60}ms` }} className="animate-slide-up">
                          <div className="card card-hover" style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px', flexWrap: 'wrap' }}>
                                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--text-primary)' }}>{project.title}</h3>
                                  <StatusBadge status={project.status} />
                                  {submitted > 0 && <span className="badge badge-submitted">🔔 {submitted} awaiting review</span>}
                                </div>
                                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                  {project.description}
                                </p>
                              </div>
                              <div style={{ textAlign: 'right', marginLeft: '20px', flexShrink: 0 }}>
                                <div className="amount-display" style={{ fontSize: '1.25rem' }}>₹{project.budget.toLocaleString('en-IN')}</div>
                                <EscrowBadge status={project.payment?.escrowStatus} />
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                              <div style={{ flex: 1, minWidth: '120px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Milestones</span>
                                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{approved}/{project.milestones.length}</span>
                                </div>
                                <div className="progress-bar">
                                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                                </div>
                              </div>
                              <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                                {user.role === 'CLIENT' ? (
                                    <span>Freelancer: {project.freelancer?.name || <em style={{ color: 'var(--text-muted)' }}>Not assigned</em>}</span>
                                ) : (
                                    <span>Client: {project.client.name}</span>
                                )}
                              </div>
                              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                {new Date(project.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </div>
                            </div>
                          </div>
                        </Link>
                    );
                  })}
                </div>
            )}
          </div>

          {/* Freelancer bank nudge — only show if bank not set up */}
          {user.role === 'FREELANCER' && !user.upiId && !user.bankAccountNumber && (
              <div className="card" style={{ marginTop: '32px', padding: '24px', background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.15)' }}>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                  <div style={{ fontSize: '32px' }}>🏦</div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '4px' }}>Set up bank account for payouts</h3>
                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Complete your bank onboarding so milestone payments can be transferred directly to you.</p>
                  </div>
                  <Link href="/onboarding/bank" className="btn-success btn-sm">Set Up Bank →</Link>
                </div>
              </div>

          )}
          {user.role === 'FREELANCER' && (user.upiId || user.bankAccountNumber) && (
              <div className="card" style={{ marginTop: '32px', padding: '20px', background: 'rgba(16,185,129,0.03)', border: '1px solid rgba(16,185,129,0.12)' }}>
                <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                  <div style={{ fontSize: '28px' }}>✅</div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: '3px' }}>Bank account connected</h3>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      Payments go to {user.upiId ? <strong style={{ color: 'var(--text-primary)' }}>{user.upiId}</strong> : 'your registered bank account'} automatically on milestone approval.
                    </p>
                  </div>
                  <Link href="/onboarding/bank" className="btn-secondary btn-sm">Update →</Link>
                </div>
              </div>
          )}
        </div>
      </div>
  );
}