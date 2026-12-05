import { useState, useEffect } from 'react';
import {
  MODULARITY_PILLARS,
  OFFICIAL_EXTENSIONS_SHOWCASE,
} from '../../data/extensionsShowcaseData';
import { PuzzleIcon, CheckIcon } from '../Icons';
import { API_BASE_URL } from '../../utils/osDetector';

export function ModularPlatformSection({
  id = 'modularity',
  asH1 = false,
  badge = 'Official Invio add-ons',
} = {}) {
  const [extensions, setExtensions] = useState(OFFICIAL_EXTENSIONS_SHOWCASE);
  const [failedLogos, setFailedLogos] = useState({});
  const HeadingTag = asH1 ? 'h1' : 'h2';

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/api/extensions/catalog`, { headers: { Accept: 'application/json' } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        const remoteList = Array.isArray(data?.items)
          ? data.items
          : Array.isArray(data?.extensions)
            ? data.extensions
            : null;
        if (remoteList && remoteList.length > 0) {
          const remoteMap = new Map(remoteList.map((r) => [r.id, r]));
          const merged = OFFICIAL_EXTENSIONS_SHOWCASE.map((local) => {
            const remote = remoteMap.get(local.id);
            if (!remote) return local;
            return {
              ...local,
              name: local.name || remote.name,
              summary: local.summary || remote.description || '',
              highlights: local.highlights?.length ? local.highlights : remote.features || [],
              logoUrl: remote.iconUrl || `${API_BASE_URL}/api/extensions/logo/${remote.id}`,
            };
          });
          for (const remote of remoteList) {
            if (!OFFICIAL_EXTENSIONS_SHOWCASE.some((l) => l.id === remote.id)) {
              merged.push({
                id: remote.id,
                name: remote.name,
                summary: remote.description || '',
                highlights: remote.features || [],
                logoUrl: remote.iconUrl || `${API_BASE_URL}/api/extensions/logo/${remote.id}`,
              });
            }
          }
          setExtensions(merged);
        }
      })
      .catch(() => {
        // Keep immediate local showcase
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id={id}
      className="w-full bg-white py-16 sm:py-24 px-6 sm:px-8 border-b border-slate-200 scroll-mt-20"
    >
      <div className="max-w-[1200px] mx-auto">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-14 sm:mb-16">
          <p className="text-xs font-medium text-[#7C3AED] inline-flex items-center gap-1.5 mb-2">
            <PuzzleIcon className="size-3.5 text-[#7C3AED]" />
            <span>{badge}</span>
          </p>
          <HeadingTag className="text-2xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-slate-900 mb-4 leading-[1.15]">
            Start simple with billing, add tools as you grow
          </HeadingTag>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Turn on POS, Customer Screen, Restaurant QR ordering, Email, or WhatsApp in 1 click—without slowing down your computer.
          </p>
        </div>

        {/* Alternating Left-Right / Right-Left Add-on Showcase (Inline logo+heading row on mobile, alternating 2-col on desktop) */}
        <div className="space-y-12 sm:space-y-20 lg:space-y-24 mb-16 sm:mb-20">
          {extensions.map((ext, idx) => {
            const isReversed = idx % 2 === 1;
            const logoFailed = Boolean(failedLogos[ext.id]);
            return (
              <div
                key={ext.id}
                className={`flex flex-col ${
                  isReversed ? 'md:flex-row-reverse' : 'md:flex-row'
                } items-start md:items-center gap-6 sm:gap-10 lg:gap-16`}
              >
                {/* Text & Highlights Column */}
                <div className="flex-1 space-y-4 w-full">
                  <div className="flex flex-row items-center gap-3">
                    <div className="md:hidden size-8 sm:size-9 rounded-lg bg-slate-50 border border-slate-200/90 overflow-hidden shrink-0 flex items-center justify-center">
                      {!logoFailed && ext.logoUrl ? (
                        <img
                          src={ext.logoUrl}
                          alt=""
                          aria-hidden="true"
                          className="w-full h-full object-cover"
                          loading="lazy"
                          onError={() => setFailedLogos((prev) => ({ ...prev, [ext.id]: true }))}
                        />
                      ) : (
                        <PuzzleIcon className="size-4 text-[#7C3AED]" />
                      )}
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight leading-8 sm:leading-9">
                      {ext.name}
                    </h3>
                  </div>

                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                    {ext.summary}
                  </p>

                  <ul className="space-y-2.5 pt-1">
                    {ext.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                        <span className="size-5 rounded-full bg-purple-50 text-[#7C3AED] flex items-center justify-center shrink-0 mt-0.5">
                          <CheckIcon className="size-3" />
                        </span>
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Visual Logo Card Column (Desktop Only) */}
                <div className="hidden md:flex md:flex-1 w-full items-center justify-center">
                  <div className="relative w-full max-w-[224px] aspect-square rounded-squircle bg-slate-50/70 bg-dot-grid border border-slate-200/90 transition-colors duration-200 hover:border-slate-300 overflow-hidden group flex items-center justify-center">
                    {!logoFailed && ext.logoUrl ? (
                      <img
                        src={ext.logoUrl}
                        alt={`${ext.name} add-on`}
                        className="relative z-10 w-full h-full object-cover"
                        loading="lazy"
                        onError={() => setFailedLogos((prev) => ({ ...prev, [ext.id]: true }))}
                      />
                    ) : (
                      <div className="relative z-10 flex flex-col items-center justify-center gap-2 p-4 text-center">
                        <div className="size-12 rounded-squircle-sm bg-white border border-slate-200/90 shadow-xs flex items-center justify-center text-[#7C3AED]">
                          <PuzzleIcon className="size-6" />
                        </div>
                        <span className="text-xs font-semibold text-slate-700 leading-tight">{ext.name}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 3 Modularity Trust Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-slate-100">
          {MODULARITY_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="group flex items-start gap-3.5 p-3 -m-3 rounded-squircle-sm hover:bg-slate-50/90 transition-colors duration-150"
              >
                <div className="size-10 rounded-squircle-sm bg-slate-100 text-slate-700 group-hover:bg-purple-50 group-hover:text-[#7C3AED] transition-colors duration-150 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="size-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1">{pillar.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default ModularPlatformSection;
