# 🏦 MilePay — Freelancer Milestone Escrow

A full-stack Next.js web app for secure milestone-based freelance payments. Funds are locked in Razorpay escrow and released automatically when each milestone is approved.

---

## ✨ Features

- **Two-sided roles** — Client (hires) and Freelancer (delivers)
- **Project management** — Create projects, set budgets, invite freelancers by email
- **Milestone tracking** — PENDING → SUBMITTED → APPROVED / DISPUTED state machine
- **Razorpay escrow** — Full project budget deposited upfront; released per milestone
- **Automatic payouts** — Razorpay Route transfers funds to freelancer's bank/UPI on approval
- **File uploads** — Cloudinary-powered deliverable uploads
- **Dispute system** — Either party raises disputes with evidence; admin resolves
- **JWT auth** — Secure cookie-based auth with bcrypt password hashing

---

## 🛠️ Tech Stack

| Layer | Tool |
|-------|------|
| Frontend | Next.js 14 (App Router) |
| Backend | Next.js API Routes |
| Database | PostgreSQL via Neon + Prisma ORM |
| Auth | JWT + bcrypt |
| Payments | Razorpay Orders + Route API |
| File Uploads | Cloudinary |
| State | Zustand (client) |
| Styling | Tailwind CSS + custom design system |

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/yourname/milepay.git
cd milepay
npm install
```

### 2. Set Up Environment

```bash
cp .env .env.local
```

Fill in your `.env.local`:

```env
# Neon PostgreSQL
DATABASE_URL="postgresql://user:pass@host.neon.tech/milepay?sslmode=require"

# Auth
NEXTAUTH_SECRET="your-32-char-secret"
NEXTAUTH_URL="http://localhost:3000"
JWT_SECRET="your-jwt-secret"

# Razorpay (get from dashboard.razorpay.com)
RAZORPAY_KEY_ID="rzp_test_xxxx"
RAZORPAY_KEY_SECRET="your-secret"
NEXT_PUBLIC_RAZORPAY_KEY_ID="rzp_test_xxxx"

# Cloudinary (get from cloudinary.com)
CLOUDINARY_CLOUD_NAME="your-cloud"
CLOUDINARY_API_KEY="your-key"
CLOUDINARY_API_SECRET="your-secret"
```

### 3. Set Up Database

```bash
# Push schema to Neon
npm run db:push

# Or run migrations
npm run db:migrate

# Optional: open Prisma Studio
npm run db:studio
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 📂 Project Structure

```
milepay/
├── prisma/
│   └── schema.prisma          # DB schema (User, Project, Milestone, Payment, etc.)
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/         # /login
│   │   │   └── register/      # /register
│   │   ├── dashboard/         # /dashboard
│   │   ├── profile/           # /profile
│   │   ├── projects/
│   │   │   ├── new/           # /projects/new (Client only)
│   │   │   └── [id]/
│   │   │       ├── page.tsx   # /projects/:id — main project view
│   │   │       ├── milestones/new/  # Add milestone
│   │   │       └── dispute/   # Raise dispute
│   │   ├── pay/[projectId]/   # Razorpay checkout page
│   │   ├── onboarding/bank/   # Freelancer bank KYC
│   │   └── api/
│   │       ├── auth/          # register, login
│   │       ├── projects/      # CRUD projects + milestones
│   │       ├── milestones/[id]/
│   │       │   ├── submit/    # Freelancer submits work
│   │       │   ├── approve/   # Client approves + fires Razorpay transfer
│   │       │   └── dispute/   # Either party raises dispute
│   │       ├── payments/      # Create Razorpay order + confirm payment
│   │       ├── upload/        # Cloudinary file upload
│   │       └── users/
│   │           ├── profile/   # GET/PUT user profile
│   │           └── onboarding/ # POST bank KYC
│   ├── components/
│   │   ├── layout/Navbar.tsx
│   │   └── features/MilestoneCard.tsx
│   ├── lib/
│   │   ├── prisma.ts          # Prisma singleton
│   │   ├── auth.ts            # JWT sign/verify
│   │   ├── razorpay.ts        # Razorpay client + helpers
│   │   ├── cloudinary.ts      # Cloudinary upload
│   │   └── store.ts           # Zustand auth store
│   └── middleware.ts          # Route protection
```

---

## 💳 Razorpay Integration

### Escrow (Collecting from Client)

1. Client visits `/pay/:projectId`
2. POST `/api/payments` → creates Razorpay order (`razorpay.orders.create`)
3. Razorpay Checkout modal opens in browser
4. On success, PATCH `/api/payments` → marks escrow `FUNDED`, project goes `ACTIVE`

### Payouts (Releasing to Freelancer)

Requires **Razorpay Route** (contact Razorpay to enable):

1. Freelancer completes KYC at `/onboarding/bank`
2. POST `/api/users/onboarding` → calls `razorpay.accounts.create` (linked account) + `razorpay.accounts.addBankAccount`
3. When client approves milestone → POST `/api/milestones/:id/approve` → calls `razorpay.transfers.create` with freelancer's `linkedAccountId`

> **Note:** Razorpay Route requires business verification. For testing, the approve flow saves a `Transaction` record and logs the transfer — real money movement requires a live Razorpay Route account.

---

## 🗄️ Database Schema

```
User        id, name, email, password, role (CLIENT/FREELANCER), upiId, bankDetails, razorpayLinkedAccount
Project     id, title, description, budget, status (DRAFT/ACTIVE/COMPLETED), clientId, freelancerId
Milestone   id, projectId, title, description, amount, dueDate, status (PENDING→SUBMITTED→APPROVED/DISPUTED)
Submission  id, milestoneId, fileUrl, note, submittedAt
Payment     id, projectId, totalAmount, escrowStatus (PENDING/FUNDED/PARTIALLY_RELEASED/FULLY_RELEASED), razorpayOrderId
Transaction id, milestoneId, amount, releasedAt, razorpayTransferId
Dispute     id, milestoneId, raisedBy, reason, evidenceUrl, status (OPEN/RESOLVED)
```

---

## 📋 Milestone State Machine

```
PENDING
  └─ [Freelancer submits] → SUBMITTED
       ├─ [Client approves] → APPROVED  (Razorpay transfer fires)
       └─ [Either party disputes] → DISPUTED
            ├─ [Admin: approve] → APPROVED
            └─ [Admin: cancel] → CANCELLED
```

---

## 🚢 Deployment

### Railway (Recommended)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

Set environment variables in Railway dashboard under your service.

### Render

1. Push to GitHub
2. Create new Web Service on render.com
3. Build command: `npm install && npm run db:push && npm run build`
4. Start command: `npm start`
5. Add all env vars in Render dashboard

### Vercel + Neon (Alternative)

```bash
npm install -g vercel
vercel
```

Add env vars in Vercel project settings. Neon works natively with Vercel.

---

## 🔑 Admin Dispute Resolution

In this MVP, admin resolution is manual. To resolve disputes:

1. Open Prisma Studio: `npm run db:studio`
2. Find the `Dispute` record → set `status = "RESOLVED"` and add `resolution`
3. Update the linked `Milestone` status to `APPROVED` or `CANCELLED`

For a full admin panel, add a `/admin` route protected by an `ADMIN` role check.

---

## 🧪 Demo Credentials

Seed the database with demo data by running the optional seed script (coming soon), or manually create accounts at `/register`.

---

## 📝 License

MIT — built with ❤️ for the Indian freelance ecosystem.
