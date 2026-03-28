import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {sendMilestoneSubmittedEmail} from "@/lib/resend";
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = getUserFromRequest(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (auth.role !== 'FREELANCER') return NextResponse.json({ error: 'Only freelancers can submit work' }, { status: 403 });

  const milestone = await prisma.milestone.findUnique({
    where: { id: params.id },
    include: { project: true },
  });

  if (!milestone) return NextResponse.json({ error: 'Milestone not found' }, { status: 404 });
  if (milestone.project.freelancerId !== auth.userId) return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  if (milestone.status !== 'PENDING') return NextResponse.json({ error: 'Milestone cannot be submitted in current state' }, { status: 400 });

  const { note, fileUrl } = await request.json();
  if (!note) return NextResponse.json({ error: 'Note is required' }, { status: 400 });

  await prisma.submission.create({
    data: { milestoneId: params.id, note, fileUrl },
  });

  const updated = await prisma.milestone.update({
    where: { id: params.id },
    data: { status: 'SUBMITTED' },
    include: { submissions: true },
  });
  const project = await prisma.project.findUnique({
    where: { id: milestone.projectId },
    include: { client: true, freelancer: true },
  });
  if (project?.client) {
    sendMilestoneSubmittedEmail(
        project.client.email,
        project.client.name,
        project.freelancer?.name ?? auth.email,
        project.title,
        milestone.title,
        milestone.projectId
    ).catch(console.error);
  }
  return NextResponse.json(updated);
}
