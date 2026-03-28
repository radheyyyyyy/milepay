import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET dispute with messages
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const auth = getUserFromRequest(request);
        if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const dispute = await prisma.dispute.findUnique({
            where: { id: params.id },
            include: {
                raiser: { select: { id: true, name: true, role: true } },
                milestone: {
                    include: {
                        project: {
                            include: {
                                client: { select: { id: true, name: true, role: true } },
                                freelancer: { select: { id: true, name: true, role: true } },
                            },
                        },
                    },
                },
                messages: {
                    include: { sender: { select: { id: true, name: true, role: true } } },
                    orderBy: { createdAt: 'asc' },
                },
            },
        });

        if (!dispute) return NextResponse.json({ error: 'Dispute not found' }, { status: 404 });

        const project = dispute.milestone.project;
        const isParticipant = project.client.id === auth.userId || project.freelancer?.id === auth.userId;
        if (!isParticipant) return NextResponse.json({ error: 'Access denied' }, { status: 403 });

        return NextResponse.json(dispute);
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}

// POST — send a message, resolve, cancel, or escalate
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const auth = getUserFromRequest(request);
        if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const dispute = await prisma.dispute.findUnique({
            where: { id: params.id },
            include: {
                milestone: {
                    include: {
                        project: {
                            include: {
                                client: { select: { id: true, name: true } },
                                freelancer: { select: { id: true, name: true } },
                            },
                        },
                    },
                },
            },
        });

        if (!dispute) return NextResponse.json({ error: 'Dispute not found' }, { status: 404 });

        const project = dispute.milestone.project;
        const isClient = project.client.id === auth.userId;
        const isFreelancer = project.freelancer?.id === auth.userId;
        if (!isClient && !isFreelancer) return NextResponse.json({ error: 'Access denied' }, { status: 403 });

        const { type, message } = await request.json();

        // Send a chat message
        if (type === 'MESSAGE') {
            if (!message?.trim()) return NextResponse.json({ error: 'Message is empty' }, { status: 400 });
            const msg = await prisma.disputeMessage.create({
                data: { disputeId: params.id, senderId: auth.userId, message },
                include: { sender: { select: { id: true, name: true, role: true } } },
            });
            return NextResponse.json(msg);
        }

        // Client approves — releases payment
        if (type === 'RESOLVE_APPROVE') {
            if (!isClient) return NextResponse.json({ error: 'Only client can approve' }, { status: 403 });

            await prisma.$transaction([
                prisma.dispute.update({
                    where: { id: params.id },
                    data: { status: 'RESOLVED', resolution: 'APPROVED', resolvedAt: new Date() },
                }),
                prisma.milestone.update({
                    where: { id: dispute.milestoneId },
                    data: { status: 'APPROVED' },
                }),
                prisma.transaction.create({
                    data: {
                        milestoneId: dispute.milestoneId,
                        amount: dispute.milestone.amount,
                        status: 'PENDING', // trigger actual transfer separately
                    },
                }),
            ]);

            return NextResponse.json({ success: true, resolution: 'APPROVED' });
        }

        // Either party cancels the milestone
        if (type === 'RESOLVE_CANCEL') {
            await prisma.$transaction([
                prisma.dispute.update({
                    where: { id: params.id },
                    data: { status: 'RESOLVED', resolution: 'CANCELLED', resolvedAt: new Date() },
                }),
                prisma.milestone.update({
                    where: { id: dispute.milestoneId },
                    data: { status: 'CANCELLED' },
                }),
            ]);

            return NextResponse.json({ success: true, resolution: 'CANCELLED' });
        }

        // Escalate to MilePay admin as last resort
        if (type === 'ESCALATE') {
            await prisma.dispute.update({
                where: { id: params.id },
                data: { status: 'ESCALATED' },
            });
            return NextResponse.json({ success: true });
        }

        return NextResponse.json({ error: 'Invalid action type' }, { status: 400 });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}