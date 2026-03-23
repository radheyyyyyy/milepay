import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createLinkedAccount, addBankAccount } from '@/lib/razorpay';

export async function POST(request: NextRequest) {
  const auth = getUserFromRequest(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (auth.role !== 'FREELANCER') return NextResponse.json({ error: 'Only freelancers need bank onboarding' }, { status: 403 });

  const { accountNumber, ifsc, accountName, pan, upiId, city, state, postal_code } = await request.json();

  try {
    // Create Razorpay linked account for KYC
    let razorpayLinkedAccount: string | undefined;

    try {
      const user = await prisma.user.findUnique({ where: { id: auth.userId } });
      const linkedAccount = await createLinkedAccount({
        name: user!.name,
        email: user!.email,
        profile: {
          category: 'individual',
          subcategory: 'freelancer',
          addresses: {
            registered: {
              street1: 'NA',
              city: city || 'Mumbai',
              state: state || 'Maharashtra',
              postal_code: postal_code || '400001',
              country: 'IN',
            },
          },
        },
        legal_info: { pan: pan || 'ABCDE1234F' },
      });

      // Add bank account to linked account
      await addBankAccount(linkedAccount.id, {
        ifsc_code: ifsc,
        account_number: accountNumber,
        account_type: 'savings',
        beneficiary_name: accountName,
      });

      razorpayLinkedAccount = linkedAccount.id;
    } catch (rzpErr) {
      console.error('Razorpay linked account error (non-blocking):', rzpErr);
      // Don't block — save bank details for manual payout processing
    }

    // Save bank details to DB
    const updatedUser = await prisma.user.update({
      where: { id: auth.userId },
      data: {
        bankAccountNumber: accountNumber,
        bankIfsc: ifsc,
        bankAccountName: accountName,
        upiId,
        ...(razorpayLinkedAccount && { razorpayLinkedAccount }),
      },
      select: {
        id: true, name: true, email: true, role: true,
        upiId: true, bankAccountName: true,
        bankAccountNumber: true,
        razorpayLinkedAccount: true,
      },
    });

    return NextResponse.json({
      user: updatedUser,
      razorpayLinked: !!razorpayLinkedAccount,
    });
  } catch (error) {
    console.error('Bank onboarding error:', error);
    return NextResponse.json({ error: 'Failed to save bank details' }, { status: 500 });
  }
}
