import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser, hasPortalPermission } from '@/lib/portal/auth';
import { logPortalAudit } from '@/lib/portal/audit';
import { safeJsonParse, generateReferenceNumber } from '@/lib/utils';

export async function GET(request) {
  const user = await getCurrentPortalUser();
  if (!user || !hasPortalPermission(user, 'invoices')) {
    return NextResponse.json({ error: 'Forbidden — Finance or Super Admin access required.' }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const brand = searchParams.get('brand');
  const status = searchParams.get('status');
  const source = searchParams.get('source');
  const q = searchParams.get('q');

  try {
    const cond = ['1=1'];
    const params = [];
    if (brand && brand !== 'all') { cond.push('assigned_brand = ?'); params.push(brand); }
    if (status && status !== 'all') { cond.push('payment_status = ?'); params.push(status); }
    if (source && source !== 'all') { cond.push('source_type = ?'); params.push(source); }
    if (q) {
      cond.push('(invoice_number LIKE ? OR issued_to_name LIKE ? OR issued_by_name LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like);
    }
    const rows = await query(`SELECT * FROM portal_invoices WHERE ${cond.join(' AND ')} ORDER BY invoice_date DESC, id DESC`, params);
    return NextResponse.json({
      invoices: rows.map((r) => ({ ...r, items_json: safeJsonParse(r.items_json, []) })),
    });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function POST(request) {
  const user = await getCurrentPortalUser();
  if (!user || !hasPortalPermission(user, 'invoices')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    const b = await request.json();
    const invNum = b.invoice_number?.trim() || generateReferenceNumber('GRW-INV');
    const invoiceMode = b.invoice_mode === 'itemised' ? 'itemised' : 'service';
    const gstApplicable = b.gst_applicable !== false;
    const taxType = b.tax_type || 'cgst_sgst'; // cgst_sgst or igst
    const rawItems = Array.isArray(b.items) ? b.items : [];

    let taxable = 0;
    let totalGst = 0;
    let normalizedItems = [];

    if (invoiceMode === 'itemised') {
      normalizedItems = rawItems.map((it) => {
        const baseComm = Number(it.base_commissionable || 0);
        const commPct = Number(it.commission_percent || 0);
        const baseAmt = Number(((baseComm * commPct) / 100).toFixed(2));
        const gstRate = gstApplicable ? Number(it.gst_rate ?? b.default_gst_rate ?? 18) : 0;
        const gstAmt = Number(((baseAmt * gstRate) / 100).toFixed(2));
        const lineTotal = Number((baseAmt + gstAmt).toFixed(2));
        taxable += baseAmt;
        totalGst += gstAmt;
        return {
          student_name: String(it.student_name || '').trim(),
          lead_id: String(it.lead_id || '').trim(),
          university: String(it.university || '').trim(),
          program: String(it.program || '').trim(),
          specialisation: String(it.specialisation || '').trim(),
          base_commissionable: baseComm,
          commission_percent: commPct,
          base_amount: baseAmt,
          gst_rate: gstRate,
          gst_amount: gstAmt,
          total: lineTotal,
        };
      });
    } else {
      normalizedItems = rawItems.map((it) => {
        const qty = Number(it.quantity || 1);
        const rate = Number(it.unit_price || 0);
        const gstRate = gstApplicable ? Number(it.gst_rate || 0) : 0;
        const lineTaxable = qty * rate;
        const lineGst = (lineTaxable * gstRate) / 100;
        taxable += lineTaxable;
        totalGst += lineGst;
        return {
          description: it.description || 'Service',
          quantity: qty,
          unit_price: rate,
          gst_rate: gstRate,
          total: Number((lineTaxable + lineGst).toFixed(2)),
        };
      });
    }

    const cgst = gstApplicable && taxType === 'cgst_sgst' ? Number((totalGst / 2).toFixed(2)) : 0;
    const sgst = gstApplicable && taxType === 'cgst_sgst' ? Number((totalGst / 2).toFixed(2)) : 0;
    const igst = gstApplicable && taxType === 'igst' ? Number(totalGst.toFixed(2)) : 0;
    const grandTotal = Number((taxable + totalGst).toFixed(2));

    // Resolve saved signature if not provided inline
    let signatureUrl = String(b.signature_url || '').trim();
    if (!signatureUrl) {
      const [sigSetting] = await query(
        "SELECT setting_value FROM portal_settings WHERE setting_key = 'signatory_signature_url' LIMIT 1"
      );
      signatureUrl = String(sigSetting?.setting_value || '').trim();
    }

    // Save defaults permanently if requested
    const settingsToSave = [];
    if (b.save_bank_default && b.bank_details) {
      settingsToSave.push(['bank_details', String(b.bank_details)]);
    }
    if (b.save_bank_default && b.upi_info !== undefined) {
      settingsToSave.push(['upi_info', String(b.upi_info || '')]);
    }
    if (b.save_signature_default && signatureUrl) {
      settingsToSave.push(['signatory_signature_url', signatureUrl]);
    }
    if (b.save_bank_default && b.issued_by_gstin) {
      settingsToSave.push(['gstin', String(b.issued_by_gstin)]);
    }
    for (const [k, v] of settingsToSave) {
      await query(
        `INSERT INTO portal_settings (setting_key, setting_value, category)
         VALUES (?, ?, 'finance')
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [k, v]
      );
    }

    // Package items + metadata cleanly (zero breaking DB schema changes)
    const itemsPayload = {
      mode: invoiceMode,
      items: normalizedItems,
      meta: {
        issued_to_pan: String(b.issued_to_pan || '').trim().toUpperCase(),
        place_of_supply: String(b.place_of_supply || '').trim(),
        ref_label: b.ref_label === 'Application No.' ? 'Application No.' : 'Lead ID',
        gst_applicable: gstApplicable,
        tax_type: taxType,
        signature_url: signatureUrl,
        signatory_name: String(b.signatory_name || 'Sanjeev Kumar').trim(),
        signatory_designation: String(b.signatory_designation || 'Managing Director').trim(),
      },
    };

    const res = await query(
      `INSERT INTO portal_invoices (
        invoice_number, source_type, invoice_type, invoice_category, assigned_brand,
        invoice_date, due_date, issued_by_name, issued_by_address, issued_by_gstin, issued_by_contact,
        issued_to_name, issued_to_address, issued_to_gstin, issued_to_contact_person, issued_to_email, issued_to_mobile,
        items_json, taxable_value, cgst_amount, sgst_amount, igst_amount, gst_amount, total_amount,
        payment_status, payment_terms, bank_details, upi_info, remarks, created_by
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        invNum, 'generated',
        invoiceMode === 'itemised' ? 'Itemised Billing Invoice' : 'Service Invoice',
        b.invoice_category || (invoiceMode === 'itemised' ? 'Commission Billing' : 'Service Invoice'),
        b.assigned_brand || 'Growhys Innovations',
        b.invoice_date || new Date().toISOString().slice(0, 10), b.due_date || null,
        'Growhys Innovations Private Limited',
        b.issued_by_address || '19th Floor, A-1915A, Tower-A, Spectrum Metro Mall, Sector 75, Gardenia Gateway, Gautambuddha Nagar, Uttar Pradesh - 201316, India',
        b.issued_by_gstin || null, b.issued_by_contact || '+91 8076480188 | info@growhysinnovations.com',
        b.issued_to_name, b.issued_to_address || null, b.issued_to_gstin || null,
        b.issued_to_contact_person || null, b.issued_to_email || null, b.issued_to_mobile || null,
        JSON.stringify(itemsPayload),
        Number(taxable.toFixed(2)), cgst, sgst, igst, Number(totalGst.toFixed(2)), grandTotal,
        b.payment_status || 'Pending', b.payment_terms || null, b.bank_details || null, b.upi_info || null, b.remarks || null, user.id,
      ]
    );

    await logPortalAudit({
      user, action: 'CREATE', module: 'invoices',
      entityType: invoiceMode === 'itemised' ? 'itemised_invoice' : 'service_invoice',
      entityId: invNum,
      details: `Generated ${invoiceMode} invoice ${invNum} for ${b.issued_to_name} (${b.assigned_brand}) — INR ${grandTotal}`,
    });

    return NextResponse.json({ id: res.insertId, invoice_number: invNum }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
