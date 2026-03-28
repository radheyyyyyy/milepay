'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import ThemeToggle from '@/components/ui/ThemeToggle';
import Logo from '@/components/ui/Logo';

function Icon({ path, size = 15 }: { path: string | string[]; size?: number }) {
    const paths = Array.isArray(path) ? path : [path];
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
            {paths.map((d, i) => <path key={i} d={d} />)}
        </svg>
    );
}

const NAV_ICONS: Record<string, string | string[]> = {
    dashboard: ['M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z', 'M9 22V12h6v10'],
    newProject: 'M12 5v14M5 12h14',
    invoices: ['M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z', 'M14 2v6h6', 'M16 13H8', 'M16 17H8', 'M10 9H8'],
    profile: ['M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2', 'M12 3a4 4 0 100 8 4 4 0 000-8'],
    bank: ['M3 21h18', 'M3 10h18', 'M5 6l7-3 7 3', 'M4 10v11', 'M8 10v11', 'M12 10v11', 'M16 10v11', 'M20 10v11'],
    signOut: ['M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
    const { user, logout } = useAuthStore();
    const pathname = usePathname();
    const isBankSetup = user?.upiId || user?.bankAccountNumber;

    const navLinks = user?.role === 'CLIENT'
        ? [
            { href: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
            { href: '/projects/new', label: 'New Project', icon: 'newProject' },
            { href: '/invoices', label: 'Invoices', icon: 'invoices' },
            { href: '/profile', label: 'Profile', icon: 'profile' },
        ]
        : [
            { href: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
            { href: '/invoices', label: 'Invoices', icon: 'invoices' },
            { href: '/profile', label: 'Profile', icon: 'profile' },
            ...(!isBankSetup ? [{ href: '/onboarding/bank', label: 'Bank Setup', icon: 'bank' }] : []),
        ];

    const isActive = (href: string) => {
        if (href === '/dashboard') return pathname === '/dashboard';
        return pathname.startsWith(href);
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--surface-primary)' }}>
            {/* Sidebar */}
            <aside className="sidebar">
                {/* Logo area */}
                <div style={{ padding: '18px 14px 14px', borderBottom: '1px solid var(--nav-border)', flexShrink: 0 }}>
                    <Logo href="/dashboard" />
                </div>

                {/* Role pill */}
                <div style={{ padding: '10px 14px 6px' }}>
                    <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: '5px',
                        fontSize: '10px', fontWeight: '600', padding: '3px 8px',
                        borderRadius: '20px', letterSpacing: '0.05em', textTransform: 'uppercase',
                        background: user?.role === 'CLIENT' ? 'var(--accent-primary-subtle)' : 'var(--green-subtle)',
                        color: user?.role === 'CLIENT' ? 'var(--accent-primary)' : 'var(--accent-green)',
                        border: `1px solid ${user?.role === 'CLIENT' ? 'var(--accent-primary-border)' : 'var(--green-border)'}`,
                    }}>
                        {user?.role === 'CLIENT' ? 'Client' : 'Freelancer'}
                    </span>
                </div>

                {/* Nav links */}
                <nav style={{ padding: '4px 8px', flex: 1 }}>
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`sidebar-link${isActive(link.href) ? ' active' : ''}`}
                        >
                            <Icon path={NAV_ICONS[link.icon]} size={14} />
                            {link.label}
                            {link.href === '/onboarding/bank' && !isBankSetup && (
                                <span style={{
                                    marginLeft: 'auto', width: '6px', height: '6px',
                                    borderRadius: '50%', background: 'var(--accent-gold)', flexShrink: 0,
                                }} />
                            )}
                        </Link>
                    ))}
                </nav>

                {/* Footer */}
                <div style={{ padding: '8px', borderTop: '1px solid var(--nav-border)', flexShrink: 0 }}>
                    {/* User info */}
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        padding: '8px 10px', marginBottom: '2px',
                    }}>
                        <div style={{
                            width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
                            background: user?.role === 'CLIENT' ? 'var(--accent-primary-subtle)' : 'var(--green-subtle)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '11px', fontWeight: '700',
                            color: user?.role === 'CLIENT' ? 'var(--accent-primary)' : 'var(--accent-green)',
                            border: `1px solid ${user?.role === 'CLIENT' ? 'var(--accent-primary-border)' : 'var(--green-border)'}`,
                        }}>
                            {user?.name.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {user?.name.split(' ')[0]}
                            </div>
                            <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {user?.email}
                            </div>
                        </div>
                        <ThemeToggle compact />
                    </div>

                    <button onClick={logout} className="sidebar-link" style={{ color: 'var(--text-muted)', fontSize: '12.5px' }}>
                        <Icon path={NAV_ICONS.signOut} size={13} />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <main className="app-main">
                {children}
            </main>
        </div>
    );
}
