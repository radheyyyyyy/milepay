'use client';

export type Theme = 'dark' | 'light';

export function getTheme(): Theme {
    if (typeof window === 'undefined') return 'dark';
    return (localStorage.getItem('milepay-theme') as Theme) || 'dark';
}

export function setTheme(theme: Theme) {
    localStorage.setItem('milepay-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
}

export function initTheme() {
    const theme = getTheme();
    document.documentElement.setAttribute('data-theme', theme);
    return theme;
}