import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { signToken } from '@/lib/auth';
import { sendVerificationEmail } from "@/lib/resend";

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, role } = await request.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    if (!['CLIENT', 'FREELANCER'].includes(role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const verifyToken = crypto.randomBytes(32).toString('hex');
    const verifyTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, role, verifyToken, verifyTokenExpiry },
      select: { id: true, name: true, email: true, role: true, bio: true, portfolioLink: true, upiId: true, bankAccountNumber: true,
        razorpayLinkedAccount: true },
    });

    const authToken = signToken({ userId: user.id, email, role });

    const response = NextResponse.json({ user, token: authToken }, { status: 201 });
    response.cookies.set('token', authToken, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    });
    sendVerificationEmail(email, name, verifyToken).catch(console.error);
    return response;
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
