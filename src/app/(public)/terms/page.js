export const metadata = {
  title: 'Terms & Conditions',
};

export default function TermsPage() {
  return (
    <section className="py-16 lg:py-24 bg-white">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-[#0B1224]">Terms &amp; Conditions</h1>
        <p className="mt-2 text-sm text-slate-500">
          Growhys Innovations Private Limited (CIN: U85220UP2025PTC228032)
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-lg font-bold text-[#0B1224]">1. Acceptance of Terms</h2>
            <p className="mt-2">
              By accessing this website, you agree to comply with these Terms &amp; Conditions and all applicable Indian laws and regulations.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-[#0B1224]">2. Corporate Information &amp; Operating Brands</h2>
            <p className="mt-2">
              This website represents Growhys Innovations Private Limited and provides information regarding its operating brands, including Hyskilled and Compare Degree. External brand websites may maintain separate terms specific to their respective services.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-[#0B1224]">3. Career Applications &amp; Submissions</h2>
            <p className="mt-2">
              Candidates submitting applications warrant that all information and uploaded documents are accurate. Submission of an application does not guarantee an interview or employment offer.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-[#0B1224]">4. Intellectual Property</h2>
            <p className="mt-2">
              All brand assets, logos, text, and interface components displayed on this website belong to Growhys Innovations Private Limited unless otherwise credited.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-[#0B1224]">5. Contact</h2>
            <p className="mt-2">
              For legal or corporate inquiries, please reach out to{' '}
              <a href="mailto:info@growhysinnovations.com" className="text-[#0052FF] font-semibold">info@growhysinnovations.com</a>.
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}
