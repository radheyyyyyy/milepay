'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import AppLayout from '@/components/layout/AppLayout';
import toast from 'react-hot-toast';

interface Invoice {
    id: string;
    invoiceNumber: string;
    amount: number;
    platformFee: number;
    netAmount: number;
    status: string;
    issuedAt: string;
    project: { title: string };
    milestone: { title: string };
    client: { name: string };
    freelancer: { name: string };
}

export default function InvoicesPage() {
    const { token, user, _hasHydrated } = useAuthStore();
    const router = useRouter();
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState<string | null>(null);

    useEffect(() => {
        if (!_hasHydrated) return;
        if (!token) { router.push('/login'); return; }
        fetch('/api/invoices', { headers: { Authorization: `Bearer ${token}` } })
            .then(r => r.json())
            .then(data => { if (Array.isArray(data)) setInvoices(data); })
            .finally(() => setLoading(false));
    }, [token, _hasHydrated]);

    const downloadInvoice = async (invoice: Invoice) => {
        setDownloading(invoice.id);
        try {
            const res = await fetch(`/api/invoices/${invoice.id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) throw new Error('Failed to generate invoice');
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${invoice.invoiceNumber}.pdf`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            toast.success('Invoice downloaded!');
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setDownloading(null);
        }
    };

    const totalAmount = invoices.reduce((s, i) => s + (user?.role === 'FREELANCER' ? i.netAmount : i.amount), 0);

    if (!_hasHydrated || !user) return null;

    return (
        <AppLayout>
            <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '32px 28px' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', gap: '20px', flexWrap: 'wrap' }}>
                    <div>
                        <h1 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px', letterSpacing: '-0.025em' }}>
                            Invoices
                        </h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px' }}>
                            {user.role === 'FREELANCER'
                                ? 'Download GST-ready invoices for all your completed milestones.'
                                : 'View and download invoices for all approved milestone payments.'}
                        </p>
                    </div>
                    {invoices.length > 0 && (
                        <div style={{ background: 'var(--surface-card)', border: '1px solid var(--border-default)', borderRadius: '10px', padding: '14px 18px', textAlign: 'right' }}>
                            <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '4px', fontWeight: '600' }}>
                                {user.role === 'FREELANCER' ? 'Total Earned' : 'Total Paid'}
                            </div>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: '600', color: 'var(--accent-gold)', letterSpacing: '-0.01em' }}>
                                ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px' }}>
                                {invoices.length} invoice{invoices.length !== 1 ? 's' : ''}
                            </div>
                        </div>
                    )}
                </div>

                {loading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: '68px', borderRadius: '10px' }} />)}
                    </div>
                ) : invoices.length === 0 ? (
                    <div className="card" style={{ padding: '56px 28px', textAlign: 'center' }}>
                        <div style={{
                            width: '44px', height: '44px', borderRadius: '11px', margin: '0 auto 16px',
                            background: 'var(--accent-primary-subtle)', border: '1px solid var(--accent-primary-border)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)',
                        }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                                <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
                            </svg>
                        </div>
                        <h3 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '7px' }}>No invoices yet</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px' }}>
                            Invoices are generated automatically when milestones are approved.
                        </p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', background: 'var(--border-subtle)', border: '1px solid var(--border-default)', borderRadius: '12px', overflow: 'hidden' }}>
                        {/* Table header */}
                        <div style={{
                            display: 'grid', gridTemplateColumns: '1.5fr 2fr 1.5fr 1fr 1fr 100px',
                            gap: '16px', padding: '10px 18px',
                            background: 'var(--surface-card)',
                            fontSize: '10.5px', fontWeight: '600', color: 'var(--text-muted)',
                            textTransform: 'uppercase', letterSpacing: '0.07em',
                        }}>
                            <span>Invoice #</span>
                            <span>Project / Milestone</span>
                            <span>{user.role === 'FREELANCER' ? 'Client' : 'Freelancer'}</span>
                            <span>Amount</span>
                            <span>Date</span>
                            <span style={{ textAlign: 'right' }}>PDF</span>
                        </div>

                        {invoices.map((invoice) => (
                            <div
                                key={invoice.id}
                                style={{
                                    display: 'grid', gridTemplateColumns: '1.5fr 2fr 1.5fr 1fr 1fr 100px',
                                    gap: '16px', padding: '14px 18px', alignItems: 'center',
                                    background: 'var(--surface-card)',
                                }}
                            >
                                <div>
                                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '3px' }}>
                                        {invoice.invoiceNumber}
                                    </div>
                                    <span className="badge badge-completed" style={{ fontSize: '10px' }}>PAID</span>
                                </div>

                                <div>
                                    <div style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)', marginBottom: '2px' }}>
                                        {invoice.project.title}
                                    </div>
                                    <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{invoice.milestone.title}</div>
                                </div>

                                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                                    {user.role === 'FREELANCER' ? invoice.client.name : invoice.freelancer.name}
                                </div>

                                <div>
                                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: '600', color: 'var(--accent-gold)' }}>
                                        ₹{(user.role === 'FREELANCER' ? invoice.netAmount : invoice.amount).toLocaleString('en-IN')}
                                    </div>
                                    {user.role === 'FREELANCER' && (
                                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                                            after {((invoice.platformFee / invoice.amount) * 100).toFixed(0)}% fee
                                        </div>
                                    )}
                                </div>

                                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                    {new Date(invoice.issuedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </div>

                                <div style={{ textAlign: 'right' }}>
                                    <button
                                        className="btn-secondary btn-sm"
                                        onClick={() => downloadInvoice(invoice)}
                                        disabled={downloading === invoice.id}
                                        style={{ fontSize: '12px' }}
                                    >
                                        {downloading === invoice.id ? 'Generating…' : 'Download'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* GST reminder */}
                {user.role === 'FREELANCER' && invoices.length > 0 && (
                    <div className="info-box" style={{ marginTop: '20px' }}>
                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.7', margin: 0 }}>
                            <strong style={{ color: 'var(--text-primary)' }}>GST Compliance:</strong> If your annual freelance income exceeds ₹20 lakhs, you are required to register for GST. MilePay invoices are for payment records only. Consult a CA for GST registration.
                        </p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
