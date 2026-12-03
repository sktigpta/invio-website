import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FEATURES_DATA } from '../../data/featuresData';
import { InteractiveTabs } from '../common/InteractiveTabs';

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
      className="w-full bg-slate-50/60 py-16 sm:py-24 px-6 sm:px-8 border-y border-slate-200 relative scroll-mt-24"
    >
      <div className="max-w-[1200px] mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-stretch">
          {/* Left Side: Sticky Intro */}
          <div className="relative h-full">
            <div className="lg:sticky lg:top-28 flex flex-col gap-4 sm:gap-6">
              <div>
                <p className="text-xs font-medium text-[#7C3AED] mb-2">
                  Store capabilities
                </p>
                <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.15] tracking-tight mb-3 sm:mb-4 text-slate-900">
                  Explore our features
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
              {features.map((feature) => {
                const Icon = feature.icon;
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
                    className={`group text-left relative p-6 rounded-squircle border transition-[border-color,box-shadow,background-color] duration-200 flex flex-col justify-between min-h-[240px] sm:min-h-[250px] h-full overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                      isExpanded
                        ? 'bg-white border-[#7C3AED]/40 ring-1 ring-[#7C3AED]/15 shadow-sm'
                        : 'bg-white border-slate-200/80 hover:border-slate-300 shadow-xs'
                    }`}
                  >
                    {/* Feature Background Image */}
                    {feature.imageUrl && (
                      <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden" aria-hidden="true">
                        <img
                          src={feature.imageUrl}
                          alt=""
                          loading="lazy"
                          className={`w-full h-full object-cover object-center transition-opacity duration-300 ${
                            isExpanded ? 'opacity-20' : 'opacity-50 group-hover:opacity-65'
                          }`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-white/95 via-white/75 to-white/25" />
                      </div>
                    )}

                    <div className="relative z-10 flex flex-col justify-between h-full w-full">
                      {/* Top: Icon & Accessible Expand button */}
                      <div className="flex items-center justify-between gap-2 w-full">
                        <div className={`size-10 rounded-squircle-sm flex items-center justify-center transition-colors duration-150 shrink-0 ${
                          isExpanded ? 'bg-purple-50 text-[#7C3AED]' : 'bg-slate-100 text-slate-700'
                        }`}>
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
                          className={`text-xs font-medium px-2.5 py-0.5 rounded-md transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                            isExpanded
                              ? 'bg-purple-50 text-[#7C3AED]'
                              : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                          }`}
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
