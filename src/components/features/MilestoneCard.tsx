'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import Link from 'next/link';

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

interface Props {
  milestone: Milestone;
  projectId: string;
  isClient: boolean;
  isFreelancer: boolean;
  isFunded: boolean;
  onUpdate: () => void;
  index: number;
}

function ApproveModal({ milestone, onConfirm, onCancel }: {
  milestone: Milestone;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
      <div style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
      }}>
        <div className="card" style={{ padding: '32px', maxWidth: '440px', width: '100%' }}>
          <div style={{ fontSize: '40px', textAlign: 'center', marginBottom: '16px' }}>✅</div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', marginBottom: '10px', textAlign: 'center' }}>
            Approve Milestone?
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.7', marginBottom: '8px', textAlign: 'center' }}>
            You are about to approve <strong style={{ color: 'var(--text-primary)' }}>{milestone.title}</strong> and release
          </p>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: '#fbbf24', fontWeight: '700' }}>
            ₹{milestone.amount.toLocaleString('en-IN')}
          </span>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>to the freelancer. This cannot be undone.</p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn-secondary" style={{ flex: 1 }} onClick={onCancel}>Cancel</button>
            <button
                onClick={onConfirm}
                style={{
                  flex: 2, background: 'linear-gradient(135deg, #059669, #10b981)',
                  color: '#fff', border: 'none', borderRadius: '10px',
                  padding: '12px', fontWeight: '600', cursor: 'pointer', fontSize: '14px',
                }}
            >
              ✅ Yes, Release Payment
            </button>
          </div>
        </div>
      </div>
  );
}

