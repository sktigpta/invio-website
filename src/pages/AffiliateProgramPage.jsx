import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { applySEO } from '../utils/seoHelper';
import { API_BASE_URL } from '../utils/osDetector';
import { A4DocLayout } from '../components/A4DocLayout';
import { InvioCounterFigure } from '../components/InvioCounterFigure';
import { AffiliateOnboardingForm } from '../components/AffiliateOnboardingForm';

// Replace with your live Google Form URL when ready
export const GOOGLE_FORM_APPLICATION_URL = '';

const ROLES = [
  {
    title: 'Affiliate Partner',
    mode: 'Referral-based',
    desc: 'Share Invio via your referral link, social channels, or business network.',
  },
  {
    title: 'Freelance Sales Associate',
    mode: 'Field or remote',
    desc: 'Demo Invio to local shops and help interested businesses get started.',
  },
  {
    title: 'Digital Promotion Partner',
    mode: 'Remote',
    desc: 'Promote Invio on Instagram, YouTube, Facebook, LinkedIn, blogs, or communities.',
  },
  {
    title: 'Business Development Partner',
    mode: 'Independent',
    desc: 'Connect with retailers, accountants, consultants, and trade associations.',
  },
];

const WORK_ARRANGEMENT = [
  ['Employment type', 'Independent affiliate / freelance (not salaried)'],
  ['Work schedule', 'Flexible, self-managed hours'],
  ['Work mode', 'Remote or field-based'],
  ['Qualification', 'No degree or prior experience required (freshers welcome)'],
  ['Training', 'Product walkthrough and demo materials provided'],
  ['Eligible plan', 'Invio Plus paid conversions only'],
  ['Commission', '30% share on qualifying Invio Plus sales'],
];

