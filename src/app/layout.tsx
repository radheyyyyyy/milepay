import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata: Metadata = {
    title: 'MilePay — Freelancer Milestone Escrow',
    description: 'Secure milestone-based payments for freelancers and clients.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" data-theme="dark">
        <head>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            {/* Prevent flash by reading localStorage before paint */}
            <script
                dangerouslySetInnerHTML={{
                    __html: `
              (function() {
                try {
                  var t = localStorage.getItem('milepay-theme') || 'dark';
                  document.documentElement.setAttribute('data-theme', t);
                } catch(e) {}
              })();
            `,
                }}
            />
        </head>
        <body>
        <div className="bg-blob" style={{ width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(251,191,36,0.04) 0%, transparent 70%)', top: '-200px', right: '-200px', position: 'fixed', borderRadius: '50%', filter: 'blur(100px)', pointerEvents: 'none', zIndex: 0 }} />
        <div className="bg-blob" style={{ width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(60,89,168,0.08) 0%, transparent 70%)', bottom: '-100px', left: '-150px', position: 'fixed', borderRadius: '50%', filter: 'blur(100px)', pointerEvents: 'none', zIndex: 0 }} />
        {children}
        <Toaster
            position="top-right"
            toastOptions={{
                duration: 4000,
                style: {
                    background: 'var(--surface-card)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-default)',
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: '14px',
                    borderRadius: '10px',
                },
                success: { iconTheme: { primary: '#10b981', secondary: 'var(--surface-card)' } },
                error: { iconTheme: { primary: '#f43f5e', secondary: 'var(--surface-card)' } },
            }}
        />
        </body>
        </html>
    );
}