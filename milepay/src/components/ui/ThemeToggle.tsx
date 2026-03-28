'use client';

import { useState, useEffect } from 'react';
import { getTheme, setTheme, initTheme, Theme } from '@/lib/theme';

export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
    const [theme, setThemeState] = useState<Theme>('dark');
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const t = initTheme();
        setThemeState(t);
        setMounted(true);
    }, []);

    const toggle = () => {
        const next: Theme = theme === 'dark' ? 'light' : 'dark';
        setTheme(next);
        setThemeState(next);
    };

    const size = compact ? 28 : 34;
    if (!mounted) return <div style={{ width: size, height: size }} />;

    const isDark = theme === 'dark';

    return (
        <button
            onClick={toggle}
            title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            style={{
                width: size,
                height: size,
                borderRadius: compact ? '50%' : '7px',
                border: '1px solid var(--border-default)',
                background: 'transparent',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                transition: 'border-color 0.15s ease, background 0.15s ease',
                color: 'var(--text-muted)',
            }}
        >
            {isDark ? (
                <svg width={compact ? 13 : 15} height={compact ? 13 : 15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="5" />
                    <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                </svg>
            ) : (
                <svg width={compact ? 13 : 15} height={compact ? 13 : 15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
                </svg>
            )}
        </button>
    );
}
