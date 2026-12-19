import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { getSiteSettings, getBrands } from '@/lib/cms';

export default async function PublicLayout({ children }) {
  const [settings, brands] = await Promise.all([
    getSiteSettings(),
    getBrands({ includeInactive: false }),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar settings={settings} brands={brands} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} brands={brands} />
    </div>
  );
}
