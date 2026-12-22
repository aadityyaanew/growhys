import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser, hasPortalPermission } from '@/lib/portal/auth';
import { generateHrDocumentPdf } from '@/lib/portal/pdf';
import { safeJsonParse } from '@/lib/utils';

export async function GET(request, { params }) {
  const user = await getCurrentPortalUser();
  if (!user || !hasPortalPermission(user, 'documents')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    const { id } = await params;
    const isInline = new URL(request.url).searchParams.get('inline') === '1';
    const [doc] = await query('SELECT * FROM portal_hr_documents WHERE id = ?', [Number(id)]);
    if (!doc) return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    const [emp] = await query('SELECT * FROM portal_employees WHERE id = ?', [doc.employee_id]);
    const parsedPayload = safeJsonParse(doc.payload_json, {});
    const pdfBytes = await generateHrDocumentPdf(
      {
        ...doc,
        clauses_json: safeJsonParse(doc.clauses_json, []),
        payload_json: parsedPayload,
        signature_url: parsedPayload?.signature_url || '',
        compensation: parsedPayload?.compensation || null,
      },
      emp || parsedPayload
    );

    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${isInline ? 'inline' : 'attachment'}; filename="${doc.document_number}.pdf"`,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
