"use client";

const TABS = [
  { label: "All Assets", value: "" },
  { label: "URLs", value: "url" },
  { label: "Images", value: "image" },
  { label: "PDFs", value: "pdf" },
] as const;

export function FilterTabs({ 
  activeFilter, 
  onFilterChange 
}: { 
  activeFilter: string;
  onFilterChange: (value: string) => void;
}) {

  return (
    <div className="flex flex-row md:flex-col items-stretch gap-2 overflow-x-auto md:overflow-visible pb-2 md:pb-0" role="tablist">
      {TABS.map((tab) => {
        const isActive = tab.value === activeFilter || (tab.value === "" && !activeFilter);

        return (
          <button
            key={tab.value}
            role="tab"
            aria-selected={isActive}
            onClick={() => onFilterChange(tab.value)}
            className={`
              relative px-5 py-3.5 text-sm font-medium cursor-pointer transition-all rounded-2xl text-left whitespace-nowrap flex items-center gap-3
              ${isActive
                ? "bg-gradient-to-r from-teal-400 to-cyan-500 text-white shadow-md shadow-cyan-500/20"
                : "text-teal-900/50 hover:bg-teal-50/50 hover:text-teal-900"
              }
            `}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
