import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {sendDisputeRaisedEmail} from "@/lib/resend";
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = getUserFromRequest(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const milestone = await prisma.milestone.findUnique({
    where: { id: params.id },
    include: { project: { include: { client: true, freelancer: true } } },
  });

  if (!milestone) return NextResponse.json({ error: 'Milestone not found' }, { status: 404 });

  const isParticipant =
    milestone.project.clientId === auth.userId ||
    milestone.project.freelancerId === auth.userId;

  if (!isParticipant) return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  if (!['SUBMITTED', 'PENDING'].includes(milestone.status)) {
    return NextResponse.json({ error: 'Milestone cannot be disputed in current state' }, { status: 400 });
  }

  const { reason, evidenceUrl } = await request.json();
  if (!reason) return NextResponse.json({ error: 'Reason is required' }, { status: 400 });

  const existingDispute = await prisma.dispute.findUnique({ where: { milestoneId: params.id } });
  if (existingDispute) return NextResponse.json({ error: 'Dispute already raised for this milestone' }, { status: 409 });

  await prisma.$transaction([
    prisma.milestone.update({ where: { id: params.id }, data: { status: 'DISPUTED' } }),
    prisma.dispute.create({
      data: { milestoneId: params.id, raisedBy: auth.userId, reason, evidenceUrl },
    }),
  ]);

  // Notify the other party
  const isRaisedByClient = milestone.project.clientId === auth.userId;
  const raiser = isRaisedByClient ? milestone.project.client : milestone.project.freelancer;
  const otherParty = isRaisedByClient ? milestone.project.freelancer : milestone.project.client;
  if (otherParty && raiser) {
    sendDisputeRaisedEmail(
      otherParty.email,
      otherParty.name,
      raiser.name,
      milestone.project.title,
      milestone.title,
      reason,
      milestone.projectId,
      params.id
    ).catch(console.error);
  }

  const updated = await prisma.milestone.findUnique({
    where: { id: params.id },
    include: { dispute: true, submissions: true },
  });

  return NextResponse.json(updated);
}
