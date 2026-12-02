import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FEATURES_DATA } from '../../data/featuresData';
import { InteractiveTabs } from '../common/InteractiveTabs';

const CARD_THEMES = [
  {
    icon: 'bg-purple-100/90 text-[#7C3AED]',
    cardBg: 'bg-purple-50/85 hover:bg-purple-100/90',
    expandedBg: 'bg-purple-100/95',
    scrim: 'from-purple-50/95 via-purple-50/60 to-transparent',
    pill: 'bg-purple-100/80 text-[#7C3AED]',
  },
  {
    icon: 'bg-sky-100/90 text-sky-600',
    cardBg: 'bg-sky-50/85 hover:bg-sky-100/90',
    expandedBg: 'bg-sky-100/95',
    scrim: 'from-sky-50/95 via-sky-50/60 to-transparent',
    pill: 'bg-sky-100/80 text-sky-700',
  },
  {
    icon: 'bg-emerald-100/90 text-emerald-600',
    cardBg: 'bg-emerald-50/85 hover:bg-emerald-100/90',
    expandedBg: 'bg-emerald-100/95',
    scrim: 'from-emerald-50/95 via-emerald-50/60 to-transparent',
    pill: 'bg-emerald-100/80 text-emerald-700',
  },
  {
    icon: 'bg-amber-100/90 text-amber-600',
    cardBg: 'bg-amber-50/85 hover:bg-amber-100/90',
    expandedBg: 'bg-amber-100/95',
    scrim: 'from-amber-50/95 via-amber-50/60 to-transparent',
    pill: 'bg-amber-100/80 text-amber-700',
  },
  {
    icon: 'bg-indigo-100/90 text-indigo-600',
    cardBg: 'bg-indigo-50/85 hover:bg-indigo-100/90',
    expandedBg: 'bg-indigo-100/95',
    scrim: 'from-indigo-50/95 via-indigo-50/60 to-transparent',
    pill: 'bg-indigo-100/80 text-indigo-700',
  },
  {
    icon: 'bg-rose-100/90 text-rose-600',
    cardBg: 'bg-rose-50/85 hover:bg-rose-100/90',
    expandedBg: 'bg-rose-100/95',
    scrim: 'from-rose-50/95 via-rose-50/60 to-transparent',
    pill: 'bg-rose-100/80 text-rose-700',
  },
];

const FEATURE_FILTERS = [
  { id: 'all', label: 'All Capabilities' },
  {
    id: 'billing',
    label: 'Billing & Counter',
    ids: ['gst-invoicing', 'thermal-upi-receipts', 'barcode-billing', 'digital-sharing'],
  },
  {
    id: 'management',
    label: 'Stock & Reports',
    ids: ['inventory-stock', 'customer-credit-ledger', 'reports-analytics'],
  },
  {
    id: 'platform',
    label: 'Offline & Safety',
    ids: ['offline-sqlite', 'backup-portability'],
  },
];

