import { useRef } from 'react';

/**
 * Reusable accessible pill tablist with Left/Right keyboard navigation.
 * Styled with Invio's slate/purple design tokens.
 */
export function InteractiveTabs({
  tabs,
  activeId,
  onChange,
  ariaLabel = 'Section tabs',
  className = '',
}) {
  const listRef = useRef(null);

  const handleKeyDown = (e, idx) => {
    if (!tabs.length) return;
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const nextTab = tabs[nextIdx];
      onChange(nextTab.id);
      const buttons = listRef.current?.querySelectorAll('[role="tab"]');
      buttons?.[nextIdx]?.focus();
    }
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`flex sm:inline-flex flex-nowrap items-center justify-start gap-1.5 bg-slate-100/90 p-1.5 rounded-full border border-slate-200/90 shadow-sm overflow-x-auto scrollbar-none max-w-full ${className}`}
    >
      {tabs.map((tab, idx) => {
        const isActive = tab.id === activeId;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`px-3.5 sm:px-4 py-2 min-h-[36px] rounded-full text-xs font-medium transition-[color,background-color,box-shadow] duration-150 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
              isActive
                ? 'bg-white text-[#7C3AED] shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            {Icon && <Icon className="size-3.5 shrink-0" />}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default InteractiveTabs;
