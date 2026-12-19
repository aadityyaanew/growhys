export const COMPANY_DEFAULTS = {
  company_name: 'Growhys Innovations Private Limited',
  short_name: 'Growhys Innovations',
  company_type: 'Private Limited Company',
  cin: 'U85220UP2025PTC228032',
  gst_status: 'Registered',
  gst_number: '', // Confidential unless explicitly added by admin
  iec_status: 'Registered',
  iec_number: '', // Confidential unless explicitly added by admin
  msme_status: 'Registered',
  msme_number: '', // Confidential unless explicitly added by admin
  managing_director: 'Sanjeev Kumar',
  phone: '+91 8076480188',
  email: 'info@growhysinnovations.com',
  tagline: 'Education | Technology | Skills | Career Development',
  headquarters:
    '19th Floor, A-1915A, Tower-A, Spectrum Metro Mall, Sector 75, Gardenia Gateway, Gautambuddha Nagar, Uttar Pradesh - 201316, India',
  logo_url: '/images/growhys-logo.jpg',
};

export const ADMIN_ROLES = [
  { value: 'super_admin', label: 'Super Admin', description: 'Full access to all CMS, careers, enquiries, and user management.' },
  { value: 'content_manager', label: 'Content Manager', description: 'Manage pages, brands, verticals, impact metrics, and leadership.' },
  { value: 'hr_manager', label: 'HR Manager', description: 'Manage jobs, internships, and candidate applications.' },
  { value: 'career_manager', label: 'Career Manager', description: 'Manage job postings and view assigned career applications.' },
  { value: 'enquiry_manager', label: 'Enquiry Manager', description: 'View, update, note, and export website enquiries.' },
];

export const ROLE_PERMISSIONS = {
  super_admin: ['dashboard', 'content', 'brands', 'verticals', 'impact', 'leadership', 'careers', 'applications', 'enquiries', 'users'],
  content_manager: ['dashboard', 'content', 'brands', 'verticals', 'impact', 'leadership'],
  hr_manager: ['dashboard', 'careers', 'applications'],
  career_manager: ['dashboard', 'careers', 'applications'],
  enquiry_manager: ['dashboard', 'enquiries'],
};

export const APPLICATION_STATUSES = [
  'New Application',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
  'On Hold',
];

export const ENQUIRY_CATEGORIES = [
  'General Enquiry',
  'Business Enquiry',
  'University Partnership',
  'Student Enquiry',
  'Career Enquiry',
];

export const ENQUIRY_STATUSES = [
  'New',
  'In Progress',
  'Contacted',
  'Resolved',
  'Archived',
];

export const INTERNSHIP_DEPARTMENTS = [
  'Digital Marketing',
  'Sales & Business Development',
  'Student Counseling',
  'Human Resources',
  'Graphic Design',
  'Web Development',
  'Content Creation',
  'Education Operations',
];

export const CORE_VALUES = [
  {
    title: 'Integrity',
    description: 'We act with honesty, accountability, and ethical responsibility across every student, partner, and corporate interaction.',
    icon: 'ShieldCheck',
  },
  {
    title: 'Innovation',
    description: 'We leverage modern digital tools, data-driven outreach, and AI-enabled learning to improve how education and skills are delivered.',
    icon: 'Sparkles',
  },
  {
    title: 'Student Success',
    description: 'Every program recommendation, counseling call, and training pathway is built around tangible learner outcomes.',
    icon: 'GraduationCap',
  },
  {
    title: 'Transparency',
    description: 'Clear program comparisons, verified university details, and straightforward admission guidance without hidden agendas.',
    icon: 'Eye',
  },
  {
    title: 'Excellence',
    description: 'Disciplined execution across education marketing, university partnerships, operations, and professional training.',
    icon: 'Award',
  },
  {
    title: 'Continuous Learning',
    description: 'In a fast-evolving economy, we foster a culture of upskilling, curiosity, and adaptability inside and outside our organization.',
    icon: 'BookOpen',
  },
  {
    title: 'Collaboration',
    description: 'Stronger ecosystems emerge when students, universities, mentors, and industry partners work together with shared goals.',
    icon: 'Handshake',
  },
];

