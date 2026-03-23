'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/store';
import Navbar from '@/components/layout/Navbar';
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
        <div style={{ minHeight: '100vh' }}>
            <Navbar />
            <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '40px 24px' }}>

                <div className="page-header animate-slide-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                        <h1 className="page-title">Invoices</h1>
                        <p className="page-subtitle">
                            {user.role === 'FREELANCER'
                                ? 'Download GST-ready invoices for all your completed milestones.'
                                : 'View and download invoices for all approved milestone payments.'}
                        </p>
                    </div>
                    {invoices.length > 0 && (
                        <div className="card" style={{ padding: '16px 20px', textAlign: 'right' }}>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>
                                {user.role === 'FREELANCER' ? 'Total Earned' : 'Total Paid'}
                            </div>
                            <div className="amount-display" style={{ fontSize: '1.4rem' }}>
                                ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px' }}>
                                across {invoices.length} invoice{invoices.length !== 1 ? 's' : ''}
                            </div>
                        </div>
                    )}
                </div>

                {loading ? (
                    <div style={{ display: 'grid', gap: '12px' }}>
                        {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: '80px', borderRadius: '12px' }} />)}
                    </div>
                ) : invoices.length === 0 ? (
                    <div className="card" style={{ padding: '60px', textAlign: 'center' }}>
                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🧾</div>
                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', marginBottom: '10px' }}>No invoices yet</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                            Invoices are generated automatically when milestones are approved.
                        </p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {/* Table header */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 2fr 1.5fr 1fr 1fr 1fr', gap: '16px', padding: '10px 20px', fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                            <span>Invoice #</span>
                            <span>Project / Milestone</span>
                            <span>{user.role === 'FREELANCER' ? 'Client' : 'Freelancer'}</span>
                            <span>Amount</span>
                            <span>Date</span>
                            <span style={{ textAlign: 'right' }}>Action</span>
                        </div>

                        {invoices.map((invoice, i) => (
                            <div
                                key={invoice.id}
                                className="card animate-slide-up"
                                style={{ padding: '16px 20px', animationDelay: `${i * 40}ms` }}
                            >
                                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 2fr 1.5fr 1fr 1fr 1fr', gap: '16px', alignItems: 'center' }}>
                                    {/* Invoice number */}
                                    <div>
                                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)' }}>
                                            {invoice.invoiceNumber}
                                        </div>
                                        <span className="badge badge-approved" style={{ marginTop: '4px', fontSize: '10px' }}>PAID</span>
                                    </div>

                                    {/* Project/milestone */}
                                    <div>
                                        <div style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)', marginBottom: '2px' }}>
                                            {invoice.project.title}
                                        </div>
                                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{invoice.milestone.title}</div>
                                    </div>

                                    {/* Party name */}
                                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                                        {user.role === 'FREELANCER' ? invoice.client.name : invoice.freelancer.name}
                                    </div>

                                    {/* Amount */}
                                    <div>
                                        <div className="amount-display" style={{ fontSize: '1rem' }}>
                                            ₹{(user.role === 'FREELANCER' ? invoice.netAmount : invoice.amount).toLocaleString('en-IN')}
                                        </div>
                                        {user.role === 'FREELANCER' && (
                                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                                                After {((invoice.platformFee / invoice.amount) * 100).toFixed(0)}% fee
                                            </div>
                                        )}
                                    </div>

                                    {/* Date */}
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                        {new Date(invoice.issuedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </div>

                                    {/* Download */}
                                    <div style={{ textAlign: 'right' }}>
                                        <button
                                            className="btn-secondary btn-sm"
                                            onClick={() => downloadInvoice(invoice)}
                                            disabled={downloading === invoice.id}
                                            style={{ fontSize: '12px' }}
                                        >
                                            {downloading === invoice.id ? '⏳ Generating…' : '⬇️ Download PDF'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* GST reminder for freelancers */}
                {user.role === 'FREELANCER' && invoices.length > 0 && (
                    <div className="card" style={{ marginTop: '24px', padding: '18px 20px', background: 'rgba(251,191,36,0.03)', border: '1px solid rgba(251,191,36,0.12)' }}>
                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
                            <strong style={{ color: '#fcd34d' }}>📋 GST Compliance:</strong> If your annual freelance income exceeds ₹20 lakhs, you are required to register for GST and raise GST-compliant invoices. MilePay invoices are for payment records only. Consult a CA for GST registration.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}