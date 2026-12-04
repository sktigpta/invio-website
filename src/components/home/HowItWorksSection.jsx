import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DownloadIcon, ReceiptIcon, SparklesIcon } from '../Icons';
import { useDownloadModal } from '../../context/DownloadModalContext';

const STEPS = [
  {
    step: '1',
    title: 'Download & Open (Free)',
    description:
      'Install Invio on Windows, Mac, or Linux in 1 minute. No sign-up or credit card needed.',
    icon: DownloadIcon,
  },
  {
    step: '2',
    title: 'Add Your Shop & Items',
    description:
      'Add your shop name, products, and UPI ID to print scan-and-pay QR codes on bills.',
    icon: SparklesIcon,
  },
  {
    step: '3',
    title: 'Make Bills in Seconds',
    description:
      'Pick items or scan barcodes, print receipts or PDFs, and track stock automatically.',
    icon: ReceiptIcon,
  },
];

const BUSINESS_TYPES = [
  'Grocery & Kirana Stores',
  'Medical & Pharmacy Shops',
  'Cafes & Restaurants',
  'Electronics & Mobile Shops',
  'Clothing & Boutiques',
  'Freelancers & Services',
  'Bakeries & Sweet Shops',
  'Hardware & Paint Stores',
  'Salons & Spas',
  'Bookstores & Stationery',
  'Auto Parts & Repair',
  'Wholesale & Distributors',
];

export function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState('1');
  const { openDownloadModal } = useDownloadModal();

  return (
    <section
      id="how-it-works"
      className="relative w-full bg-white bg-dot-grid py-16 sm:py-24 px-6 sm:px-8 border-b border-slate-200 overflow-hidden"
    >
      <div
        className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-white pointer-events-none"
        aria-hidden="true"
      />
      <div className="relative z-10 max-w-[1200px] mx-auto">
        <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-14">
          <p className="text-xs font-medium text-[#7C3AED] mb-2">
            How it works
          </p>
          <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-slate-900 mb-4 leading-[1.15]">
            Start billing in three simple steps
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Anyone in your shop can learn Invio in 5 minutes and start making clean bills right away.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {STEPS.map((item) => {
            const Icon = item.icon;
            const isSelected = activeStep === item.step;
            return (
              <article
                key={item.step}
                onMouseEnter={() => setActiveStep(item.step)}
                onClick={() => setActiveStep(item.step)}
                className={`group p-6 rounded-squircle border transition-[border-color,box-shadow,background-color] duration-150 flex flex-col justify-between gap-4 ${
                  isSelected
                    ? 'bg-white border-[#7C3AED]/45 shadow-sm ring-1 ring-[#7C3AED]/10'
                    : 'bg-white border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`size-10 rounded-squircle-sm flex items-center justify-center transition-colors duration-150 ${
                      isSelected ? 'bg-purple-50 text-[#7C3AED]' : 'bg-slate-100 text-slate-700'
                    }`}>
                      <Icon className="size-5" />
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveStep(item.step);
                      }}
                      aria-pressed={isSelected}
                      className={`text-xs font-medium tabular-nums px-2 py-0.5 rounded-md border cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                        isSelected ? 'text-[#7C3AED] border-purple-200/80 bg-purple-50' : 'text-slate-500 border-slate-200 bg-slate-50'
                      }`}
                    >
                      Step {item.step}
                    </button>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 mb-1.5">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  {item.step === '1' ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openDownloadModal();
                      }}
                      className="text-xs font-semibold text-[#7C3AED] hover:underline cursor-pointer inline-flex items-center gap-1"
                    >
                      <span>Download free now</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  ) : item.step === '2' ? (
                    <Link
                      to="/docs/quickstart"
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs font-semibold text-[#7C3AED] hover:underline inline-flex items-center gap-1"
                    >
                      <span>See quickstart guide</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  ) : (
                    <Link
                      to="/features"
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs font-semibold text-[#7C3AED] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Explore billing features</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Who Uses Invio */}
        <div className="pt-4 flex flex-col items-center text-center gap-6 overflow-hidden">
          <div className="max-w-2xl mx-auto">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-1.5">
              Free invoice software built for every kind of shop
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Whether you print 5 bills a day or 500, Invio keeps your counter fast and your records safe on your own computer.
            </p>
          </div>

          <div
            className="w-full overflow-hidden"
            style={{
              maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
              WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
            }}
          >
            <div className="animate-marquee">
              <div className="flex items-center gap-3 pr-3 shrink-0">
                {BUSINESS_TYPES.map((type) => (
                  <span
                    key={type}
                    className="text-xs font-medium border border-slate-200 bg-white text-slate-700 px-3.5 py-1.5 rounded-lg whitespace-nowrap shrink-0"
                  >
                    {type}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-3 pr-3 shrink-0" aria-hidden="true">
                {BUSINESS_TYPES.map((type) => (
                  <span
                    key={`${type}-dup`}
                    className="text-xs font-medium border border-slate-200 bg-white text-slate-700 px-3.5 py-1.5 rounded-lg whitespace-nowrap shrink-0"
                  >
                    {type}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HowItWorksSection;
