import nodemailer from 'nodemailer';

let cachedTransporter = null;

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;

  const port = Number(process.env.SMTP_PORT) || 465;
  const secure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE === 'true'
    : port === 465;

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });
  }
  return cachedTransporter;
}

const FROM_EMAIL = () =>
  process.env.SMTP_FROM_EMAIL ||
  (process.env.SMTP_USER
    ? `Growhys Innovations <${process.env.SMTP_USER}>`
    : 'Growhys Innovations <info@growhysinnovations.com>');
const ADMIN_EMAIL = () => process.env.ADMIN_NOTIFICATION_EMAIL || 'info@growhysinnovations.com';

export async function sendEmail({ to, subject, html, replyTo, attachments }) {
  const transporter = getTransporter();
  if (!transporter) {
    console.info(`[EMAIL SKIPPED - SMTP not configured] To: ${to} | Subject: ${subject}`);
    return { skipped: true };
  }
  try {
    const data = await transporter.sendMail({
      from: FROM_EMAIL(),
      to: Array.isArray(to) ? to.join(', ') : to,
      subject,
      html,
      ...(replyTo ? { replyTo } : {}),
      ...(Array.isArray(attachments) && attachments.length ? { attachments } : {}),
    });
    return { success: true, messageId: data.messageId };
  } catch (err) {
    console.error('[EMAIL ERROR]', err?.message || err);
    return { success: false, error: err?.message };
  }
}

export async function sendHrDocumentEmail({
  to,
  employeeName,
  documentType,
  documentNumber,
  assignedBrand,
  issueDate,
  pdfBuffer,
  customMessage,
}) {
  const brand = assignedBrand || 'Growhys Innovations Private Limited';
  const noteBlock = customMessage
    ? `<div style="margin:16px 0;padding:12px 14px;background:#F8FAFC;border-left:3px solid #0052FF;border-radius:4px;font-size:13px;line-height:1.6;color:#334155;">${String(customMessage).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>')}</div>`
    : '';

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;color:#0F172A;">
      <div style="background:linear-gradient(90deg,#0052FF,#6D28D9,#E11D8F,#FF6B00);height:4px;border-radius:4px 4px 0 0;"></div>
      <div style="padding:28px;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 8px 8px;">
        <h2 style="margin:0 0 10px;">${documentType}</h2>
        <p style="font-size:14px;line-height:1.6;color:#334155;">Dear ${employeeName},</p>
        <p style="font-size:14px;line-height:1.6;color:#334155;">
          Please find attached your <strong>${documentType}</strong> from <strong>${brand}</strong>.
        </p>
        <div style="margin:18px 0;padding:14px 16px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;font-size:13px;">
          <div style="color:#64748B;">Document Reference: <strong style="color:#0052FF;font-family:monospace;">${documentNumber}</strong></div>
          ${issueDate ? `<div style="color:#64748B;margin-top:4px;">Issue Date: <strong style="color:#0F172A;">${issueDate}</strong></div>` : ''}
        </div>
        ${noteBlock}
        <p style="font-size:13px;line-height:1.6;color:#475569;">
          Please review the attached PDF carefully and reply to this email if you have any questions.
        </p>
        <p style="font-size:13px;color:#64748B;margin-top:24px;">
          Warm regards,<br/>
          <strong>Growhys Innovations Private Limited</strong><br/>
          info@growhysinnovations.com | +91 8076480188
        </p>
      </div>
    </div>
  `;

  return sendEmail({
    to,
    subject: `${documentType} — ${brand} | Ref: ${documentNumber}`,
    html,
    attachments: [
      {
        filename: `${documentNumber}.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf',
      },
    ],
  });
}

export async function sendWhatsAppNotification(message) {
  const url = process.env.WHATSAPP_WEBHOOK_URL;
  if (!url) return { skipped: true };
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });
    return { success: true };
  } catch (err) {
    console.error('[WHATSAPP WEBHOOK ERROR]', err?.message);
    return { success: false };
  }
}

