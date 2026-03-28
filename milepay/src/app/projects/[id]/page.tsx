'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import AppLayout from '@/components/layout/AppLayout';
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
            fontSize: '12.5px', color: 'var(--accent-primary)',
            background: 'var(--accent-primary-subtle)',
            border: '1px dashed var(--accent-primary-border)',
            borderRadius: '7px', padding: '5px 12px',
            cursor: 'pointer',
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
            style={{ width: '240px', padding: '7px 11px', fontSize: '13px' }}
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

const statusBadgeClass: Record<string, string> = {
  DRAFT: 'badge badge-pending',
  ACTIVE: 'badge badge-submitted',
  COMPLETED: 'badge badge-completed',
  CANCELLED: 'badge badge-disputed',
};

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
        <AppLayout>
          <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 28px' }}>
            <div className="skeleton" style={{ height: '28px', width: '120px', borderRadius: '6px', marginBottom: '28px' }} />
            <div className="skeleton" style={{ height: '220px', borderRadius: '12px', marginBottom: '20px' }} />
            {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: '72px', borderRadius: '10px', marginBottom: '12px' }} />)}
          </div>
        </AppLayout>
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

  const allocationPct = project.budget > 0 ? Math.min((totalMilestoneAmount / project.budget) * 100, 100) : 0;
  const approvedPct = project.budget > 0 ? Math.min((approvedAmount / project.budget) * 100, 100) : 0;

  return (
      <AppLayout>
        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 28px' }}>
          {/* Back */}
          <Link href="/dashboard" style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            color: 'var(--text-muted)', textDecoration: 'none', fontSize: '13px',
            marginBottom: '24px',
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            Dashboard
          </Link>

          {/* Project header card */}
          <div className="card" style={{ padding: '28px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px' }}>
              <div style={{ flex: 1, minWidth: '280px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <h1 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                    {project.title}
                  </h1>
                  <span className={statusBadgeClass[project.status] || 'badge badge-pending'}>
                    {project.status}
                  </span>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', lineHeight: '1.65', marginBottom: '20px', maxWidth: '580px' }}>
                  {project.description}
                </p>

                <div style={{ display: 'flex', gap: '28px', flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '4px', fontWeight: '600' }}>Client</div>
                    <div style={{ fontSize: '13.5px', color: 'var(--text-primary)', fontWeight: '500' }}>{project.client.name}</div>
                  </div>

                  <div>
                    <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '4px', fontWeight: '600' }}>Freelancer</div>
                    {project.freelancer ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{
                            width: '24px', height: '24px', borderRadius: '50%', flexShrink: 0,
                            background: 'var(--green-subtle)', border: '1px solid var(--green-border)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '10px', fontWeight: '700', color: 'var(--accent-green)',
                          }}>
                            {project.freelancer.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontSize: '13.5px', color: 'var(--text-primary)', fontWeight: '500' }}>{project.freelancer.name}</div>
                            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{project.freelancer.email}</div>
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
                                  style={{ fontSize: '11px', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', padding: '2px 4px' }}
                              >
                                ✕
                              </button>
                          )}
                        </div>
                    ) : isClient ? (
                        <AssignFreelancer projectId={project.id} token={token!} onAssigned={fetchProject} />
                    ) : (
                        <em style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Not assigned</em>
                    )}
                  </div>

                  <div>
                    <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '4px', fontWeight: '600' }}>Created</div>
                    <div style={{ fontSize: '13.5px', color: 'var(--text-primary)' }}>
                      {new Date(project.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Budget + actions */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '190px' }}>
                <div style={{ background: 'var(--surface-primary)', border: '1px solid var(--border-default)', borderRadius: '10px', padding: '16px 18px' }}>
                  <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '5px', fontWeight: '600' }}>Total Budget</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.3rem', fontWeight: '600', color: 'var(--accent-gold)', letterSpacing: '-0.01em' }}>
                    ₹{project.budget.toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '6px' }}>
                    Escrow:{' '}
                    <span style={{ fontWeight: '500', color: isFunded ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                      {project.payment?.escrowStatus || 'Not Funded'}
                    </span>
                  </div>
                </div>

                {isClient && !isFunded && (
                    <Link href={`/pay/${project.id}`} className="btn-primary btn-sm" style={{ textAlign: 'center' }}>
                      Fund Escrow
                    </Link>
                )}
                {isClient && (
                    <Link href={`/projects/${project.id}/milestones/new`} className="btn-secondary btn-sm" style={{ textAlign: 'center' }}>
                      + Add Milestone
                    </Link>
                )}
              </div>
            </div>

            {/* Progress bar */}
            {project.milestones.length > 0 && (
                <div style={{ marginTop: '22px', paddingTop: '20px', borderTop: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Budget allocation</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)' }}>
                      ₹{totalMilestoneAmount.toLocaleString('en-IN')} / ₹{project.budget.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div style={{ height: '6px', background: 'var(--border-subtle)', borderRadius: '99px', overflow: 'hidden', position: 'relative' }}>
                    <div style={{ position: 'absolute', inset: 0, width: `${allocationPct}%`, background: 'var(--border-default)', borderRadius: '99px' }} />
                    <div style={{ position: 'absolute', inset: 0, width: `${approvedPct}%`, background: 'var(--accent-green)', borderRadius: '99px' }} />
                  </div>
                  <div style={{ display: 'flex', gap: '20px', marginTop: '8px' }}>
                    <span style={{ fontSize: '11.5px', color: 'var(--accent-green)' }}>
                      ₹{approvedAmount.toLocaleString('en-IN')} released
                    </span>
                    <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                      ₹{(project.budget - approvedAmount).toLocaleString('en-IN')} in escrow
                    </span>
                  </div>
                </div>
            )}
          </div>

          {/* Milestones section */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h2 style={{ fontSize: '0.9375rem', fontWeight: '600', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
              Milestones
              <span style={{ marginLeft: '7px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)', fontWeight: '400' }}>
                {project.milestones.length}
              </span>
            </h2>
            {isClient && project.milestones.length > 0 && (
                <Link href={`/projects/${project.id}/milestones/new`} className="btn-secondary btn-sm">
                  + Add Milestone
                </Link>
            )}
          </div>

          {project.milestones.length === 0 ? (
              <div className="card" style={{ padding: '48px 28px', textAlign: 'center' }}>
                <div style={{
                  width: '44px', height: '44px', borderRadius: '11px', margin: '0 auto 16px',
                  background: 'var(--accent-primary-subtle)', border: '1px solid var(--accent-primary-border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--accent-primary)',
                }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                  </svg>
                </div>
                <h3 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '8px' }}>No milestones yet</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '20px', maxWidth: '340px', margin: '0 auto 20px' }}>
                  {isClient ? 'Break your project into deliverables by adding milestones.' : 'Waiting for the client to define milestones.'}
                </p>
                {isClient && (
                    <Link href={`/projects/${project.id}/milestones/new`} className="btn-primary btn-sm">
                      Add First Milestone
                    </Link>
                )}
              </div>
          ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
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
      </AppLayout>
  );
}