export const DEFAULT_BRANDS = [
  {
    id: 1,
    slug: 'hyskilled',
    name: 'Hyskilled',
    tagline: "Build What's Next.",
    category: 'AI-Powered Learning & Skill Development',
    short_description:
      'An AI-powered learning, skill development, and professional training platform equipping learners with industry-oriented technical and non-technical capabilities.',
    full_description:
      'Hyskilled bridges the divide between academic theory and modern workplace demands. Through structured training programs, live learning sessions, practical projects, and dedicated mentorship, Hyskilled prepares students and working professionals for high-growth career pathways.',
    features_json: [
      'Industry-oriented training programs',
      'Technical and non-technical courses',
      'Live learning and practical projects',
      'Expert mentorship',
      'Career-oriented skill development',
      'Resume-building assistance',
      'Interview preparation',
      'Professional development',
      'Updated industry-relevant skills',
    ],
    logo_url: '/images/hyskilled-logo.jpg',
    banner_url: '',
    accent_color: '#C8102E',
    secondary_color: '#881337',
    website_url: 'https://hyskilled.com',
    cta_label: 'Explore Hyskilled',
    status: 'active',
    sort_order: 1,
  },
  {
    id: 2,
    slug: 'compare-degree',
    name: 'Compare Degree',
    tagline: 'Smart Decisions, Brighter Futures',
    category: 'Online Education Discovery & Counseling',
    short_description:
      'An online education discovery, university comparison, admission guidance, and student counseling platform helping learners make confident academic decisions.',
    full_description:
      'Compare Degree empowers prospective students to explore online undergraduate and postgraduate programs across partner universities. With structured comparisons on curriculum, fees, and eligibility backed by experienced admission counselors, students navigate higher education with clarity.',
    features_json: [
      'University comparison',
      'Online UG and PG degree programs',
      'Program and fee comparison',
      'University information',
      'Eligibility guidance',
      'Admission counseling',
      'Expert student support',
      'Education decision assistance',
    ],
    logo_url: '/images/compare-degree-logo.jpg',
    banner_url: '',
    accent_color: '#991B1B',
    secondary_color: '#DC2626',
    website_url: 'https://comparedegree.com',
    cta_label: 'Explore Compare Degree',
    status: 'active',
    sort_order: 2,
  },
];

