import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hasPermission } from '@/lib/auth';
import { getSiteSettings } from '@/lib/cms';

export async function GET() {
  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'content')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const { settings } = await request.json();
    if (!settings || typeof settings !== 'object') {
      return NextResponse.json({ error: 'Invalid settings payload' }, { status: 400 });
    }
    for (const [key, value] of Object.entries(settings)) {
      await query(
        `INSERT INTO site_settings (setting_key, setting_value, category)
         VALUES (?, ?, 'general')
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [String(key).slice(0, 120), String(value ?? '')]
      );
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
