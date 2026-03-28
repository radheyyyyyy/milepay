import { Resend } from 'resend';

export const resend = new Resend(process.env.RESEND_API_KEY);

const FROM = 'MilePay <noreply@milepay.live>';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

// ── Shared styles ─────────────────────────────────────────────────────────
const emailWrapper = (content: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>MilePay</title>
</head>
<body style="margin:0;padding:0;background:#f0f4ff;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4ff;padding:40px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#1e3a8a,#1e40af);border-radius:12px 12px 0 0;padding:28px 36px;">
            <span style="font-size:24px;font-weight:700;color:#fff;letter-spacing:-0.5px;">
              Mile<span style="color:#fbbf24;">Pay</span>
            </span>
            <span style="display:block;font-size:12px;color:#93c5fd;margin-top:4px;">
              Freelancer Milestone Escrow
            </span>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="background:#ffffff;padding:36px;border-left:1px solid #e5e7eb;border-right:1px solid #e5e7eb;">
            ${content}
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="background:#f9fafb;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px;padding:20px 36px;text-align:center;">
            <p style="margin:0;font-size:12px;color:#9ca3af;line-height:1.6;">
              MilePay · Secure Freelance Payments · 
              <a href="${APP_URL}" style="color:#3b82f6;text-decoration:none;">milepay.in</a>
            </p>
            <p style="margin:8px 0 0;font-size:11px;color:#d1d5db;">
              If you didn't request this email, you can safely ignore it.
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

const btn = (text: string, url: string, color = '#1e40af') =>
    `<a href="${url}" style="display:inline-block;background:${color};color:#fff;font-weight:600;font-size:15px;padding:14px 32px;border-radius:8px;text-decoration:none;margin:24px 0;">${text}</a>`;

const heading = (text: string) =>
    `<h2 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#111827;">${text}</h2>`;

const para = (text: string) =>
    `<p style="margin:0 0 16px;font-size:15px;color:#374151;line-height:1.7;">${text}</p>`;

const highlight = (label: string, value: string) =>
    `<div style="background:#f0f9ff;border-left:3px solid #3b82f6;border-radius:4px;padding:12px 16px;margin:16px 0;">
    <span style="font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;">${label}</span>
    <div style="font-size:15px;font-weight:600;color:#111827;margin-top:4px;">${value}</div>
  </div>`;

const amountBadge = (amount: number) =>
    `<div style="text-align:center;background:#f0fdf4;border:2px solid #bbf7d0;border-radius:12px;padding:20px;margin:20px 0;">
    <div style="font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:1px;margin-bottom:6px;">Amount</div>
    <div style="font-size:32px;font-weight:700;color:#15803d;">Rs. ${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
  </div>`;

// ─────────────────────────────────────────────────────────────────────────────
// 1. Email Verification
// ─────────────────────────────────────────────────────────────────────────────
export async function sendVerificationEmail(email: string, name: string, token: string) {
    const url = `${APP_URL}/verify-email?token=${token}`;
    await resend.emails.send({
        from: FROM,
        to: email,
        subject: 'Verify your MilePay account',
        html: emailWrapper(`
      ${heading(`Welcome to MilePay, ${name.split(' ')[0]}! 👋`)}
      ${para('You\'re almost ready. Click the button below to verify your email address and activate your account.')}
      <div style="text-align:center;">${btn('Verify Email Address', url, '#1e40af')}</div>
      ${para('This link expires in <strong>24 hours</strong>. If you didn\'t create a MilePay account, you can safely ignore this email.')}
      <div style="background:#f9fafb;border-radius:8px;padding:12px 16px;margin-top:8px;">
        <p style="margin:0;font-size:12px;color:#6b7280;">Or copy this link: <br>
          <a href="${url}" style="color:#3b82f6;word-break:break-all;font-size:12px;">${url}</a>
        </p>
      </div>
    `),
    });
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Welcome Email (after verification)
// ─────────────────────────────────────────────────────────────────────────────
export async function sendWelcomeEmail(email: string, name: string, role: string) {
    const isFreelancer = role === 'FREELANCER';
    await resend.emails.send({
        from: FROM,
        to: email,
        subject: `Welcome to MilePay — your account is active!`,
        html: emailWrapper(`
      ${heading('Your account is verified!')}
      ${para(`Hi ${name.split(' ')[0]}, you're all set on MilePay. Here's what to do next:`)}
      ${isFreelancer ? `
        <ul style="padding-left:20px;color:#374151;line-height:2;font-size:14px;">
          <li>Complete your <a href="${APP_URL}/profile" style="color:#3b82f6;">profile</a> with your bio and portfolio link</li>
          <li>Set up your <a href="${APP_URL}/onboarding/bank" style="color:#3b82f6;">bank account</a> for automatic payouts</li>
          <li>Wait for a client to invite you to a project — or share your MilePay profile</li>
        </ul>
      ` : `
        <ul style="padding-left:20px;color:#374151;line-height:2;font-size:14px;">
          <li><a href="${APP_URL}/projects/new" style="color:#3b82f6;">Create your first project</a> and set a budget</li>
          <li>Invite a freelancer by their email</li>
          <li>Add milestones and fund the escrow — work begins!</li>
        </ul>
      `}
      <div style="text-align:center;">${btn('Go to Dashboard', `${APP_URL}/dashboard`, '#059669')}</div>
    `),
    });
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Password Reset
// ─────────────────────────────────────────────────────────────────────────────
export async function sendPasswordResetEmail(email: string, name: string, token: string) {
    const url = `${APP_URL}/reset-password?token=${token}`;
    await resend.emails.send({
        from: FROM,
        to: email,
        subject: 'Reset your MilePay password',
        html: emailWrapper(`
      ${heading('Reset your password')}
      ${para(`Hi ${name.split(' ')[0]}, we received a request to reset your MilePay password.`)}
      <div style="text-align:center;">${btn('Reset Password', url, '#dc2626')}</div>
      ${para('This link expires in <strong>1 hour</strong>. If you didn\'t request a password reset, please ignore this email — your password will not change.')}
    `),
    });
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Milestone Submitted (notify client)
// ─────────────────────────────────────────────────────────────────────────────
export async function sendMilestoneSubmittedEmail(
    clientEmail: string,
    clientName: string,
    freelancerName: string,
    projectTitle: string,
    milestoneTitle: string,
    projectId: string
) {
    await resend.emails.send({
        from: FROM,
        to: clientEmail,
        subject: `Work submitted for review — ${milestoneTitle}`,
        html: emailWrapper(`
      ${heading('New submission ready for review ')}
      ${para(`<strong>${freelancerName}</strong> has submitted work for your review on <strong>${projectTitle}</strong>.`)}
      ${highlight('Milestone', milestoneTitle)}
      ${para('Log in to review the submission and either approve the payment or raise a dispute.')}
      <div style="text-align:center;">${btn('Review Submission', `${APP_URL}/projects/${projectId}`, '#d97706')}</div>
    `),
    });
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. Milestone Approved (notify freelancer)
// ─────────────────────────────────────────────────────────────────────────────
export async function sendMilestoneApprovedEmail(
    freelancerEmail: string,
    freelancerName: string,
    clientName: string,
    projectTitle: string,
    milestoneTitle: string,
    amount: number,
    netAmount: number,
    invoiceId: string | null,
    projectId: string
) {
    await resend.emails.send({
        from: FROM,
        to: freelancerEmail,
        subject: `Payment released — ${milestoneTitle} ✅`,
        html: emailWrapper(`
      ${heading('Milestone approved — payment released!')}
      ${para(`<strong>${clientName}</strong> has approved your milestone on <strong>${projectTitle}</strong>.`)}
      ${highlight('Milestone', milestoneTitle)}
      ${amountBadge(netAmount)}
      ${para(`Your net payout is <strong>Rs. ${netAmount.toLocaleString('en-IN')}</strong> (after platform fee). Funds are being transferred to your registered bank account or UPI.`)}
      <div style="text-align:center;">
        ${btn('View Project', `${APP_URL}/projects/${projectId}`, '#059669')}
        ${invoiceId ? `&nbsp;&nbsp;${btn('Download Invoice', `${APP_URL}/invoices`, '#374151')}` : ''}
      </div>
    `),
    });
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. Dispute Raised (notify the other party)
// ─────────────────────────────────────────────────────────────────────────────
export async function sendDisputeRaisedEmail(
    recipientEmail: string,
    recipientName: string,
    raisedByName: string,
    projectTitle: string,
    milestoneTitle: string,
    reason: string,
    projectId: string,
    milestoneId: string
) {
    await resend.emails.send({
        from: FROM,
        to: recipientEmail,
        subject: `Dispute raised on ${milestoneTitle} — action needed`,
        html: emailWrapper(`
      ${heading('A dispute has been raised ⚠️')}
      ${para(`<strong>${raisedByName}</strong> has raised a dispute on milestone <strong>${milestoneTitle}</strong> in project <strong>${projectTitle}</strong>.`)}
      ${highlight('Reason', reason)}
      ${para('Payment for this milestone is frozen until the dispute is resolved. Please open the discussion to share your side and work toward a resolution.')}
      <div style="text-align:center;">${btn('Open Dispute Discussion', `${APP_URL}/projects/${projectId}/dispute?milestoneId=${milestoneId}`, '#dc2626')}</div>
    `),
    });
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. Project Assigned (notify freelancer)
// ─────────────────────────────────────────────────────────────────────────────
export async function sendProjectAssignedEmail(
    freelancerEmail: string,
    freelancerName: string,
    clientName: string,
    projectTitle: string,
    projectDescription: string,
    budget: number,
    projectId: string
) {
    await resend.emails.send({
        from: FROM,
        to: freelancerEmail,
        subject: `You've been invited to a project — ${projectTitle}`,
        html: emailWrapper(`
      ${heading(`You've been assigned to a project!`)}
      ${para(`<strong>${clientName}</strong> has invited you to work on a new project on MilePay.`)}
      ${highlight('Project', projectTitle)}
      ${para(projectDescription)}
      <div style="background:#f0fdf4;border:2px solid #bbf7d0;border-radius:8px;padding:16px;margin:16px 0;text-align:center;">
        <div style="font-size:12px;color:#6b7280;margin-bottom:4px;">Total Budget</div>
        <div style="font-size:24px;font-weight:700;color:#15803d;">Rs. ${budget.toLocaleString('en-IN')}</div>
      </div>
      ${para('Log in to view the project milestones and get started.')}
      <div style="text-align:center;">${btn('View Project', `${APP_URL}/projects/${projectId}`, '#1e40af')}</div>
    `),
    });
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. Escrow Funded (notify freelancer)
// ─────────────────────────────────────────────────────────────────────────────
export async function sendEscrowFundedEmail(
    freelancerEmail: string,
    freelancerName: string,
    clientName: string,
    projectTitle: string,
    amount: number,
    projectId: string
) {
    await resend.emails.send({
        from: FROM,
        to: freelancerEmail,
        subject: `Escrow funded — ${projectTitle} is now active`,
        html: emailWrapper(`
      ${heading('Project escrow has been funded')}
      ${para(`<strong>${clientName}</strong> has deposited the project budget into escrow. The project is now active and you can start working on the milestones.`)}
      ${highlight('Project', projectTitle)}
      ${amountBadge(amount)}
      ${para('Your earnings are secured. You\'ll receive payment automatically as each milestone is approved.')}
      <div style="text-align:center;">${btn('View Milestones', `${APP_URL}/projects/${projectId}`, '#059669')}</div>
    `),
    });
}