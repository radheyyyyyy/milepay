'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import ThemeToggle from "@/components/ui/ThemeToggle";
export default function Navbar() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
    const isBankSetup = user?.upiId || user?.bankAccountNumber;

    const navLinks = user?.role === 'CLIENT'
        ? [
            { href: '/dashboard', label: 'Dashboard' },
            { href: '/projects/new', label: 'New Project' },
            { href: '/invoices', label: 'Invoices' },
            { href: '/profile', label: 'Profile' },
        ]
        : [
            { href: '/dashboard', label: 'Dashboard' },
            { href: '/invoices', label: 'Invoices' },
            { href: '/profile', label: 'Profile' },
            ...(!isBankSetup ? [{ href: '/onboarding/bank', label: '⚠️ Bank Setup' }] : []),
        ];
  return (
    <nav
        style={{
            background: 'var(--nav-bg)',   // ← was hardcoded rgba
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderBottom: '1px solid var(--border-subtle)',
            position: 'sticky',
            top: 0,
            zIndex: 100,
        }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 24px',
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Logo */}
        <Link href="/dashboard" style={{ textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                fontWeight: 'bold',
                color: '#0a1020',
              }}
            >
              M
            </div>
            <span className="logo-text">MilePay</span>
          </div>
        </Link>

        {/* Nav Links */}
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  padding: '6px 14px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  fontSize: '14px',
                  fontWeight: '500',
                  color: pathname === link.href ? '#fbbf24' : 'var(--text-secondary)',
                  background: pathname === link.href ? 'rgba(251,191,36,0.08)' : 'transparent',
                  transition: 'all 0.15s ease',
                }}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <ThemeToggle/>
          {user ? (
            <>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '6px 12px',
                  background: 'rgba(255,255,255,0.04)',
                  borderRadius: '8px',
                  border: '1px solid rgba(170,185,221,0.1)',
                }}
              >
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: `linear-gradient(135deg, ${user.role === 'CLIENT' ? '#3a5aa8, #1e2f5e' : '#059669, #065f46'})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: 'white',
                  }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)' }}>
                    {user.name.split(' ')[0]}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    {user.role}
                  </div>
                </div>
              </div>
              <button
                onClick={logout}
                className="btn-secondary btn-sm"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-secondary btn-sm">
                Sign In
              </Link>
              <Link href="/register" className="btn-primary btn-sm">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
