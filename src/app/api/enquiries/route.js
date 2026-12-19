import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hasPermission } from '@/lib/auth';
import { enquirySchema } from '@/lib/validation';
import { notifyNewEnquiry } from '@/lib/email';
import { generateReferenceNumber } from '@/lib/utils';

export async function GET(request) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'enquiries')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const status = searchParams.get('status');

  try {
    const conditions = [];
    const params = [];
    if (category && category !== 'all') {
      conditions.push('category = ?');
      params.push(category);
    }
    if (status && status !== 'all') {
      conditions.push('status = ?');
      params.push(status);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await query(`SELECT * FROM enquiries ${where} ORDER BY created_at DESC`, params);
    return NextResponse.json({ enquiries: rows });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please check your form details.' },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const referenceNumber = generateReferenceNumber('GRW-ENQ');

    await query(
      `INSERT INTO enquiries
        (reference_number, category, full_name, organization, email, phone, subject, message, source_page, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')`,
      [
        referenceNumber, d.category, d.full_name, d.organization || '',
        d.email, d.phone, d.subject || '', d.message, d.source_page || 'contact',
      ]
    );

    notifyNewEnquiry({
      reference_number: referenceNumber,
      category: d.category,
      full_name: d.full_name,
      organization: d.organization || '',
      email: d.email,
      phone: d.phone,
      subject: d.subject || '',
      message: d.message,
    }).catch(() => {});

    return NextResponse.json(
      {
        success: true,
        reference_number: referenceNumber,
        message: 'Thank you for reaching out. Our team will get back to you shortly.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[ENQUIRY ERROR]', err?.message);
    return NextResponse.json({ error: 'Unable to submit enquiry right now.' }, { status: 500 });
  }
}
