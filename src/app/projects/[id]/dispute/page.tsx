'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import Navbar from '@/components/layout/Navbar';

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

function ConfirmModal({ open, title, description, confirmLabel, confirmColor, onConfirm, onCancel }: {
  open: boolean; title: string; description: string;
  confirmLabel: string; confirmColor: string;
  onConfirm: () => void; onCancel: () => void;
}) {
  if (!open) return null;
  return (
      <div style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
      }}>
        <div className="card" style={{ padding: '32px', maxWidth: '440px', width: '100%' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', marginBottom: '12px' }}>{title}</h3>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.7', marginBottom: '28px' }}>{description}</p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn-secondary" style={{ flex: 1 }} onClick={onCancel}>Cancel</button>
            <button
                style={{ flex: 2, background: confirmColor, color: '#fff', border: 'none', borderRadius: '10px', padding: '12px', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}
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
          type === 'RESOLVE_APPROVE' ? '✅ Milestone approved! Payment will be released.' :
              type === 'RESOLVE_CANCEL' ? 'Milestone cancelled.' : '🏳 Escalated to admin.'
      );
      router.push(`/projects/${params.id}`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setActing(false);
    }
  };

  const modalConfigs = {
    RESOLVE_APPROVE: {
      title: 'Approve & Release Payment',
      description: `This will release ₹${dispute?.milestone.amount.toLocaleString('en-IN')} to the freelancer immediately. This cannot be undone.`,
      confirmLabel: '✅ Yes, Release Payment',
      confirmColor: '#059669',
    },
    RESOLVE_CANCEL: {
      title: 'Cancel Milestone',
      description: 'This will cancel the milestone. No payment will be made. Funds stay in escrow for remaining milestones.',
      confirmLabel: '❌ Yes, Cancel Milestone',
      confirmColor: '#e11d48',
    },
    ESCALATE: {
      title: 'Escalate to Admin',
      description: 'MilePay admin will review both sides and make a final decision within 24–48 hours. Use this only if you truly cannot agree.',
      confirmLabel: '🏳 Yes, Escalate to Admin',
      confirmColor: '#d97706',
    },
  };

  if (!_hasHydrated || loading) return (
      <div style={{ minHeight: '100vh' }}>
        <Navbar />
        <div style={{ maxWidth: '700px', margin: '80px auto', padding: '0 24px' }}>
          <div className="skeleton" style={{ height: '500px', borderRadius: '16px' }} />
        </div>
      </div>
  );

  const isClient = user?.id === dispute?.milestone.project.client.id;
  const isResolved = dispute?.status === 'RESOLVED' || dispute?.status === 'ESCALATED';

  if (showRaiseForm) return (
      <div style={{ minHeight: '100vh' }}>
        <Navbar />
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: '40px 24px' }}>
          <Link href={`/projects/${params.id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '14px', marginBottom: '32px' }}>← Back to Project</Link>
          <div className="page-header">
            <h1 className="page-title" style={{ color: '#fb7185' }}>⚠️ Raise Dispute</h1>
            <p className="page-subtitle">Describe the issue. Both parties can discuss and resolve it directly.</p>
          </div>
          <div className="card" style={{ padding: '32px', border: '1px solid rgba(244,63,94,0.2)' }}>
            <form onSubmit={handleRaise} className="form-grid">
              <div>
                <label className="label">Reason</label>
                <textarea className="input-field" placeholder="What went wrong? What was expected vs delivered?" rows={4} required value={raiseForm.reason} onChange={e => setRaiseForm(f => ({ ...f, reason: e.target.value }))} style={{ resize: 'vertical' }} />
              </div>
              <div>
                <label className="label">Evidence Link (Optional)</label>
                <input className="input-field" type="text" placeholder="https://drive.google.com/..." value={raiseForm.evidenceUrl} onChange={e => setRaiseForm(f => ({ ...f, evidenceUrl: e.target.value }))} />
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <Link href={`/projects/${params.id}`} className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</Link>
                <button type="submit" className="btn-danger" style={{ flex: 2, border: 'none' }} disabled={raising}>{raising ? 'Raising…' : '⚠️ Raise Dispute'}</button>
              </div>
            </form>
          </div>
        </div>
      </div>
  );

  if (!dispute) return null;

  return (
      <div style={{ minHeight: '100vh' }}>
        <Navbar />

        {modal && (
            <ConfirmModal
                open={true}
                {...modalConfigs[modal.type]}
                onConfirm={() => handleAction(modal.type)}
                onCancel={() => setModal(null)}
            />
        )}

        <div style={{ maxWidth: '760px', margin: '0 auto', padding: '40px 24px' }}>
          <Link href={`/projects/${params.id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '14px', marginBottom: '28px' }}>← Back to Project</Link>

          {/* Header */}
          <div className="card" style={{ padding: '24px', marginBottom: '20px', border: '1px solid rgba(244,63,94,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem' }}>⚠️ Dispute</h1>
                  <span className={`badge ${dispute.status === 'OPEN' ? 'badge-disputed' : dispute.status === 'ESCALATED' ? 'badge-submitted' : 'badge-approved'}`}>{dispute.status}</span>
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  Milestone: <strong style={{ color: 'var(--text-primary)' }}>{dispute.milestone.title}</strong>
                  <span style={{ margin: '0 8px' }}>·</span>
                  <span className="amount-display" style={{ fontSize: '1rem' }}>₹{dispute.milestone.amount.toLocaleString('en-IN')}</span>
                </p>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'right' }}>
                Raised by <strong style={{ color: 'var(--text-secondary)' }}>{dispute.raiser.name}</strong><br />
                {new Date(dispute.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
            </div>
            <div style={{ marginTop: '16px', padding: '14px 16px', background: 'rgba(244,63,94,0.05)', border: '1px solid rgba(244,63,94,0.12)', borderRadius: '10px' }}>
              <div style={{ fontSize: '11px', color: '#fb7185', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>Dispute Reason</div>
              <p style={{ fontSize: '14px', color: 'var(--text-primary)', lineHeight: '1.6' }}>{dispute.reason}</p>
              {dispute.evidenceUrl && <a href={dispute.evidenceUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: '8px', fontSize: '13px', color: '#60a5fa' }}>📎 View Evidence →</a>}
            </div>
          </div>

          {/* Chat */}
          <div className="card" style={{ marginBottom: '16px', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-subtle)' }}>
              <h3 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)' }}>
                💬 {dispute.milestone.project.client.name} & {dispute.milestone.project.freelancer?.name ?? 'Freelancer'} — Discussion
              </h3>
            </div>

            <div style={{ padding: '20px', minHeight: '200px', maxHeight: '420px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {dispute.messages.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', fontSize: '14px' }}>
                    No messages yet. Start the discussion below.
                  </div>
              ) : dispute.messages.map(msg => {
                const isMe = msg.sender.id === user?.id;
                return (
                    <div key={msg.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
                      <div style={{ maxWidth: '75%' }}>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', textAlign: isMe ? 'right' : 'left' }}>
                          {isMe ? 'You' : msg.sender.name} · {msg.sender.role}
                        </div>
                        <div style={{
                          padding: '10px 14px',
                          borderRadius: isMe ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
                          background: isMe ? 'rgba(251,191,36,0.12)' : 'rgba(255,255,255,0.05)',
                          border: `1px solid ${isMe ? 'rgba(251,191,36,0.2)' : 'var(--border-default)'}`,
                          fontSize: '14px', color: 'var(--text-primary)', lineHeight: '1.5',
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
                <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border-subtle)', display: 'flex', gap: '10px' }}>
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
              <div className="card" style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '14px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Resolution Options
                </h3>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {isClient && (
                      <button className="btn-success" onClick={() => setModal({ type: 'RESOLVE_APPROVE' })} disabled={acting}>
                        ✅ Approve & Release Payment
                      </button>
                  )}
                  <button className="btn-danger" onClick={() => setModal({ type: 'RESOLVE_CANCEL' })} disabled={acting}>❌ Cancel Milestone</button>
                  <button className="btn-secondary" onClick={() => setModal({ type: 'ESCALATE' })} disabled={acting} style={{ fontSize: '13px' }}>🏳 Escalate to Admin</button>
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '12px', lineHeight: '1.6' }}>
                  Try to resolve directly first. Escalate to admin only if you genuinely cannot agree.
                </p>
              </div>
          )}

          {/* Resolved banner */}
          {isResolved && (
              <div className="card" style={{
                padding: '24px', textAlign: 'center',
                background: dispute.status === 'ESCALATED' ? 'rgba(251,191,36,0.04)' : 'rgba(16,185,129,0.04)',
                border: `1px solid ${dispute.status === 'ESCALATED' ? 'rgba(251,191,36,0.2)' : 'rgba(16,185,129,0.2)'}`,
              }}>
                <div style={{ fontSize: '36px', marginBottom: '10px' }}>
                  {dispute.status === 'ESCALATED' ? '🏳' : dispute.resolution === 'APPROVED' ? '✅' : '❌'}
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', marginBottom: '6px' }}>
                  {dispute.status === 'ESCALATED' ? 'Escalated to Admin' : `Resolved — Milestone ${dispute.resolution}`}
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  {dispute.status === 'ESCALATED' ? 'MilePay admin will review and resolve within 24–48 hours.' :
                      dispute.resolution === 'APPROVED' ? 'Payment has been queued for release to the freelancer.' :
                          'This milestone has been cancelled. No payment will be made.'}
                </p>
              </div>
          )}
        </div>
      </div>
  );
}