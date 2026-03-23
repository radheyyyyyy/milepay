import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create demo users
  const clientPassword = await bcrypt.hash('demo1234', 12);
  const freelancerPassword = await bcrypt.hash('demo1234', 12);

  const client = await prisma.user.upsert({
    where: { email: 'client@demo.com' },
    update: {},
    create: {
      name: 'Arjun Sharma',
      email: 'client@demo.com',
      password: clientPassword,
      role: 'CLIENT',
      bio: 'Product manager building the future of SaaS tools.',
    },
  });

  const freelancer = await prisma.user.upsert({
    where: { email: 'freelancer@demo.com' },
    update: {},
    create: {
      name: 'Priya Kapoor',
      email: 'freelancer@demo.com',
      password: freelancerPassword,
      role: 'FREELANCER',
      bio: 'Full-stack developer specializing in React & Node.js. 5+ years building products.',
      portfolioLink: 'https://priyakapoor.dev',
      upiId: 'priya@paytm',
    },
  });

  // Create demo project
  const project = await prisma.project.upsert({
    where: { id: 'demo-project-001' },
    update: {},
    create: {
      id: 'demo-project-001',
      title: 'E-commerce Dashboard Redesign',
      description: 'Redesign the entire admin dashboard with a modern UI. Includes analytics, order management, and inventory views. Must be mobile responsive.',
      budget: 75000,
      status: 'ACTIVE',
      clientId: client.id,
      freelancerId: freelancer.id,
    },
  });

  // Create payment record (funded)
  await prisma.payment.upsert({
    where: { projectId: project.id },
    update: {},
    create: {
      projectId: project.id,
      totalAmount: 75000,
      escrowStatus: 'PARTIALLY_RELEASED',
      razorpayOrderId: 'order_demo123',
      razorpayPaymentId: 'pay_demo456',
    },
  });

  // Create milestones
  const m1 = await prisma.milestone.upsert({
    where: { id: 'demo-m1' },
    update: {},
    create: {
      id: 'demo-m1',
      projectId: project.id,
      title: 'Wireframes & Design System',
      description: 'Deliver Figma wireframes for all 8 dashboard screens, plus a complete design system with colors, typography, and component library.',
      amount: 20000,
      dueDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
      status: 'APPROVED',
    },
  });

  // Add submission + transaction for approved milestone
  await prisma.submission.create({
    data: {
      milestoneId: m1.id,
      note: 'Figma file with all screens and design system is ready. Includes 8 dashboard pages with full component library, 6 chart variants, and dark mode support.',
      fileUrl: 'https://figma.com/file/demo-link',
      submittedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.transaction.create({
    data: {
      milestoneId: m1.id,
      amount: 20000,
      status: 'SUCCESS',
      razorpayTransferId: 'rpy_transfer_demo1',
      releasedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
    },
  }).catch(() => {}); // Ignore if exists

  const m2 = await prisma.milestone.upsert({
    where: { id: 'demo-m2' },
    update: {},
    create: {
      id: 'demo-m2',
      projectId: project.id,
      title: 'Frontend Implementation',
      description: 'Build the React + TypeScript frontend for all dashboard screens as per the approved Figma designs. Must include all charts, filters, and responsive layouts.',
      amount: 35000,
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
      status: 'SUBMITTED',
    },
  });

  await prisma.submission.create({
    data: {
      milestoneId: m2.id,
      note: 'All 8 screens implemented in React. Charts use Recharts library. Fully responsive down to 320px. Code is on the staging branch — please review at the staging URL.',
      fileUrl: 'https://staging.demo.app/dashboard',
      submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.milestone.upsert({
    where: { id: 'demo-m3' },
    update: {},
    create: {
      id: 'demo-m3',
      projectId: project.id,
      title: 'API Integration & Testing',
      description: 'Connect all dashboard components to the backend REST API. Add loading states, error boundaries, and write unit tests for critical components (>80% coverage).',
      amount: 20000,
      dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
      status: 'PENDING',
    },
  });

  console.log('✅ Seed complete!');
  console.log('');
  console.log('Demo accounts:');
  console.log('  Client:     client@demo.com     / demo1234');
  console.log('  Freelancer: freelancer@demo.com / demo1234');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
