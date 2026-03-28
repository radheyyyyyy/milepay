export function generateInvoiceNumber(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 9000) + 1000;
    return `INV-${year}${month}-${random}`;
}

export const PLATFORM_FEE_PERCENT = 2; // 2% platform fee

export function calculateFees(amount: number) {
    const platformFee = parseFloat((amount * (PLATFORM_FEE_PERCENT / 100)).toFixed(2));
    const netAmount = parseFloat((amount - platformFee).toFixed(2));
    return { platformFee, netAmount };
}