'use client';

import { useState, useEffect } from 'react';
import { getTheme, setTheme, initTheme, Theme } from '@/lib/theme';

export default function ThemeToggle() {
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

    if (!mounted) return <div style={{ width: '40px', height: '40px' }} />;

    const isDark = theme === 'dark';

    return (
        <button
            onClick={toggle}
            title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                border: '1px solid var(--border-default)',
                background: 'var(--surface-glass)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '18px',
                transition: 'all 0.2s ease',
                flexShrink: 0,
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent-gold)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border-default)')}
        >
            {isDark ? '☀️' : '🌙'}
        </button>
    );
}