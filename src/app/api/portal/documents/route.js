import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser, hasPortalPermission } from '@/lib/portal/auth';
import { logPortalAudit } from '@/lib/portal/audit';
import { safeJsonParse, generateReferenceNumber } from '@/lib/utils';
import {
  isSalaryDocType,
  isInternshipDocType,
  hasInternshipDuration,
  isLwdDocType,
  calculateSalaryBreakdown,
} from '@/lib/portal/salary';

export async function GET(request) {
  const user = await getCurrentPortalUser();
  if (!user || !hasPortalPermission(user, 'documents')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  const brand = searchParams.get('brand');

  try {
    const cond = ['1=1'];
    const params = [];
    if (type && type !== 'all') { cond.push('d.document_type = ?'); params.push(type); }
    if (brand && brand !== 'all') { cond.push('d.assigned_brand = ?'); params.push(brand); }

    const rows = await query(
      `SELECT d.*, e.employee_code, e.full_name, e.designation, e.department, e.personal_email, e.official_email
       FROM portal_hr_documents d
       JOIN portal_employees e ON e.id = d.employee_id
       WHERE ${cond.join(' AND ')}
       ORDER BY d.created_at DESC`,
      params
    );
    return NextResponse.json({
      documents: rows.map((r) => ({
        ...r,
        clauses_json: safeJsonParse(r.clauses_json, []),
        payload_json: safeJsonParse(r.payload_json, {}),
      })),
    });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function POST(request) {
  const user = await getCurrentPortalUser();
  if (!user || !hasPortalPermission(user, 'documents')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    const b = await request.json();
    const [emp] = await query('SELECT * FROM portal_employees WHERE id = ?', [Number(b.employee_id)]);
    if (!emp) return NextResponse.json({ error: 'Employee not found' }, { status: 404 });

    // Enforce authorized signature image before publishing any document/letter
    let signatureUrl = String(b.signature_url || '').trim();
    if (!signatureUrl) {
      const [sigSetting] = await query(
        "SELECT setting_value FROM portal_settings WHERE setting_key = 'signatory_signature_url' LIMIT 1"
      );
      signatureUrl = String(sigSetting?.setting_value || '').trim() || '/images/sign.png';
    }
    if (!signatureUrl) {
      return NextResponse.json(
        { error: 'Please upload the Authorized Signatory signature image before publishing this document.' },
        { status: 400 }
      );
    }

    if (b.save_signature_default && signatureUrl) {
      await query(
        `INSERT INTO portal_settings (setting_key, setting_value, category)
         VALUES ('signatory_signature_url', ?, 'templates')
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [signatureUrl]
      );
    }

    const docNum = generateReferenceNumber('GRW-DOC');
    const clauses = Array.isArray(b.clauses)
      ? b.clauses
      : String(b.clauses_text || '').split('\n').map((s) => s.trim()).filter(Boolean);

    let compensation = null;
    if (isSalaryDocType(b.document_type)) {
      const fixedVal = Number(b.fixed_salary || 0);
      const variableVal = Number(b.variable_salary || 0);
      if (fixedVal > 0 || variableVal > 0) {
        compensation = {
          kind: 'salary',
          ...calculateSalaryBreakdown({
            fixed_salary: fixedVal,
            variable_salary: variableVal,
            salary_basis: b.salary_basis === 'annual' ? 'annual' : 'monthly',
            deduct_pf: Boolean(b.deduct_pf),
            deduct_esi: Boolean(b.deduct_esi),
            deduct_pt: Boolean(b.deduct_pt),
            pt_amount: b.pt_amount !== undefined ? Number(b.pt_amount) : 200,
            deduct_tds: Boolean(b.deduct_tds),
            tds_percent: b.tds_percent !== undefined ? Number(b.tds_percent) : 10,
          }),
        };
      }
    } else if (isInternshipDocType(b.document_type)) {
      const internshipType = b.internship_type === 'paid' ? 'paid' : 'unpaid';
      const stipendAmount = internshipType === 'paid' ? Math.max(0, Number(b.stipend_amount || 0)) : 0;
      if (internshipType === 'paid' && stipendAmount <= 0) {
        return NextResponse.json(
          { error: 'Please enter a valid monthly stipend amount for a paid internship.' },
          { status: 400 }
        );
      }
      compensation = {
        kind: 'internship',
        internship_type: internshipType,
        stipend_amount: stipendAmount,
      };
    }

    let lastWorkingDay = null;
    if (isLwdDocType(b.document_type)) {
      lastWorkingDay = String(b.last_working_day || '').trim();
      if (!lastWorkingDay) {
        return NextResponse.json(
          { error: `Last Working Day (LWD) is required for ${b.document_type}.` },
          { status: 400 }
        );
      }
    }

    let internshipDuration = null;
    if (hasInternshipDuration(b.document_type)) {
      internshipDuration = String(b.internship_duration || '').trim();
      if (!internshipDuration) {
        return NextResponse.json(
          { error: `Internship Duration is required for ${b.document_type}.` },
          { status: 400 }
        );
      }
    }

    const payloadWithSignature = {
      ...emp,
      signature_url: signatureUrl,
      ...(compensation ? { compensation } : {}),
      ...(lastWorkingDay ? { last_working_day: lastWorkingDay } : {}),
      ...(internshipDuration ? { internship_duration: internshipDuration } : {}),
    };

    const res = await query(
      `INSERT INTO portal_hr_documents
        (document_number, employee_id, document_type, assigned_brand, issue_date, title, payload_json, clauses_json, custom_remarks, signatory_name, signatory_designation, generated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        docNum, emp.id, b.document_type, b.assigned_brand || emp.assigned_brand,
        b.issue_date || new Date().toISOString().slice(0, 10),
        b.title || '',
        JSON.stringify(payloadWithSignature),
        JSON.stringify(clauses),
        b.custom_remarks || '',
        b.signatory_name || 'Sanjeev Kumar',
        b.signatory_designation || 'Managing Director',
        user.id,
      ]
    );

    await logPortalAudit({
      user, action: 'GENERATE', module: 'documents',
      entityType: b.document_type, entityId: docNum,
      details: `Generated ${b.document_type} for ${emp.full_name} (${emp.employee_code})`,
    });

    return NextResponse.json({ id: res.insertId, document_number: docNum }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  const user = await getCurrentPortalUser();
  if (!user || user.role !== 'super_admin') {
    return NextResponse.json({ error: 'Only Super Admin can delete HR documents.' }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get('id'));
  if (!id) return NextResponse.json({ error: 'Valid document ID is required.' }, { status: 400 });

  await query('DELETE FROM portal_hr_documents WHERE id = ?', [id]);
  await logPortalAudit({
    user, action: 'DELETE', module: 'documents',
    entityType: 'document', entityId: String(id),
    details: `Deleted HR document #${id}`,
  });
  return NextResponse.json({ success: true });
}
