import Script from 'next/script';
import './globals.css';
import { getSiteSettings } from '@/lib/cms';
import CookieConsent from '@/components/layout/CookieConsent';

export async function generateMetadata() {
  const settings = await getSiteSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://growhys.in';
  const title = settings.seo_title || 'Growhys Innovations Private Limited | Education, Technology & Skills';
  const description =
    settings.seo_description ||
    'Growhys Innovations Private Limited is an Indian corporate education technology company operating Hyskilled and Compare Degree across education marketing, student counseling, and skill development.';

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | Growhys Innovations Private Limited`,
    },
    description,
    keywords: [
      'Growhys Innovations Private Limited',
      'Education Marketing Company',
      'Online Education Marketing',
      'University Admission Counseling',
      'Student Counseling Services',
      'Skill Development Training',
      'Professional Training Institute',
      'Hyskilled',
      'Compare Degree',
    ],
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      url: siteUrl,
      siteName: 'Growhys Innovations Private Limited',
      title,
      description,
      images: [{ url: '/images/growhys-logo.jpg', width: 600, height: 600, alt: 'Growhys Innovations Logo' }],
    },
    alternates: { canonical: siteUrl },
    robots: { index: true, follow: true },
  };
}

export default async function RootLayout({ children }) {
  const settings = await getSiteSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://growhys.in';
  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.company_name,
    url: siteUrl,
    logo: `${siteUrl}/images/growhys-logo.jpg`,
    email: settings.email,
    telephone: settings.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '19th Floor, A-1915A, Tower-A, Spectrum Metro Mall, Sector 75, Gardenia Gateway',
      addressLocality: 'Gautambuddha Nagar',
      addressRegion: 'Uttar Pradesh',
      postalCode: '201316',
      addressCountry: 'IN',
    },
    founder: { '@type': 'Person', name: settings.managing_director },
    subOrganization: [
      { '@type': 'Organization', name: 'Hyskilled' },
      { '@type': 'Organization', name: 'Compare Degree' },
    ],
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans bg-white text-[#0B1224] antialiased selection:bg-[#0052FF]/15 selection:text-[#0052FF]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        {gaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        )}
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
