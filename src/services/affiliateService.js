import { API_BASE_URL } from '../utils/osDetector';

function apiBase() {
  try {
    return new URL(API_BASE_URL).toString().replace(/\/$/, '');
  } catch {
    return API_BASE_URL;
  }
}

/**
 * Submits affiliate partner onboarding + payout method (UPI or Bank) to the backend.
 */
export async function onboardAffiliatePartner(payload) {
  const email = String(payload?.email || '').trim().toLowerCase();
  const phone = String(payload?.phone || '').trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { success: false, error: 'Please enter a valid email address. Your email acts as your Referral ID.' };
  }
  if (!phone || phone.replace(/\D/g, '').length < 7) {
    return { success: false, error: 'Please enter a valid phone or WhatsApp number.' };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${apiBase()}/api/opportunities/affiliate/onboard`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok && data?.success && data.partner) {
      return { success: true, partner: data.partner, isNew: Boolean(data.isNew), message: data.message };
    }
    return {
      success: false,
      error: data?.error || 'Could not complete partner onboarding. Please check your details.',
    };
  } catch {
    return {
      success: false,
      error: 'Could not reach the server. Please check your connection and try again.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Submits an SDE / IT Intern application through the unified /api/bugs intake route
 * (logged to Google Sheets with category "opportunities-it-intern").
 */
export async function submitItInternApplication(payload) {
  const fullName = String(payload?.fullName || '').trim();
  const email = String(payload?.email || '').trim().toLowerCase();
  const phone = String(payload?.phone || '').trim();
  const city = String(payload?.city || '').trim();
  const portfolioUrl = String(payload?.portfolioUrl || '').trim();
  const websiteArea = String(payload?.websiteArea || 'Overall Website').trim();
  const suggestions = String(payload?.suggestions || '').trim();

  if (!fullName || fullName.length < 2) {
    return { success: false, error: 'Please enter your full name.' };
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { success: false, error: 'Please enter a valid email address so we can connect with you.' };
  }
  if (!phone || phone.replace(/\D/g, '').length < 7) {
    return { success: false, error: 'Please enter a valid phone or WhatsApp number so we can connect with you.' };
  }
  if (!suggestions || suggestions.length < 20) {
    return {
      success: false,
      error: 'Please share meaningful bug findings or improvement suggestions (at least 20 characters).',
    };
  }

  const descriptionLines = [
    `Applicant: ${fullName}`,
    `Email: ${email}`,
    ...(phone ? [`Phone / WhatsApp: ${phone}`] : []),
    ...(city ? [`City / College: ${city}`] : []),
    ...(portfolioUrl ? [`Portfolio / GitHub: ${portfolioUrl}`] : []),
    `Reviewed Area: ${websiteArea}`,
    '',
    'Suggestions & Bug Findings:',
    suggestions,
  ].join('\n');

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${apiBase()}/api/bugs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        title: `[SDE/IT Intern] ${websiteArea} - ${fullName}`.slice(0, 200),
        category: 'opportunities-it-intern',
        severity: 'medium',
        os: 'web',
        appVersion: '1.1.7',
        email,
        phone,
        description: descriptionLines.slice(0, 5000),
        stepsToReproduce: `Opportunity: /opportunities/it-intern | Area: ${websiteArea}`.slice(0, 5000),
      }),
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok && data?.success) {
      return {
        success: true,
        applicationId: data.ticketId || data?.report?.ticketId || '',
        message: 'Thank you for your suggestions. We will review them and connect with you once if we like your suggestions.',
      };
    }
    return {
      success: false,
      error: data?.error || 'Could not submit your intern application. Please check your details.',
    };
  } catch {
    return {
      success: false,
      error: 'Could not reach the server. Please check your connection and try again.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Validates whether an email belongs to an active registered Invio affiliate partner.
 */
export async function validateAffiliateReferral(email, buyerEmail = '') {
  const clean = String(email || '').trim().toLowerCase();
  if (!clean) {
    return { valid: false, error: 'Please enter the referrer email address.' };
  }
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);
  try {
    const params = new URLSearchParams({ email: clean });
    if (buyerEmail) params.set('buyerEmail', String(buyerEmail).trim().toLowerCase());
    const response = await fetch(`${apiBase()}/api/opportunities/affiliate/validate-referral?${params.toString()}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok && data?.valid) {
      return {
        valid: true,
        affiliateEmail: data.affiliateEmail,
        partnerName: data.partnerName || '',
      };
    }
    return {
      valid: false,
      error: data?.error || 'No active affiliate partner found for this email.',
    };
  } catch {
    return {
      valid: false,
      error: 'Could not verify referral email. Please try again.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Fetches an affiliate partner's referral link, masked payout method, and commission stats by email.
 */
export async function getAffiliateStatus(email) {
  const clean = String(email || '').trim().toLowerCase();
  if (!clean) {
    return { success: false, error: 'Please enter your registered affiliate email.' };
  }
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);
  try {
    const params = new URLSearchParams({ email: clean });
    const response = await fetch(`${apiBase()}/api/opportunities/affiliate/status?${params.toString()}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok && data?.success && data.partner) {
      return { success: true, partner: data.partner };
    }
    return {
      success: false,
      error: data?.error || 'No affiliate partner account found for this email.',
    };
  } catch {
    return {
      success: false,
      error: 'Could not reach the server. Please try again.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
