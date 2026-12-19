import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

for (const file of ['.env.local', '.env']) {
  const full = path.join(process.cwd(), file);
  if (fs.existsSync(full)) {
    for (const line of fs.readFileSync(full, 'utf8').split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const idx = trimmed.indexOf('=');
      if (idx === -1) continue;
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

const DB_NAME = process.env.DB_NAME || 'growhys_db';

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: DB_NAME,
    multipleStatements: true,
  });

  const sql = fs
    .readFileSync(path.join(process.cwd(), 'database', 'internal_portal_schema.sql'), 'utf8')
    .replace(/CREATE DATABASE[\s\S]*?;/gi, '')
    .replace(/USE\s+`?[^;`]+`?\s*;/gi, '');
  await conn.query(sql);
  console.log(`Internal portal schema ensured for "${DB_NAME}".`);

  // Seed default Super Admin, HR Manager, and Finance Manager accounts
  const accounts = [
    {
      name: 'Sanjeev Kumar',
      username: 'superadmin',
      email: process.env.PORTAL_ADMIN_EMAIL || 'superadmin@growhysinnovations.com',
      password: process.env.PORTAL_ADMIN_PASSWORD || 'GrowhysPortal@2026!',
      role: 'super_admin',
      perms: ['dashboard', 'employees', 'attendance', 'documents', 'payroll', 'invoices', 'reports', 'settings', 'users', 'audit'],
    },
    {
      name: 'HR Department',
      username: 'hrmanager',
      email: process.env.PORTAL_HR_EMAIL || 'hr@growhysinnovations.com',
      password: process.env.PORTAL_HR_PASSWORD || 'GrowhysHR@2026!',
      role: 'hr_manager',
      perms: ['dashboard', 'employees', 'attendance', 'documents', 'payroll', 'reports'],
    },
    {
      name: 'Finance Department',
      username: 'financemanager',
      email: process.env.PORTAL_FINANCE_EMAIL || 'finance@growhysinnovations.com',
      password: process.env.PORTAL_FINANCE_PASSWORD || 'GrowhysFin@2026!',
      role: 'finance_manager',
      perms: ['dashboard', 'payroll', 'invoices', 'reports'],
    },
  ];

  for (const a of accounts) {
    const hash = await bcrypt.hash(a.password, 12);
    await conn.execute(
      `INSERT IGNORE INTO portal_users (full_name, username, email, password_hash, role, permissions, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [a.name, a.username, a.email, hash, a.role, JSON.stringify(a.perms)]
    );
    console.log(`Portal user ready: ${a.role} → ${a.email}`);
  }

  // Seed default portal settings & template config
  const settings = [
    ['legal_employer', 'Growhys Innovations Private Limited', 'company'],
    ['cin', 'U85220UP2025PTC228032', 'company'],
    ['registered_address', '19th Floor, A-1915A, Tower-A, Spectrum Metro Mall, Sector 75, Gardenia Gateway, Gautambuddha Nagar, Uttar Pradesh - 201316, India', 'company'],
    ['email', 'info@growhysinnovations.com', 'company'],
    ['phone', '+91 8076480188', 'company'],
    ['gstin', '', 'company'],
    ['signatory_name', 'Sanjeev Kumar', 'templates'],
    ['signatory_designation', 'Managing Director', 'templates'],
    ['invoice_prefix', 'GRW-INV', 'finance'],
    ['bank_details', '', 'finance'],
  ];
  for (const [k, v, cat] of settings) {
    await conn.execute(
      'INSERT IGNORE INTO portal_settings (setting_key, setting_value, category) VALUES (?, ?, ?)',
      [k, v, cat]
    );
  }

  console.log('Internal portal seed complete! No fabricated employees or invoices inserted.');
  await conn.end();
}

main().catch((err) => {
  console.error('Portal seed failed:', err.message);
  process.exit(1);
});
