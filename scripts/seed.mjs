import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

// Load .env.local or .env manually (zero extra deps)
for (const file of ['.env.local', '.env']) {
  const full = path.join(process.cwd(), file);
  if (fs.existsSync(full)) {
    const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
    for (const line of lines) {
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
  console.log('Connecting to MySQL...');
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: DB_NAME,
    multipleStatements: true,
  });

  // 1. Run schema.sql (strip CREATE DATABASE / USE for managed/shared MySQL hosts like Hostinger)
  const schemaPath = path.join(process.cwd(), 'database', 'schema.sql');
  const schemaSql = fs
    .readFileSync(schemaPath, 'utf8')
    .replace(/CREATE DATABASE[\s\S]*?;/gi, '')
    .replace(/USE\s+`?[^;`]+`?\s*;/gi, '');
  await conn.query(schemaSql);
  console.log(`Schema ensured for database "${DB_NAME}".`);

  // 2. Seed initial Super Admin
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@growhys.in';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Growhys@2025!';
  const adminName = process.env.SEED_ADMIN_NAME || 'Sanjeev Kumar';
  const hash = await bcrypt.hash(adminPassword, 12);

  await conn.execute(
    `INSERT INTO admin_users (full_name, email, password_hash, role, permissions, is_active)
     VALUES (?, ?, ?, 'super_admin', ?, 1)
     ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)`,
    [
      adminName,
      adminEmail,
      hash,
      JSON.stringify([
        'dashboard', 'content', 'brands', 'verticals', 'impact',
        'leadership', 'careers', 'applications', 'enquiries', 'users',
      ]),
    ]
  );
  console.log(`Super Admin ready: ${adminEmail}`);

  // 3. Seed site_settings
  const settings = [
    ['company_name', 'Growhys Innovations Private Limited', 'corporate'],
    ['short_name', 'Growhys Innovations', 'corporate'],
    ['company_type', 'Private Limited Company', 'corporate'],
    ['cin', 'U85220UP2025PTC228032', 'corporate'],
    ['gst_status', 'Registered', 'corporate'],
    ['gst_number', '', 'corporate'],
    ['iec_status', 'Registered', 'corporate'],
    ['iec_number', '', 'corporate'],
    ['msme_status', 'Registered', 'corporate'],
    ['msme_number', '', 'corporate'],
    ['managing_director', 'Sanjeev Kumar', 'corporate'],
    ['phone', '+91 8076480188', 'contact'],
    ['email', 'info@growhysinnovations.com', 'contact'],
    ['headquarters', '19th Floor, A-1915A, Tower-A, Spectrum Metro Mall, Sector 75, Gardenia Gateway, Gautambuddha Nagar, Uttar Pradesh - 201316, India', 'contact'],
    ['tagline', 'Education | Technology | Skills | Career Development', 'branding'],
    ['logo_url', '/images/growhys-logo.jpg', 'branding'],
    ['seo_title', 'Growhys Innovations Private Limited | Education, Technology & Skills', 'seo'],
    ['seo_description', 'Growhys Innovations Private Limited is an Indian corporate education technology organization operating Hyskilled and Compare Degree across online education marketing, student counseling, and skill development.', 'seo'],
    ['footer_summary', 'An Indian education technology and skill development parent organization operating Hyskilled and Compare Degree to bridge learning and meaningful careers.', 'footer'],
  ];
  for (const [k, v, cat] of settings) {
    await conn.execute(
      `INSERT IGNORE INTO site_settings (setting_key, setting_value, category) VALUES (?, ?, ?)`,
      [k, v, cat]
    );
  }

  // 4. Seed page_sections
  const sections = [
    [
      'home', 'hero',
      'Building Opportunities Through Education, Technology & Skills.',
      'Growhys Innovations Private Limited connects learners, universities, and industry expectations through technology-enabled discovery, transparent admission guidance, and practical skill development.',
      '', '', 'Explore Our Brands', '/brands',
      JSON.stringify({ secondary_cta_label: 'Get in Touch', secondary_cta_href: '/contact', eyebrow: 'Parent Organization • EdTech & Skill Ecosystem' }),
      1, 1,
    ],
    [
      'home', 'about_intro',
      'An Integrated Corporate Ecosystem for Learning & Employability',
      'Growhys Innovations Private Limited operates at the intersection of online higher education, digital outreach, student counseling, and professional upskilling.',
      'As the parent organization behind Hyskilled and Compare Degree, we partner with universities, academic providers, and mentors to build clear, transparent pathways from education to meaningful career outcomes.',
      '', 'Learn About Growhys', '/about', JSON.stringify({}), 2, 1,
    ],
    [
      'about', 'story',
      'Our Story',
      'Built to bring structure, transparency, and real-world relevance to India’s evolving education landscape.',
      'Growhys Innovations Private Limited was incorporated in 2025 with a clear conviction: students and institutions deserve better alignment. Through dedicated digital platforms, ethical counseling frameworks, and mentor-led skill programs, we are creating an ecosystem where academic discovery and employability reinforce each other.',
      '', '', '', JSON.stringify({}), 1, 1,
    ],
    [
      'about', 'vision',
      'Our Vision',
      '',
      'To create an integrated education and career ecosystem that empowers individuals through accessible education, relevant skills and meaningful career opportunities.',
      '', '', '', JSON.stringify({}), 2, 1,
    ],
    [
      'about', 'mission',
      'Our Mission',
      '',
      'To bridge the gap between education and employability by connecting students with suitable academic programs, professional training, mentorship and career development opportunities.',
      '', '', '', JSON.stringify({}), 3, 1,
    ],
    [
      'about', 'philosophy',
      'Business Philosophy',
      'Long-term credibility over short-term volume.',
      'We operate as a structured corporate partner—focused on compliant education outreach, honest student guidance, measurable institutional support, and practical training that holds real value in the workplace.',
      '', '', '', JSON.stringify({}), 4, 1,
    ],
  ];
  for (const s of sections) {
    await conn.execute(
      `INSERT IGNORE INTO page_sections
        (page_slug, section_key, title, subtitle, body, media_url, cta_label, cta_href, extra_json, sort_order, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      s
    );
  }

  // 5. Seed Brands
  await conn.execute(
    `INSERT IGNORE INTO brands
      (slug, name, tagline, category, short_description, full_description, features_json, logo_url, accent_color, secondary_color, website_url, cta_label, status, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?), (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)`,
    [
      'hyskilled', 'Hyskilled', "Build What's Next.", 'AI-Powered Learning & Skill Development',
      'An AI-powered learning, skill development, and professional training platform equipping learners with industry-oriented technical and non-technical capabilities.',
      'Hyskilled bridges the divide between academic theory and modern workplace demands. Through structured training programs, live learning sessions, practical projects, and dedicated mentorship, Hyskilled prepares students and working professionals for high-growth career pathways.',
      JSON.stringify([
        'Industry-oriented training programs', 'Technical and non-technical courses',
        'Live learning and practical projects', 'Expert mentorship',
        'Career-oriented skill development', 'Resume-building assistance',
        'Interview preparation', 'Professional development', 'Updated industry-relevant skills',
      ]),
      '/images/hyskilled-logo.jpg', '#C8102E', '#881337', 'https://hyskilled.com', 'Explore Hyskilled', 1,

      'compare-degree', 'Compare Degree', 'Smart Decisions, Brighter Futures', 'Online Education Discovery & Counseling',
      'An online education discovery, university comparison, admission guidance, and student counseling platform helping learners make confident academic decisions.',
      'Compare Degree empowers prospective students to explore online undergraduate and postgraduate programs across partner universities. With structured comparisons on curriculum, fees, and eligibility backed by experienced admission counselors, students navigate higher education with clarity.',
      JSON.stringify([
        'University comparison', 'Online UG and PG degree programs',
        'Program and fee comparison', 'University information',
        'Eligibility guidance', 'Admission counseling',
        'Expert student support', 'Education decision assistance',
      ]),
      '/images/compare-degree-logo.jpg', '#991B1B', '#DC2626', 'https://comparedegree.com', 'Explore Compare Degree', 2,
    ]
  );

  // 6. Seed Business Verticals
  const verticals = [
    [
      'education-marketing-lead-generation', 'Education Marketing & Lead Generation',
      'Performance-driven digital outreach, student lead generation, and admission inquiry campaigns engineered for universities and education institutions.',
      'Growhys Innovations supports universities and educational institutions in scaling their digital presence and reaching qualified prospective learners through targeted, compliant, and measurable marketing programs.',
      ['Digital marketing campaigns', 'Student lead generation', 'Performance marketing', 'Admission inquiries', 'Marketing strategy', 'Education-focused digital outreach'],
      'TrendingUp', '#0052FF', 1,
    ],
    [
      'university-partnerships-online-education', 'University Partnerships & Online Education',
      'Strategic collaborations with universities and education partners to expand awareness and access to accredited online higher education programs.',
      'We partner closely with universities and academic providers to present online UG, PG, and executive programs accurately to learners nationwide, maintaining high standards of transparency and partner alignment.',
      ['Online UG & PG program promotion', 'Institutional outreach support', 'Academic partner coordination', 'Transparent program positioning', 'Pan-India learner reach'],
      'Building2', '#6D28D9', 2,
    ],
    [
      'student-counseling-admission-assistance', 'Student Counseling & Admission Guidance',
      'Dedicated counseling support helping students compare universities, assess fees, verify eligibility, and select the right academic pathway.',
      'Experienced counselors guide learners step by step—evaluating degree options, comparing fee structures, explaining eligibility criteria, and providing clarity throughout the admission journey.',
      ['Understand available degree programs', 'Compare universities side by side', 'Evaluate fees and course structures', 'Understand eligibility criteria', 'Explore suitable academic opportunities', 'Make informed education decisions'],
      'Compass', '#E11D8F', 3,
    ],
    [
      'skill-development-professional-training', 'Skill Development & Professional Training',
      'Practical, mentor-led upskilling and professional training delivered through Hyskilled across technical and non-technical domains.',
      'Through our operating brand Hyskilled, Growhys develops career-ready talent using structured curricula, hands-on projects, live mentorship, and continuous industry alignment.',
      ['Technical and non-technical courses', 'Live learning and practical projects', 'Industry expert mentorship', 'Structured career tracks', 'Practical skill development'],
      'Cpu', '#FF6B00', 4,
    ],
    [
      'career-readiness-employability-support', 'Career Readiness & Employability Support',
      'Resume building, interview preparation, workplace communication, and employability frameworks designed to improve career transitions.',
      'Beyond knowledge acquisition, we equip learners with the confidence, portfolio clarity, and interview readiness needed to pursue meaningful professional roles.',
      ['Resume-building assistance', 'Mock interviews & feedback', 'Professional communication', 'Portfolio & career guidance'],
      'Briefcase', '#0EA5E9', 5,
    ],
    [
      'digital-education-solutions', 'Digital Education Solutions',
      'Technology-enabled platforms and operational workflows connecting learners, academic partners, and skill ecosystems seamlessly.',
      'From discovery portals to AI-assisted learning ecosystems, Growhys builds and operates digital platforms that simplify how education is discovered, delivered, and scaled.',
      ['Discovery & comparison platforms', 'AI-powered learning workflows', 'Lead routing & counseling enablement', 'Scalable digital infrastructure'],
      'Globe', '#7C3AED', 6,
    ],
  ];
  for (const [slug, title, shortDesc, fullDesc, highlights, icon, color, order] of verticals) {
    await conn.execute(
      `INSERT IGNORE INTO business_verticals
        (slug, title, short_description, full_description, highlights_json, icon_name, accent_color, is_featured, is_published, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, 1, ?)`,
      [slug, title, shortDesc, fullDesc, JSON.stringify(highlights), icon, color, order]
    );
  }

  // 7. Seed Impact Metrics (strictly unverified/null until admin inputs verified numbers)
  const metrics = [
    ['students_guided', 'Students Guided', 'Learners supported with education discovery and counseling.', 1],
    ['university_partnerships', 'University Partnerships', 'Academic and online education partner networks.', 2],
    ['training_programs', 'Training Programs', 'Structured skill and professional training initiatives.', 3],
    ['skills_developed', 'Skills Developed', 'Industry-relevant technical and non-technical competencies.', 4],
  ];
  for (const [key, label, desc, order] of metrics) {
    await conn.execute(
      `INSERT IGNORE INTO impact_metrics (metric_key, label, value_number, suffix, description, is_verified, is_published, sort_order)
       VALUES (?, ?, NULL, '+', ?, 0, 1, ?)`,
      [key, label, desc, order]
    );
  }

  // 8. Seed Leadership
  const [existingLeaders] = await conn.execute('SELECT COUNT(*) AS cnt FROM leadership');
  if (existingLeaders[0].cnt === 0) {
    await conn.execute(
      `INSERT INTO leadership (full_name, designation, photo_url, short_bio, philosophy, email, is_published, sort_order)
       VALUES (?, ?, '', ?, ?, ?, 1, 1)`,
      [
        'Sanjeev Kumar',
        'Managing Director',
        'Sanjeev Kumar leads Growhys Innovations Private Limited as Managing Director, guiding the organization’s vision to build an integrated ecosystem across online education, student counseling, digital outreach, and industry-ready skill development.',
        'Sustainable growth in education comes from placing learner clarity and real employability at the center of every partnership and platform we build.',
        'info@growhysinnovations.com',
      ]
    );
  }

  console.log('Seed complete! No fake statistics or fabricated job listings were inserted.');
  console.log('You can now log in to /admin/login with:', adminEmail);
  await conn.end();
}

main().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
