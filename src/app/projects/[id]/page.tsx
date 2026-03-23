'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import Navbar from '@/components/layout/Navbar';
import MilestoneCard from '@/components/features/MilestoneCard';

function AssignFreelancer({ projectId, token, onAssigned }: { projectId: string; token: string; onAssigned: () => void }) {
  const [editing, setEditing] = useState(false);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAssign = async () => {
    if (!email.trim()) return toast.error('Enter a freelancer email');
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ freelancerEmail: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Freelancer ${data.freelancer.name} assigned!`);
      setEditing(false);
      onAssigned();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!editing) return (
      <button
          onClick={() => setEditing(true)}
          style={{
            fontSize: '13px', color: 'var(--accent-gold)',
            background: 'rgba(251,191,36,0.08)',
            border: '1px dashed rgba(251,191,36,0.3)',
            borderRadius: '8px', padding: '6px 14px',
            cursor: 'pointer', transition: 'all 0.2s',
          }}
      >
        + Assign Freelancer
      </button>
  );

  return (
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
        <input
            className="input-field"
            type="email"
            placeholder="freelancer@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAssign()}
            autoFocus
            style={{ width: '240px', padding: '8px 12px', fontSize: '13px' }}
        />
        <button className="btn-primary btn-sm" onClick={handleAssign} disabled={loading}>
          {loading ? 'Assigning…' : 'Assign'}
        </button>
        <button className="btn-secondary btn-sm" onClick={() => setEditing(false)}>
          Cancel
        </button>
      </div>
  );
}

interface Project {
  id: string;
  title: string;
  description: string;
  budget: number;
  status: string;
  clientId: string;
  freelancerId?: string;
  createdAt: string;
  client: { id: string; name: string; email: string };
  freelancer?: { id: string; name: string; email: string; upiId?: string; razorpayLinkedAccount?: string };
  milestones: Milestone[];
  payment?: { escrowStatus: string; totalAmount: number; razorpayOrderId?: string };
}

interface Milestone {
  id: string;
  title: string;
  description: string;
  amount: number;
  dueDate: string;
  status: string;
  submissions: Array<{ id: string; note: string; fileUrl?: string; submittedAt: string }>;
  transaction?: { amount: number; status: string; releasedAt: string };
  dispute?: { reason: string; evidenceUrl?: string; status: string };
}

export default function ProjectPage() {
  const params = useParams();
  const router = useRouter();
  const { token, user } = useAuthStore();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProject = () => {
    if (!token) return;
    fetch(`/api/projects/${params.id}`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json())
        .then(data => {
          if (data.error) { toast.error(data.error); router.push('/dashboard'); }
          else setProject(data);
        })
        .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!token) { router.push('/login'); return; }
    fetchProject();
  }, [token, params.id]);

  if (loading) {
    return (
        <div style={{ minHeight: '100vh' }}>
          <Navbar />
          <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px' }}>
            <div className="skeleton" style={{ height: '200px', borderRadius: '16px', marginBottom: '24px' }} />
            {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: '140px', borderRadius: '16px', marginBottom: '16px' }} />)}
          </div>
        </div>
    );
  }

  if (!project) return null;

  const isClient = user?.id === project.clientId;
  const isFreelancer = user?.id === project.freelancerId;
  const totalMilestoneAmount = project.milestones.reduce((s, m) => s + m.amount, 0);
  const approvedAmount = project.milestones.filter(m => m.status === 'APPROVED').reduce((s, m) => s + m.amount, 0);
  const isFunded = project.payment?.escrowStatus === 'FUNDED'
      || project.payment?.escrowStatus === 'PARTIALLY_RELEASED'
      || project.payment?.escrowStatus === 'FULLY_RELEASED';

  const statusColors: Record<string, string> = {
    DRAFT: '#9ca3af', ACTIVE: '#34d399', COMPLETED: '#fbbf24', CANCELLED: '#fb7185',
  };

  return (
      <div style={{ minHeight: '100vh' }}>
        <Navbar />
        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px' }}>
          <Link href="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '14px', marginBottom: '28px' }}>
            ← Back to Dashboard
          </Link>

          {/* Project header */}
          <div className="card animate-slide-up" style={{ padding: '32px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px' }}>
              <div style={{ flex: 1, minWidth: '280px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px', flexWrap: 'wrap' }}>
                  <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: '600' }}>{project.title}</h1>
                  <span style={{
                    padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
                    background: `${statusColors[project.status]}18`,
                    color: statusColors[project.status],
                    border: `1px solid ${statusColors[project.status]}30`,
                  }}>
                  {project.status}
                </span>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: '1.6', marginBottom: '20px' }}>
                  {project.description}
                </p>

                <div style={{ display: 'flex', gap: '28px', flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '3px' }}>Client</div>
                    <div style={{ fontSize: '14px', color: 'var(--text-primary)', fontWeight: '500' }}>{project.client.name}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>Freelancer</div>
                    {project.freelancer ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{
                            width: '28px', height: '28px', borderRadius: '50%',
                            background: 'linear-gradient(135deg, #059669, #065f46)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '12px', fontWeight: '600', color: 'white', flexShrink: 0,
                          }}>
                            {project.freelancer.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontSize: '14px', color: 'var(--text-primary)', fontWeight: '500' }}>{project.freelancer.name}</div>
                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{project.freelancer.email}</div>
                          </div>
                          {isClient && (
                              <button
                                  onClick={() => {
                                    if (confirm('Remove this freelancer from the project?')) {
                                      fetch(`/api/projects/${project.id}`, {
                                        method: 'PATCH',
                                        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                                        body: JSON.stringify({ freelancerEmail: '' }),
                                      }).then(() => fetchProject());
                                    }
                                  }}
                                  style={{ fontSize: '11px', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', marginLeft: '4px' }}
                              >
                                ✕
                              </button>
                          )}
                        </div>
                    ) : isClient ? (
                        <AssignFreelancer projectId={project.id} token={token!} onAssigned={fetchProject} />
                    ) : (
                        <em style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Not assigned</em>
                    )}
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '3px' }}>Created</div>
                    <div style={{ fontSize: '14px', color: 'var(--text-primary)' }}>
                      {new Date(project.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', minWidth: '200px' }}>
                <div className="card" style={{ padding: '20px', background: 'rgba(251,191,36,0.04)', border: '1px solid rgba(251,191,36,0.15)' }}>
                  <div className="stat-label">Total Budget</div>
                  <div className="amount-display">₹{project.budget.toLocaleString('en-IN')}</div>
                  <div className="stat-sub" style={{ marginTop: '6px' }}>
                    Escrow: <span style={{ color: isFunded ? '#34d399' : '#9ca3af', fontWeight: '500' }}>
                    {project.payment?.escrowStatus || 'Not Funded'}
                  </span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {isClient && !isFunded && (
                      <Link href={`/pay/${project.id}`} className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                        💳 Fund Escrow
                      </Link>
                  )}
                  {isClient && (
                      <Link href={`/projects/${project.id}/milestones/new`} className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                        + Add Milestone
                      </Link>
                  )}
                </div>
              </div>
            </div>

            {/* Budget progress */}
            {project.milestones.length > 0 && (
                <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Budget allocation</span>
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  ₹{totalMilestoneAmount.toLocaleString('en-IN')} / ₹{project.budget.toLocaleString('en-IN')} allocated
                </span>
                  </div>
                  <div className="progress-bar" style={{ height: '8px', position: 'relative' }}>
                    <div className="progress-fill" style={{ width: `${Math.min((approvedAmount / project.budget) * 100, 100)}%`, background: 'linear-gradient(90deg, #10b981, #34d399)' }} />
                  </div>
                  <div style={{ display: 'flex', gap: '20px', marginTop: '10px' }}>
                    <span style={{ fontSize: '12px', color: '#34d399' }}>● ₹{approvedAmount.toLocaleString('en-IN')} released</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>● ₹{(project.budget - approvedAmount).toLocaleString('en-IN')} in escrow</span>
                  </div>
                </div>
            )}
          </div>

          {/* Milestones */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 className="section-title" style={{ marginBottom: 0 }}>
                Milestones <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontFamily: 'var(--font-body)', fontWeight: '400' }}>({project.milestones.length})</span>
              </h2>
              {isClient && (
                  <Link href={`/projects/${project.id}/milestones/new`} className="btn-secondary btn-sm">+ Add Milestone</Link>
              )}
            </div>

            {project.milestones.length === 0 ? (
                <div className="card" style={{ padding: '48px', textAlign: 'center' }}>
                  <div style={{ fontSize: '40px', marginBottom: '14px' }}>📋</div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', marginBottom: '10px' }}>No milestones yet</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>
                    {isClient ? 'Break your project into deliverables by adding milestones.' : 'Waiting for the client to add milestones.'}
                  </p>
                  {isClient && <Link href={`/projects/${project.id}/milestones/new`} className="btn-primary">Add First Milestone</Link>}
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {project.milestones.map((milestone, i) => (
                      <MilestoneCard
                          key={milestone.id}
                          milestone={milestone}
                          projectId={project.id}
                          isClient={isClient}
                          isFreelancer={isFreelancer}
                          isFunded={isFunded}
                          onUpdate={fetchProject}
                          index={i}
                      />
                  ))}
                </div>
            )}
          </div>
        </div>
      </div>
  );
}
