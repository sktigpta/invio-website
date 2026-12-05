import { useState } from 'react';
import { submitItInternApplication } from '../services/affiliateService';

const REVIEW_AREAS = [
  'Desktop Application (Windows / macOS / Linux)',
  'Desktop App & Website',
  'Home & Landing Page',
  'Features & Pricing',
  'Checkout & Payments',
  'Docs & Free Tools',
  'Mobile Responsiveness & Performance',
];

export function ItInternApplicationForm() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [postUrl, setPostUrl] = useState('');
  const [websiteArea, setWebsiteArea] = useState(REVIEW_AREAS[0]);
  const [suggestions, setSuggestions] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedData, setSubmittedData] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError('');

    const res = await submitItInternApplication({
      fullName,
      email,
      phone,
      city,
      portfolioUrl,
      postUrl,
      websiteArea,
      suggestions,
    });

    setSubmitting(false);
    if (!res.success) {
      setError(res.error);
      return;
    }

    setSubmittedData({
      applicationId: res.applicationId,
      fullName,
      email,
      websiteArea,
      message: res.message,
    });
  };

  if (submittedData) {
    return (
      <div id="apply" className="scroll-mt-32 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-600 shrink-0" />
          <p className="text-sm font-semibold text-slate-900">
            Application and suggestions received
          </p>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          {submittedData.message || 'We will review your website bugs and improvement suggestions and connect with you once if we like your suggestions.'}
        </p>
        <div className="text-xs text-slate-700 bg-slate-50 rounded-lg border border-slate-200 p-3 space-y-1">
          <div><span className="text-slate-500">Reference ID:</span> <span className="font-mono text-slate-900">{submittedData.applicationId}</span></div>
          <div><span className="text-slate-500">Contact email:</span> <span className="text-slate-900">{submittedData.email}</span></div>
          <div><span className="text-slate-500">Reviewed area:</span> <span className="text-slate-900">{submittedData.websiteArea}</span></div>
        </div>
        <button
          type="button"
          onClick={() => {
            setSubmittedData(null);
            setSuggestions('');
          }}
          className="text-xs font-medium text-[#7C3AED] hover:underline cursor-pointer"
        >
          Submit another suggestion →
        </button>
      </div>
    );
  }

  return (
    <form
      id="apply"
      onSubmit={handleSubmit}
      className="scroll-mt-32 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="intern-name" className="block text-[11px] font-semibold text-slate-700 mb-1">
            Full Name *
          </label>
          <input
            id="intern-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Ananya Sharma"
            className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
          />
        </div>

        <div>
          <label htmlFor="intern-email" className="block text-[11px] font-semibold text-slate-700 mb-1">
            Email Address *
          </label>
          <input
            id="intern-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
          />
        </div>

        <div>
          <label htmlFor="intern-phone" className="block text-[11px] font-semibold text-slate-700 mb-1">
            Phone / WhatsApp
          </label>
          <input
            id="intern-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
          />
        </div>

        <div>
          <label htmlFor="intern-city" className="block text-[11px] font-semibold text-slate-700 mb-1">
            City / College
          </label>
          <input
            id="intern-city"
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Bengaluru / Final Year B.Tech"
            className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="intern-portfolio" className="block text-[11px] font-semibold text-slate-700 mb-1">
            GitHub / Portfolio / LinkedIn URL (Optional)
          </label>
          <input
            id="intern-portfolio"
            type="url"
            value={portfolioUrl}
            onChange={(e) => setPortfolioUrl(e.target.value)}
            placeholder="https://github.com/yourusername"
            className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
          />
        </div>

        <div>
          <label htmlFor="intern-area" className="block text-[11px] font-semibold text-slate-700 mb-1">
            Primary Area Reviewed
          </label>
          <select
            id="intern-area"
            value={websiteArea}
            onChange={(e) => setWebsiteArea(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
          >
            {REVIEW_AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="intern-post-url" className="block text-[11px] font-semibold text-slate-700 mb-1">
          Published Write-Up / Post Link about Invio (Optional, not required)
        </label>
        <input
          id="intern-post-url"
          type="url"
          value={postUrl}
          onChange={(e) => setPostUrl(e.target.value)}
          placeholder="https://medium.com/... or LinkedIn / YouTube / Blog post link (optional)"
          className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
        />
      </div>

      <div>
        <label htmlFor="intern-suggestions" className="block text-[11px] font-semibold text-slate-700 mb-1">
          Bugs Found, Changes &amp; Improvement Suggestions *
        </label>
        <textarea
          id="intern-suggestions"
          rows={5}
          required
          value={suggestions}
          onChange={(e) => setSuggestions(e.target.value)}
          placeholder="List specific bugs (desktop app screen or website page, steps to reproduce, OS/browser), UI/UX changes, or improvement ideas you noticed while testing Invio..."
          className="w-full p-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
        />
      </div>

      {error && (
        <div role="alert" className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <p className="text-[11px] text-slate-500">
          We review every submission and will connect with you once if we like your suggestions.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="h-9 px-5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] disabled:bg-purple-300 text-white text-xs font-semibold inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          {submitting ? 'Submitting Suggestions...' : 'Submit Application & Suggestions →'}
        </button>
      </div>
    </form>
  );
}

export default ItInternApplicationForm;
