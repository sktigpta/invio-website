import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { applySEO } from '../utils/seoHelper';
import { A4DocLayout } from '../components/A4DocLayout';
import { ItInternApplicationForm } from '../components/ItInternApplicationForm';

export function ItInternPage() {
  const [showStickyBar, setShowStickyBar] = useState(false);

  useEffect(() => {
    applySEO('opportunities-it-intern');
    window.scrollTo(0, 0);

    const onScroll = () => {
      setShowStickyBar(window.scrollY > 180);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* Sticky Header Bar on Scroll */}
      {showStickyBar && (
        <div
          className="fixed top-16 inset-x-0 z-40 flex justify-center pointer-events-none"
          role="region"
          aria-label="SDE intern application bar"
        >
          <div className="pointer-events-auto w-full max-w-[780px] px-4 sm:px-6 h-12 bg-white flex items-center justify-between gap-3 animate-slideDown">
            <span className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
              Invio SDE / IT Intern Opportunity
            </span>
            <a
              href="#apply"
              className="h-8 px-3.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold inline-flex items-center justify-center shrink-0 transition-colors"
            >
              Submit Suggestions →
            </a>
          </div>
        </div>
      )}

      <A4DocLayout
        title="SDE / IT Intern Opportunity"
        subtitle="Opportunities • Timrio & Invio • Remote / Flexible • Practical Website Review Selection"
      >
        {/* Intro & Quick Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-xl border border-slate-200 bg-white">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-slate-900">
              Invio by Timrio
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Apply for our SDE / IT Intern role by testing the Invio desktop application and website, then sharing practical bugs or improvements.
            </p>
          </div>
          <a
            href="#apply"
            className="h-9 px-4 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-medium inline-flex items-center justify-center shrink-0 transition-colors"
          >
            Submit suggestions →
          </a>
        </div>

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
          builds practical, offline-first software for everyday businesses. Our flagship product, <strong>Invio</strong>, helps retail shops, pharmacies, cafes, and freelancers handle GST billing, thermal receipts, and local SQLite inventory reliably.
        </p>

        <h2 className="text-sm font-semibold text-slate-900 pt-3">
          2. Application Eligibility
        </h2>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Talent over &ldquo;pro&rdquo; titles:</strong> We need talented, curious, and observant people rather than senior pros or polished resumes. Students, freshers, and self-taught builders are all welcome.</li>
          <li><strong>AI tools are welcome:</strong> You are encouraged to use AI tools, browser DevTools, or any helpful tools to inspect the website, spot bugs, and structure your suggestions.</li>
          <li><strong>Product &amp; debugging mindset:</strong> Ability to test real user flows across desktop and mobile screens and explain improvements clearly.</li>
        </ul>

        <h2 className="text-sm font-semibold text-slate-900 pt-3">
          3. How to Apply (Desktop App &amp; Website Review)
        </h2>
        <ol className="list-decimal pl-5 space-y-1.5">
          <li>
            <strong>Test the Invio desktop application (most important):</strong>{' '}
            <Link to="/download" className="text-[#7C3AED] hover:underline font-medium">Download Invio</Link> on Windows, macOS, or Linux and test real workflows such as invoice creation, GST tax calculation, customer/product inventory, thermal receipt printing, POS extensions, and offline SQLite behavior.
          </li>
          <li>
            <strong>Explore the website thoroughly:</strong> Browse{' '}
            <Link to="/" className="text-[#7C3AED] hover:underline font-medium">Home</Link>,{' '}
            <Link to="/features" className="text-[#7C3AED] hover:underline font-medium">Features</Link>,{' '}
            <Link to="/pricing" className="text-[#7C3AED] hover:underline font-medium">Pricing</Link>,{' '}
            <Link to="/checkout" className="text-[#7C3AED] hover:underline font-medium">Checkout</Link>,{' '}
            <Link to="/docs" className="text-[#7C3AED] hover:underline font-medium">Docs</Link>, and{' '}
            <Link to="/tools" className="text-[#7C3AED] hover:underline font-medium">Free Tools</Link> across mobile and desktop screens.
          </li>
          <li>
            <strong>Identify bugs &amp; improvements:</strong> Note functional bugs, broken or confusing flows, layout/alignment issues, accessibility gaps, copy improvements, or performance ideas in the desktop app and website (feel free to use AI tools to assist your review).
          </li>
          <li>
            <strong>Optional exception (write on any platform):</strong> You can also write about Invio on any platform (blog, LinkedIn, Medium, YouTube, X, or GitHub) covering its features, improvements, and what else Invio can solve, and paste that link in the form below (optional).
          </li>
          <li>
            <strong>Submit your review below:</strong> Share clear, actionable suggestions using the application form.
          </li>
          <li>
            <strong>We connect if we like your suggestions:</strong> Our team reviews every submission and will connect with you once if we like your suggestions.
          </li>
        </ol>

        <h2 className="text-sm font-semibold text-slate-900 pt-3">
          4. Submit Your Application &amp; Suggestions
        </h2>
        <ItInternApplicationForm />

        <h2 className="text-sm font-semibold text-slate-900 pt-3">
          5. Important Notes
        </h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>There is no application fee. Please submit genuine, well-tested observations from exploring the live website.</li>
          <li>Shortlisted candidates are contacted directly via their submitted email or phone/WhatsApp if our team likes their suggestions.</li>
        </ul>
      </A4DocLayout>
    </>
  );
}

export default ItInternPage;
