import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import fs from 'fs/promises';
import path from 'path';
import { LEGAL_EMPLOYER } from './constants';
import { numberToIndianWords, formatINR } from './words';

const BRAND_LOGOS = {
  'Growhys Innovations': 'public/images/growhys-logo.jpg',
  Hyskilled: 'public/images/hyskilled-logo.jpg',
  'Compare Degree': 'public/images/compare-degree-logo.jpg',
};

const BRAND_COLORS = {
  'Growhys Innovations': rgb(0.0, 0.32, 1.0),
  Hyskilled: rgb(0.78, 0.06, 0.18),
  'Compare Degree': rgb(0.60, 0.11, 0.11),
};

async function tryEmbedLogo(pdfDoc, brand) {
  try {
    const rel = BRAND_LOGOS[brand] || BRAND_LOGOS['Growhys Innovations'];
    const full = path.join(process.cwd(), rel);
    const bytes = await fs.readFile(full);
    return await pdfDoc.embedJpg(bytes);
  } catch {
    return null;
  }
}

async function tryEmbedImageFromUrl(pdfDoc, url) {
  if (!url) return null;
  try {
    let bytes;
    let isPng = false;

    if (String(url).startsWith('/api/files?key=')) {
      const parsed = new URL(url, 'http://localhost');
      const rawKey = parsed.searchParams.get('key') || '';
      const normalized = path.normalize(rawKey).replace(/^(\.\.(\/|\\|$))+/, '');
      const fullPath = path.join(process.cwd(), 'storage', 'uploads', normalized);
      bytes = await fs.readFile(fullPath);
      isPng = fullPath.toLowerCase().endsWith('.png');
    } else if (String(url).startsWith('/images/')) {
      const fullPath = path.join(process.cwd(), 'public', url.replace(/^\//, ''));
      bytes = await fs.readFile(fullPath);
      isPng = fullPath.toLowerCase().endsWith('.png');
    } else if (/^https?:\/\//i.test(url)) {
      const res = await fetch(url);
      if (!res.ok) return null;
      bytes = Buffer.from(await res.arrayBuffer());
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      isPng = ct.includes('png') || String(url).toLowerCase().split('?')[0].endsWith('.png');
    } else {
      return null;
    }

    if (isPng) return await pdfDoc.embedPng(bytes);
    try {
      return await pdfDoc.embedJpg(bytes);
    } catch {
      return await pdfDoc.embedPng(bytes);
    }
  } catch {
    return null;
  }
}

function wrapText(text, maxChars = 90) {
  const words = String(text || '').replace(/\r/g, '').split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    if (!word) continue;
    if ((current + ' ' + word).trim().length <= maxChars) {
      current = (current + ' ' + word).trim();
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawFooter(page, font, width) {
  page.drawLine({
    start: { x: 45, y: 55 },
    end: { x: width - 45, y: 55 },
    thickness: 0.5,
    color: rgb(0.8, 0.84, 0.88),
  });
  page.drawText(
    `${LEGAL_EMPLOYER.name} | CIN: ${LEGAL_EMPLOYER.cin} | ${LEGAL_EMPLOYER.email} | ${LEGAL_EMPLOYER.phone}`,
    { x: 45, y: 40, size: 7.5, font, color: rgb(0.4, 0.45, 0.52) }
  );
  page.drawText(
    '19th Floor, A-1915A, Tower-A, Spectrum Metro Mall, Sector 75, Gardenia Gateway, Gautambuddha Nagar, UP - 201316, India',
    { x: 45, y: 29, size: 7, font, color: rgb(0.45, 0.5, 0.58) }
  );
}

/**
 * 1. Generate HR Document PDF (LOI, Offer, Appointment, Experience, Relieving, etc.)
 */
export async function generateHrDocumentPdf(doc, employee) {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const brand = doc.assigned_brand || employee?.assigned_brand || 'Growhys Innovations';
  const accent = BRAND_COLORS[brand] || BRAND_COLORS['Growhys Innovations'];
  const logoImg = await tryEmbedLogo(pdfDoc, brand);

  let page = pdfDoc.addPage([595.28, 841.89]); // A4
  const { width, height } = page.getSize();

  // Top Accent Bar
  page.drawRectangle({ x: 0, y: height - 8, width, height: 8, color: accent });

  // Letterhead
  const textStartX = logoImg ? 180 : 45;
  if (logoImg) {
    const dims = logoImg.scaleToFit(120, 44);
    page.drawImage(logoImg, { x: 45, y: height - 66, width: dims.width, height: dims.height });
  }
  page.drawText(LEGAL_EMPLOYER.name, {
    x: textStartX,
    y: height - 35,
    size: 13,
    font: bold,
    color: rgb(0.04, 0.07, 0.14),
  });
  page.drawText(`Operating Brand / Business Unit: ${brand}`, {
    x: textStartX,
    y: height - 49,
    size: 8.5,
    font,
    color: accent,
  });
  page.drawText(`CIN: ${LEGAL_EMPLOYER.cin}`, {
    x: textStartX,
    y: height - 62,
    size: 8,
    font,
    color: rgb(0.35, 0.4, 0.48),
  });

  page.drawLine({
    start: { x: 45, y: height - 78 },
    end: { x: width - 45, y: height - 78 },
    thickness: 1,
    color: rgb(0.85, 0.88, 0.92),
  });

  let y = height - 106;
  const ensureSpace = (needed = 40) => {
    if (y - needed < 75) {
      drawFooter(page, font, width);
      page = pdfDoc.addPage([595.28, 841.89]);
      page.drawRectangle({ x: 0, y: height - 6, width, height: 6, color: accent });
      y = height - 50;
    }
  };

  // Title & Metadata
  page.drawText(String(doc.document_type || '').toUpperCase(), {
    x: 45,
    y,
    size: 14,
    font: bold,
    color: rgb(0.04, 0.07, 0.14),
  });
  y -= 18;
  page.drawText(`Ref: ${doc.document_number}   |   Issue Date: ${String(doc.issue_date || '').slice(0, 10)}`, {
    x: 45,
    y,
    size: 8.5,
    font,
    color: rgb(0.35, 0.4, 0.48),
  });
  y -= 26;

  // Employee Details Box
  const lwd = doc.payload_json?.last_working_day || employee?.last_working_day || '';
  const internshipDuration = doc.payload_json?.internship_duration || '';
  const details = [
    ['Employee Name', employee?.full_name || '—'],
    ['Employee ID', employee?.employee_code || '—'],
    ['Designation', employee?.designation || '—'],
    ['Department', employee?.department || '—'],
    ['Assigned Brand', brand],
    ['Employment Type', employee?.employment_type || '—'],
    ['Date of Joining', employee?.date_of_joining ? String(employee.date_of_joining).slice(0, 10) : '—'],
    ...(internshipDuration ? [['Duration', String(internshipDuration).slice(0, 32)]] : []),
    ...(lwd ? [['Last Working Day', String(lwd).slice(0, 10)]] : []),
    ['Work Location', employee?.office_location || '—'],
  ];
  const boxHeight = Math.ceil(details.length / 2) * 18 + 16;
  page.drawRectangle({
    x: 45,
    y: y - boxHeight,
    width: width - 90,
    height: boxHeight,
    color: rgb(0.97, 0.98, 0.99),
    borderColor: rgb(0.86, 0.89, 0.93),
    borderWidth: 0.75,
  });
  let dy = y - 16;
  details.forEach(([label, val], i) => {
    const colX = i % 2 === 0 ? 55 : 310;
    page.drawText(`${label}:`, { x: colX, y: dy, size: 8, font: bold, color: rgb(0.3, 0.35, 0.42) });
    page.drawText(String(val).slice(0, 32), { x: colX + 86, y: dy, size: 8, font, color: rgb(0.05, 0.08, 0.16) });
    if (i % 2 === 1) dy -= 18;
  });
  y -= boxHeight + 22;

  // Greeting & Intro
  page.drawText(`Dear ${employee?.full_name || 'Team Member'},`, { x: 45, y, size: 10, font: bold, color: rgb(0.04, 0.07, 0.14) });
  y -= 18;

  const introLines = wrapText(
    doc.title ||
      `This document serves as your official ${doc.document_type} issued by ${LEGAL_EMPLOYER.name} (legal employer) for your assignment with ${brand}.`,
    95
  );
  for (const line of introLines) {
    ensureSpace(16);
    page.drawText(line, { x: 45, y, size: 9.5, font, color: rgb(0.15, 0.2, 0.28) });
    y -= 14;
  }
  y -= 8;

  // Compensation Breakdown Table (Salary docs) OR Internship Stipend Box
  const comp = doc.compensation || doc.payload_json?.compensation || null;
  if (comp && comp.kind === 'salary') {
    const earnings = Array.isArray(comp.earnings) ? comp.earnings : [];
    const deductions = Array.isArray(comp.deductions) ? comp.deductions : [];
    const tableW = width - 90;
    const colMonthlyX = 330;
    const colAnnualX = 445;
    const rightEdge = width - 55;

    const drawMoneyRight = (text, xRight, yPos, useBold = false, color = rgb(0.05, 0.08, 0.16), size = 8.2) => {
      const f = useBold ? bold : font;
      const w = f.widthOfTextAtSize(text, size);
      page.drawText(text, { x: xRight - w, y: yPos, size, font: f, color });
    };

    const estimatedHeight = 60 + (earnings.length + deductions.length + 5) * 18;
    ensureSpace(Math.min(estimatedHeight, 220));

    page.drawText('Compensation & Salary Structure (INR)', { x: 45, y, size: 10.5, font: bold, color: accent });
    y -= 14;

    // Header
    page.drawRectangle({ x: 45, y: y - 19, width: tableW, height: 19, color: rgb(0.04, 0.07, 0.14) });
    page.drawText('SALARY COMPONENT', { x: 54, y: y - 13, size: 7.8, font: bold, color: rgb(1, 1, 1) });
    drawMoneyRight('MONTHLY (INR)', colMonthlyX + 75, y - 13, true, rgb(1, 1, 1), 7.8);
    drawMoneyRight('ANNUAL (INR)', rightEdge, y - 13, true, rgb(1, 1, 1), 7.8);
    y -= 19;

    // Earnings rows
    earnings.forEach((row, idx) => {
      ensureSpace(20);
      y -= 17;
      if (idx % 2 === 1) {
        page.drawRectangle({ x: 45, y: y - 3, width: tableW, height: 17, color: rgb(0.97, 0.98, 0.99) });
      }
      page.drawText(String(row.label), { x: 54, y: y + 2, size: 8, font, color: rgb(0.12, 0.17, 0.25) });
      drawMoneyRight(Number(row.monthly || 0).toLocaleString('en-IN'), colMonthlyX + 75, y + 2, false);
      drawMoneyRight(Number(row.annual || 0).toLocaleString('en-IN'), rightEdge, y + 2, false);
    });

    // Gross Fixed Subtotal
    ensureSpace(22);
    y -= 19;
    page.drawRectangle({ x: 45, y: y - 3, width: tableW, height: 19, color: rgb(0.93, 0.95, 0.98) });
    page.drawText('Total Fixed Salary (Gross)', { x: 54, y: y + 3, size: 8.2, font: bold, color: rgb(0.04, 0.07, 0.14) });
    drawMoneyRight(Number(comp.fixed_monthly || 0).toLocaleString('en-IN'), colMonthlyX + 75, y + 3, true);
    drawMoneyRight(Number(comp.fixed_annual || 0).toLocaleString('en-IN'), rightEdge, y + 3, true);

    // Deductions (only shown if PF, ESI, or TDS toggled ON)
    if (deductions.length > 0) {
      deductions.forEach((row, idx) => {
        ensureSpace(20);
        y -= 17;
        if (idx % 2 === 1) {
          page.drawRectangle({ x: 45, y: y - 3, width: tableW, height: 17, color: rgb(0.99, 0.97, 0.97) });
        }
        page.drawText(`Less: ${row.label}`, { x: 54, y: y + 2, size: 8, font, color: rgb(0.55, 0.12, 0.12) });
        drawMoneyRight(Number(row.monthly || 0).toLocaleString('en-IN'), colMonthlyX + 75, y + 2, false, rgb(0.55, 0.12, 0.12));
        drawMoneyRight(Number(row.annual || 0).toLocaleString('en-IN'), rightEdge, y + 2, false, rgb(0.55, 0.12, 0.12));
      });

      ensureSpace(20);
      y -= 18;
      page.drawRectangle({ x: 45, y: y - 3, width: tableW, height: 18, color: rgb(0.98, 0.93, 0.93) });
      page.drawText('Total Deductions', { x: 54, y: y + 2, size: 8, font: bold, color: rgb(0.55, 0.12, 0.12) });
      drawMoneyRight(Number(comp.total_deductions_monthly || 0).toLocaleString('en-IN'), colMonthlyX + 75, y + 2, true, rgb(0.55, 0.12, 0.12));
      drawMoneyRight(Number(comp.total_deductions_annual || 0).toLocaleString('en-IN'), rightEdge, y + 2, true, rgb(0.55, 0.12, 0.12));
    }

    // Net In-Hand Fixed
    ensureSpace(22);
    y -= 19;
    page.drawRectangle({ x: 45, y: y - 3, width: tableW, height: 19, color: rgb(0.92, 0.97, 0.94) });
    page.drawText('Net Fixed In-Hand (Estimated)', { x: 54, y: y + 3, size: 8.2, font: bold, color: rgb(0.06, 0.38, 0.22) });
    drawMoneyRight(Number(comp.net_monthly || 0).toLocaleString('en-IN'), colMonthlyX + 75, y + 3, true, rgb(0.06, 0.38, 0.22));
    drawMoneyRight(Number(comp.net_annual || 0).toLocaleString('en-IN'), rightEdge, y + 3, true, rgb(0.06, 0.38, 0.22));

    // Variable Salary (if > 0)
    if (Number(comp.variable_monthly || 0) > 0) {
      ensureSpace(20);
      y -= 17;
      page.drawText('Variable / Performance Pay', { x: 54, y: y + 2, size: 8, font, color: rgb(0.12, 0.17, 0.25) });
      drawMoneyRight(Number(comp.variable_monthly || 0).toLocaleString('en-IN'), colMonthlyX + 75, y + 2, false);
      drawMoneyRight(Number(comp.variable_annual || 0).toLocaleString('en-IN'), rightEdge, y + 2, false);
    }

    // Total CTC Banner
    ensureSpace(28);
    y -= 23;
    page.drawRectangle({ x: 45, y: y - 4, width: tableW, height: 22, color: accent });
    page.drawText('TOTAL COST TO COMPANY (CTC)', { x: 54, y: y + 4, size: 8.5, font: bold, color: rgb(1, 1, 1) });
    drawMoneyRight(formatINR(comp.total_ctc_monthly), colMonthlyX + 75, y + 4, true, rgb(1, 1, 1), 8.2);
    drawMoneyRight(formatINR(comp.total_ctc_annual), rightEdge, y + 4, true, rgb(1, 1, 1), 8.2);

    y -= 16;
    page.drawText(`Total Annual CTC in Words: ${numberToIndianWords(comp.total_ctc_annual)}`, {
      x: 45, y, size: 7.8, font: bold, color: rgb(0.25, 0.3, 0.38),
    });
    if (deductions.length === 0) {
      y -= 11;
      page.drawText('Note: Statutory deductions (PF / ESI / TDS) are not deducted in the above estimate.', {
        x: 45, y, size: 7.2, font, color: rgb(0.45, 0.5, 0.58),
      });
    }
    y -= 16;
  } else if (comp && comp.kind === 'internship') {
    ensureSpace(58);
    const isPaid = comp.internship_type === 'paid';
    const boxH = isPaid ? 50 : 38;
    page.drawText('Internship Compensation Details', { x: 45, y, size: 10.5, font: bold, color: accent });
    y -= 12;
    page.drawRectangle({
      x: 45,
      y: y - boxH,
      width: width - 90,
      height: boxH,
      color: rgb(0.97, 0.98, 0.99),
      borderColor: accent,
      borderWidth: 0.9,
    });
    if (isPaid) {
      page.drawText(`Compensation Type: Paid Internship`, { x: 56, y: y - 16, size: 8.8, font: bold, color: rgb(0.06, 0.38, 0.22) });
      page.drawText(`Monthly Stipend: ${formatINR(comp.stipend_amount)}`, { x: 290, y: y - 16, size: 9.2, font: bold, color: rgb(0.04, 0.07, 0.14) });
      page.drawText(`In Words: ${numberToIndianWords(comp.stipend_amount)} per month`, { x: 56, y: y - 34, size: 8, font, color: rgb(0.25, 0.3, 0.38) });
    } else {
      page.drawText('Compensation Type: Unpaid Internship', { x: 56, y: y - 16, size: 8.8, font: bold, color: rgb(0.04, 0.07, 0.14) });
      page.drawText('No monetary stipend is applicable for this internship opportunity.', { x: 56, y: y - 30, size: 8, font, color: rgb(0.35, 0.4, 0.48) });
    }
    y -= boxH + 18;
  }

  // Clauses
  const clauses = Array.isArray(doc.clauses_json) ? doc.clauses_json : [];
  if (clauses.length) {
    ensureSpace(24);
    page.drawText('Terms & Conditions', { x: 45, y, size: 10.5, font: bold, color: accent });
    y -= 16;
    for (const clause of clauses) {
      const wrapped = wrapText(clause, 98);
      for (const line of wrapped) {
        ensureSpace(14);
        page.drawText(line, { x: 45, y, size: 8.8, font, color: rgb(0.15, 0.2, 0.28) });
        y -= 12.5;
      }
      y -= 4;
    }
  }

  // Custom Remarks
  if (doc.custom_remarks) {
    y -= 6;
    ensureSpace(24);
    page.drawText('Additional Notes / Remarks', { x: 45, y, size: 10, font: bold, color: accent });
    y -= 15;
    for (const line of wrapText(doc.custom_remarks, 96)) {
      ensureSpace(14);
      page.drawText(line, { x: 45, y, size: 9, font, color: rgb(0.15, 0.2, 0.28) });
      y -= 13;
    }
  }

  // Signatory (embed uploaded authorized signature image above line)
  const sigUrl = doc.signature_url || doc.payload_json?.signature_url || '';
  const sigImg = await tryEmbedImageFromUrl(pdfDoc, sigUrl);

  y -= 28;
  ensureSpace(120);
  const headingY = y;
  page.drawText('For Growhys Innovations Private Limited', { x: 45, y: headingY, size: 9.5, font: bold, color: rgb(0.04, 0.07, 0.14) });
  y = headingY - 68;
  if (sigImg) {
    const sDims = sigImg.scaleToFit(140, 42);
    page.drawImage(sigImg, { x: 45, y: y + 14, width: sDims.width, height: sDims.height });
  }
  page.drawLine({ start: { x: 45, y: y + 10 }, end: { x: 205, y: y + 10 }, thickness: 0.7, color: rgb(0.5, 0.55, 0.62) });
  page.drawText(doc.signatory_name || LEGAL_EMPLOYER.signatory, { x: 45, y: y - 4, size: 9.5, font: bold, color: rgb(0.04, 0.07, 0.14) });
  page.drawText(doc.signatory_designation || LEGAL_EMPLOYER.signatory_designation, { x: 45, y: y - 16, size: 8.5, font, color: rgb(0.35, 0.4, 0.48) });

  page.drawText('Employee Acceptance', { x: width - 190, y: headingY, size: 9.5, font: bold, color: rgb(0.04, 0.07, 0.14) });
  page.drawLine({ start: { x: width - 190, y: y + 10 }, end: { x: width - 45, y: y + 10 }, thickness: 0.7, color: rgb(0.5, 0.55, 0.62) });
  page.drawText('Signature & Date', { x: width - 190, y: y - 4, size: 8, font, color: rgb(0.4, 0.45, 0.52) });

  drawFooter(page, font, width);
  return await pdfDoc.save();
}

/**
 * 2. Generate Payslip PDF
 */
export async function generatePayslipPdf(payroll, employee) {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const brand = payroll.assigned_brand || employee?.assigned_brand || 'Growhys Innovations';
  const accent = BRAND_COLORS[brand] || BRAND_COLORS['Growhys Innovations'];
  const logoImg = await tryEmbedLogo(pdfDoc, brand);

  const page = pdfDoc.addPage([595.28, 841.89]);
  const { width, height } = page.getSize();
  page.drawRectangle({ x: 0, y: height - 8, width, height: 8, color: accent });

  if (logoImg) {
    const dims = logoImg.scaleToFit(120, 42);
    page.drawImage(logoImg, { x: 45, y: height - 62, width: dims.width, height: dims.height });
  }
  page.drawText(LEGAL_EMPLOYER.name, { x: logoImg ? 180 : 45, y: height - 38, size: 13, font: bold, color: rgb(0.04, 0.07, 0.14) });
  page.drawText(`SALARY SLIP — ${payroll.salary_month}   |   Brand: ${brand}`, { x: logoImg ? 180 : 45, y: height - 53, size: 8.5, font, color: accent });
  page.drawLine({ start: { x: 45, y: height - 74 }, end: { x: width - 45, y: height - 74 }, thickness: 1, color: rgb(0.85, 0.88, 0.92) });

  let y = height - 98;
  page.drawText(`Payslip #: ${payroll.payslip_number}   |   Status: ${payroll.approval_status}   |   Rev: ${payroll.revision_number || 1}`, {
    x: 45, y, size: 8.5, font, color: rgb(0.35, 0.4, 0.48),
  });
  y -= 18;

  // Employee Summary Box
  const info = [
    ['Employee Name', employee?.full_name],
    ['Employee ID', employee?.employee_code],
    ['Designation', employee?.designation],
    ['Department', employee?.department],
    ['Date of Joining', employee?.date_of_joining ? String(employee.date_of_joining).slice(0, 10) : '—'],
    ['Assigned Brand', brand],
    ['Working Days', `${payroll.working_days}`],
    ['Present / Payable', `${payroll.present_days} / ${payroll.payable_days}`],
    ['Paid Leaves', `${payroll.paid_leaves}`],
    ['Unpaid Leaves', `${payroll.unpaid_leaves}`],
    ...(employee?.bank_account_no ? [['Bank Account', `${employee.bank_account_no}${employee.bank_ifsc ? ` (${employee.bank_ifsc})` : ''}`]] : []),
    ...(employee?.pan_number ? [['PAN', employee.pan_number]] : []),
    ...(employee?.uan_number ? [['UAN (PF)', employee.uan_number]] : []),
  ];
  const hBox = Math.ceil(info.length / 2) * 17 + 16;
  page.drawRectangle({ x: 45, y: y - hBox, width: width - 90, height: hBox, color: rgb(0.97, 0.98, 0.99), borderColor: rgb(0.85, 0.88, 0.92), borderWidth: 0.75 });
  let iy = y - 16;
  info.forEach(([k, v], idx) => {
    const cx = idx % 2 === 0 ? 55 : 310;
    page.drawText(`${k}:`, { x: cx, y: iy, size: 8.2, font: bold, color: rgb(0.3, 0.35, 0.42) });
    page.drawText(String(v ?? '—'), { x: cx + 92, y: iy, size: 8.2, font, color: rgb(0.05, 0.08, 0.16) });
    if (idx % 2 === 1) iy -= 17;
  });
  y -= hBox + 24;

  // Earnings vs Deductions Two-Column Table
  const earnings = [
    ['Basic', payroll.basic_salary],
    ['HRA', payroll.hra],
    ['Special Allowance', payroll.special_allowance],
    ['Travel / Conveyance Allowance (TA)', payroll.other_allowances],
    ['Incentives', payroll.incentives],
    ['Variable Component', payroll.other_earnings],
    ['Bonus', payroll.bonus],
  ];
  const deductions = [
    ['PF Deduction', payroll.pf_deduction],
    ['ESI Deduction', payroll.esi_deduction],
    ['Prof. Tax', payroll.professional_tax],
    ['TDS', payroll.tds_deduction],
    ['Unpaid Leave Deduction', payroll.unpaid_leave_deduction],
    ['Other Deductions', payroll.other_deductions],
  ];

  // Header row
  page.drawRectangle({ x: 45, y: y - 22, width: width - 90, height: 22, color: rgb(0.04, 0.07, 0.14) });
  page.drawText('EARNINGS', { x: 55, y: y - 15, size: 8.5, font: bold, color: rgb(1, 1, 1) });
  page.drawText('AMOUNT', { x: 230, y: y - 15, size: 8.5, font: bold, color: rgb(1, 1, 1) });
  page.drawText('DEDUCTIONS', { x: 310, y: y - 15, size: 8.5, font: bold, color: rgb(1, 1, 1) });
  page.drawText('AMOUNT', { x: 485, y: y - 15, size: 8.5, font: bold, color: rgb(1, 1, 1) });
  y -= 22;

  const maxRows = Math.max(earnings.length, deductions.length);
  for (let i = 0; i < maxRows; i++) {
    y -= 20;
    if (i % 2 === 1) {
      page.drawRectangle({ x: 45, y: y - 4, width: width - 90, height: 20, color: rgb(0.97, 0.98, 0.99) });
    }
    if (earnings[i]) {
      page.drawText(earnings[i][0], { x: 55, y: y + 2, size: 8.5, font, color: rgb(0.15, 0.2, 0.28) });
      page.drawText(Number(earnings[i][1] || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 }), { x: 225, y: y + 2, size: 8.5, font, color: rgb(0.05, 0.08, 0.16) });
    }
    if (deductions[i]) {
      page.drawText(deductions[i][0], { x: 310, y: y + 2, size: 8.5, font, color: rgb(0.15, 0.2, 0.28) });
      page.drawText(Number(deductions[i][1] || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 }), { x: 480, y: y + 2, size: 8.5, font, color: rgb(0.05, 0.08, 0.16) });
    }
  }

  y -= 24;
  page.drawRectangle({ x: 45, y: y - 2, width: width - 90, height: 24, color: rgb(0.93, 0.95, 0.98) });
  page.drawText('Gross Earnings', { x: 55, y: y + 6, size: 9, font: bold, color: rgb(0.04, 0.07, 0.14) });
  page.drawText(formatINR(payroll.gross_earnings), { x: 195, y: y + 6, size: 8.5, font: bold, color: rgb(0.04, 0.07, 0.14) });
  page.drawText('Total Deductions', { x: 310, y: y + 6, size: 9, font: bold, color: rgb(0.04, 0.07, 0.14) });
  page.drawText(formatINR(payroll.total_deductions), { x: 455, y: y + 6, size: 8.5, font: bold, color: rgb(0.04, 0.07, 0.14) });

  // Net Salary Banner
  y -= 48;
  page.drawRectangle({ x: 45, y: y - 8, width: width - 90, height: 46, color: accent });
  page.drawText('NET SALARY PAYABLE', { x: 58, y: y + 18, size: 9, font: bold, color: rgb(1, 1, 1) });
  page.drawText(formatINR(payroll.net_salary), { x: width - 190, y: y + 15, size: 15, font: bold, color: rgb(1, 1, 1) });
  page.drawText(`In Words: ${numberToIndianWords(payroll.net_salary)}`, { x: 58, y: y + 2, size: 8, font, color: rgb(0.95, 0.97, 1) });

  y -= 46;
  page.drawText('This is a computer-generated payslip from the Growhys Innovations HR & Finance Portal.', {
    x: 45, y, size: 8, font, color: rgb(0.45, 0.5, 0.58),
  });

  drawFooter(page, font, width);
  return await pdfDoc.save();
}

/**
 * 3. Generate Tax / Service / Itemised Billing Invoice PDF
 */
export async function generateInvoicePdf(inv) {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const brand = inv.assigned_brand || 'Growhys Innovations';
  const accent = BRAND_COLORS[brand] || BRAND_COLORS['Growhys Innovations'];
  const logoImg = await tryEmbedLogo(pdfDoc, brand);

  // Support both legacy array items_json and new { mode, items, meta } format
  const rawPayload = inv.items_json;
  const isWrapped = rawPayload && !Array.isArray(rawPayload) && typeof rawPayload === 'object';
  const mode = isWrapped ? (rawPayload.mode || 'service') : 'service';
  const items = isWrapped ? (Array.isArray(rawPayload.items) ? rawPayload.items : []) : (Array.isArray(rawPayload) ? rawPayload : []);
  const meta = isWrapped ? (rawPayload.meta || {}) : {};
  const isItemised = mode === 'itemised';

  const pageSize = isItemised ? [841.89, 595.28] : [595.28, 841.89]; // Landscape A4 for rich itemised commission table
  let page = pdfDoc.addPage(pageSize);
  const { width, height } = page.getSize();
  page.drawRectangle({ x: 0, y: height - 8, width, height: 8, color: accent });

  if (logoImg) {
    const dims = logoImg.scaleToFit(120, 42);
    page.drawImage(logoImg, { x: 45, y: height - 64, width: dims.width, height: dims.height });
  }
  page.drawText(String(inv.invoice_type || (isItemised ? 'ITEMISED BILLING INVOICE' : 'SERVICE INVOICE')).toUpperCase(), {
    x: width - 255, y: height - 35, size: 13.5, font: bold, color: accent,
  });
  page.drawText(`Invoice #: ${inv.invoice_number}`, { x: width - 255, y: height - 50, size: 8.5, font: bold, color: rgb(0.05, 0.08, 0.16) });
  page.drawText(`Date: ${String(inv.invoice_date || '').slice(0, 10)}  |  Due: ${inv.due_date ? String(inv.due_date).slice(0, 10) : '—'}`, {
    x: width - 255, y: height - 60, size: 7.5, font, color: rgb(0.35, 0.4, 0.48),
  });
  if (meta.place_of_supply) {
    page.drawText(`Place of Supply: ${meta.place_of_supply}`, {
      x: width - 255, y: height - 70, size: 7.5, font: bold, color: rgb(0.15, 0.2, 0.28),
    });
  }

  page.drawLine({ start: { x: 45, y: height - 80 }, end: { x: width - 45, y: height - 80 }, thickness: 1, color: rgb(0.85, 0.88, 0.92) });

  let y = height - 100;
  const rightColX = isItemised ? 440 : 310;

  // Issued By / Billed To
  page.drawText('ISSUED BY', { x: 45, y, size: 8, font: bold, color: accent });
  page.drawText('BILL TO', { x: rightColX, y, size: 8, font: bold, color: accent });
  y -= 13;
  page.drawText(inv.issued_by_name || LEGAL_EMPLOYER.name, { x: 45, y, size: 9.5, font: bold, color: rgb(0.04, 0.07, 0.14) });
  page.drawText(inv.issued_to_name || '—', { x: rightColX, y, size: 9.5, font: bold, color: rgb(0.04, 0.07, 0.14) });
  y -= 12;
  page.drawText(`Brand: ${brand}  |  CIN: ${LEGAL_EMPLOYER.cin}`, { x: 45, y, size: 7.8, font, color: rgb(0.3, 0.35, 0.42) });
  if (inv.issued_to_contact_person) {
    page.drawText(`Attn: ${inv.issued_to_contact_person}`, { x: rightColX, y, size: 7.8, font, color: rgb(0.3, 0.35, 0.42) });
  }
  y -= 11;
  if (inv.issued_by_gstin) page.drawText(`GSTIN: ${inv.issued_by_gstin}`, { x: 45, y, size: 7.8, font, color: rgb(0.2, 0.25, 0.32) });
  const billToIds = [
    inv.issued_to_gstin ? `GSTIN: ${inv.issued_to_gstin}` : '',
    meta.issued_to_pan ? `PAN: ${meta.issued_to_pan}` : '',
  ].filter(Boolean).join('   |   ');
  if (billToIds) page.drawText(billToIds, { x: rightColX, y, size: 7.8, font: bold, color: rgb(0.15, 0.2, 0.28) });
  y -= 11;

  const toAddrLines = wrapText(inv.issued_to_address || '', isItemised ? 62 : 44).slice(0, 2);
  const byAddrLines = wrapText(inv.issued_by_address || LEGAL_EMPLOYER.address, isItemised ? 60 : 42).slice(0, 2);
  for (let i = 0; i < Math.max(toAddrLines.length, byAddrLines.length); i++) {
    if (byAddrLines[i]) page.drawText(byAddrLines[i], { x: 45, y, size: 7.3, font, color: rgb(0.4, 0.45, 0.52) });
    if (toAddrLines[i]) page.drawText(toAddrLines[i], { x: rightColX, y, size: 7.3, font, color: rgb(0.4, 0.45, 0.52) });
    y -= 10;
  }

  y -= 14;

  // Table Rendering: Itemised Billing vs Service Invoice
  if (isItemised) {
    const refColHeader = meta.ref_label === 'Application No.' ? 'APPLICATION NO.' : 'LEAD ID';
    const cols = [
      { label: 'STUDENT NAME', x: 50, max: 18 },
      { label: refColHeader, x: 148, max: 14 },
      { label: 'UNIVERSITY', x: 222, max: 18 },
      { label: 'PROGRAM / SPECIALISATION', x: 325, max: 26 },
      { label: 'BASE COMM.', x: 472, max: 11 },
      { label: 'COMM %', x: 540, max: 7 },
      { label: 'BASE AMT', x: 588, max: 11 },
      { label: 'GST %', x: 654, max: 7 },
      { label: 'TOTAL INCL.', x: 706, max: 14 },
    ];
    page.drawRectangle({ x: 45, y: y - 20, width: width - 90, height: 20, color: rgb(0.04, 0.07, 0.14) });
    for (const c of cols) {
      page.drawText(c.label, { x: c.x, y: y - 13, size: 6.4, font: bold, color: rgb(1, 1, 1) });
    }
    y -= 20;

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      y -= 19;
      if (y < 145) {
        drawFooter(page, font, width);
        page = pdfDoc.addPage(pageSize);
        page.drawRectangle({ x: 0, y: height - 6, width, height: 6, color: accent });
        y = height - 45;
      }
      const progDisplay = it.specialisation
        ? `${it.program || ''} - ${it.specialisation}`.trim()
        : String(it.program || '—');
      if (i % 2 === 1) page.drawRectangle({ x: 45, y: y - 4, width: width - 90, height: 19, color: rgb(0.97, 0.98, 0.99) });
      page.drawText(String(it.student_name || '—').slice(0, 18), { x: 50, y: y + 2, size: 7.2, font, color: rgb(0.08, 0.12, 0.2) });
      page.drawText(String(it.lead_id || '—').slice(0, 14), { x: 148, y: y + 2, size: 7.2, font, color: rgb(0.25, 0.3, 0.38) });
      page.drawText(String(it.university || '—').slice(0, 18), { x: 222, y: y + 2, size: 7.2, font, color: rgb(0.1, 0.14, 0.22) });
      page.drawText(progDisplay.slice(0, 28), { x: 325, y: y + 2, size: 7.2, font, color: rgb(0.1, 0.14, 0.22) });
      page.drawText(Number(it.base_commissionable || 0).toLocaleString('en-IN'), { x: 472, y: y + 2, size: 7.2, font, color: rgb(0.1, 0.14, 0.22) });
      page.drawText(`${it.commission_percent || 0}%`, { x: 540, y: y + 2, size: 7.2, font, color: rgb(0.1, 0.14, 0.22) });
      page.drawText(Number(it.base_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 }), { x: 588, y: y + 2, size: 7.2, font, color: rgb(0.05, 0.08, 0.16) });
      page.drawText(`${it.gst_rate || 0}%`, { x: 654, y: y + 2, size: 7.2, font, color: rgb(0.1, 0.14, 0.22) });
      page.drawText(Number(it.total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 }), { x: 706, y: y + 2, size: 7.2, font: bold, color: rgb(0.04, 0.07, 0.14) });
    }
  } else {
    page.drawRectangle({ x: 45, y: y - 22, width: width - 90, height: 22, color: rgb(0.04, 0.07, 0.14) });
    page.drawText('DESCRIPTION', { x: 55, y: y - 15, size: 8, font: bold, color: rgb(1, 1, 1) });
    page.drawText('QTY', { x: 290, y: y - 15, size: 8, font: bold, color: rgb(1, 1, 1) });
    page.drawText('RATE', { x: 340, y: y - 15, size: 8, font: bold, color: rgb(1, 1, 1) });
    page.drawText('GST %', { x: 410, y: y - 15, size: 8, font: bold, color: rgb(1, 1, 1) });
    page.drawText('AMOUNT', { x: 470, y: y - 15, size: 8, font: bold, color: rgb(1, 1, 1) });
    y -= 22;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      y -= 22;
      if (i % 2 === 1) page.drawRectangle({ x: 45, y: y - 4, width: width - 90, height: 22, color: rgb(0.97, 0.98, 0.99) });
      page.drawText(String(item.description || '').slice(0, 42), { x: 55, y: y + 3, size: 8.5, font, color: rgb(0.1, 0.14, 0.22) });
      page.drawText(String(item.quantity || 1), { x: 290, y: y + 3, size: 8.5, font, color: rgb(0.1, 0.14, 0.22) });
      page.drawText(Number(item.unit_price || 0).toLocaleString('en-IN'), { x: 340, y: y + 3, size: 8.5, font, color: rgb(0.1, 0.14, 0.22) });
      page.drawText(`${item.gst_rate || 0}%`, { x: 410, y: y + 3, size: 8.5, font, color: rgb(0.1, 0.14, 0.22) });
      page.drawText(Number(item.total || item.quantity * item.unit_price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 }), {
        x: 470, y: y + 3, size: 8.5, font: bold, color: rgb(0.04, 0.07, 0.14),
      });
    }
  }

  y -= 28;

  // Bank Details Box on Left
  const bankTopY = y + 8;
  if (inv.bank_details || inv.upi_info) {
    const bankLines = [
      ...String(inv.bank_details || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
      inv.upi_info ? `UPI: ${inv.upi_info}` : '',
    ].filter(Boolean).slice(0, 5);
    const boxH = bankLines.length * 12 + 22;
    page.drawRectangle({
      x: 45, y: bankTopY - boxH, width: isItemised ? 360 : 280, height: boxH,
      color: rgb(0.97, 0.98, 0.99), borderColor: rgb(0.84, 0.87, 0.92), borderWidth: 0.7,
    });
    page.drawText('BANK ACCOUNT DETAILS', { x: 55, y: bankTopY - 13, size: 7.5, font: bold, color: accent });
    let by = bankTopY - 26;
    for (const ln of bankLines) {
      page.drawText(ln.slice(0, isItemised ? 62 : 46), { x: 55, y: by, size: 7.5, font, color: rgb(0.2, 0.25, 0.32) });
      by -= 12;
    }
  }

  // Totals on Right (pixel-aligned, clean spacing with zero overlap)
  const rightEdgeX = width - 55;
  const totalsBoxX = width - 255;
  const totalsBoxW = width - 45 - totalsBoxX;

  const totals = [
    ['Taxable / Base Amt', formatINR(inv.taxable_value)],
    ...(Number(inv.cgst_amount) > 0 ? [['CGST', formatINR(inv.cgst_amount)]] : []),
    ...(Number(inv.sgst_amount) > 0 ? [['SGST', formatINR(inv.sgst_amount)]] : []),
    ...(Number(inv.igst_amount) > 0 ? [['IGST', formatINR(inv.igst_amount)]] : []),
  ];
  for (const [lbl, val] of totals) {
    const valW = font.widthOfTextAtSize(val, 8.5);
    page.drawText(lbl, { x: totalsBoxX + 10, y, size: 8.5, font, color: rgb(0.32, 0.37, 0.45) });
    page.drawText(val, { x: rightEdgeX - valW, y, size: 8.5, font, color: rgb(0.05, 0.08, 0.16) });
    y -= 17;
  }

  // Clear breathing room before the TOTAL banner
  y -= 10;
  const barHeight = 26;
  const barY = y - 10;
  const totalValStr = formatINR(inv.total_amount);
  const totalValW = bold.widthOfTextAtSize(totalValStr, 9.5);

  page.drawRectangle({ x: totalsBoxX, y: barY, width: totalsBoxW, height: barHeight, color: accent });
  page.drawText('TOTAL INCL. GST', { x: totalsBoxX + 10, y: barY + 9, size: 8.5, font: bold, color: rgb(1, 1, 1) });
  page.drawText(totalValStr, { x: rightEdgeX - totalValW, y: barY + 9, size: 9.5, font: bold, color: rgb(1, 1, 1) });

  // Amount in Words + Authorized Signatory
  const afterY = Math.min(barY - 22, bankTopY - 88);
  page.drawText(`Amount in Words: ${numberToIndianWords(inv.total_amount)}`, { x: 45, y: afterY, size: 8.2, font: bold, color: rgb(0.15, 0.2, 0.28) });

  // Authorized Signatory Signature Image
  const sigImg = await tryEmbedImageFromUrl(pdfDoc, meta.signature_url || '');
  const sigX = width - 205;
  const sigBaseY = Math.max(76, afterY - 64);
  page.drawText('For Growhys Innovations Pvt. Ltd.', { x: sigX, y: sigBaseY + 52, size: 8, font: bold, color: rgb(0.04, 0.07, 0.14) });
  if (sigImg) {
    const sDims = sigImg.scaleToFit(125, 34);
    page.drawImage(sigImg, { x: sigX, y: sigBaseY + 10, width: sDims.width, height: sDims.height });
  }
  page.drawLine({ start: { x: sigX, y: sigBaseY + 6 }, end: { x: width - 45, y: sigBaseY + 6 }, thickness: 0.7, color: rgb(0.5, 0.55, 0.62) });
  page.drawText(meta.signatory_name || LEGAL_EMPLOYER.signatory, { x: sigX, y: sigBaseY - 6, size: 8, font: bold, color: rgb(0.04, 0.07, 0.14) });
  page.drawText(meta.signatory_designation || 'Authorized Signatory', { x: sigX, y: sigBaseY - 16, size: 7.2, font, color: rgb(0.4, 0.45, 0.52) });

  drawFooter(page, font, width);
  return await pdfDoc.save();
}
