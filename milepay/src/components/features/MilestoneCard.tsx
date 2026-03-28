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
        background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
      }}>
        <div className="card" style={{ padding: '28px', maxWidth: '400px', width: '100%' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '8px', letterSpacing: '-0.02em' }}>
            Approve milestone?
          </h3>
          <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: '1.65', marginBottom: '6px' }}>
            Approving <strong style={{ color: 'var(--text-primary)' }}>{milestone.title}</strong> will release
          </p>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.5rem', fontWeight: '600', color: 'var(--accent-gold)', marginBottom: '6px' }}>
            ₹{milestone.amount.toLocaleString('en-IN')}
          </div>
          <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginBottom: '22px' }}>
            to the freelancer via Razorpay. This action cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn-secondary" style={{ flex: 1 }} onClick={onCancel}>Cancel</button>
            <button
                onClick={onConfirm}
                style={{
                  flex: 2, background: 'var(--accent-green)', color: '#fff',
                  border: 'none', borderRadius: '8px', padding: '10px',
                  fontWeight: '600', cursor: 'pointer', fontSize: '13.5px',
                }}
            >
              Release Payment
            </button>
          </div>
        </div>
      </div>
  );
}

const badgeClass: Record<string, string> = {
  PENDING: 'badge badge-pending',
  SUBMITTED: 'badge badge-submitted',
  APPROVED: 'badge badge-completed',
  DISPUTED: 'badge badge-disputed',
  CANCELLED: 'badge badge-disputed',
};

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
      toast.success(`₹${milestone.amount.toLocaleString('en-IN')} ${data.transferred ? 'transferred!' : 'queued for payout.'}`);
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

  const cardBorderColor =
      milestone.status === 'SUBMITTED' ? 'var(--amber-border)' :
      milestone.status === 'DISPUTED' ? 'var(--red-border)' :
      milestone.status === 'APPROVED' ? 'var(--green-border)' :
      'var(--border-default)';

  return (
      <>
        {showApproveModal && (
            <ApproveModal
                milestone={milestone}
                onConfirm={handleApprove}
                onCancel={() => setShowApproveModal(false)}
            />
        )}

        <div className="card" style={{ padding: 0, borderColor: cardBorderColor }}>
          {/* Header row */}
          <div
              style={{ padding: '16px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '14px' }}
              onClick={() => setExpanded(!expanded)}
          >
            {/* Index circle */}
            <div style={{
              width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
              background: milestone.status === 'APPROVED' ? 'var(--green-subtle)' : 'var(--surface-primary)',
              border: `1px solid ${milestone.status === 'APPROVED' ? 'var(--green-border)' : 'var(--border-subtle)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '600',
              color: milestone.status === 'APPROVED' ? 'var(--accent-green)' : 'var(--text-muted)',
            }}>
              {String(index + 1).padStart(2, '0')}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px', flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
                  {milestone.title}
                </h3>
                <span className={badgeClass[milestone.status] || 'badge badge-pending'}>
                  {milestone.status}
                </span>
                {isDue && <span className="badge badge-disputed">OVERDUE</span>}
              </div>
              <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '480px' }}>
                {milestone.description}
              </p>
            </div>

            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', fontWeight: '600', color: 'var(--accent-gold)', letterSpacing: '-0.01em' }}>
                ₹{milestone.amount.toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '3px' }}>
                Due {new Date(milestone.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </div>
            </div>

            <svg
                width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round"
                style={{ color: 'var(--text-muted)', flexShrink: 0, transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }}
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </div>

          {/* Expanded body */}
          {expanded && (
              <div style={{ borderTop: '1px solid var(--border-subtle)', padding: '20px' }}>
                <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: '1.7', marginBottom: '18px' }}>
                  {milestone.description}
                </p>

                {/* Payment released */}
                {milestone.status === 'APPROVED' && milestone.transaction && (
                    <div className="success-box" style={{ marginBottom: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--accent-green)', marginBottom: '3px' }}>Payment Released</div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)' }}>
                            ₹{milestone.transaction.amount.toLocaleString('en-IN')} · {new Date(milestone.transaction.releasedAt).toLocaleDateString('en-IN')} · {milestone.transaction.status}
                          </div>
                        </div>
                        <Link
                            href="/invoices"
                            style={{
                              display: 'inline-flex', alignItems: 'center', gap: '5px',
                              fontSize: '12px', color: 'var(--accent-green)',
                              background: 'var(--green-subtle)', border: '1px solid var(--green-border)',
                              padding: '5px 11px', borderRadius: '6px', textDecoration: 'none', fontWeight: '500',
                            }}
                        >
                          View Invoice
                        </Link>
                      </div>
                    </div>
                )}

                {/* Dispute */}
                {milestone.dispute && (
                    <div className="error-box" style={{ marginBottom: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--accent-red)', marginBottom: '5px' }}>
                            Dispute Raised
                            <span style={{ marginLeft: '8px', fontSize: '11px', fontWeight: '400', color: 'var(--text-muted)' }}>
                              {milestone.dispute.status}
                            </span>
                          </div>
                          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>{milestone.dispute.reason}</p>
                        </div>
                        <Link
                            href={`/projects/${projectId}/dispute?milestoneId=${milestone.id}`}
                            style={{
                              display: 'inline-flex', alignItems: 'center', gap: '5px',
                              fontSize: '12.5px', fontWeight: '600', color: 'var(--accent-red)',
                              background: 'var(--red-subtle)', border: '1px solid var(--red-border)',
                              padding: '6px 12px', borderRadius: '7px', textDecoration: 'none',
                              whiteSpace: 'nowrap', flexShrink: 0,
                            }}
                        >
                          Open Discussion
                        </Link>
                      </div>
                    </div>
                )}

                {/* Latest submission */}
                {latestSubmission && (
                    <div className="info-box" style={{ marginBottom: '16px' }}>
                      <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '8px', fontWeight: '600' }}>Latest Submission</div>
                      <p style={{ fontSize: '13.5px', color: 'var(--text-primary)', lineHeight: '1.65', marginBottom: '10px' }}>{latestSubmission.note}</p>
                      {latestSubmission.fileUrl && (
                          <a
                              href={latestSubmission.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: '5px',
                                fontSize: '12.5px', color: 'var(--accent-primary)',
                                background: 'var(--accent-primary-subtle)', border: '1px solid var(--accent-primary-border)',
                                padding: '5px 11px', borderRadius: '6px', textDecoration: 'none',
                              }}
                          >
                            View File / Link
                          </a>
                      )}
                      <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '10px' }}>
                        Submitted {new Date(latestSubmission.submittedAt).toLocaleString('en-IN')}
                      </div>
                    </div>
                )}

                {/* Freelancer submit */}
                {isFreelancer && milestone.status === 'PENDING' && (
                    <div>
                      {!showSubmitForm ? (
                          <button className="btn-primary btn-sm" onClick={() => setShowSubmitForm(true)}>
                            Submit Work
                          </button>
                      ) : (
                          <form onSubmit={handleSubmit} style={{ background: 'var(--surface-primary)', border: '1px solid var(--border-default)', borderRadius: '10px', padding: '18px' }}>
                            <h4 style={{ fontSize: '13.5px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '14px' }}>Submit Your Work</h4>
                            <div className="form-grid">
                              <div>
                                <label className="label">Description / Notes</label>
                                <textarea
                                    className="input-field"
                                    placeholder="Describe what you've delivered…"
                                    rows={3}
                                    required
                                    value={submitForm.note}
                                    onChange={e => setSubmitForm(f => ({ ...f, note: e.target.value }))}
                                    style={{ resize: 'vertical' }}
                                />
                              </div>
                              <div>
                                <label className="label">File or Link (Optional)</label>
                                <input
                                    className="input-field"
                                    type="text"
                                    placeholder="https://drive.google.com/… or deliverable link"
                                    value={submitForm.fileUrl}
                                    onChange={e => setSubmitForm(f => ({ ...f, fileUrl: e.target.value }))}
                                />
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '8px' }}>
                                  <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>or upload:</span>
                                  <label style={{
                                    cursor: 'pointer', fontSize: '12.5px', color: 'var(--accent-primary)',
                                    background: 'var(--accent-primary-subtle)', border: '1px solid var(--accent-primary-border)',
                                    padding: '5px 11px', borderRadius: '6px',
                                  }}>
                                    {uploading ? 'Uploading…' : 'Choose File'}
                                    <input type="file" style={{ display: 'none' }} onChange={handleFileUpload} accept="image/*,.pdf,.doc,.docx,.zip" disabled={uploading} />
                                  </label>
                                  {submitForm.fileUrl && !submitForm.fileUrl.startsWith('http') && (
                                      <span style={{ fontSize: '12px', color: 'var(--accent-green)', fontWeight: '500' }}>Uploaded</span>
                                  )}
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: '10px' }}>
                                <button type="button" className="btn-secondary btn-sm" onClick={() => setShowSubmitForm(false)}>Cancel</button>
                                <button type="submit" className="btn-primary btn-sm" disabled={submitting}>
                                  {submitting ? 'Submitting…' : 'Submit Work'}
                                </button>
                              </div>
                            </div>
                          </form>
                      )}
                    </div>
                )}

                {/* Client approve / dispute */}
                {isClient && milestone.status === 'SUBMITTED' && isFunded && (
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      <button
                          onClick={() => setShowApproveModal(true)}
                          disabled={approving}
                          style={{
                            background: 'var(--accent-green)', color: '#fff', border: 'none',
                            borderRadius: '8px', padding: '8px 16px', fontWeight: '600',
                            cursor: approving ? 'not-allowed' : 'pointer', fontSize: '13.5px',
                            opacity: approving ? 0.7 : 1,
                          }}
                      >
                        {approving ? 'Processing…' : `Approve & Release ₹${milestone.amount.toLocaleString('en-IN')}`}
                      </button>
                      <Link
                          href={`/projects/${projectId}/dispute?milestoneId=${milestone.id}`}
                          style={{
                            display: 'inline-flex', alignItems: 'center',
                            background: 'var(--red-subtle)', color: 'var(--accent-red)',
                            border: '1px solid var(--red-border)', borderRadius: '8px',
                            padding: '8px 16px', fontWeight: '600', fontSize: '13.5px',
                            textDecoration: 'none',
                          }}
                      >
                        Raise Dispute
                      </Link>
                    </div>
                )}

                {/* Escrow not funded warning */}
                {isClient && milestone.status === 'SUBMITTED' && !isFunded && (
                    <div className="warning-box">
                      <p style={{ fontSize: '13px', color: 'var(--accent-amber)' }}>
                        Fund the escrow first to approve milestones.{' '}
                        <Link href={`/pay/${projectId}`} style={{ color: 'var(--accent-amber)', fontWeight: '600', textDecoration: 'underline' }}>
                          Fund now
                        </Link>
                      </p>
                    </div>
                )}
              </div>
          )}
        </div>
      </>
  );
}
