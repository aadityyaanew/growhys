import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser, hasPortalPermission } from '@/lib/portal/auth';
import { uploadFile } from '@/lib/r2';
import { logPortalAudit } from '@/lib/portal/audit';

export async function POST(request) {
  const user = await getCurrentPortalUser();
  if (!user || !hasPortalPermission(user, 'invoices')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    const fd = await request.formData();
    const file = fd.get('file');
    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'Invoice PDF or Image attachment is required.' }, { status: 400 });
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadFile({ buffer: bytes, originalName: file.name, mimeType: file.type, folder: 'invoices' });

    const invNum = String(fd.get('invoice_number') || '').trim();
    const totalAmt = Number(fd.get('total_amount') || 0);
    const gstAmt = Number(fd.get('gst_amount') || 0);
    const taxable = Math.max(0, totalAmt - gstAmt);

    const res = await query(
      `INSERT INTO portal_invoices (
        invoice_number, source_type, invoice_type, invoice_category, assigned_brand,
        invoice_date, due_date, issued_by_name, issued_to_name,
        taxable_value, gst_amount, total_amount,
        payment_status, payment_date, remarks,
        attachment_key, attachment_filename, attachment_storage, created_by
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        invNum, 'uploaded', 'External Invoice', String(fd.get('invoice_category') || 'Vendor Expense'),
        String(fd.get('assigned_brand') || 'Growhys Innovations'),
        String(fd.get('invoice_date') || new Date().toISOString().slice(0, 10)),
        fd.get('due_date') ? String(fd.get('due_date')) : null,
        String(fd.get('issued_by_name') || 'External Vendor'),
        String(fd.get('issued_to_name') || 'Growhys Innovations Private Limited'),
        taxable, gstAmt, totalAmt,
        String(fd.get('payment_status') || 'Pending'),
        fd.get('payment_date') ? String(fd.get('payment_date')) : null,
        String(fd.get('remarks') || ''),
        uploaded.key, file.name, uploaded.storage, user.id,
      ]
    );

    await logPortalAudit({
      user, action: 'UPLOAD', module: 'invoices',
      entityType: 'invoice', entityId: invNum,
      details: `Uploaded external invoice ${invNum} (${file.name})`,
    });

    return NextResponse.json({ id: res.insertId, invoice_number: invNum }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
