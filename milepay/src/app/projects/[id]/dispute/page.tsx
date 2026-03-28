'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import AppLayout from '@/components/layout/AppLayout';

interface DisputeMessage {
  id: string;
  message: string;
  createdAt: string;
  sender: { id: string; name: string; role: string };
}

interface Dispute {
  id: string;
  reason: string;
  evidenceUrl?: string;
  status: string;
  resolution?: string;
  createdAt: string;
  raiser: { id: string; name: string; role: string };
  messages: DisputeMessage[];
  milestone: {
    id: string;
    title: string;
    amount: number;
    project: {
      id: string;
      client: { id: string; name: string; role: string };
      freelancer?: { id: string; name: string; role: string };
    };
  };
}

function ConfirmModal({ open, title, description, confirmLabel, onConfirm, onCancel, danger }: {
  open: boolean; title: string; description: string;
  confirmLabel: string; danger?: boolean;
  onConfirm: () => void; onCancel: () => void;
}) {
  if (!open) return null;
  return (
      <div style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
      }}>
        <div className="card" style={{ padding: '28px', maxWidth: '400px', width: '100%' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '8px', letterSpacing: '-0.02em' }}>{title}</h3>
          <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: '1.65', marginBottom: '22px' }}>{description}</p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn-secondary" style={{ flex: 1 }} onClick={onCancel}>Cancel</button>
            <button
                style={{
                  flex: 2, background: danger ? 'var(--accent-red)' : 'var(--accent-green)',
                  color: '#fff', border: 'none', borderRadius: '8px', padding: '10px',
                  fontWeight: '600', cursor: 'pointer', fontSize: '13.5px',
                }}
                onClick={onConfirm}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
  );
}

