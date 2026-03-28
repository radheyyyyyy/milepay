'use client';

import Link from 'next/link';

interface LogoProps {
    size?:     'sm' | 'md' | 'lg';
    href?:     string;
    iconOnly?: boolean;
}

const config = {
    sm: { box: 26,  r: 7,  text: '0.8125rem', gap: 8  },
    md: { box: 30,  r: 8,  text: '0.9375rem', gap: 9  },
    lg: { box: 38,  r: 10, text: '1.125rem',  gap: 11 },
};

/**
 * LogoMark
 *
 * Squircle container (deep indigo gradient) with an asymmetric M-path whose
 * right peak is higher than the left — reading left-to-right as an ascending
 * milestone curve.  Two filled circles accent the peaks (start & end nodes).
 */
function LogoMark({ box, r }: { box: number; r: number }) {
    return (
        <div style={{
            width:        box,
            height:       box,
            borderRadius: r,
            flexShrink:   0,
            background:   'linear-gradient(145deg, #312e81 0%, #4338ca 45%, #4f46e5 100%)',
            boxShadow:    '0 2px 12px rgba(67,56,202,0.50), inset 0 1px 0 rgba(255,255,255,0.14)',
            display:      'flex',
            alignItems:   'center',
            justifyContent: 'center',
        }}>
            {/*
             * ViewBox 20 × 20.
             * Ascending M path:
             *   (3,16) → up → (3,8)        left peak
             *   (3,8)  → diagonal → (10,13) valley
             *   (10,13)→ diagonal → (17,4)  right peak  ← higher = ascending
             *   (17,4) → down → (17,16)    close right wall
             *
             * Stroke + two peak nodes give the milestone-graph reading.
             */}
            <svg
                width={box * 0.62}
                height={box * 0.62}
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
            >
                {/* Main ascending M path */}
                <path
                    d="M3,16 L3,8 L10,13 L17,4 L17,16"
                    stroke="rgba(255,255,255,0.92)"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

                {/* Left peak node — start milestone */}
                <circle cx="3"  cy="8"  r="1.6" fill="rgba(255,255,255,0.70)" />

                {/* Right peak node — final "paid" milestone, slightly larger */}
                <circle cx="17" cy="4"  r="2.0" fill="white" />
            </svg>
        </div>
    );
}

export default function Logo({ size = 'md', href = '/', iconOnly = false }: LogoProps) {
    const c = config[size];

    const inner = (
        <span style={{
            display:     'inline-flex',
            alignItems:  'center',
            gap:          c.gap,
            userSelect:  'none',
        }}>
            <LogoMark box={c.box} r={c.r} />

            {!iconOnly && (
                <span style={{
                    fontSize:      c.text,
                    fontWeight:    '700',
                    letterSpacing: '-0.035em',
                    lineHeight:    1,
                    color:         'var(--text-primary)',
                }}>
                    mile
                    <span style={{
                        color:      'var(--accent-primary)',
                        fontWeight: '800',
                    }}>
                        pay
                    </span>
                </span>
            )}
        </span>
    );

    if (!href) return inner;

    return (
        <Link href={href} style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
            {inner}
        </Link>
    );
}
