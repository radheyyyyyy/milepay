'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';
import Navbar from '@/components/layout/Navbar';

declare global {
  interface Window {
    Razorpay: any;
  }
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

    // Load Razorpay script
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
      // Create Razorpay order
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
          // Confirm payment in DB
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
            toast.success('🔒 Escrow funded! Project is now active.');
            router.push(`/projects/${project.id}`);
          } else {
            toast.error('Payment recorded but confirmation failed. Contact support.');
          }
        },
        prefill: { name: user?.name, email: user?.email },
        theme: { color: '#f59e0b' },
        modal: {
          ondismiss: () => { setPaying(false); toast('Payment cancelled.'); },
        },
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
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: '600px', margin: '80px auto', padding: '0 24px' }}>
        <div className="skeleton" style={{ height: '400px', borderRadius: '16px' }} />
      </div>
    </div>
  );

  if (!project) return null;
  const isFunded = project.payment?.escrowStatus && project.payment.escrowStatus !== 'PENDING';

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '40px 24px' }}>
        <Link href={`/projects/${params.projectId}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '14px', marginBottom: '32px' }}>
          ← Back to Project
        </Link>

        <div className="page-header animate-slide-up">
          <h1 className="page-title">Fund Escrow</h1>
          <p className="page-subtitle">Deposit the full project budget into secure escrow. Funds will only be released as milestones are approved.</p>
        </div>

        {isFunded ? (
          <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: '10px' }}>Escrow Already Funded</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>This project's escrow is active. Funds are locked and ready to be released per milestone.</p>
            <Link href={`/projects/${project.id}`} className="btn-primary">Back to Project →</Link>
          </div>
        ) : (
          <div className="card animate-slide-up" style={{ padding: '36px' }}>
            {/* Project summary */}
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '20px', marginBottom: '28px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', marginBottom: '12px' }}>{project.title}</h3>
              {project.freelancer && (
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                  Freelancer: <strong style={{ color: 'var(--text-primary)' }}>{project.freelancer.name}</strong>
                </div>
              )}
              {project.milestones.length > 0 && (
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>Milestones</div>
                  {project.milestones.map((m, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '13px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{m.title}</span>
                      <span style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>₹{m.amount.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Amount */}
            <div style={{ textAlign: 'center', marginBottom: '28px', padding: '24px', background: 'rgba(251,191,36,0.04)', border: '1px solid rgba(251,191,36,0.15)', borderRadius: '12px' }}>
              <div style={{ fontSize: '13px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>Total to Deposit</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '3rem', fontWeight: '700', color: 'var(--accent-gold)' }}>
                ₹{project.budget.toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '8px' }}>Locked in Razorpay escrow</div>
            </div>

            {/* Escrow promise */}
            <div style={{ marginBottom: '24px' }}>
              {[
                '🔒 Funds are locked immediately after payment',
                '⚡ Released automatically when you approve each milestone',
                '🛡️ You retain full control — nothing pays out without your approval',
                '❌ Disputes freeze the milestone until resolved',
              ].map((point, i) => (
                <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <span style={{ fontSize: '14px' }}>{point.split(' ')[0]}</span>
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{point.split(' ').slice(1).join(' ')}</span>
                </div>
              ))}
            </div>

            <button
              className="btn-primary"
              style={{ width: '100%', padding: '16px', fontSize: '16px' }}
              onClick={handlePay}
              disabled={paying}
            >
              {paying ? 'Opening Razorpay…' : `💳 Pay ₹${project.budget.toLocaleString('en-IN')} to Escrow`}
            </button>

            <p style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '16px', lineHeight: '1.6' }}>
              Secured by Razorpay. Supports UPI, Netbanking, Credit/Debit cards.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