export function AffiliateProgramPage() {
  const [showStickyBar, setShowStickyBar] = useState(false);

  useEffect(() => {
    applySEO('opportunities-affiliate');
    window.scrollTo(0, 0);

    const onScroll = () => {
      setShowStickyBar(window.scrollY > 180);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const hasGoogleForm = Boolean(GOOGLE_FORM_APPLICATION_URL);
  const applyHref = hasGoogleForm ? GOOGLE_FORM_APPLICATION_URL : '/contact?topic=affiliate';

  return (
    <>
      {/* Sticky Sub-Header Bar on Scroll */}
      {showStickyBar && (
        <div
          className="fixed top-16 inset-x-0 z-40 flex justify-center pointer-events-none"
          role="region"
          aria-label="Affiliate application bar"
        >
          <div className="pointer-events-auto w-full max-w-[780px] px-4 sm:px-6 h-12 bg-white flex items-center justify-between gap-3 animate-slideDown">
            <span className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
              Invio Affiliate Partner Program
            </span>
            {hasGoogleForm ? (
              <a
                href={applyHref}
                target="_blank"
                rel="noopener noreferrer"
                className="h-8 px-3.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold inline-flex items-center justify-center shrink-0 transition-colors"
              >
                Apply via Google Form →
              </a>
            ) : (
              <a
                href="#apply"
                className="h-8 px-3.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold inline-flex items-center justify-center shrink-0 transition-colors"
              >
                Apply Now →
              </a>
            )}
          </div>
        </div>
      )}

      <A4DocLayout
        title="Invio Affiliate Partner Program"
        subtitle="Opportunities • Timrio & Invio • Flexible, Remote or Field-Based • No Qualification Needed"
      >
      {/* Company & Product Identity Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center gap-3">
          <img
            src="/appLogo.png"
            alt="Invio by Timrio Logo"
            className="size-10 object-contain rounded-lg border border-slate-200/80 bg-slate-50 p-1 shrink-0"
            width="40"
            height="40"
          />
          <div>
            <div className="text-sm font-semibold text-slate-900">
              Invio by Timrio
            </div>
            <div className="text-xs text-slate-500">
              Official Partner &amp; Affiliate Opportunity ·{' '}
              <a
                href="https://timrio.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#7C3AED] hover:underline font-medium"
              >
                timrio.com
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {hasGoogleForm ? (
            <a
              href={applyHref}
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 px-4 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold inline-flex items-center justify-center transition-colors"
            >
              Apply via Google Form →
            </a>
          ) : (
            <a
              href="#apply"
              className="h-9 px-4 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold inline-flex items-center justify-center transition-colors"
            >
              Apply to Become a Partner →
            </a>
          )}
          <a
            href={`${API_BASE_URL}/api/opportunities/affiliate/document?format=md`}
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 px-3.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium inline-flex items-center justify-center transition-colors"
          >
            Program Brief (.md)
          </a>
        </div>
      </div>

      <p>
        Turn your network into an opportunity. Introduce small businesses, shop owners, freelancers, and service providers to <strong>Invio</strong>, our offline-first desktop invoicing and POS software by <strong>Timrio</strong>, and earn performance-based commissions on qualifying <strong>Invio Plus</strong> sales.
      </p>

      <h2 className="text-sm font-semibold text-slate-900 pt-3">
        1. About Timrio
      </h2>
      <p>
        <img
          src="https://timrio.com/favicon.ico"
          alt="Timrio favicon"
          className="inline-block size-4 align-text-bottom mr-1.5 rounded-sm"
          width="16"
          height="16"
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <a
          href="https://timrio.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#7C3AED] hover:underline"
        >
          Timrio
        </a>{' '}
        is a technology and software company focused on building practical, reliable digital tools for everyday businesses. With Invio, Timrio helps retail stores, pharmacies, cafes, and independent professionals manage billing, GST tax invoices, and inventory without expensive monthly cloud lock-ins.
      </p>

      <h2 className="text-sm font-semibold text-slate-900 pt-3">
        2. Commission Structure (Invio Plus)
      </h2>
      <p>
        Commissions are earned on qualifying paid <strong>Invio Plus</strong> sales:
      </p>
      <ul className="list-disc pl-5 space-y-1">
        <li>
          <strong>Partner Commission (30%):</strong> Earn <strong className="tabular-nums">30%</strong> of the sales amount on every qualifying Invio Plus conversion you refer.
        </li>
      </ul>

      <h2 className="text-sm font-semibold text-slate-900 pt-3">
        3. About the Software (Invio)
      </h2>
      <p>
        Invio helps shops and independent professionals bill fast without relying on constant internet, keeping all invoices, stock, and customer records safely on their computer in local SQLite.
      </p>
      <InvioCounterFigure />
      <ul className="list-disc pl-5 space-y-1">
        <li><strong>Billing &amp; GST:</strong> Create GST and regular invoices, manage customers, products, and inventory.</li>
        <li><strong>Printing &amp; Branding:</strong> Add shop logos and print A4/A5 PDFs or 58mm/80mm thermal receipts with UPI QR codes.</li>
        <li><strong>Sharing &amp; Offline:</strong> Share bills via Email or WhatsApp in 1 click; works offline-first with local SQLite storage.</li>
      </ul>
      <p className="text-slate-600">
        Want to learn more about how Invio works?{' '}
        <Link to="/docs" className="text-[#7C3AED] font-semibold hover:underline">
          Read the Invio Documentation Hub →
        </Link>{' '}
        or{' '}
        <Link to="/features" className="text-[#7C3AED] font-semibold hover:underline">
          explore all features →
        </Link>
      </p>

      <h2 className="text-sm font-semibold text-slate-900 pt-3">
        4. Available Partner Roles
      </h2>
      <p>
        Select your preferred role when submitting the Google Form application:
      </p>
      <ul className="list-disc pl-5 space-y-1">
        {ROLES.map((role) => (
          <li key={role.title}>
            <strong>{role.title}</strong> ({role.mode}): {role.desc}
          </li>
        ))}
      </ul>

      <h2 className="text-sm font-semibold text-slate-900 pt-3">
        5. Responsibilities &amp; Who Can Apply
      </h2>
      <p>
        <strong>No qualification or prior sales experience is needed.</strong> College students, freshers, freelancers, part-time seekers, creators, and anyone connected to local businesses are welcome. Basic computer literacy and clear communication are enough.
      </p>
      <ul className="list-disc pl-5 space-y-1">
        <li>Introduce Invio to retailers, shop owners, freelancers, and service providers.</li>
        <li>Demonstrate core features, assist with free installation, and guide upgrades to Invio Plus.</li>
        <li>Generate genuine leads, follow up with prospects, and share product feedback with Timrio.</li>
      </ul>

      <h2 className="text-sm font-semibold text-slate-900 pt-3">
        6. Work Arrangement
      </h2>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-900">
            <tr>
              <th className="py-2 px-3 font-semibold w-40">Parameter</th>
              <th className="py-2 px-3 font-semibold">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {WORK_ARRANGEMENT.map(([param, details]) => (
              <tr key={param}>
                <td className="py-2 px-3 font-medium text-slate-900">{param}</td>
                <td className="py-2 px-3">{details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="text-sm font-semibold text-slate-900 pt-3">
        7. Partner Onboarding &amp; Payout Setup
      </h2>
      <p>
        Complete the form below to activate your partner account immediately. Your registered email becomes your unique <strong>Referral ID</strong>, and commissions (<strong>30%</strong> of qualifying Invio Plus sales) are tracked automatically to your selected UPI ID or bank account.
      </p>
      <AffiliateOnboardingForm />

      <h2 className="text-sm font-semibold text-slate-900 pt-3">
        8. Important Terms &amp; Conditions
      </h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>This is an independent affiliate or freelance opportunity, not a salaried employment position.</li>
        <li>Earnings depend on qualifying paid Invio Plus referrals; no minimum income is guaranteed.</li>
        <li>Partners must represent Invio&rsquo;s features and pricing accurately without false claims.</li>
        <li>Partners cannot collect customer payments on behalf of Timrio unless explicitly authorized in writing.</li>
        <li>Commission eligibility, refunds, and payout schedules follow the partner agreement; Timrio reserves the right to review applications.</li>
      </ul>
      </A4DocLayout>
    </>
  );
}

export default AffiliateProgramPage;
