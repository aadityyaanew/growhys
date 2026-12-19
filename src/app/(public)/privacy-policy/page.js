export const metadata = {
  title: 'Privacy Policy',
};

export default function PrivacyPolicyPage() {
  return (
    <section className="py-16 lg:py-24 bg-white">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 prose prose-slate">
        <h1 className="text-3xl font-extrabold text-[#0B1224]">Privacy Policy</h1>
        <p className="mt-2 text-sm text-slate-500">
          Growhys Innovations Private Limited (CIN: U85220UP2025PTC228032)
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-lg font-bold text-[#0B1224]">1. Information We Collect</h2>
            <p className="mt-2">
              When you submit a contact enquiry, partnership request, or career/internship application on our website, we collect personal information such as your name, email address, phone number, city, educational details, organization name, and uploaded resume documents.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-[#0B1224]">2. How We Use Information</h2>
            <p className="mt-2">
              Collected information is used strictly to respond to your enquiries, evaluate job and internship applications, coordinate university or business partnerships, and maintain secure internal records. We do not sell personal data to third parties.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-[#0B1224]">3. Data Security &amp; Storage</h2>
            <p className="mt-2">
              We apply role-based access controls, encrypted password storage, secure server-side validation, and protected object storage for uploaded candidate resumes.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-[#0B1224]">4. Cookies</h2>
            <p className="mt-2">
              Essential cookies are used for secure authentication and core website functionality. Optional analytics cookies may be enabled with your consent.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-[#0B1224]">5. Contact</h2>
            <p className="mt-2">
              For privacy questions or data removal requests, email{' '}
              <a href="mailto:info@growhysinnovations.com" className="text-[#0052FF] font-semibold">info@growhysinnovations.com</a>{' '}
              or call +91 8076480188.
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}
