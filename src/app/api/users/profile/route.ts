import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const auth = getUserFromRequest(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: auth.userId },
    select: { id: true, name: true, email: true, role: true, bio: true, portfolioLink: true, upiId: true, bankAccountName: true, bankAccountNumber: true, bankIfsc: true, razorpayLinkedAccount: true },
  });

  return NextResponse.json(user);
}

export async function PUT(request: NextRequest) {
  const auth = getUserFromRequest(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { name, bio, portfolioLink, upiId, bankAccountName, bankAccountNumber, bankIfsc } = body;

  const user = await prisma.user.update({
    where: { id: auth.userId },
    data: { name, bio, portfolioLink, upiId, bankAccountName, bankAccountNumber, bankIfsc },
    select: { id: true, name: true, email: true, role: true, bio: true, portfolioLink: true, upiId: true },
  });

  return NextResponse.json(user);
}
