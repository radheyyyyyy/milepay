import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const auth = getUserFromRequest(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const projects = await prisma.project.findMany({
    where: auth.role === 'CLIENT' ? { clientId: auth.userId } : { freelancerId: auth.userId },
    include: {
      client: { select: { id: true, name: true, email: true } },
      freelancer: { select: { id: true, name: true, email: true } },
      milestones: true,
      payment: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(projects);
}

export async function POST(request: NextRequest) {
  const auth = getUserFromRequest(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (auth.role !== 'CLIENT') return NextResponse.json({ error: 'Only clients can create projects' }, { status: 403 });

  const { title, description, budget, freelancerEmail } = await request.json();

  if (!title || !description || !budget) {
    return NextResponse.json({ error: 'Title, description, and budget are required' }, { status: 400 });
  }

  let freelancerId: string | undefined;
  if (freelancerEmail) {
    const freelancer = await prisma.user.findUnique({ where: { email: freelancerEmail } });
    if (!freelancer) return NextResponse.json({ error: 'Freelancer not found with that email' }, { status: 404 });
    if (freelancer.role !== 'FREELANCER') return NextResponse.json({ error: 'That user is not a freelancer' }, { status: 400 });
    freelancerId = freelancer.id;
  }

  const project = await prisma.project.create({
    data: {
      title,
      description,
      budget: parseFloat(budget),
      clientId: auth.userId,
      freelancerId,
      status: 'DRAFT',
    },
    include: {
      client: { select: { id: true, name: true, email: true } },
      freelancer: { select: { id: true, name: true, email: true } },
    },
  });

  return NextResponse.json(project, { status: 201 });
}
