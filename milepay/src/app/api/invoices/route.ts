import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
    try {
        const auth = getUserFromRequest(request);
        if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const invoices = await prisma.invoice.findMany({
            where: auth.role === 'CLIENT'
                ? { clientId: auth.userId }
                : { freelancerId: auth.userId },
            include: {
                project: { select: { title: true } },
                milestone: { select: { title: true } },
                client: { select: { name: true } },
                freelancer: { select: { name: true } },
            },
            orderBy: { issuedAt: 'desc' },
        });

        return NextResponse.json(invoices);
    } catch (error) {
        console.error('Invoices list error:', error);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}