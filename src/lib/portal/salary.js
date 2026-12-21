export const SALARY_DOC_TYPES = [
  'Offer Letter',
  'Appointment Letter',
  'Promotion Letter',
  'Salary Revision Letter',
];

export const INTERNSHIP_DOC_TYPE = 'Internship Offer Letter';

export const INTERNSHIP_DURATION_DOC_TYPES = [
  'Internship Offer Letter',
  'Internship Completion Certificate',
  'Internship Experience Letter',
];

export const LWD_DOC_TYPES = [
  'Experience Letter',
  'Relieving Letter',
  'Internship Completion Certificate',
  'Internship Experience Letter',
];

export function isSalaryDocType(docType) {
  return SALARY_DOC_TYPES.includes(String(docType || '').trim());
}

export function isInternshipDocType(docType) {
  return String(docType || '').trim() === INTERNSHIP_DOC_TYPE;
}

export function hasInternshipDuration(docType) {
  return INTERNSHIP_DURATION_DOC_TYPES.includes(String(docType || '').trim());
}

export function isLwdDocType(docType) {
  return LWD_DOC_TYPES.includes(String(docType || '').trim());
}

/**
 * Automatically calculates standard Indian salary brackets from Fixed Salary,
 * Variable Salary, and optional statutory deductions (PF, ESI, TDS).
 */
export function calculateSalaryBreakdown({
  fixed_salary = 0,
  variable_salary = 0,
  salary_basis = 'monthly', // 'monthly' | 'annual'
  deduct_pf = false,
  deduct_esi = false,
  deduct_pt = false,
  pt_amount = 200,
  deduct_tds = false,
  tds_percent = 10,
} = {}) {
  const divisor = salary_basis === 'annual' ? 12 : 1;
  const fixedMonthly = Math.max(0, Math.round((Number(fixed_salary) || 0) / divisor));
  const variableMonthly = Math.max(0, Math.round((Number(variable_salary) || 0) / divisor));
  const tdsRate = Math.min(100, Math.max(0, Number(tds_percent) || 0));
  const ptMonthly = deduct_pt ? Math.max(0, Math.round(Number(pt_amount) || 0)) : 0;

  // Earnings brackets (always sum exactly to fixedMonthly)
  const basic = Math.round(fixedMonthly * 0.5);
  const hra = Math.round(basic * 0.4); // 20% of fixed
  const ta = Math.min(1600, Math.round(fixedMonthly * 0.1));
  const special = Math.max(0, fixedMonthly - (basic + hra + ta));

  // Deductions (only when toggled ON)
  const pf = deduct_pf ? Math.round(Math.min(basic, 15000) * 0.12) : 0;
  const esiEligible = fixedMonthly > 0 && fixedMonthly <= 21000;
  const esi = deduct_esi && esiEligible ? Math.round(fixedMonthly * 0.0075) : 0;
  const tds = deduct_tds ? Math.round((fixedMonthly * tdsRate) / 100) : 0;
  const totalDeductions = pf + esi + ptMonthly + tds;

  const netMonthly = Math.max(0, fixedMonthly - totalDeductions);
  const totalCtcMonthly = fixedMonthly + variableMonthly;

  const earnings = [
    { label: 'Basic', monthly: basic, annual: basic * 12 },
    { label: 'HRA', monthly: hra, annual: hra * 12 },
    { label: 'Special Allowance', monthly: special, annual: special * 12 },
    { label: 'Travel / Conveyance Allowance (TA)', monthly: ta, annual: ta * 12 },
  ];

  const deductions = [];
  if (deduct_pf) {
    deductions.push({
      label: 'PF Deduction',
      monthly: pf,
      annual: pf * 12,
    });
  }
  if (deduct_esi) {
    deductions.push({
      label: esiEligible ? 'ESI Deduction' : 'ESI Deduction (Not Applicable > INR 21,000/mo)',
      monthly: esi,
      annual: esi * 12,
    });
  }
  if (deduct_pt) {
    deductions.push({
      label: 'Prof. Tax',
      monthly: ptMonthly,
      annual: ptMonthly * 12,
    });
  }
  if (deduct_tds) {
    deductions.push({
      label: `TDS (@ ${tdsRate}%)`,
      monthly: tds,
      annual: tds * 12,
    });
  }

  return {
    salary_basis,
    fixed_monthly: fixedMonthly,
    fixed_annual: fixedMonthly * 12,
    variable_monthly: variableMonthly,
    variable_annual: variableMonthly * 12,
    total_ctc_monthly: totalCtcMonthly,
    total_ctc_annual: totalCtcMonthly * 12,
    deduct_pf: Boolean(deduct_pf),
    deduct_esi: Boolean(deduct_esi),
    deduct_pt: Boolean(deduct_pt),
    pt_amount: ptMonthly,
    deduct_tds: Boolean(deduct_tds),
    tds_percent: tdsRate,
    esi_eligible: esiEligible,
    earnings,
    deductions,
    total_deductions_monthly: totalDeductions,
    total_deductions_annual: totalDeductions * 12,
    net_monthly: netMonthly,
    net_annual: netMonthly * 12,
  };
}