export default function MilestoneCard({ milestone, projectId, isClient, isFreelancer, isFunded, onUpdate, index }: Props) {
  const { token } = useAuthStore();
  const [expanded, setExpanded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [approving, setApproving] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [submitForm, setSubmitForm] = useState({ note: '', fileUrl: '' });
  const [uploading, setUploading] = useState(false);
  const [showSubmitForm, setShowSubmitForm] = useState(false);

  const isDue = new Date(milestone.dueDate) < new Date() && milestone.status === 'PENDING';
  const latestSubmission = milestone.submissions[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitForm.note.trim()) return toast.error('Please add a note describing your work');
    setSubmitting(true);
    try {
      const res = await fetch(`/api/milestones/${milestone.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(submitForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success('Work submitted for review!');
      setShowSubmitForm(false);
      onUpdate();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async () => {
    setShowApproveModal(false);
    setApproving(true);
    try {
      const res = await fetch(`/api/milestones/${milestone.id}/approve`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`✅ ₹${milestone.amount.toLocaleString('en-IN')} ${data.transferred ? 'transferred!' : 'queued for payout.'}`);
      onUpdate();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setApproving(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSubmitForm(f => ({ ...f, fileUrl: data.url }));
      toast.success('File uploaded!');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const badgeClass: Record<string, string> = {
    PENDING: 'badge-pending', SUBMITTED: 'badge-submitted',
    APPROVED: 'badge-approved', DISPUTED: 'badge-disputed', CANCELLED: 'badge-cancelled',
  };

  const statusIcon: Record<string, string> = {
    PENDING: '⏳', SUBMITTED: '📤', APPROVED: '✅', DISPUTED: '⚠️', CANCELLED: '❌',
  };

  return (
      <>
        {showApproveModal && (
            <ApproveModal
                milestone={milestone}
                onConfirm={handleApprove}
                onCancel={() => setShowApproveModal(false)}
            />
        )}

        <div
            className="card"
            style={{
              padding: 0,
              border: milestone.status === 'SUBMITTED' ? '1px solid rgba(251,191,36,0.3)' :
                  milestone.status === 'DISPUTED' ? '1px solid rgba(244,63,94,0.3)' : undefined,
            }}
        >
          {/* Header row */}
          <div
              style={{ padding: '20px 24px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '16px' }}
              onClick={() => setExpanded(!expanded)}
          >
            <div style={{
              width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
              background: milestone.status === 'APPROVED' ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.04)',
              border: `1px solid ${milestone.status === 'APPROVED' ? 'rgba(16,185,129,0.3)' : 'var(--border-subtle)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px',
            }}>
              {statusIcon[milestone.status]}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px', flexWrap: 'wrap' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                  {milestone.title}
                </h3>
                <span className={`badge ${badgeClass[milestone.status]}`}>{milestone.status}</span>
                {isDue && <span className="badge badge-disputed">OVERDUE</span>}
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {milestone.description}
              </p>
            </div>

            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div className="amount-display" style={{ fontSize: '1.1rem' }}>₹{milestone.amount.toLocaleString('en-IN')}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Due {new Date(milestone.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </div>
            </div>

            <div style={{ color: 'var(--text-muted)', fontSize: '14px', marginLeft: '8px' }}>
              {expanded ? '▲' : '▼'}
            </div>
          </div>

          {/* Expanded body */}
          {expanded && (
              <div style={{ borderTop: '1px solid var(--border-subtle)', padding: '24px' }}>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.7', marginBottom: '24px' }}>
                  {milestone.description}
                </p>

                {/* Payment released */}
                {/* Inside the APPROVED + transaction block, add after the payment info: */}
                {milestone.status === 'APPROVED' && milestone.transaction && (
                    <div style={{ background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: '10px', padding: '14px 18px', marginBottom: '20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                          <span style={{ fontSize: '18px' }}>💸</span>
                          <div>
                            <div style={{ fontSize: '13px', fontWeight: '600', color: '#34d399' }}>Payment Released</div>
                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                              ₹{milestone.transaction.amount.toLocaleString('en-IN')} · {new Date(milestone.transaction.releasedAt).toLocaleDateString('en-IN')} · {milestone.transaction.status}
                            </div>
                          </div>
                        </div>
                        <Link
                            href="/invoices"
                            style={{
                              display: 'inline-flex', alignItems: 'center', gap: '6px',
                              fontSize: '12px', color: '#34d399',
                              background: 'rgba(16,185,129,0.08)',
                              border: '1px solid rgba(16,185,129,0.2)',
                              padding: '6px 12px', borderRadius: '6px',
                              textDecoration: 'none',
                            }}
                        >
                          🧾 View Invoice
                        </Link>
                      </div>
                    </div>
                )}

                {/* Dispute */}
                {milestone.dispute && (
                    <div style={{ background: 'rgba(244,63,94,0.05)', border: '1px solid rgba(244,63,94,0.15)', borderRadius: '10px', padding: '16px 18px', marginBottom: '20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '13px', fontWeight: '600', color: '#fb7185', marginBottom: '6px' }}>
                            ⚠️ Dispute Raised
                            <span style={{ marginLeft: '8px', fontSize: '11px', fontWeight: '400', color: 'var(--text-muted)' }}>
                        {milestone.dispute.status}
                      </span>
                          </div>
                          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>{milestone.dispute.reason}</p>
                        </div>
                        <Link
                            href={`/projects/${projectId}/dispute?milestoneId=${milestone.id}`}
                            style={{
                              display: 'inline-flex', alignItems: 'center', gap: '6px',
                              fontSize: '13px', fontWeight: '600', color: '#fb7185',
                              background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)',
                              padding: '8px 14px', borderRadius: '8px', textDecoration: 'none',
                              whiteSpace: 'nowrap', flexShrink: 0,
                            }}
                        >
                          💬 Open Discussion →
                        </Link>
                      </div>
                    </div>
                )}

                {/* Latest submission */}
                {latestSubmission && (
                    <div style={{ background: 'rgba(251,191,36,0.04)', border: '1px solid rgba(251,191,36,0.15)', borderRadius: '10px', padding: '16px 18px', marginBottom: '20px' }}>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>Latest Submission</div>
                      <p style={{ fontSize: '14px', color: 'var(--text-primary)', lineHeight: '1.6', marginBottom: '10px' }}>{latestSubmission.note}</p>
                      {latestSubmission.fileUrl && (
                          <a href={latestSubmission.fileUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#60a5fa', textDecoration: 'none', background: 'rgba(96,165,250,0.1)', padding: '6px 12px', borderRadius: '6px' }}>
                            📎 View File / Link
                          </a>
                      )}
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '10px' }}>
                        Submitted {new Date(latestSubmission.submittedAt).toLocaleString('en-IN')}
                      </div>
                    </div>
                )}

                {/* Freelancer submit */}
                {isFreelancer && milestone.status === 'PENDING' && (
                    <div>
                      {!showSubmitForm ? (
                          <button className="btn-primary btn-sm" onClick={() => setShowSubmitForm(true)}>📤 Submit Work</button>
                      ) : (
                          <form onSubmit={handleSubmit} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-default)', borderRadius: '12px', padding: '20px' }}>
                            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '16px' }}>Submit Your Work</h4>
                            <div className="form-grid">
                              <div>
                                <label className="label">Description / Notes</label>
                                <textarea className="input-field" placeholder="Describe what you've delivered..." rows={3} required value={submitForm.note} onChange={e => setSubmitForm(f => ({ ...f, note: e.target.value }))} style={{ resize: 'vertical' }} />
                              </div>
                              <div>
                                <label className="label">File or Link (Optional)</label>
                                <input className="input-field" type="text" placeholder="https://drive.google.com/... or deliverable link" value={submitForm.fileUrl} onChange={e => setSubmitForm(f => ({ ...f, fileUrl: e.target.value }))} />
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                                  <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>or upload:</span>
                                  <label style={{ cursor: 'pointer', fontSize: '13px', color: '#60a5fa', background: 'rgba(96,165,250,0.1)', padding: '6px 12px', borderRadius: '6px' }}>
                                    {uploading ? 'Uploading…' : '📎 Choose File'}
                                    <input type="file" style={{ display: 'none' }} onChange={handleFileUpload} accept="image/*,.pdf,.doc,.docx,.zip" disabled={uploading} />
                                  </label>
                                  {submitForm.fileUrl && !submitForm.fileUrl.startsWith('http') && <span style={{ fontSize: '12px', color: '#34d399' }}>✓ Uploaded</span>}
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: '10px' }}>
                                <button type="button" className="btn-secondary btn-sm" onClick={() => setShowSubmitForm(false)}>Cancel</button>
                                <button type="submit" className="btn-primary btn-sm" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit Work'}</button>
                              </div>
                            </div>
                          </form>
                      )}
                    </div>
                )}

                {/* Client approve / dispute */}
                {isClient && milestone.status === 'SUBMITTED' && (
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      <button className="btn-success" onClick={() => setShowApproveModal(true)} disabled={approving}>
                        {approving ? 'Processing…' : `✅ Approve & Release ₹${milestone.amount.toLocaleString('en-IN')}`}
                      </button>
                      <Link href={`/projects/${projectId}/dispute?milestoneId=${milestone.id}`} className="btn-danger">
                        ⚠️ Raise Dispute
                      </Link>
                    </div>
                )}

                {/* Escrow not funded warning */}
                {isClient && milestone.status === 'SUBMITTED' && !isFunded && (
                    <div style={{ background: 'rgba(251,191,36,0.05)', border: '1px solid rgba(251,191,36,0.2)', borderRadius: '10px', padding: '12px 16px', marginTop: '12px' }}>
                      <p style={{ fontSize: '13px', color: '#fcd34d' }}>
                        ⚠️ Fund escrow first to approve milestones.{' '}
                        <Link href={`/pay/${projectId}`} style={{ color: '#fbbf24', fontWeight: '600' }}>Fund now →</Link>
                      </p>
                    </div>
                )}
              </div>
          )}
        </div>
      </>
  );
}