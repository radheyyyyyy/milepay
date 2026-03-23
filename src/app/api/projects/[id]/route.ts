import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = getUserFromRequest(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: {
      client: { select: { id: true, name: true, email: true } },
      freelancer: { select: { id: true, name: true, email: true, upiId: true, razorpayLinkedAccount: true } },
      milestones: {
        include: {
          submissions: { orderBy: { submittedAt: 'desc' } },
          transaction: true,
          dispute: true,
        },
        orderBy: { dueDate: 'asc' },
      },
      payment: true,
    },
  });

  if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 });

  if (project.clientId !== auth.userId && project.freelancerId !== auth.userId) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  return NextResponse.json(project);
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = getUserFromRequest(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const project = await prisma.project.findUnique({ where: { id: params.id } });
  if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  if (project.clientId !== auth.userId) return NextResponse.json({ error: 'Only client can update project' }, { status: 403 });

  const body = await request.json();

  // Assign freelancer by email
  if (body.freelancerEmail) {
    const freelancer = await prisma.user.findUnique({ where: { email: body.freelancerEmail } });
    if (!freelancer) return NextResponse.json({ error: 'No user found with that email' }, { status: 404 });
    if (freelancer.role !== 'FREELANCER') return NextResponse.json({ error: 'That user is not a freelancer' }, { status: 400 });
    if (freelancer.id === auth.userId) return NextResponse.json({ error: 'You cannot assign yourself' }, { status: 400 });

    const updated = await prisma.project.update({
      where: { id: params.id },
      data: { freelancerId: freelancer.id },
      include: {
        freelancer: { select: { id: true, name: true, email: true } },
      },
    });
    return NextResponse.json(updated);
  }

  // Update status
  const updated = await prisma.project.update({
    where: { id: params.id },
    data: { status: body.status },
  });

  return NextResponse.json(updated);
}