export const DEFAULT_VERTICALS = [
  {
    id: 1,
    slug: 'education-marketing-lead-generation',
    title: 'Education Marketing & Lead Generation',
    short_description:
      'Performance-driven digital outreach, student lead generation, and admission inquiry campaigns engineered for universities and education institutions.',
    full_description:
      'Growhys Innovations supports universities and educational institutions in scaling their digital presence and reaching qualified prospective learners through targeted, compliant, and measurable marketing programs.',
    highlights_json: [
      'Digital marketing campaigns',
      'Student lead generation',
      'Performance marketing',
      'Admission inquiries',
      'Marketing strategy',
      'Education-focused digital outreach',
    ],
    icon_name: 'TrendingUp',
    accent_color: '#0052FF',
    is_featured: 1,
    is_published: 1,
    sort_order: 1,
  },
  {
    id: 2,
    slug: 'university-partnerships-online-education',
    title: 'University Partnerships & Online Education',
    short_description:
      'Strategic collaborations with universities and education partners to expand awareness and access to accredited online higher education programs.',
    full_description:
      'We partner closely with universities and academic providers to present online UG, PG, and executive programs accurately to learners nationwide, maintaining high standards of transparency and partner alignment.',
    highlights_json: [
      'Online UG & PG program promotion',
      'Institutional outreach support',
      'Academic partner coordination',
      'Transparent program positioning',
      'Pan-India learner reach',
    ],
    icon_name: 'Building2',
    accent_color: '#6D28D9',
    is_featured: 1,
    is_published: 1,
    sort_order: 2,
  },
  {
    id: 3,
    slug: 'student-counseling-admission-assistance',
    title: 'Student Counseling & Admission Guidance',
    short_description:
      'Dedicated counseling support helping students compare universities, assess fees, verify eligibility, and select the right academic pathway.',
    full_description:
      'Experienced counselors guide learners step by step—evaluating degree options, comparing fee structures, explaining eligibility criteria, and providing clarity throughout the admission journey.',
    highlights_json: [
      'Understand available degree programs',
      'Compare universities side by side',
      'Evaluate fees and course structures',
      'Understand eligibility criteria',
      'Explore suitable academic opportunities',
      'Make informed education decisions',
    ],
    icon_name: 'Compass',
    accent_color: '#E11D8F',
    is_featured: 1,
    is_published: 1,
    sort_order: 3,
  },
  {
    id: 4,
    slug: 'skill-development-professional-training',
    title: 'Skill Development & Professional Training',
    short_description:
      'Practical, mentor-led upskilling and professional training delivered through Hyskilled across technical and non-technical domains.',
    full_description:
      'Through our operating brand Hyskilled, Growhys develops career-ready talent using structured curricula, hands-on projects, live mentorship, and continuous industry alignment.',
    highlights_json: [
      'Technical and non-technical courses',
      'Live learning and practical projects',
      'Industry expert mentorship',
      'Structured career tracks',
      'Practical skill development',
    ],
    icon_name: 'Cpu',
    accent_color: '#FF6B00',
    is_featured: 1,
    is_published: 1,
    sort_order: 4,
  },
  {
    id: 5,
    slug: 'career-readiness-employability-support',
    title: 'Career Readiness & Employability Support',
    short_description:
      'Resume building, interview preparation, workplace communication, and employability frameworks designed to improve career transitions.',
    full_description:
      'Beyond knowledge acquisition, we equip learners with the confidence, portfolio clarity, and interview readiness needed to pursue meaningful professional roles.',
    highlights_json: [
      'Resume-building assistance',
      'Mock interviews & feedback',
      'Professional communication',
      'Portfolio & career guidance',
    ],
    icon_name: 'Briefcase',
    accent_color: '#0EA5E9',
    is_featured: 1,
    is_published: 1,
    sort_order: 5,
  },
  {
    id: 6,
    slug: 'digital-education-solutions',
    title: 'Digital Education Solutions',
    short_description:
      'Technology-enabled platforms and operational workflows connecting learners, academic partners, and skill ecosystems seamlessly.',
    full_description:
      'From discovery portals to AI-assisted learning ecosystems, Growhys builds and operates digital platforms that simplify how education is discovered, delivered, and scaled.',
    highlights_json: [
      'Discovery & comparison platforms',
      'AI-powered learning workflows',
      'Lead routing & counseling enablement',
      'Scalable digital infrastructure',
    ],
    icon_name: 'Globe',
    accent_color: '#7C3AED',
    is_featured: 1,
    is_published: 1,
    sort_order: 6,
  },
];

export const DEFAULT_IMPACT_METRICS = [
  {
    id: 1,
    metric_key: 'students_guided',
    label: 'Students Guided',
    value_number: null,
    suffix: '+',
    description: 'Learners supported with education discovery and counseling.',
    is_verified: 0,
    is_published: 1,
    sort_order: 1,
  },
  {
    id: 2,
    metric_key: 'university_partnerships',
    label: 'University Partnerships',
    value_number: null,
    suffix: '+',
    description: 'Academic and online education partner networks.',
    is_verified: 0,
    is_published: 1,
    sort_order: 2,
  },
  {
    id: 3,
    metric_key: 'training_programs',
    label: 'Training Programs',
    value_number: null,
    suffix: '+',
    description: 'Structured skill and professional training initiatives.',
    is_verified: 0,
    is_published: 1,
    sort_order: 3,
  },
  {
    id: 4,
    metric_key: 'skills_developed',
    label: 'Skills Developed',
    value_number: null,
    suffix: '+',
    description: 'Industry-relevant technical and non-technical competencies.',
    is_verified: 0,
    is_published: 1,
    sort_order: 4,
  },
];

export const DEFAULT_LEADERSHIP = [
  {
    id: 1,
    full_name: 'Sanjeev Kumar',
    designation: 'Managing Director',
    photo_url: '',
    short_bio:
      'Sanjeev Kumar leads Growhys Innovations Private Limited as Managing Director, guiding the organization’s vision to build an integrated ecosystem across online education, student counseling, digital outreach, and industry-ready skill development.',
    philosophy:
      'Sustainable growth in education comes from placing learner clarity and real employability at the center of every partnership and platform we build.',
    linkedin_url: '',
    email: 'info@growhysinnovations.com',
    is_published: 1,
    sort_order: 1,
  },
];
