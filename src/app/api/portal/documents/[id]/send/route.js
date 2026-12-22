import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser } from '@/lib/portal/auth';
import { generateHrDocumentPdf } from '@/lib/portal/pdf';
import { logPortalAudit } from '@/lib/portal/audit';
import { sendHrDocumentEmail } from '@/lib/email';
import { safeJsonParse, formatDate } from '@/lib/utils';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request, { params }) {
  const user = await getCurrentPortalUser();
  if (!user || user.role !== 'super_admin') {
    return NextResponse.json(
      { error: 'Only Super Admin can email HR documents.' },
      { status: 403 }
    );
  }

  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));

    const [doc] = await query('SELECT * FROM portal_hr_documents WHERE id = ?', [Number(id)]);
    if (!doc) {
      return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
    }

    const [emp] = await query('SELECT * FROM portal_employees WHERE id = ?', [doc.employee_id]);
    const parsedPayload = safeJsonParse(doc.payload_json, {});
    const employee = emp || parsedPayload;

    const recipient = String(
      body.to || employee?.official_email || employee?.personal_email || ''
    ).trim();

    if (!recipient || !EMAIL_RE.test(recipient)) {
      return NextResponse.json(
        { error: 'Please provide a valid recipient email address.' },
        { status: 400 }
      );
    }

    const pdfBytes = await generateHrDocumentPdf(
      {
        ...doc,
        clauses_json: safeJsonParse(doc.clauses_json, []),
        payload_json: parsedPayload,
        signature_url: parsedPayload?.signature_url || '',
        compensation: parsedPayload?.compensation || null,
      },
      employee
    );

    const result = await sendHrDocumentEmail({
      to: recipient,
      employeeName: employee?.full_name || 'Employee',
      documentType: doc.document_type,
      documentNumber: doc.document_number,
      assignedBrand: doc.assigned_brand,
      issueDate: doc.issue_date ? formatDate(doc.issue_date) : '',
      pdfBuffer: Buffer.from(pdfBytes),
      customMessage: String(body.message || '').trim(),
    });

    if (result?.skipped) {
      return NextResponse.json(
        { error: 'SMTP is not configured on the server. Please set SMTP_HOST, SMTP_USER, and SMTP_PASS in .env.' },
        { status: 400 }
      );
    }

    if (!result?.success) {
      return NextResponse.json(
        { error: result?.error || 'Failed to send email via SMTP.' },
        { status: 502 }
      );
    }

    await logPortalAudit({
      user,
      action: 'SEND_EMAIL',
      module: 'documents',
      entityType: doc.document_type,
      entityId: doc.document_number,
      details: `Emailed ${doc.document_type} (${doc.document_number}) to ${recipient}`,
    });

    return NextResponse.json({ success: true, to: recipient, messageId: result.messageId });
  } catch (err) {
    return NextResponse.json({ error: err?.message || 'Unable to send document email.' }, { status: 500 });
  }
}