export async function notifyNewEnquiry(enquiry) {
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;color:#0F172A;">
      <div style="background:linear-gradient(90deg,#0052FF,#6D28D9,#E11D8F,#FF6B00);height:4px;border-radius:4px 4px 0 0;"></div>
      <div style="padding:24px;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 8px 8px;">
        <h2 style="margin:0 0 8px;">New Website Enquiry</h2>
        <p style="margin:0 0 16px;color:#475569;font-size:14px;">Ref: <strong>${enquiry.reference_number}</strong> | Category: <strong>${enquiry.category}</strong></p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:6px 0;color:#64748B;">Name</td><td style="padding:6px 0;"><strong>${enquiry.full_name}</strong></td></tr>
          ${enquiry.organization ? `<tr><td style="padding:6px 0;color:#64748B;">Organization</td><td style="padding:6px 0;">${enquiry.organization}</td></tr>` : ''}
          <tr><td style="padding:6px 0;color:#64748B;">Email</td><td style="padding:6px 0;">${enquiry.email}</td></tr>
          <tr><td style="padding:6px 0;color:#64748B;">Phone</td><td style="padding:6px 0;">${enquiry.phone}</td></tr>
          ${enquiry.subject ? `<tr><td style="padding:6px 0;color:#64748B;">Subject</td><td style="padding:6px 0;">${enquiry.subject}</td></tr>` : ''}
        </table>
        <div style="margin-top:16px;padding:14px;background:#F8FAFC;border-radius:6px;font-size:14px;line-height:1.5;">
          ${String(enquiry.message || '').replace(/\n/g, '<br/>')}
        </div>
      </div>
    </div>
  `;
  await sendEmail({
    to: ADMIN_EMAIL(),
    subject: `[${enquiry.category}] ${enquiry.reference_number} — ${enquiry.full_name}`,
    html,
  });
  await sendWhatsAppNotification(
    `New ${enquiry.category} (${enquiry.reference_number}) from ${enquiry.full_name} (${enquiry.phone})`
  );
}

export async function notifyNewApplication(application) {
  const adminHtml = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;color:#0F172A;">
      <div style="background:linear-gradient(90deg,#0052FF,#6D28D9,#E11D8F,#FF6B00);height:4px;border-radius:4px 4px 0 0;"></div>
      <div style="padding:24px;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 8px 8px;">
        <h2 style="margin:0 0 8px;">New Career Application Received</h2>
        <p style="margin:0 0 16px;color:#475569;font-size:14px;">Reference: <strong>${application.reference_number}</strong></p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:6px 0;color:#64748B;">Role</td><td style="padding:6px 0;"><strong>${application.role_applied}</strong> (${application.listing_type})</td></tr>
          <tr><td style="padding:6px 0;color:#64748B;">Candidate</td><td style="padding:6px 0;">${application.full_name}</td></tr>
          <tr><td style="padding:6px 0;color:#64748B;">Email</td><td style="padding:6px 0;">${application.email}</td></tr>
          <tr><td style="padding:6px 0;color:#64748B;">Mobile</td><td style="padding:6px 0;">${application.mobile}</td></tr>
          <tr><td style="padding:6px 0;color:#64748B;">City</td><td style="padding:6px 0;">${application.city}</td></tr>
          <tr><td style="padding:6px 0;color:#64748B;">Qualification</td><td style="padding:6px 0;">${application.qualification}</td></tr>
        </table>
      </div>
    </div>
  `;

  const candidateHtml = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;color:#0F172A;">
      <div style="background:linear-gradient(90deg,#0052FF,#6D28D9,#E11D8F,#FF6B00);height:4px;border-radius:4px 4px 0 0;"></div>
      <div style="padding:28px;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 8px 8px;">
        <h2 style="margin:0 0 10px;">Application Received</h2>
        <p style="font-size:14px;line-height:1.6;color:#334155;">Dear ${application.full_name},</p>
        <p style="font-size:14px;line-height:1.6;color:#334155;">
          Thank you for applying for <strong>${application.role_applied}</strong> at <strong>Growhys Innovations Private Limited</strong>.
          Your application has been successfully recorded.
        </p>
        <div style="margin:18px 0;padding:14px 16px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;">
          <div style="font-size:12px;color:#64748B;text-transform:uppercase;letter-spacing:0.06em;">Application Reference Number</div>
          <div style="font-size:20px;font-weight:700;color:#0052FF;margin-top:4px;font-family:monospace;">${application.reference_number}</div>
        </div>
        <p style="font-size:13px;line-height:1.6;color:#475569;">
          Our HR team will review your profile and reach out if your qualifications match our current requirements.
          Please keep this reference number for future correspondence.
        </p>
        <p style="font-size:13px;color:#64748B;margin-top:24px;">
          Warm regards,<br/>
          <strong>Growhys Innovations Private Limited</strong><br/>
          info@growhysinnovations.com | +91 8076480188
        </p>
      </div>
    </div>
  `;

  await Promise.all([
    sendEmail({
      to: ADMIN_EMAIL(),
      subject: `[Career Application] ${application.role_applied} — ${application.full_name} (${application.reference_number})`,
      html: adminHtml,
    }),
    sendEmail({
      to: application.email,
      subject: `Application Received — ${application.role_applied} | Ref: ${application.reference_number}`,
      html: candidateHtml,
    }),
    sendWhatsAppNotification(
      `New Application (${application.reference_number}) for ${application.role_applied} by ${application.full_name}`
    ),
  ]);
}
