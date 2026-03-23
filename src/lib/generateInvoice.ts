import { prisma } from './prisma';
import { generateInvoiceNumber, calculateFees } from './invoice';

export async function generateInvoiceForMilestone(milestoneId: string) {
    const milestone = await prisma.milestone.findUnique({
        where: { id: milestoneId },
        include: {
            project: {
                include: {
                    client: true,
                    freelancer: true,
                },
            },
        },
    });

    if (!milestone || !milestone.project.freelancerId) return null;

    // Check if invoice already exists
    const existing = await prisma.invoice.findUnique({ where: { milestoneId } });
    if (existing) return existing;

    const { platformFee, netAmount } = calculateFees(milestone.amount);

    const invoice = await prisma.invoice.create({
        data: {
            invoiceNumber: generateInvoiceNumber(),
            milestoneId: milestone.id,
            projectId: milestone.projectId,
            clientId: milestone.project.clientId,
            freelancerId: milestone.project.freelancerId,
            amount: milestone.amount,
            platformFee,
            netAmount,
            status: 'GENERATED',
            issuedAt: new Date(),
            dueAt: new Date(), // already paid via escrow
        },
    });

    return invoice;
}