import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createEscrowOrder } from '@/lib/razorpay';

export async function POST(request: NextRequest) {
  const auth = getUserFromRequest(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (auth.role !== 'CLIENT') return NextResponse.json({ error: 'Only clients can fund escrow' }, { status: 403 });

  const { projectId } = await request.json();

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { payment: true },
  });

  if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  if (project.clientId !== auth.userId) return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  if (project.payment?.escrowStatus === 'FUNDED') return NextResponse.json({ error: 'Project already funded' }, { status: 400 });

  // Create Razorpay order
  const order = await createEscrowOrder(project.budget, projectId);

  // Create or update payment record
  const payment = await prisma.payment.upsert({
    where: { projectId },
    create: {
      projectId,
      totalAmount: project.budget,
      escrowStatus: 'PENDING',
      razorpayOrderId: order.id,
    },
    update: { razorpayOrderId: order.id, escrowStatus: 'PENDING' },
  });

  return NextResponse.json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    payment,
  });
}

// Called by Razorpay webhook or client after payment success
export async function PATCH(request: NextRequest) {
  const auth = getUserFromRequest(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { projectId, razorpayPaymentId, razorpayOrderId, razorpaySignature } = await request.json();

  // In production, verify signature here:
  // const body = razorpayOrderId + '|' + razorpayPaymentId;
  // const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!).update(body).digest('hex');
  // if (expectedSignature !== razorpaySignature) return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });

  const payment = await prisma.payment.update({
    where: { projectId },
    data: {
      escrowStatus: 'FUNDED',
      razorpayPaymentId,
      razorpayOrderId,
    },
  });

  // Activate the project
  await prisma.project.update({ where: { id: projectId }, data: { status: 'ACTIVE' } });

  return NextResponse.json(payment);
}
