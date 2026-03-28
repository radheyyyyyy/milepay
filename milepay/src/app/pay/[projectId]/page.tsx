'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import AppLayout from '@/components/layout/AppLayout';

declare global {
  interface Window { Razorpay: any; }
}

interface Project {
  id: string;
  title: string;
  budget: number;
  status: string;
  payment?: { escrowStatus: string };
  freelancer?: { name: string };
  milestones: Array<{ title: string; amount: number }>;
}

export default function PayPage() {
  const params = useParams();
  const router = useRouter();
  const { token, user } = useAuthStore();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!token) { router.push('/login'); return; }
    if (user?.role !== 'CLIENT') { router.push('/dashboard'); return; }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);

    fetch(`/api/projects/${params.projectId}`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json())
        .then(data => { setProject(data); setLoading(false); });

    return () => { document.body.removeChild(script); };
  }, [token]);

  const handlePay = async () => {
    if (!project) return;
    setPaying(true);
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ projectId: project.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: data.currency,
        name: 'MilePay',
        description: `Escrow deposit for: ${project.title}`,
        order_id: data.orderId,
        handler: async (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
          const confirmRes = await fetch('/api/payments', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({
              projectId: project.id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature,
            }),
          });
          if (confirmRes.ok) {
            toast.success('Escrow funded! Project is now active.');
            router.push(`/projects/${project.id}`);
          } else {
            toast.error('Payment recorded but confirmation failed. Contact support.');
          }
        },
        prefill: { name: user?.name, email: user?.email },
        theme: { color: '#6366f1' },
        modal: { ondismiss: () => { setPaying(false); toast('Payment cancelled.'); } },
      };

      if (!window.Razorpay) {
        toast.error('Payment gateway not loaded. Please refresh.');
        setPaying(false);
        return;
      }

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err: any) {
      toast.error(err.message);
      setPaying(false);
    }
  };

  if (loading) return (
      <AppLayout>
        <div style={{ maxWidth: '560px', margin: '0 auto', padding: '32px 28px' }}>
          <div className="skeleton" style={{ height: '380px', borderRadius: '12px' }} />
        </div>
      </AppLayout>
  );

  if (!project) return null;
  const isFunded = project.payment?.escrowStatus && project.payment.escrowStatus !== 'PENDING';

  return (
      <AppLayout>
        <div style={{ maxWidth: '560px', margin: '0 auto', padding: '32px 28px' }}>
          <Link href={`/projects/${params.projectId}`} style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            color: 'var(--text-muted)', textDecoration: 'none', fontSize: '13px', marginBottom: '24px',
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            Back to Project
          </Link>

          <h1 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px', letterSpacing: '-0.025em' }}>
            Fund Escrow
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '24px' }}>
            Deposit the full project budget into secure escrow. Funds are only released when you approve milestones.
          </p>

          {isFunded ? (
              <div className="card" style={{ padding: '36px', textAlign: 'center' }}>
                <div style={{
                  width: '48px', height: '48px', borderRadius: '12px', margin: '0 auto 16px',
                  background: 'var(--green-subtle)', border: '1px solid var(--green-border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-green)',
                }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </div>
                <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '8px', letterSpacing: '-0.02em' }}>
                  Escrow already funded
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '22px', lineHeight: '1.65' }}>
                  This project's escrow is active. Funds are locked and ready to be released per milestone.
                </p>
                <Link href={`/projects/${project.id}`} className="btn-primary" style={{ display: 'inline-block' }}>
                  Back to Project
                </Link>
              </div>
          ) : (
              <div className="card" style={{ padding: '28px' }}>
                {/* Project summary */}
                <div style={{ background: 'var(--surface-primary)', border: '1px solid var(--border-subtle)', borderRadius: '10px', padding: '16px', marginBottom: '22px' }}>
                  <h3 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '8px', letterSpacing: '-0.01em' }}>
                    {project.title}
                  </h3>
                  {project.freelancer && (
                      <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
                        Freelancer: <strong style={{ color: 'var(--text-primary)' }}>{project.freelancer.name}</strong>
                      </div>
                  )}
                  {project.milestones.length > 0 && (
                      <div>
                        <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '8px', fontWeight: '600' }}>
                          Milestones
                        </div>
                        {project.milestones.map((m, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: i < project.milestones.length - 1 ? '1px solid var(--border-subtle)' : 'none', fontSize: '13px' }}>
                              <span style={{ color: 'var(--text-secondary)' }}>{m.title}</span>
                              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-gold)', fontWeight: '600' }}>₹{m.amount.toLocaleString('en-IN')}</span>
                            </div>
                        ))}
                      </div>
                  )}
                </div>

                {/* Amount display */}
                <div style={{ textAlign: 'center', marginBottom: '22px', padding: '20px', background: 'var(--surface-primary)', border: '1px solid var(--border-default)', borderRadius: '10px' }}>
                  <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '8px', fontWeight: '600' }}>
                    Total to Deposit
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2.5rem', fontWeight: '600', color: 'var(--accent-gold)', letterSpacing: '-0.02em' }}>
                    ₹{project.budget.toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '6px' }}>Locked in Razorpay escrow</div>
                </div>

                {/* Guarantees */}
                <div style={{ marginBottom: '22px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[
                    ['Funds locked immediately after payment', true],
                    ['Released automatically when you approve each milestone', true],
                    ['Nothing pays out without your approval', true],
                    ['Disputes freeze the milestone until resolved', true],
                  ].map(([text], i) => (
                      <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--accent-green)', flexShrink: 0, marginTop: '2px' }}>
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{text}</span>
                      </div>
                  ))}
                </div>

                <button
                    className="btn-primary"
                    style={{ width: '100%', padding: '13px', fontSize: '14.5px' }}
                    onClick={handlePay}
                    disabled={paying}
                >
                  {paying ? 'Opening Razorpay…' : `Pay ₹${project.budget.toLocaleString('en-IN')} to Escrow`}
                </button>

                <p style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '14px', lineHeight: '1.6' }}>
                  Secured by Razorpay · UPI, Netbanking, Cards accepted
                </p>
              </div>
          )}
        </div>
      </AppLayout>
  );
}
