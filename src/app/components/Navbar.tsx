"use client";

export function Navbar({ 
  onAddAsset, 
  searchQuery, 
  onSearchChange 
}: { 
  onAddAsset: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}) {

  return (
    <header className="sticky top-0 z-20 bg-white/50 backdrop-blur-md border-b border-white/50">
      <div className="w-full px-6 md:px-10 h-20 flex items-center justify-between gap-6">
        {/* Search */}
        <div className="flex-1 max-w-xl">
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search assets, tags, or URLs..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50/80 border-none rounded-full placeholder:text-slate-400 text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/30 transition-all"
              id="global-search"
            />
          </div>
        </div>

        {/* Add Asset */}
        <button
          onClick={onAddAsset}
          className="shrink-0 inline-flex items-center gap-1.5 px-6 py-3 text-sm font-semibold bg-gradient-to-r from-teal-400 to-cyan-500 text-white rounded-full shadow-md shadow-cyan-500/20 hover:scale-105 hover:-translate-y-0.5 hover:shadow-[0_0_20px_rgba(45,212,191,0.4)] transition-all duration-300 cursor-pointer"
          id="add-asset-btn"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add Asset
        </button>
      </div>
    </header>
  );
}
