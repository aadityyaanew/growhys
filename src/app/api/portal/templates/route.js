import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser, hasPortalPermission } from '@/lib/portal/auth';

export async function GET() {
  const user = await getCurrentPortalUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const rows = await query('SELECT setting_key, setting_value FROM portal_settings');
    const settings = {};
    for (const r of rows) settings[r.setting_key] = r.setting_value ?? '';
    return NextResponse.json({ settings });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function PUT(request) {
  const user = await getCurrentPortalUser();
  if (!user || !hasPortalPermission(user, 'settings')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { settings } = await request.json();
  for (const [k, v] of Object.entries(settings || {})) {
    await query(
      `INSERT INTO portal_settings (setting_key, setting_value, category) VALUES (?, ?, 'company')
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [k, String(v ?? '')]
    );
  }
  return NextResponse.json({ success: true });
}
