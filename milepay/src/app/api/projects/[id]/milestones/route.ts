import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = getUserFromRequest(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (auth.role !== 'CLIENT') return NextResponse.json({ error: 'Only clients can add milestones' }, { status: 403 });

  const project = await prisma.project.findUnique({ where: { id: params.id } });
  if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  if (project.clientId !== auth.userId) return NextResponse.json({ error: 'Access denied' }, { status: 403 });

  const { title, description, amount, dueDate } = await request.json();

  if (!title || !description || !amount || !dueDate) {
    return NextResponse.json({ error: 'All milestone fields are required' }, { status: 400 });
  }

  // Validate total milestone amount doesn't exceed budget
  const existingMilestones = await prisma.milestone.findMany({
    where: { projectId: params.id, status: { not: 'CANCELLED' } },
  });
  const totalExisting = existingMilestones.reduce((s, m) => s + m.amount, 0);
  if (totalExisting + parseFloat(amount) > project.budget) {
    return NextResponse.json({
      error: `Total milestone amounts (₹${(totalExisting + parseFloat(amount)).toFixed(0)}) would exceed project budget (₹${project.budget.toFixed(0)})`
    }, { status: 400 });
  }

  const milestone = await prisma.milestone.create({
    data: {
      projectId: params.id,
      title,
      description,
      amount: parseFloat(amount),
      dueDate: new Date(dueDate),
      status: 'PENDING',
    },
  });

  return NextResponse.json(milestone, { status: 201 });
}