export function StickyFeatures() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [expandedId, setExpandedId] = useState(null);

  const coreFeatures = FEATURES_DATA.filter((f) => f.id !== 'extensions-marketplace');
  const activeGroup = FEATURE_FILTERS.find((f) => f.id === activeFilter);
  const features =
    activeFilter === 'all' || !activeGroup?.ids
      ? coreFeatures
      : coreFeatures.filter((item) => activeGroup.ids.includes(item.id));

  return (
    <section
      id="features"
      className="w-full bg-gradient-to-br from-[#fbf9fe] via-white to-purple-50/25 py-16 sm:py-24 px-6 sm:px-8 border-y border-slate-200 relative scroll-mt-24"
    >
      {/* Decorative ambient blurred orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-0 right-0 w-[550px] h-[550px] bg-[#7C3AED]/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-400/5 rounded-full blur-[100px] translate-y-1/3 -translate-x-1/3" />
      </div>

      <div className="max-w-[1200px] mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-stretch">
          {/* Left Side: Sticky Intro */}
          <div className="relative h-full">
            <div className="lg:sticky lg:top-28 flex flex-col gap-4 sm:gap-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C3AED] bg-purple-100/70 border border-purple-200/80 px-3 py-1 rounded-full inline-block mb-3 sm:mb-4">
                  STORE CAPABILITIES
                </span>
                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight mb-3 sm:mb-4 text-slate-900">
                  Explore Our <span className="text-[#7C3AED]">Features</span>
                </h2>
                <p className="text-sm sm:text-base text-slate-600 font-normal leading-relaxed mb-5">
                  Other billing apps charge you every month and require active internet to bill at your counter. Invio is free to start, works 100% offline, and keeps all your shop bills safely on your computer. Upgrade to Plus only when you want fast paper receipt printers, UPI QR codes on slips, or extra counter screens.
                </p>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <Link
                    to="/features"
                    className="inline-flex items-center gap-2 text-[#7C3AED] font-semibold text-sm hover:underline group"
                  >
                    <span>See Everything Invio Can Do</span>
                    <span className="transition-transform group-hover:translate-x-0.5" aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Filterable Features 2-Col Grid */}
          <div className="lg:col-span-2">
            <div className="mb-6 flex justify-start">
              <InteractiveTabs
                tabs={FEATURE_FILTERS}
                activeId={activeFilter}
                onChange={setActiveFilter}
                ariaLabel="Filter shop capabilities"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 items-stretch">
              {features.map((feature, idx) => {
                const Icon = feature.icon;
                const theme = CARD_THEMES[idx % CARD_THEMES.length];
                const isExpanded = expandedId === feature.id;
                return (
                  <article
                    key={feature.id || feature.title}
                    onClick={() => setExpandedId(isExpanded ? null : feature.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setExpandedId(isExpanded ? null : feature.id);
                      }
                    }}
                    tabIndex={0}
                    className={`group text-left relative p-6 rounded-squircle transition-all duration-300 flex flex-col justify-between min-h-[240px] sm:min-h-[250px] h-full overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                      isExpanded
                        ? `${theme.expandedBg} shadow-xl shadow-purple-900/15 -translate-y-0.5`
                        : `${theme.cardBg} shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-purple-900/12`
                    }`}
                  >
                    {/* Feature Background Image */}
                    {feature.imageUrl && (
                      <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden" aria-hidden="true">
                        <img
                          src={feature.imageUrl}
                          alt=""
                          loading="lazy"
                          className={`w-full h-full object-cover object-center transition-all duration-500 ${
                            isExpanded ? 'opacity-25 scale-105' : 'opacity-60 group-hover:opacity-75 group-hover:scale-105'
                          }`}
                        />
                        <div className={`absolute inset-0 bg-gradient-to-t ${theme.scrim}`} />
                      </div>
                    )}

                    <div className="relative z-10 flex flex-col justify-between h-full w-full">
                      {/* Top: Icon & Accessible Expand button */}
                      <div className="flex items-center justify-between gap-2 w-full">
                        <div className={`size-11 rounded-squircle-sm backdrop-blur-sm flex items-center justify-center group-hover:scale-105 transition-transform duration-200 shrink-0 shadow-sm ${theme.icon}`}>
                          <Icon className="size-5" />
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedId(isExpanded ? null : feature.id);
                          }}
                          aria-expanded={isExpanded}
                          aria-label={`${isExpanded ? 'Hide details for' : 'Show details for'} ${feature.title}`}
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${theme.pill}`}
                        >
                          {isExpanded ? 'Less' : 'Details'}
                        </button>
                      </div>

                      {/* Bottom: Title & Description or Expanded Highlights */}
                      <div className="pt-4">
                        <h3 className={`text-sm sm:text-base font-bold tracking-tight mb-1.5 transition-colors ${
                          isExpanded ? 'text-[#7C3AED]' : 'text-slate-900 group-hover:text-[#7C3AED]'
                        }`}>
                          {feature.title}
                        </h3>
                        {isExpanded && feature.bullets?.length ? (
                          <ul className="space-y-1.5 mt-2 animate-fadeIn">
                            {feature.bullets.slice(0, 3).map((b) => (
                              <li key={b} className="flex items-start gap-1.5 text-xs text-slate-700 leading-snug">
                                <span className="text-[#7C3AED] font-bold shrink-0">•</span>
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-slate-600 leading-relaxed font-normal line-clamp-3">
                            {feature.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default StickyFeatures;
