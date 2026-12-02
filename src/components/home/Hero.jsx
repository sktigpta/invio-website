import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AppleIcon, WindowsIcon, LinuxIcon, MicrosoftStoreIcon, DownloadIcon } from '../Icons';
import { PLATFORM_DOWNLOADS, MICROSOFT_STORE_URL } from '../../utils/osDetector';
import { useDeviceOS } from '../../hooks/useDeviceOS';
import { useDownloadModal } from '../../context/DownloadModalContext';
import { ProgressiveImage } from '../common/ProgressiveImage';

export function Hero() {
  const detectedOS = useDeviceOS();
  const { openDownloadModal } = useDownloadModal();
  const [selectedOSId, setSelectedOSId] = useState('mac');

  useEffect(() => {
    if (detectedOS?.id === 'linux' || detectedOS?.id === 'windows' || detectedOS?.id === 'mac') {
      setSelectedOSId(detectedOS.id);
    }
  }, [detectedOS?.id]);

  const currentOS = PLATFORM_DOWNLOADS[selectedOSId] || detectedOS;

  const getOsIcon = (id, sizeClass = 'size-4 shrink-0') => {
    if (id === 'mac') return <AppleIcon className={sizeClass} />;
    if (id === 'windows') return <WindowsIcon className={sizeClass} />;
    return <LinuxIcon className={sizeClass} />;
  };

  const handleDownload = () => {
    openDownloadModal(currentOS);
  };

  const selectedPlatformName = currentOS.name || selectedOSId;

  return (
    <section className="relative w-full min-h-[80vh] flex items-center overflow-hidden bg-white border-b border-slate-100">
      {/* Background Software Hero Image (Desktop Only: hidden on mobile and tablet) */}
      <div
        className="hidden lg:flex absolute inset-0 w-full h-full overflow-hidden pointer-events-none justify-end z-0"
        aria-hidden="true"
      >
        <ProgressiveImage
          srcLow="/screenshots/hero-360p.webp"
          srcHigh="/screenshots/hero.webp"
          alt="Invio Invoice – Free Invoice Software and Offline GST Billing App Screenshot"
          width={1920}
          height={1301}
          aspectRatio="1920 / 1301"
          priority={true}
          className="h-full w-auto max-w-none flex justify-end"
          imgClassName="h-full w-auto max-w-none object-contain object-right"
          style={{ height: '100%', width: 'auto' }}
        />
        <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-white via-white/80 to-transparent" />
      </div>

      {/* Soft Ambient Radial Violet Glow & Subtle Architectural Dot Texture */}
      <div
        className="absolute inset-0 bg-dot-grid [mask-image:radial-gradient(ellipse_at_top_left,black_20%,transparent_70%)] pointer-events-none z-0"
        aria-hidden="true"
      />
      <div
        className="absolute -top-12 -left-12 w-[540px] h-[540px] bg-[#7C3AED]/[0.06] rounded-full blur-3xl pointer-events-none z-10"
        aria-hidden="true"
      />

      {/* Hero Foreground Content */}
      <div className="relative z-10 w-full max-w-[1200px] mx-auto px-6 sm:px-8 py-16 sm:py-24">
        <div className="max-w-2xl text-center flex flex-col items-center">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C3AED] bg-purple-100/70 border border-purple-200/80 px-3 py-1 rounded-full inline-block mb-4">
            Invio Invoice • Free Forever for Windows, Mac &amp; Linux
          </span>

          {/* Main Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight text-slate-900 leading-[1.12] mb-5">
            Free Invoice Software &amp; Offline Billing App
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base lg:text-[17px] text-slate-600 font-normal leading-relaxed mb-8 max-w-xl text-center">
            Invio Invoice helps you create GST bills in seconds, print paper receipts with UPI QR codes, scan barcodes, and track stock—100% free forever for everyday billing, saved safely on your own computer.
          </p>

          {/* Platform Selector & Download Controls */}
          <div className="flex flex-col items-center">
            <div className="inline-flex flex-col items-center gap-3.5">
              {/* Platform Selector Buttons */}
              <div
                className="inline-flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-full border border-slate-200/90 text-slate-700 shadow-sm"
                role="radiogroup"
                aria-label="Select desktop operating system"
              >
                {/* Visually-hidden live region announces platform change to screen readers */}
                <span className="sr-only" aria-live="polite" aria-atomic="true">
                  Selected: {selectedPlatformName}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedOSId('mac')}
                  role="radio"
                  aria-checked={selectedOSId === 'mac'}
                  className={`px-4 py-2 min-h-[36px] rounded-full cursor-pointer flex items-center gap-1.5 text-xs transition-all ${
                    selectedOSId === 'mac'
                      ? 'bg-white font-bold text-[#7C3AED] shadow-sm'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <AppleIcon className="size-3.5" />
                  <span>macOS</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedOSId('windows')}
                  role="radio"
                  aria-checked={selectedOSId === 'windows'}
                  className={`px-4 py-2 min-h-[36px] rounded-full cursor-pointer flex items-center gap-1.5 text-xs transition-all ${
                    selectedOSId === 'windows'
                      ? 'bg-white font-bold text-[#7C3AED] shadow-sm'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <WindowsIcon className="size-3.5" />
                  <span>Windows</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedOSId('linux')}
                  role="radio"
                  aria-checked={selectedOSId === 'linux'}
                  className={`px-4 py-2 min-h-[36px] rounded-full cursor-pointer flex items-center gap-1.5 text-xs transition-all ${
                    selectedOSId === 'linux'
                      ? 'bg-white font-bold text-[#7C3AED] shadow-sm'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <LinuxIcon className="size-3.5" />
                  <span>Linux</span>
                </button>
              </div>

              {/* Download CTA Button */}
              {selectedOSId === 'windows' ? (
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <a
                    href={MICROSOFT_STORE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-12 px-7 bg-[#7C3AED] hover:bg-[#6D28D9] btn-tactile text-white text-xs sm:text-sm font-semibold rounded-full flex items-center justify-center gap-2.5 cursor-pointer"
                    title="Get from Microsoft Store"
                  >
                    <MicrosoftStoreIcon className="size-4 shrink-0" />
                    <span>Get from Microsoft Store</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => openDownloadModal(PLATFORM_DOWNLOADS.windows)}
                    className="h-12 px-5 bg-white hover:bg-slate-50 border border-slate-300 hover:border-slate-400 text-slate-700 hover:text-slate-900 text-xs sm:text-sm font-medium rounded-full pill-interactive shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                    title="Download for Windows"
                  >
                    <DownloadIcon className="size-3.5 text-slate-500" />
                    <span>Download for Windows</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleDownload}
                  className="h-12 px-8 bg-[#7C3AED] hover:bg-[#6D28D9] btn-tactile text-white text-xs sm:text-sm font-semibold rounded-full flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  {getOsIcon(selectedOSId)}
                  <span>Download for {selectedOSId === 'mac' ? 'Mac' : currentOS.name}</span>
                </button>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500">
                <Link to="/download" className="hover:text-[#7C3AED] font-medium underline-offset-4 hover:underline">
                  All desktop installers
                </Link>
                <span aria-hidden="true">•</span>
                <Link to="/tools/invoice-generator" className="hover:text-[#7C3AED] font-medium underline-offset-4 hover:underline">
                  Try free online invoice maker
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
