import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendWelcomeEmail } from '@/lib/resend';

export async function GET(request: NextRequest) {
    try {
        const token = request.nextUrl.searchParams.get('token');
        if (!token) {
            return NextResponse.redirect(new URL('/verify-email?error=missing_token', request.url));
        }

        const user = await prisma.user.findFirst({
            where: {
                verifyToken: token,
                emailVerified: false,
                verifyTokenExpiry: { gt: new Date() },
            },
        });
        if (!user) {
            return NextResponse.redirect(new URL('/verify-email?error=invalid_or_expired', request.url));
        }

        await prisma.user.update({
            where: { id: user.id },
            data: {
                emailVerified: true,
                verifyToken: null,
                verifyTokenExpiry: null,
            },
        });

        // Send welcome email
        sendWelcomeEmail(user.email, user.name, user.role).catch(console.error);

        return NextResponse.redirect(new URL('/verify-email?success=true', request.url));
    } catch (error) {
        console.error('Email verification error:', error);
        return NextResponse.redirect(new URL('/verify-email?error=server_error', request.url));
    }
}