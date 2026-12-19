import { query } from '@/lib/db';

export async function logPortalAudit({
  user,
  action,
  module,
  entityType = null,
  entityId = null,
  details = '',
}) {
  try {
    await query(
      `INSERT INTO portal_audit_logs (user_id, user_name, user_role, action, module, entity_type, entity_id, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user?.id || null,
        user?.full_name || 'System',
        user?.role || 'system',
        action,
        module,
        entityType,
        entityId ? String(entityId) : null,
        String(details || '').slice(0, 2000),
      ]
    );
  } catch (err) {
    console.error('[PORTAL AUDIT ERROR]', err?.message);
  }
}

export async function logPortalLogin({ userId, email, status, ip, userAgent }) {
  try {
    await query(
      `INSERT INTO portal_login_history (user_id, email_attempted, status, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?)`,
      [userId || null, email || '', status, String(ip || '').slice(0, 60), String(userAgent || '').slice(0, 250)]
    );
  } catch (err) {
    console.error('[PORTAL LOGIN LOG ERROR]', err?.message);
  }
}
