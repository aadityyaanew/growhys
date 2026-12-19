import HeroSection from '@/components/home/HeroSection';
import AboutPreview from '@/components/home/AboutPreview';
import VerticalsGrid from '@/components/home/VerticalsGrid';
import BrandsShowcase from '@/components/home/BrandsShowcase';
import BusinessApproach from '@/components/home/BusinessApproach';
import ImpactSection from '@/components/home/ImpactSection';
import WhyGrowhys from '@/components/home/WhyGrowhys';
import CareersPreview from '@/components/home/CareersPreview';
import CorporateCredentials from '@/components/home/CorporateCredentials';
import ContactCTA from '@/components/home/ContactCTA';
import {
  getSiteSettings,
  getPageSections,
  getBrands,
  getVerticals,
  getImpactMetrics,
  getActiveJobs,
} from '@/lib/cms';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [settings, sections, brands, verticals, metrics, jobs] = await Promise.all([
    getSiteSettings(),
    getPageSections('home'),
    getBrands(),
    getVerticals(),
    getImpactMetrics(),
    getActiveJobs({ limit: 3 }),
  ]);

  return (
    <>
      <HeroSection hero={sections.hero} settings={settings} brands={brands} />
      <AboutPreview section={sections.about_intro} settings={settings} />
      <VerticalsGrid verticals={verticals} />
      <BrandsShowcase brands={brands} />
      <BusinessApproach />
      <ImpactSection metrics={metrics} />
      <WhyGrowhys />
      <CareersPreview jobs={jobs} />
      <CorporateCredentials settings={settings} />
      <ContactCTA settings={settings} />
    </>
  );
}
