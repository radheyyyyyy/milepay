import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { transferToFreelancer } from '@/lib/razorpay';
import { generateInvoiceForMilestone } from '@/lib/generateInvoice';
import {sendMilestoneApprovedEmail} from "@/lib/resend";
import {calculateFees} from "@/lib/invoice";
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (auth.role !== 'CLIENT') return NextResponse.json({ error: 'Only clients can approve milestones' }, { status: 403 });

    const milestone = await prisma.milestone.findUnique({
      where: { id: params.id },
      include: {
        project: {
          include: {
            payment: true,
            freelancer: true,
            client: true,
          },
        },
      },
    });

    if (!milestone) return NextResponse.json({ error: 'Milestone not found' }, { status: 404 });
    if (milestone.project.clientId !== auth.userId) return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    if (milestone.status !== 'SUBMITTED') return NextResponse.json({ error: 'Milestone must be submitted before approval' }, { status: 400 });

    const payment = milestone.project.payment;
    if (!payment || payment.escrowStatus !== 'FUNDED') {
      return NextResponse.json({ error: 'Project escrow must be funded before releasing milestones' }, { status: 400 });
    }

    let razorpayTransferId: string | undefined;

    // Attempt Razorpay transfer
    const freelancer = milestone.project.freelancer;
    if (freelancer?.razorpayLinkedAccount && payment.razorpayOrderId) {
      try {
        const transfer = await transferToFreelancer(
            freelancer.razorpayLinkedAccount,
            milestone.amount,
            milestone.id,
            payment.razorpayOrderId
        );
        razorpayTransferId = transfer.id;
      } catch (err) {
        console.error('Razorpay transfer failed:', err);
      }
    }

    // Update milestone + create transaction
    const [updatedMilestone] = await prisma.$transaction([
      prisma.milestone.update({
        where: { id: params.id },
        data: { status: 'APPROVED' },
      }),
      prisma.transaction.create({
        data: {
          milestoneId: params.id,
          amount: milestone.amount,
          razorpayTransferId,
          status: razorpayTransferId ? 'SUCCESS' : 'PENDING',
        },
      }),
    ]);

    // Update escrow status
    const allMilestones = await prisma.milestone.findMany({
      where: { projectId: milestone.projectId },
    });
    const allApproved = allMilestones.every(
        m => m.status === 'APPROVED' || m.id === params.id
    );
    await prisma.payment.update({
      where: { projectId: milestone.projectId },
      data: { escrowStatus: allApproved ? 'FULLY_RELEASED' : 'PARTIALLY_RELEASED' },
    });

    if (allApproved) {
      await prisma.project.update({
        where: { id: milestone.projectId },
        data: { status: 'COMPLETED' },
      });
    }

    // ✅ Generate invoice automatically on approval
    let invoice = null;
    try {
      invoice = await generateInvoiceForMilestone(params.id);
    } catch (err) {
      // Don't fail the approval if invoice generation fails
      console.error('Invoice generation failed (non-blocking):', err);
    }
    if (milestone.project.freelancer) {
      const { netAmount } = calculateFees(milestone.amount);
      sendMilestoneApprovedEmail(
          milestone.project.freelancer.email,
          milestone.project.freelancer.name,
          milestone.project.client.name,
          milestone.project.title,
          milestone.title,
          milestone.amount,
          netAmount,
          invoice?.id ?? null,
          milestone.projectId
      ).catch(console.error);
    }
    return NextResponse.json({
      milestone: updatedMilestone,
      transferred: !!razorpayTransferId,
      invoiceId: invoice?.id ?? null,
    });
  } catch (error) {
    console.error('Approve milestone error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}