export default function DisputePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { token, user, _hasHydrated } = useAuthStore();
  const [dispute, setDispute] = useState<Dispute | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [acting, setActing] = useState(false);
  const [showRaiseForm, setShowRaiseForm] = useState(false);
  const [raiseForm, setRaiseForm] = useState({ reason: '', evidenceUrl: '' });
  const [raising, setRaising] = useState(false);
  const [modal, setModal] = useState<{ type: 'RESOLVE_APPROVE' | 'RESOLVE_CANCEL' | 'ESCALATE' } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const milestoneId = searchParams.get('milestoneId') || '';

  const scrollToBottom = () => setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);

  const fetchDispute = async () => {
    if (!token || !milestoneId) return;
    try {
      const res = await fetch(`/api/projects/${params.id}`, { headers: { Authorization: `Bearer ${token}` } });
      const project = await res.json();
      const milestone = project.milestones?.find((m: any) => m.id === milestoneId);
      if (!milestone?.dispute) { setShowRaiseForm(true); setLoading(false); return; }
      const dRes = await fetch(`/api/disputes/${milestone.dispute.id}`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await dRes.json();
      if (!dRes.ok) throw new Error(data.error);
      setDispute(data);
      scrollToBottom();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!_hasHydrated) return;
    if (!token) { router.push('/login'); return; }
    fetchDispute();
  }, [token, _hasHydrated, milestoneId]);

  const handleRaise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!raiseForm.reason.trim()) return toast.error('Reason is required');
    setRaising(true);
    try {
      const res = await fetch(`/api/milestones/${milestoneId}/dispute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(raiseForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success('Dispute raised');
      setShowRaiseForm(false);
      fetchDispute();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setRaising(false);
    }
  };

  const sendMessage = async () => {
    if (!message.trim() || !dispute || sending) return;
    const text = message.trim();
    setMessage('');
    setSending(true);
    const tempId = `temp-${Date.now()}`;
    const optimistic: DisputeMessage = {
      id: tempId, message: text,
      createdAt: new Date().toISOString(),
      sender: { id: user!.id, name: user!.name, role: user!.role },
    };
    setDispute(d => d ? { ...d, messages: [...d.messages, optimistic] } : d);
    scrollToBottom();
    try {
      const res = await fetch(`/api/disputes/${dispute.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: 'MESSAGE', message: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setDispute(d => d ? { ...d, messages: d.messages.map(m => m.id === tempId ? data : m) } : d);
    } catch (err: any) {
      setDispute(d => d ? { ...d, messages: d.messages.filter(m => m.id !== tempId) } : d);
      setMessage(text);
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleAction = async (type: 'RESOLVE_APPROVE' | 'RESOLVE_CANCEL' | 'ESCALATE') => {
    if (!dispute) return;
    setModal(null);
    setActing(true);
    try {
      const res = await fetch(`/api/disputes/${dispute.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(
          type === 'RESOLVE_APPROVE' ? 'Milestone approved — payment will be released.' :
              type === 'RESOLVE_CANCEL' ? 'Milestone cancelled.' : 'Escalated to admin.'
      );
      router.push(`/projects/${params.id}`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setActing(false);
    }
  };

  if (!_hasHydrated || loading) return (
      <AppLayout>
        <div style={{ maxWidth: '700px', margin: '0 auto', padding: '32px 28px' }}>
          <div className="skeleton" style={{ height: '480px', borderRadius: '12px' }} />
        </div>
      </AppLayout>
  );

  const isClient = user?.id === dispute?.milestone.project.client.id;
  const isResolved = dispute?.status === 'RESOLVED' || dispute?.status === 'ESCALATED';

  if (showRaiseForm) return (
      <AppLayout>
        <div style={{ maxWidth: '560px', margin: '0 auto', padding: '32px 28px' }}>
          <Link href={`/projects/${params.id}`} style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            color: 'var(--text-muted)', textDecoration: 'none', fontSize: '13px', marginBottom: '24px',
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            Back to Project
          </Link>
          <h1 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--accent-red)', marginBottom: '4px', letterSpacing: '-0.025em' }}>
            Raise Dispute
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '24px' }}>
            Describe the issue. Both parties can discuss and resolve it directly.
          </p>
          <div className="card" style={{ padding: '28px', borderColor: 'var(--red-border)' }}>
            <form onSubmit={handleRaise} className="form-grid">
              <div>
                <label className="label">Reason</label>
                <textarea
                    className="input-field"
                    placeholder="What went wrong? What was expected vs delivered?"
                    rows={4}
                    required
                    value={raiseForm.reason}
                    onChange={e => setRaiseForm(f => ({ ...f, reason: e.target.value }))}
                    style={{ resize: 'vertical' }}
                />
              </div>
              <div>
                <label className="label">Evidence Link <span style={{ color: 'var(--text-muted)', fontWeight: '400' }}>(Optional)</span></label>
                <input
                    className="input-field"
                    type="text"
                    placeholder="https://drive.google.com/…"
                    value={raiseForm.evidenceUrl}
                    onChange={e => setRaiseForm(f => ({ ...f, evidenceUrl: e.target.value }))}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <Link href={`/projects/${params.id}`} className="btn-secondary" style={{ flex: 1, textAlign: 'center' }}>Cancel</Link>
                <button
                    type="submit"
                    disabled={raising}
                    style={{
                      flex: 2, background: 'var(--accent-red)', color: '#fff', border: 'none',
                      borderRadius: '8px', padding: '10px', fontWeight: '600', cursor: raising ? 'not-allowed' : 'pointer',
                      fontSize: '13.5px', opacity: raising ? 0.7 : 1,
                    }}
                >
                  {raising ? 'Raising…' : 'Raise Dispute'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </AppLayout>
  );

  if (!dispute) return null;

  return (
      <AppLayout>
        {modal && (
            <ConfirmModal
                open={true}
                title={
                  modal.type === 'RESOLVE_APPROVE' ? 'Approve & Release Payment' :
                      modal.type === 'RESOLVE_CANCEL' ? 'Cancel Milestone' : 'Escalate to Admin'
                }
                description={
                  modal.type === 'RESOLVE_APPROVE'
                      ? `This will release ₹${dispute?.milestone.amount.toLocaleString('en-IN')} to the freelancer immediately. This cannot be undone.`
                      : modal.type === 'RESOLVE_CANCEL'
                          ? 'This will cancel the milestone. No payment will be made. Funds stay in escrow for remaining milestones.'
                          : 'MilePay admin will review both sides and make a final decision within 24–48 hours.'
                }
                confirmLabel={
                  modal.type === 'RESOLVE_APPROVE' ? 'Release Payment' :
                      modal.type === 'RESOLVE_CANCEL' ? 'Cancel Milestone' : 'Escalate to Admin'
                }
                danger={modal.type !== 'RESOLVE_APPROVE'}
                onConfirm={() => handleAction(modal.type)}
                onCancel={() => setModal(null)}
            />
        )}

        <div style={{ maxWidth: '720px', margin: '0 auto', padding: '32px 28px' }}>
          <Link href={`/projects/${params.id}`} style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            color: 'var(--text-muted)', textDecoration: 'none', fontSize: '13px', marginBottom: '24px',
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            Back to Project
          </Link>

          {/* Header */}
          <div className="card" style={{ padding: '22px', marginBottom: '16px', borderColor: 'var(--red-border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '7px' }}>
                  <h1 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                    Dispute
                  </h1>
                  <span className={`badge ${dispute.status === 'OPEN' ? 'badge-disputed' : dispute.status === 'ESCALATED' ? 'badge-submitted' : 'badge-completed'}`}>
                    {dispute.status}
                  </span>
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  Milestone: <strong style={{ color: 'var(--text-primary)' }}>{dispute.milestone.title}</strong>
                  <span style={{ margin: '0 8px', color: 'var(--text-muted)' }}>·</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-gold)', fontWeight: '600' }}>
                    ₹{dispute.milestone.amount.toLocaleString('en-IN')}
                  </span>
                </p>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'right' }}>
                Raised by <strong style={{ color: 'var(--text-secondary)' }}>{dispute.raiser.name}</strong><br />
                {new Date(dispute.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
            </div>
            <div className="error-box" style={{ marginTop: '14px' }}>
              <div style={{ fontSize: '10.5px', color: 'var(--accent-red)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '6px', fontWeight: '600' }}>
                Dispute Reason
              </div>
              <p style={{ fontSize: '13.5px', color: 'var(--text-primary)', lineHeight: '1.65', margin: 0 }}>{dispute.reason}</p>
              {dispute.evidenceUrl && (
                  <a href={dispute.evidenceUrl} target="_blank" rel="noreferrer" style={{
                    display: 'inline-flex', alignItems: 'center', gap: '5px', marginTop: '10px',
                    fontSize: '12.5px', color: 'var(--accent-primary)',
                    background: 'var(--accent-primary-subtle)', border: '1px solid var(--accent-primary-border)',
                    padding: '5px 11px', borderRadius: '6px', textDecoration: 'none',
                  }}>
                    View Evidence
                  </a>
              )}
            </div>
          </div>

          {/* Chat */}
          <div className="card" style={{ marginBottom: '14px', overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
              <h3 style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>
                {dispute.milestone.project.client.name} & {dispute.milestone.project.freelancer?.name ?? 'Freelancer'} — Discussion
              </h3>
            </div>

            <div style={{ padding: '16px', minHeight: '180px', maxHeight: '400px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {dispute.messages.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '36px 0', color: 'var(--text-muted)', fontSize: '13.5px' }}>
                    No messages yet. Start the discussion below.
                  </div>
              ) : dispute.messages.map(msg => {
                const isMe = msg.sender.id === user?.id;
                return (
                    <div key={msg.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
                      <div style={{ maxWidth: '75%' }}>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '3px', textAlign: isMe ? 'right' : 'left' }}>
                          {isMe ? 'You' : msg.sender.name} · {msg.sender.role}
                        </div>
                        <div style={{
                          padding: '9px 13px',
                          borderRadius: isMe ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
                          background: isMe ? 'var(--accent-primary-subtle)' : 'var(--surface-primary)',
                          border: `1px solid ${isMe ? 'var(--accent-primary-border)' : 'var(--border-default)'}`,
                          fontSize: '13.5px', color: 'var(--text-primary)', lineHeight: '1.5',
                          opacity: msg.id.startsWith('temp-') ? 0.6 : 1,
                          transition: 'opacity 0.3s',
                        }}>
                          {msg.message}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px', textAlign: isMe ? 'right' : 'left' }}>
                          {msg.id.startsWith('temp-') ? 'Sending…' : new Date(msg.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {!isResolved && (
                <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border-subtle)', display: 'flex', gap: '8px' }}>
                  <input
                      className="input-field"
                      placeholder="Type a message… (Enter to send)"
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                      style={{ flex: 1 }}
                      disabled={sending}
                  />
                  <button className="btn-primary btn-sm" onClick={sendMessage} disabled={sending || !message.trim()}>
                    {sending ? '…' : 'Send'}
                  </button>
                </div>
            )}
          </div>

          {/* Resolution actions */}
          {!isResolved && (
              <div className="card" style={{ padding: '18px' }}>
                <div style={{ fontSize: '10.5px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '12px' }}>
                  Resolution Options
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {isClient && (
                      <button
                          onClick={() => setModal({ type: 'RESOLVE_APPROVE' })}
                          disabled={acting}
                          style={{
                            background: 'var(--accent-green)', color: '#fff', border: 'none',
                            borderRadius: '8px', padding: '8px 16px', fontWeight: '600', cursor: 'pointer', fontSize: '13.5px',
                          }}
                      >
                        Approve & Release
                      </button>
                  )}
                  <button
                      onClick={() => setModal({ type: 'RESOLVE_CANCEL' })}
                      disabled={acting}
                      style={{
                        background: 'var(--red-subtle)', color: 'var(--accent-red)',
                        border: '1px solid var(--red-border)', borderRadius: '8px',
                        padding: '8px 16px', fontWeight: '600', cursor: 'pointer', fontSize: '13.5px',
                      }}
                  >
                    Cancel Milestone
                  </button>
                  <button className="btn-secondary btn-sm" onClick={() => setModal({ type: 'ESCALATE' })} disabled={acting}>
                    Escalate to Admin
                  </button>
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '10px', lineHeight: '1.6' }}>
                  Try to resolve directly first. Escalate to admin only if you genuinely cannot agree.
                </p>
              </div>
          )}

          {/* Resolved banner */}
          {isResolved && (
              <div
                  className={dispute.status === 'ESCALATED' ? 'warning-box' : dispute.resolution === 'APPROVED' ? 'success-box' : 'error-box'}
                  style={{ textAlign: 'center' }}
              >
                <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '5px' }}>
                  {dispute.status === 'ESCALATED' ? 'Escalated to Admin' : `Resolved — Milestone ${dispute.resolution}`}
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
                  {dispute.status === 'ESCALATED'
                      ? 'MilePay admin will review and resolve within 24–48 hours.'
                      : dispute.resolution === 'APPROVED'
                          ? 'Payment has been queued for release to the freelancer.'
                          : 'This milestone has been cancelled. No payment will be made.'}
                </p>
              </div>
          )}
        </div>
      </AppLayout>
  );
}
