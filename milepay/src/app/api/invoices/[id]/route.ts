import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { PLATFORM_FEE_PERCENT } from '@/lib/invoice';
import PDFDocument from 'pdfkit';

function formatCurrency(amount: number): string {
    return 'Rs. ' + amount.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

function formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'long', year: 'numeric',
    });
}

async function buildInvoicePDF(invoice: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({
            size: 'A4',
            margin: 50,
            info: {
                Title: `Invoice ${invoice.invoiceNumber}`,
                Author: 'MilePay',
                Subject: `Invoice for ${invoice.project.title}`,
            },
        });

        const buffers: Buffer[] = [];
        doc.on('data', (chunk: Buffer) => buffers.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', reject);

        const pageWidth = doc.page.width;
        const margin = 50;
        const contentWidth = pageWidth - margin * 2;

        // ── HEADER ──────────────────────────────────────────────
        // Brand name
        doc.fontSize(24).font('Helvetica-Bold').fillColor('#1e40af').text('MilePay', margin, 50);
        doc.fontSize(9).font('Helvetica').fillColor('#6b7280').text('Freelancer Milestone Escrow Platform', margin, 78);
        doc.text('milepay.in', margin, 90);

        // Invoice title + number (right side)
        doc.fontSize(20).font('Helvetica-Bold').fillColor('#111827').text('INVOICE', 0, 50, { align: 'right' });
        doc.fontSize(11).font('Helvetica').fillColor('#6b7280').text(invoice.invoiceNumber, 0, 76, { align: 'right' });
        doc.fontSize(9).text(`Issued: ${formatDate(invoice.issuedAt)}`, 0, 92, { align: 'right' });

        // Status badge background
        doc.roundedRect(pageWidth - margin - 110, 108, 110, 18, 4)
            .fill('#dcfce7');
        doc.fontSize(8).font('Helvetica-Bold').fillColor('#166534')
            .text('MILESTONE APPROVED', pageWidth - margin - 106, 113);

        // Divider
        doc.moveTo(margin, 138).lineTo(pageWidth - margin, 138)
            .strokeColor('#e5e7eb').lineWidth(1).stroke();

        // ── PARTIES ──────────────────────────────────────────────
        const partiesY = 155;

        // From
        doc.fontSize(8).font('Helvetica-Bold').fillColor('#9ca3af')
            .text('BILL FROM (FREELANCER)', margin, partiesY);
        doc.fontSize(12).font('Helvetica-Bold').fillColor('#111827')
            .text(invoice.freelancer.name, margin, partiesY + 14);
        doc.fontSize(9).font('Helvetica').fillColor('#6b7280')
            .text(invoice.freelancer.email, margin, partiesY + 30);
        if (invoice.freelancer.upiId) {
            doc.text(`UPI: ${invoice.freelancer.upiId}`, margin, partiesY + 44);
        }
        if (invoice.freelancer.bankAccountName) {
            doc.text(`Bank: ${invoice.freelancer.bankAccountName}`, margin, partiesY + 57);
        }

        // To
        const toX = margin + contentWidth / 2;
        doc.fontSize(8).font('Helvetica-Bold').fillColor('#9ca3af')
            .text('BILL TO (CLIENT)', toX, partiesY);
        doc.fontSize(12).font('Helvetica-Bold').fillColor('#111827')
            .text(invoice.client.name, toX, partiesY + 14);
        doc.fontSize(9).font('Helvetica').fillColor('#6b7280')
            .text(invoice.client.email, toX, partiesY + 30);

        // ── PROJECT ──────────────────────────────────────────────
        const projectY = 250;
        doc.fontSize(8).font('Helvetica-Bold').fillColor('#9ca3af')
            .text('PROJECT', margin, projectY);

        // Project box
        doc.roundedRect(margin, projectY + 10, contentWidth, 48, 4)
            .fill('#f9fafb');
        doc.moveTo(margin, projectY + 10).lineTo(margin, projectY + 58)
            .strokeColor('#3b82f6').lineWidth(3).stroke();
        doc.fontSize(12).font('Helvetica-Bold').fillColor('#111827')
            .text(invoice.project.title, margin + 12, projectY + 16);
        doc.fontSize(9).font('Helvetica').fillColor('#6b7280')
            .text(invoice.project.description, margin + 12, projectY + 31, {
                width: contentWidth - 20,
                lineGap: 2,
            });

        // ── SERVICES TABLE ────────────────────────────────────────
        const tableY = 322;
        doc.fontSize(8).font('Helvetica-Bold').fillColor('#9ca3af')
            .text('SERVICES RENDERED', margin, tableY);

        // Table header
        const tableTop = tableY + 12;
        doc.roundedRect(margin, tableTop, contentWidth, 24, 3).fill('#f3f4f6');
        doc.fontSize(9).font('Helvetica-Bold').fillColor('#374151');
        doc.text('DESCRIPTION', margin + 10, tableTop + 8);
        doc.text('COMPLETED BY', margin + contentWidth * 0.6, tableTop + 8);
        doc.text('AMOUNT', margin + contentWidth - 60, tableTop + 8);

        // Table row
        const rowTop = tableTop + 24;
        doc.roundedRect(margin, rowTop, contentWidth, 44, 3)
            .fill('#ffffff').stroke('#f3f4f6');
        doc.fontSize(10).font('Helvetica-Bold').fillColor('#374151')
            .text(invoice.milestone.title, margin + 10, rowTop + 8);
        doc.fontSize(9).font('Helvetica').fillColor('#6b7280')
            .text(invoice.milestone.description, margin + 10, rowTop + 22, {
                width: contentWidth * 0.55,
                lineGap: 1,
            });
        doc.fontSize(10).font('Helvetica').fillColor('#374151')
            .text(formatDate(invoice.milestone.dueDate), margin + contentWidth * 0.6, rowTop + 14);
        doc.fontSize(11).font('Helvetica-Bold').fillColor('#111827')
            .text(formatCurrency(invoice.amount), margin + contentWidth - 80, rowTop + 14);

        // ── TOTALS ────────────────────────────────────────────────
        const totalsX = margin + contentWidth * 0.62;
        const totalsWidth = contentWidth * 0.38;
        let totalsY = rowTop + 60;

        // Subtotal row
        doc.fontSize(10).font('Helvetica').fillColor('#6b7280')
            .text('Subtotal', totalsX, totalsY);
        doc.text(formatCurrency(invoice.amount), totalsX, totalsY, { align: 'right', width: totalsWidth });

        totalsY += 18;
        // Platform fee row
        doc.text(`Platform Fee (${PLATFORM_FEE_PERCENT}%)`, totalsX, totalsY);
        doc.fillColor('#e11d48')
            .text(`- ${formatCurrency(invoice.platformFee)}`, totalsX, totalsY, { align: 'right', width: totalsWidth });

        totalsY += 6;
        // Divider
        doc.moveTo(totalsX, totalsY + 6).lineTo(totalsX + totalsWidth, totalsY + 6)
            .strokeColor('#d1d5db').lineWidth(0.5).stroke();

        totalsY += 16;
        // Net payout
        doc.roundedRect(totalsX - 8, totalsY - 4, totalsWidth + 8, 28, 4).fill('#eff6ff');
        doc.fontSize(12).font('Helvetica-Bold').fillColor('#1e40af')
            .text('Net Payout', totalsX, totalsY + 4);
        doc.fontSize(14).font('Helvetica-Bold').fillColor('#1e40af')
            .text(formatCurrency(invoice.netAmount), totalsX, totalsY + 4, { align: 'right', width: totalsWidth });

        // ── PAYMENT INFO ──────────────────────────────────────────
        const paymentY = totalsY + 50;
        doc.roundedRect(margin, paymentY, contentWidth, 70, 6).fill('#eff6ff');

        doc.fontSize(10).font('Helvetica-Bold').fillColor('#1e40af')
            .text('Payment Information', margin + 14, paymentY + 10);

        const payRows = [
            ['Payment Method', invoice.freelancer.upiId ? `UPI — ${invoice.freelancer.upiId}` : 'Bank Transfer (IMPS/NEFT)'],
            ['Processed via', 'Razorpay (Automatic on Approval)'],
            ['Reference', invoice.invoiceNumber],
        ];

        payRows.forEach(([label, value], i) => {
            const y = paymentY + 26 + i * 14;
            doc.fontSize(9).font('Helvetica').fillColor('#6b7280').text(label, margin + 14, y);
            doc.font('Helvetica-Bold').fillColor('#1f2937').text(value, margin + 120, y);
        });

        // ── GST NOTICE ────────────────────────────────────────────
        const gstY = paymentY + 84;
        doc.roundedRect(margin, gstY, contentWidth, 44, 4)
            .fill('#fffbeb').stroke('#fde68a');
        doc.fontSize(8).font('Helvetica').fillColor('#92400e')
            .text(
                `GST Notice: This invoice is issued for freelance services through MilePay escrow. If you are GST registered, please raise a GST-compliant invoice separately. MilePay platform fee (${formatCurrency(invoice.platformFee)}) may be subject to 18% GST.`,
                margin + 10, gstY + 8,
                { width: contentWidth - 20, lineGap: 2 }
            );

        // ── FOOTER ────────────────────────────────────────────────
        const footerY = gstY + 60;
        doc.moveTo(margin, footerY).lineTo(pageWidth - margin, footerY)
            .strokeColor('#e5e7eb').lineWidth(0.5).stroke();

        doc.fontSize(8).font('Helvetica').fillColor('#9ca3af')
            .text(
                'This invoice was automatically generated by MilePay upon milestone approval. For disputes or queries, contact support@milepay.in',
                margin, footerY + 10,
                { width: contentWidth * 0.65, lineGap: 2 }
            );
        doc.text(
            `MilePay · milepay.in\nGenerated ${formatDate(invoice.issuedAt)}`,
            0, footerY + 10,
            { align: 'right', lineGap: 2 }
        );

        doc.end();
    });
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const auth = getUserFromRequest(request);
        if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const invoice = await prisma.invoice.findUnique({
            where: { id: params.id },
            include: {
                milestone: true,
                project: true,
                client: { select: { id: true, name: true, email: true } },
                freelancer: {
                    select: {
                        id: true, name: true, email: true,
                        upiId: true, bankAccountName: true,
                    },
                },
            },
        });

        if (!invoice) return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });

        if (invoice.clientId !== auth.userId && invoice.freelancerId !== auth.userId) {
            return NextResponse.json({ error: 'Access denied' }, { status: 403 });
        }

        const pdfBuffer = await buildInvoicePDF(invoice);

        return new NextResponse(pdfBuffer, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="${invoice.invoiceNumber}.pdf"`,
                'Content-Length': pdfBuffer.length.toString(),
            },
        });
    } catch (error) {
        console.error('Invoice generation error:', error);
        return NextResponse.json({ error: 'Failed to generate invoice' }, { status: 500 });
    }
}