import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata: Metadata = {
    title: 'MilePay — Milestone Escrow for Freelancers',
    description: 'Secure milestone-based payments for freelancers and clients.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" data-theme="dark">
        <head>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            <script
                dangerouslySetInnerHTML={{
                    __html: `(function(){try{var t=localStorage.getItem('milepay-theme')||'dark';document.documentElement.setAttribute('data-theme',t)}catch(e){}})();`,
                }}
            />
        </head>
        <body>
        {children}
        <Toaster
            position="top-right"
            toastOptions={{
                duration: 4000,
                style: {
                    background: 'var(--surface-card)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-default)',
                    fontFamily: 'var(--font-body)',
                    fontSize: '13.5px',
                    borderRadius: '10px',
                    padding: '12px 16px',
                },
                success: { iconTheme: { primary: 'var(--accent-green)', secondary: 'var(--surface-card)' } },
                error: { iconTheme: { primary: 'var(--accent-red)', secondary: 'var(--surface-card)' } },
            }}
        />
        </body>
        </html>
    );
}
