export default function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://growhys.in';
  const routes = ['', '/about', '/verticals', '/brands', '/careers', '/contact', '/privacy-policy', '/terms'];
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' || route === '/careers' ? 'weekly' : 'monthly',
    priority: route === '' ? 1.0 : route === '/brands' || route === '/careers' ? 0.9 : 0.8,
  }));
}
