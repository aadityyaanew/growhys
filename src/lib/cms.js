import { query } from './db';
import {
  COMPANY_DEFAULTS,
  DEFAULT_BRANDS,
  DEFAULT_VERTICALS,
  DEFAULT_IMPACT_METRICS,
  DEFAULT_LEADERSHIP,
} from './constants';
import { safeJsonParse } from './utils';

export async function getSiteSettings() {
  try {
    const rows = await query('SELECT setting_key, setting_value FROM site_settings');
    const merged = { ...COMPANY_DEFAULTS };
    for (const row of rows) {
      merged[row.setting_key] = row.setting_value ?? '';
    }
    return merged;
  } catch {
    return { ...COMPANY_DEFAULTS };
  }
}

export async function getPageSections(pageSlug) {
  try {
    const rows = await query(
      'SELECT * FROM page_sections WHERE page_slug = ? ORDER BY sort_order ASC, id ASC',
      [pageSlug]
    );
    const map = {};
    for (const row of rows) {
      map[row.section_key] = {
        ...row,
        extra_json: safeJsonParse(row.extra_json, {}),
      };
    }
    return map;
  } catch {
    return {};
  }
}

export async function getBrands({ includeInactive = false } = {}) {
  try {
    const sql = includeInactive
      ? 'SELECT * FROM brands ORDER BY sort_order ASC, id ASC'
      : "SELECT * FROM brands WHERE status != 'inactive' ORDER BY sort_order ASC, id ASC";
    const rows = await query(sql);
    if (!rows.length) return DEFAULT_BRANDS;
    return rows.map((r) => ({
      ...r,
      features_json: safeJsonParse(r.features_json, []),
    }));
  } catch {
    return DEFAULT_BRANDS;
  }
}

export async function getVerticals({ includeUnpublished = false } = {}) {
  try {
    const sql = includeUnpublished
      ? 'SELECT * FROM business_verticals ORDER BY sort_order ASC, id ASC'
      : 'SELECT * FROM business_verticals WHERE is_published = 1 ORDER BY sort_order ASC, id ASC';
    const rows = await query(sql);
    if (!rows.length) return DEFAULT_VERTICALS;
    return rows.map((r) => ({
      ...r,
      highlights_json: safeJsonParse(r.highlights_json, []),
    }));
  } catch {
    return DEFAULT_VERTICALS;
  }
}

export async function getImpactMetrics({ includeUnpublished = false } = {}) {
  try {
    const sql = includeUnpublished
      ? 'SELECT * FROM impact_metrics ORDER BY sort_order ASC, id ASC'
      : 'SELECT * FROM impact_metrics WHERE is_published = 1 ORDER BY sort_order ASC, id ASC';
    const rows = await query(sql);
    if (!rows.length) return DEFAULT_IMPACT_METRICS;
    return rows;
  } catch {
    return DEFAULT_IMPACT_METRICS;
  }
}

export async function getLeadership({ includeUnpublished = false } = {}) {
  try {
    const sql = includeUnpublished
      ? 'SELECT * FROM leadership ORDER BY sort_order ASC, id ASC'
      : 'SELECT * FROM leadership WHERE is_published = 1 ORDER BY sort_order ASC, id ASC';
    const rows = await query(sql);
    if (!rows.length) return DEFAULT_LEADERSHIP;
    return rows;
  } catch {
    return DEFAULT_LEADERSHIP;
  }
}

export async function getActiveJobs({ listingType = null, limit = 50 } = {}) {
  try {
    const params = [];
    let sql = "SELECT * FROM job_listings WHERE status = 'active'";
    if (listingType === 'job' || listingType === 'internship') {
      sql += ' AND listing_type = ?';
      params.push(listingType);
    }
    sql += ' ORDER BY created_at DESC LIMIT ?';
    params.push(Number(limit));
    return await query(sql, params);
  } catch {
    return [];
  }
}
