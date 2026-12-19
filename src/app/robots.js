export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://growhys.in';
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
