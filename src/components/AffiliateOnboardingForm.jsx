import { useState } from 'react';
import { getAffiliateStatus, onboardAffiliatePartner } from '../services/affiliateService';

const ROLE_OPTIONS = [
  'Affiliate Partner',
  'Freelance Sales Associate',
  'Digital Promotion Partner',
  'Business Development Partner',
];

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function AffiliateOnboardingForm() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [preferredRole, setPreferredRole] = useState(ROLE_OPTIONS[0]);
  const [payoutMethod, setPayoutMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [bankAccountName, setBankAccountName] = useState('');
  const [bankAccountNumber, setBankAccountNumber] = useState('');
  const [bankIfsc, setBankIfsc] = useState('');
  const [bankName, setBankName] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [onboardedPartner, setOnboardedPartner] = useState(null);
  const [copied, setCopied] = useState(false);

  // Partner lookup / dashboard state
  const [showLookup, setShowLookup] = useState(false);
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupPartner, setLookupPartner] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError('');

    const res = await onboardAffiliatePartner({
      fullName,
      email,
      phone,
      city,
      preferredRole,
      payoutMethod,
      upiId: payoutMethod === 'upi' ? upiId : '',
      bankAccountName: payoutMethod === 'bank' ? bankAccountName : '',
      bankAccountNumber: payoutMethod === 'bank' ? bankAccountNumber : '',
      bankIfsc: payoutMethod === 'bank' ? bankIfsc : '',
      bankName: payoutMethod === 'bank' ? bankName : '',
      notes,
    });

    setSubmitting(false);
    if (!res.success) {
      setError(res.error);
      return;
    }

    // Fetch full dashboard details (including any existing attempted/paid referrals)
    const full = await getAffiliateStatus(res.partner.email);
    setOnboardedPartner(full.success ? full.partner : res.partner);
    setLookupPartner(null);
  };

  const handleCopyLink = async (link) => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleLookup = async (e, overrideEmail = null) => {
    if (e) e.preventDefault();
    const targetEmail = overrideEmail || lookupEmail;
    if (lookupLoading || !targetEmail) return;
    setLookupLoading(true);
    setLookupError('');

    const res = await getAffiliateStatus(targetEmail);
    setLookupLoading(false);
    if (!res.success) {
      setLookupError(res.error);
      if (!overrideEmail) setLookupPartner(null);
      return;
    }
    if (overrideEmail && onboardedPartner) {
      setOnboardedPartner(res.partner);
    } else {
      setLookupPartner(res.partner);
    }
  };

  const renderPartnerDashboard = (partner, title) => {
    const referrals = Array.isArray(partner.referrals) ? partner.referrals : [];

    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs sm:text-sm font-bold text-slate-900">{title}</p>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 uppercase">
                {partner.status}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Referral ID: <strong className="text-slate-800">{partner.email}</strong> · Payout: <strong className="text-slate-800">{partner.payoutDestinationMasked}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleLookup(null, partner.email)}
            disabled={lookupLoading}
            className="h-8 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 shrink-0 self-start sm:self-auto cursor-pointer"
          >
            {lookupLoading ? 'Refreshing...' : 'Refresh Dashboard'}
          </button>
        </div>

        {/* Transparent Sales & Earnings Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Attempted</span>
            <strong className="text-sm text-slate-900 tabular-nums">{partner.attemptedCount ?? 0}</strong>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Paid Sales</span>
            <strong className="text-sm text-slate-900 tabular-nums">
              {partner.paidCount ?? partner.totalReferrals ?? 0} · ₹{(partner.totalSalesRupees ?? 0).toFixed(2)}
            </strong>
          </div>
          <div className="rounded-lg border border-purple-200 bg-purple-50/60 p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-purple-700 block">Total Earned (30%)</span>
            <strong className="text-sm text-purple-900 tabular-nums">
              ₹{(partner.totalCommissionRupees ?? 0).toFixed(2)}
            </strong>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-amber-800 block">Unpaid / Pending</span>
            <strong className="text-sm text-amber-900 tabular-nums">
              ₹{(partner.unpaidCommissionRupees ?? 0).toFixed(2)}
            </strong>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-2.5 col-span-2 sm:col-span-1">
            <span className="text-[10px] uppercase tracking-wider text-emerald-800 block">Paid Out</span>
            <strong className="text-sm text-emerald-900 tabular-nums">
              ₹{(partner.paidCommissionRupees ?? 0).toFixed(2)}
            </strong>
          </div>
        </div>

        {/* Direct Referral Link */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="text"
            readOnly
            value={partner.referralLink}
            aria-label="Direct referral checkout link"
            className="flex-1 h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-700 font-mono"
          />
          <button
            type="button"
            onClick={() => handleCopyLink(partner.referralLink)}
            className="h-9 px-3.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold shrink-0 transition-colors cursor-pointer"
          >
            {copied ? 'Copied Link' : 'Copy Referral Link'}
          </button>
        </div>

        {/* Transparent Referral & Payout Ledger */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-slate-800">
            Transparent Referral &amp; Payout Activity
          </p>
          {referrals.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-3 text-xs text-slate-500">
              No referral checkouts recorded yet. Share your link or ask buyers to enter <strong>{partner.email}</strong> at checkout — every attempted, paid, and unpaid order will appear here automatically.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-left text-[11px] border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <tr>
                    <th className="py-2 px-2.5 font-semibold">Date</th>
                    <th className="py-2 px-2.5 font-semibold">Customer</th>
                    <th className="py-2 px-2.5 font-semibold">Order / Payment</th>
                    <th className="py-2 px-2.5 font-semibold">Sale</th>
                    <th className="py-2 px-2.5 font-semibold">30% Comm.</th>
                    <th className="py-2 px-2.5 font-semibold">Order Status</th>
                    <th className="py-2 px-2.5 font-semibold">Payout</th>
                    <th className="py-2 px-2.5 font-semibold">Details / Issue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {referrals.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2 px-2.5 whitespace-nowrap">{formatDate(r.createdAt)}</td>
                      <td className="py-2 px-2.5 whitespace-nowrap">{r.buyerEmailMasked}</td>
                      <td className="py-2 px-2.5 font-mono text-[10px] whitespace-nowrap">
                        {r.paymentId || r.orderId || '—'}
                      </td>
                      <td className="py-2 px-2.5 tabular-nums whitespace-nowrap">₹{r.saleRupees.toFixed(2)}</td>
                      <td className="py-2 px-2.5 tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        ₹{r.commissionRupees.toFixed(2)}
                      </td>
                      <td className="py-2 px-2.5 whitespace-nowrap">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            r.paymentStatus === 'paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : r.paymentStatus === 'failed'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {r.paymentStatus === 'paid'
                            ? 'Paid'
                            : r.paymentStatus === 'failed'
                            ? 'Failed'
                            : 'Attempted'}
                        </span>
                      </td>
                      <td className="py-2 px-2.5 whitespace-nowrap">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            r.payoutStatus === 'paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : r.payoutStatus === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {r.payoutStatus === 'paid'
                            ? 'Paid'
                            : r.payoutStatus === 'pending'
                            ? 'Unpaid'
                            : '—'}
                        </span>
                      </td>
                      <td className="py-2 px-2.5 text-slate-600 min-w-[180px]">
                        {r.issueNote || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div id="apply" className="scroll-mt-32 space-y-4">
      {onboardedPartner ? (
        <div className="space-y-3">
          {renderPartnerDashboard(onboardedPartner, `${onboardedPartner.fullName} — Partner Sales Dashboard`)}
          <button
            type="button"
            onClick={() => setOnboardedPartner(null)}
            className="text-xs font-medium text-[#7C3AED] hover:underline cursor-pointer"
          >
            Update payout details or register another partner →
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="aff-name" className="block text-[11px] font-semibold text-slate-700 mb-1">
                Full Name *
              </label>
              <input
                id="aff-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Rajesh Kumar"
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
              />
            </div>

            <div>
              <label htmlFor="aff-email" className="block text-[11px] font-semibold text-slate-700 mb-1">
                Email Address * <span className="font-normal text-slate-500">(Your Referral ID)</span>
              </label>
              <input
                id="aff-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="partner@example.com"
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
              />
            </div>

            <div>
              <label htmlFor="aff-phone" className="block text-[11px] font-semibold text-slate-700 mb-1">
                Phone / WhatsApp *
              </label>
              <input
                id="aff-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
              />
            </div>

            <div>
              <label htmlFor="aff-city" className="block text-[11px] font-semibold text-slate-700 mb-1">
                City / State
              </label>
              <input
                id="aff-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Jaipur, Rajasthan"
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="aff-role" className="block text-[11px] font-semibold text-slate-700 mb-1">
              Preferred Partner Role
            </label>
            <select
              id="aff-role"
              value={preferredRole}
              onChange={(e) => setPreferredRole(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
            >
              {ROLE_OPTIONS.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          {/* Payout / How They Receive Commission */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  How You Receive Your Commission (30%) *
                </p>
                <p className="text-[11px] text-slate-500">
                  Choose UPI or Bank Transfer for automated payout tracking.
                </p>
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50 self-start">
                <button
                  type="button"
                  onClick={() => setPayoutMethod('upi')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    payoutMethod === 'upi'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  UPI ID
                </button>
                <button
                  type="button"
                  onClick={() => setPayoutMethod('bank')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    payoutMethod === 'bank'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Bank Transfer
                </button>
              </div>
            </div>

            {payoutMethod === 'upi' ? (
              <div>
                <label htmlFor="aff-upi" className="block text-[11px] font-semibold text-slate-700 mb-1">
                  UPI ID *
                </label>
                <input
                  id="aff-upi"
                  type="text"
                  required={payoutMethod === 'upi'}
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okaxis or 9876543210@ybl"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="aff-acc-name" className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Account Holder Name *
                  </label>
                  <input
                    id="aff-acc-name"
                    type="text"
                    required={payoutMethod === 'bank'}
                    value={bankAccountName}
                    onChange={(e) => setBankAccountName(e.target.value)}
                    placeholder="Name as on bank passbook"
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
                  />
                </div>
                <div>
                  <label htmlFor="aff-acc-num" className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Account Number *
                  </label>
                  <input
                    id="aff-acc-num"
                    type="text"
                    required={payoutMethod === 'bank'}
                    value={bankAccountNumber}
                    onChange={(e) => setBankAccountNumber(e.target.value)}
                    placeholder="Enter account number"
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
                  />
                </div>
                <div>
                  <label htmlFor="aff-ifsc" className="block text-[11px] font-semibold text-slate-700 mb-1">
                    IFSC Code *
                  </label>
                  <input
                    id="aff-ifsc"
                    type="text"
                    required={payoutMethod === 'bank'}
                    value={bankIfsc}
                    onChange={(e) => setBankIfsc(e.target.value.toUpperCase())}
                    placeholder="e.g. HDFC0001234"
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 uppercase focus:outline-none focus:border-[#7C3AED]"
                  />
                </div>
                <div>
                  <label htmlFor="aff-bank-name" className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Bank Name
                  </label>
                  <input
                    id="aff-bank-name"
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="e.g. HDFC Bank / SBI"
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="aff-notes" className="block text-[11px] font-semibold text-slate-700 mb-1">
              How do you plan to promote Invio? (Optional)
            </label>
            <textarea
              id="aff-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Local retail shops, YouTube/Instagram, accounting network, etc."
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
            />
          </div>

          {error && (
            <div role="alert" className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-slate-500">
              Instant activation: your email becomes your Referral ID immediately.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="h-9 px-5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] disabled:bg-purple-300 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 shrink-0 transition-colors cursor-pointer"
            >
              {submitting ? 'Activating Partner Account...' : 'Complete Onboarding & Open Dashboard →'}
            </button>
          </div>
        </form>
      )}

      {/* Partner Sales Dashboard Lookup */}
      <div id="dashboard" className="scroll-mt-32 pt-1">
        <button
          type="button"
          onClick={() => setShowLookup((v) => !v)}
          className="text-xs font-semibold text-[#7C3AED] hover:underline transition-colors cursor-pointer"
        >
          {showLookup ? 'Hide Partner Sales Dashboard' : 'Already a partner? Open your Sales & Earnings Dashboard →'}
        </button>

        {showLookup && (
          <div className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
            <form onSubmit={(e) => handleLookup(e)} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                required
                value={lookupEmail}
                onChange={(e) => setLookupEmail(e.target.value)}
                placeholder="Enter your registered partner email"
                aria-label="Registered partner email"
                className="flex-1 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:border-[#7C3AED]"
              />
              <button
                type="submit"
                disabled={lookupLoading}
                className="h-9 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                {lookupLoading ? 'Loading...' : 'Open Dashboard'}
              </button>
            </form>
            {lookupError && <p className="text-xs text-rose-600">{lookupError}</p>}
            {lookupPartner && renderPartnerDashboard(lookupPartner, `${lookupPartner.fullName} — Sales & Earnings Dashboard`)}
          </div>
        )}
      </div>
    </div>
  );
}

export default AffiliateOnboardingForm;
