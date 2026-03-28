'use client';

import Link from 'next/link';
import ThemeToggle from '@/components/ui/ThemeToggle';
import Logo from '@/components/ui/Logo';

// Used only on the landing page — authenticated pages use AppLayout (sidebar)
export default function Navbar() {
    return (
        <nav style={{
            position: 'sticky', top: 0, zIndex: 100,
            background: 'var(--nav-bg)',
            borderBottom: '1px solid var(--nav-border)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
        }}>
            <div style={{
                maxWidth: '1200px', margin: '0 auto', padding: '0 28px',
                height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
                <Logo />
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <ThemeToggle />
                    <Link href="/login" className="btn-secondary btn-sm">Sign In</Link>
                    <Link href="/register" className="btn-primary btn-sm">Get Started</Link>
                </div>
            </div>
        </nav>
    );
}
