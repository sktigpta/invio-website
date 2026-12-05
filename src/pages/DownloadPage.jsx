import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applySEO } from '../utils/seoHelper';
import { PageContainer } from '../components/PageContainer';
import { DownloadCard } from '../components/DownloadCard';
import { APP_VERSION, MICROSOFT_STORE_URL, PLATFORM_DOWNLOADS } from '../utils/osDetector';

export function DownloadPage() {
  useEffect(() => {
    applySEO('download');
    window.scrollTo(0, 0);
  }, []);

  return (
    <PageContainer
      badge="Official Desktop Release"
      title="Download Invio Free Invoice Software"
      subtitle={`Download Invio v${APP_VERSION} free for Windows, Mac, and Linux. Works 100% offline with unlimited bills, automatic GST tax math, barcode scanning, and safe local storage on your own computer.`}
    >
      <div className="flex flex-col items-center justify-center my-8">
        <DownloadCard autoTrigger={true} className="w-full" />

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5 text-xs">
          <a
            href={MICROSOFT_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-emerald-600 hover:underline inline-flex items-center gap-1"
          >
            <span>✓ Microsoft Store Listing</span>
          </a>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">•</span>
          <Link
            to="/changelog"
            className="font-semibold text-[#7C3AED] hover:underline"
          >
            ← See all updates &amp; what&rsquo;s new
          </Link>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">•</span>
          <Link
            to="/docs/installation"
            className="font-semibold text-[#7C3AED] hover:underline"
          >
            Installation &amp; setup guide →
          </Link>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">•</span>
          <Link
            to="/docs/system"
            className="font-semibold text-[#7C3AED] hover:underline"
          >
            System requirements →
          </Link>
        </div>

        {/* Crawlable Platform Reference Matrix */}
        <section className="w-full max-w-3xl mt-12" aria-labelledby="supported-platforms-heading">
          <h2
            id="supported-platforms-heading"
            className="text-lg font-semibold text-slate-900 text-center mb-4"
          >
            Supported Desktop Platforms (v{APP_VERSION})
          </h2>

          {/* Mobile Card Layout */}
          <div className="sm:hidden space-y-3">
            {[
              {
                name: 'Windows 10 / 11',
                req: PLATFORM_DOWNLOADS.windows.minRequirement,
                format: 'Microsoft Store / .exe',
                href: MICROSOFT_STORE_URL,
                label: 'Microsoft Store',
                external: true,
              },
              {
                name: 'Apple Mac (Apple Silicon)',
                req: PLATFORM_DOWNLOADS.mac.minRequirement,
                format: '.dmg',
                href: PLATFORM_DOWNLOADS.mac.downloadEndpoint,
                label: 'Download .dmg',
              },
              {
                name: 'Apple Mac (Intel)',
                req: PLATFORM_DOWNLOADS.macIntel.minRequirement,
                format: '.dmg',
                href: PLATFORM_DOWNLOADS.macIntel.downloadEndpoint,
                label: 'Download Intel .dmg',
              },
              {
                name: 'Linux (64-bit)',
                req: PLATFORM_DOWNLOADS.linux.minRequirement,
                format: '.AppImage / .deb',
                href: PLATFORM_DOWNLOADS.linux.downloadEndpoint,
                label: 'Download AppImage',
              },
            ].map((row) => (
              <div
                key={row.name}
                className="p-4 rounded-2xl border border-slate-200/90 bg-white shadow-xs flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{row.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{row.req}</p>
                  </div>
                  <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md whitespace-nowrap shrink-0">
                    {row.format}
                  </span>
                </div>
                <a
                  href={row.href}
                  {...(row.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="w-full min-h-[38px] px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#7C3AED] text-xs font-semibold text-center transition-colors inline-flex items-center justify-center"
                >
                  {row.label}
                </a>
              </div>
            ))}
          </div>

          {/* Desktop Table Layout */}
          <div className="hidden sm:block overflow-x-auto rounded-squircle border border-slate-200/90 bg-white shadow-sm">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-900">
                <tr>
                  <th className="py-3 px-4 font-bold">Platform</th>
                  <th className="py-3 px-4 font-bold">Requirement</th>
                  <th className="py-3 px-4 font-bold">Format</th>
                  <th className="py-3 px-4 font-bold">Installer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-3 px-4 font-semibold text-slate-900">Windows 10 / 11</td>
                  <td className="py-3 px-4">{PLATFORM_DOWNLOADS.windows.minRequirement}</td>
                  <td className="py-3 px-4">Microsoft Store / .exe</td>
                  <td className="py-3 px-4">
                    <a
                      href={MICROSOFT_STORE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#7C3AED] font-semibold hover:underline"
                    >
                      Microsoft Store
                    </a>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-semibold text-slate-900">Apple Mac (Apple Silicon)</td>
                  <td className="py-3 px-4">{PLATFORM_DOWNLOADS.mac.minRequirement}</td>
                  <td className="py-3 px-4">.dmg</td>
                  <td className="py-3 px-4">
                    <a href={PLATFORM_DOWNLOADS.mac.downloadEndpoint} className="text-[#7C3AED] font-semibold hover:underline">
                      Download .dmg
                    </a>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-semibold text-slate-900">Apple Mac (Intel)</td>
                  <td className="py-3 px-4">{PLATFORM_DOWNLOADS.macIntel.minRequirement}</td>
                  <td className="py-3 px-4">.dmg</td>
                  <td className="py-3 px-4">
                    <a href={PLATFORM_DOWNLOADS.macIntel.downloadEndpoint} className="text-[#7C3AED] font-semibold hover:underline">
                      Download Intel .dmg
                    </a>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-semibold text-slate-900">Linux (64-bit)</td>
                  <td className="py-3 px-4">{PLATFORM_DOWNLOADS.linux.minRequirement}</td>
                  <td className="py-3 px-4">.AppImage / .deb</td>
                  <td className="py-3 px-4">
                    <a href={PLATFORM_DOWNLOADS.linux.downloadEndpoint} className="text-[#7C3AED] font-semibold hover:underline">
                      Download AppImage
                    </a>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </PageContainer>
  );
}

export default DownloadPage;
