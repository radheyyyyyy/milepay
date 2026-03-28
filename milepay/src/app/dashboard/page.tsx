'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import AppLayout from '@/components/layout/AppLayout';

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
    const map: Record<string, string> = {
        ACTIVE: 'badge-active', DRAFT: 'badge-draft',
        COMPLETED: 'badge-completed', CANCELLED: 'badge-cancelled',
    };
    return <span className={`badge ${map[status] || 'badge-draft'}`}>{status}</span>;
}

function EscrowBadge({ status }: { status?: string }) {
    if (!status || status === 'PENDING') return <span className="badge badge-draft">Not Funded</span>;
    const map: Record<string, string> = {
        FUNDED: 'badge-active',
        PARTIALLY_RELEASED: 'badge-submitted',
        FULLY_RELEASED: 'badge-completed',
    };
    const labels: Record<string, string> = {
        FUNDED: 'Funded', PARTIALLY_RELEASED: 'Partial', FULLY_RELEASED: 'Released',
    };
    return <span className={`badge ${map[status] || 'badge-draft'}`}>{labels[status] || status}</span>;
}

export default function DashboardPage() {
    const { user, token, _hasHydrated } = useAuthStore();
    const router = useRouter();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!_hasHydrated) return;
        if (!token) { router.push('/login'); return; }
        fetch('/api/projects', { headers: { Authorization: `Bearer ${token}` } })
            .then(r => r.json())
            .then(data => { if (Array.isArray(data)) setProjects(data); })
            .finally(() => setLoading(false));
    }, [token, _hasHydrated]);

    if (!_hasHydrated || !user) return null;

    const totalBudget = projects.reduce((s, p) => s + p.budget, 0);
    const activeProjects = projects.filter(p => p.status === 'ACTIVE').length;
    const completedProjects = projects.filter(p => p.status === 'COMPLETED').length;
    const pendingApprovals = projects.flatMap(p => p.milestones).filter(m => m.status === 'SUBMITTED').length;
    const openDisputes = projects.flatMap(p => p.milestones).filter(m => m.status === 'DISPUTED').length;

    const totalFinancial = user.role === 'FREELANCER'
        ? projects.flatMap(p => p.milestones).filter(m => m.status === 'APPROVED').reduce((s, m) => s + m.amount, 0)
        : projects.flatMap(p => p.milestones).filter(m => m.status === 'APPROVED').reduce((s, m) => s + m.amount, 0);

    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

    return (
        <AppLayout>
            <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 28px' }}>
                {/* Header */}
                <div className="page-header animate-slide-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                        <h1 className="page-title">{greeting}, {user.name.split(' ')[0]}</h1>
                        <p className="page-subtitle">
                            {user.role === 'CLIENT' ? 'Manage projects and approve milestone payments.' : 'Track your milestones and incoming payments.'}
                        </p>
                    </div>
                    {user.role === 'CLIENT' && (
                        <Link href="/projects/new" className="btn-primary">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14" /></svg>
                            New Project
                        </Link>
                    )}
                </div>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '14px', marginBottom: '32px' }}>
                    {[
                        {
                            label: 'Active Projects', value: String(activeProjects),
                            sub: `${completedProjects} completed`, mono: false,
                        },
                        {
                            label: 'Total Budget', value: `₹${totalBudget.toLocaleString('en-IN')}`,
                            sub: 'across all projects', mono: true,
                        },
                        {
                            label: user.role === 'CLIENT' ? 'Total Released' : 'Total Earned',
                            value: `₹${totalFinancial.toLocaleString('en-IN')}`,
                            sub: 'from escrow', mono: true,
                        },
                        {
                            label: 'Pending Approvals', value: String(pendingApprovals),
                            sub: pendingApprovals > 0 ? 'awaiting your review' : 'all clear',
                            highlight: pendingApprovals > 0, mono: false,
                        },
                    ].map((stat, i) => (
                        <div
                            key={i}
                            className="card stat-card animate-slide-up"
                            style={{
                                animationDelay: `${i * 60}ms`,
                                borderColor: stat.highlight ? 'var(--amber-border)' : undefined,
                                background: stat.highlight ? 'var(--amber-subtle)' : undefined,
                            }}
                        >
                            <div className="stat-label">{stat.label}</div>
                            <div
                                className="stat-value"
                                style={{
                                    fontFamily: stat.mono ? 'var(--font-mono)' : undefined,
                                    fontSize: stat.mono ? '1.4rem' : '1.65rem',
                                    color: stat.highlight ? 'var(--accent-gold)' : undefined,
                                }}
                            >
                                {stat.value}
                            </div>
                            <div className="stat-sub">{stat.sub}</div>
                        </div>
                    ))}
                </div>

                {/* Alert banners */}
                {pendingApprovals > 0 && user.role === 'CLIENT' && (
                    <div className="warning-box animate-slide-up" style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: '500', color: 'var(--accent-gold)' }}>
                            {pendingApprovals} milestone{pendingApprovals > 1 ? 's' : ''} awaiting your approval
                        </span>
                    </div>
                )}
                {openDisputes > 0 && (
                    <div className="error-box animate-slide-up" style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: '500', color: 'var(--accent-red)' }}>
                            {openDisputes} open dispute{openDisputes > 1 ? 's' : ''} — action required
                        </span>
                    </div>
                )}

                {/* Projects */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <h2 className="section-title" style={{ marginBottom: 0 }}>
                            Your Projects
                            <span style={{ marginLeft: '8px', fontSize: '12px', color: 'var(--text-muted)', fontWeight: '400' }}>({projects.length})</span>
                        </h2>
                    </div>

                    {loading ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {[1, 2, 3].map(i => (
                                <div key={i} className="skeleton" style={{ height: '88px', borderRadius: '12px' }} />
                            ))}
                        </div>
                    ) : projects.length === 0 ? (
                        <div className="card" style={{ padding: '56px 28px', textAlign: 'center' }}>
                            <div style={{
                                width: '52px', height: '52px', borderRadius: '12px',
                                background: 'var(--accent-primary-subtle)', border: '1px solid var(--accent-primary-border)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                margin: '0 auto 16px',
                                color: 'var(--accent-primary)',
                            }}>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
                                </svg>
                            </div>
                            <h3 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '8px' }}>No projects yet</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '22px' }}>
                                {user.role === 'CLIENT'
                                    ? 'Create your first project and invite a freelancer to get started.'
                                    : "You'll appear here once a client invites you to a project."}
                            </p>
                            {user.role === 'CLIENT' && (
                                <Link href="/projects/new" className="btn-primary">Create First Project</Link>
                            )}
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {/* Table header */}
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '2fr 1fr 1fr 120px 100px',
                                gap: '16px', padding: '7px 18px',
                                fontSize: '10.5px', fontWeight: '600', color: 'var(--text-muted)',
                                textTransform: 'uppercase', letterSpacing: '0.06em',
                            }}>
                                <span>Project</span>
                                <span>{user.role === 'CLIENT' ? 'Freelancer' : 'Client'}</span>
                                <span>Progress</span>
                                <span style={{ textAlign: 'right' }}>Budget</span>
                                <span style={{ textAlign: 'right' }}>Escrow</span>
                            </div>

                            {projects.map((project, i) => {
                                const approved = project.milestones.filter(m => m.status === 'APPROVED').length;
                                const submitted = project.milestones.filter(m => m.status === 'SUBMITTED').length;
                                const progress = project.milestones.length ? (approved / project.milestones.length) * 100 : 0;
                                const party = user.role === 'CLIENT' ? project.freelancer?.name : project.client.name;
                                return (
                                    <Link
                                        key={project.id}
                                        href={`/projects/${project.id}`}
                                        style={{ textDecoration: 'none' }}
                                        className="animate-slide-up"
                                    >
                                        <div
                                            className="card card-hover"
                                            style={{
                                                padding: '14px 18px',
                                                animationDelay: `${i * 40}ms`,
                                                display: 'grid',
                                                gridTemplateColumns: '2fr 1fr 1fr 120px 100px',
                                                gap: '16px', alignItems: 'center',
                                            }}
                                        >
                                            {/* Project title */}
                                            <div style={{ minWidth: 0 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px', flexWrap: 'wrap' }}>
                                                    <span style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                        {project.title}
                                                    </span>
                                                    <StatusBadge status={project.status} />
                                                    {submitted > 0 && (
                                                        <span className="badge badge-submitted">{submitted} pending</span>
                                                    )}
                                                </div>
                                                <p style={{ fontSize: '12px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {new Date(project.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </p>
                                            </div>

                                            {/* Party */}
                                            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {party || <em style={{ color: 'var(--text-muted)' }}>Unassigned</em>}
                                            </div>

                                            {/* Progress */}
                                            <div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{approved}/{project.milestones.length}</span>
                                                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{Math.round(progress)}%</span>
                                                </div>
                                                <div className="progress-bar">
                                                    <div className="progress-fill" style={{ width: `${progress}%` }} />
                                                </div>
                                            </div>

                                            {/* Budget */}
                                            <div style={{ textAlign: 'right' }}>
                                                <span className="amount-display" style={{ fontSize: '13px' }}>
                                                    ₹{project.budget.toLocaleString('en-IN')}
                                                </span>
                                            </div>

                                            {/* Escrow */}
                                            <div style={{ textAlign: 'right' }}>
                                                <EscrowBadge status={project.payment?.escrowStatus} />
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Bank setup nudge */}
                {user.role === 'FREELANCER' && !user.upiId && !user.bankAccountNumber && (
                    <div className="card" style={{ marginTop: '28px', padding: '20px 22px', borderColor: 'var(--green-border)', background: 'var(--green-subtle)' }}>
                        <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                            <div style={{
                                width: '38px', height: '38px', borderRadius: '9px', flexShrink: 0,
                                background: 'rgba(16,185,129,0.15)', border: '1px solid var(--green-border)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-green)',
                            }}>
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M8 10v11M12 10v11M16 10v11M20 10v11" />
                                </svg>
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '2px' }}>Set up your bank account</div>
                                <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>Connect your bank so milestone payments transfer directly when approved.</p>
                            </div>
                            <Link href="/onboarding/bank" className="btn-success btn-sm" style={{ flexShrink: 0 }}>Set Up Bank</Link>
                        </div>
                    </div>
                )}

                {user.role === 'FREELANCER' && (user.upiId || user.bankAccountNumber) && (
                    <div className="card" style={{ marginTop: '28px', padding: '16px 20px', borderColor: 'var(--green-border)' }}>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <div style={{ color: 'var(--accent-green)' }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                                </svg>
                            </div>
                            <div style={{ flex: 1 }}>
                                <span style={{ fontSize: '12.5px', fontWeight: '600', color: 'var(--text-primary)' }}>Bank connected — </span>
                                <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                                    payments go to {user.upiId ? <strong style={{ color: 'var(--text-primary)' }}>{user.upiId}</strong> : 'your registered bank account'} automatically.
                                </span>
                            </div>
                            <Link href="/onboarding/bank" className="btn-secondary btn-sm" style={{ flexShrink: 0 }}>Update</Link>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
