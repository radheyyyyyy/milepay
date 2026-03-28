import Razorpay from 'razorpay';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export default razorpay;

// Create an order for escrow deposit
export async function createEscrowOrder(amount: number, projectId: string) {
  const order = await razorpay.orders.create({
    amount: Math.round(amount * 100), // paise
    currency: 'INR',
    receipt: `project_${projectId}`,
    notes: {
      projectId,
      type: 'escrow_deposit',
    },
  });
  return order;
}

// Transfer funds to freelancer on milestone approval
// Requires Razorpay Route - freelancer must have a linked account
export async function transferToFreelancer(
  freelancerLinkedAccountId: string,
  amount: number,
  milestoneId: string,
  razorpayOrderId: string
) {
  try {
    // First, capture the payment (if not already captured)
    // Then create a transfer/route to the linked account
    const transfer = await (razorpay as any).transfers.create({
      account: freelancerLinkedAccountId,
      amount: Math.round(amount * 100), // paise
      currency: 'INR',
      notes: {
        milestoneId,
        type: 'milestone_payout',
      },
    });
    return transfer;
  } catch (error) {
    console.error('Transfer error:', error);
    throw error;
  }
}

// Create a linked account for freelancer (Razorpay Route KYC)
export async function createLinkedAccount(details: {
  name: string;
  email: string;
  profile: {
    category: string;
    subcategory: string;
    addresses: {
      registered: {
        street1: string;
        city: string;
        state: string;
        postal_code: string;
        country: string;
      };
    };
  };
  legal_info: {
    pan: string;
  };
}) {
  try {
    const account = await (razorpay as any).accounts.create({
      ...details,
      type: 'individual',
      legal_business_name: details.name,
    });
    return account;
  } catch (error) {
    console.error('Linked account creation error:', error);
    throw error;
  }
}

// Add bank account to linked account
export async function addBankAccount(
  linkedAccountId: string,
  details: {
    ifsc_code: string;
    account_number: string;
    account_type: string;
    beneficiary_name: string;
  }
) {
  try {
    const stakeholder = await (razorpay as any).accounts.addBankAccount(
      linkedAccountId,
      details
    );
    return stakeholder;
  } catch (error) {
    console.error('Bank account addition error:', error);
    throw error;
  }
}

export { razorpay };
