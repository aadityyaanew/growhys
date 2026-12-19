import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser, hasPortalPermission } from '@/lib/portal/auth';
import { generateInvoicePdf } from '@/lib/portal/pdf';
import { getResumeDownload } from '@/lib/r2';
import { safeJsonParse } from '@/lib/utils';

export async function GET(_request, { params }) {
  const user = await getCurrentPortalUser();
  if (!user || !hasPortalPermission(user, 'invoices')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    const { id } = await params;
    const [inv] = await query('SELECT * FROM portal_invoices WHERE id = ?', [Number(id)]);
    if (!inv) return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });

    // If manually uploaded invoice with attachment, serve original attachment
    if (inv.source_type === 'uploaded' && inv.attachment_key) {
      const result = await getResumeDownload(inv.attachment_key, inv.attachment_storage || 'local');
      if (result.type === 'redirect') return NextResponse.redirect(result.url);
      return new NextResponse(result.buffer, {
        headers: {
          'Content-Type': 'application/octet-stream',
          'Content-Disposition': `attachment; filename="${inv.attachment_filename || inv.invoice_number}"`,
        },
      });
    }

    const pdfBytes = await generateInvoicePdf({ ...inv, items_json: safeJsonParse(inv.items_json, []) });
    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${inv.invoice_number}.pdf"`,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
