"use client";

import { Suspense, useState, useMemo } from "react";
import { Navbar } from "./Navbar";
import { AddAssetForm } from "./AddAssetForm";
import { FilterTabs } from "./FilterTabs";
import { AssetGrid } from "./AssetGrid";
import type { AssetData } from "./AssetCard";

export function VaultClient({ assets }: { assets: AssetData[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("");

  const handleFilterChange = (type: string) => {
    setFilterType(type);
    setTimeout(() => {
      const mainArea = document.getElementById("main-scroll-area");
      const grid = document.getElementById("asset-grid-section");
      if (mainArea && grid) {
        // Scroll slightly, keeping top section visible with an offset
        mainArea.scrollTo({ top: grid.offsetTop - 120, behavior: "smooth" });
      }
    }, 50);
  };

  const scrollToForm = () => {
    document.getElementById("add-asset-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const filteredAssets = useMemo(() => {
    let result = assets;
    
    // Type filtering
    if (filterType) {
      if (filterType === 'image') {
        result = result.filter(asset => asset.assetType === 'image' || !!asset.image || !!asset.thumbnail || asset.fileType?.startsWith('image/'));
      } else if (filterType === 'pdf') {
        result = result.filter(asset => asset.assetType === 'pdf' || asset.fileType === 'application/pdf');
      } else if (filterType === 'url') {
        result = result.filter(asset => asset.assetType === 'url');
      } else if (filterType === 'media') {
        result = result.filter(asset => 
          asset.assetType === 'image' || 
          asset.assetType === 'pdf' || 
          !!asset.image || 
          !!asset.thumbnail || 
          asset.fileType?.startsWith('image/') || 
          asset.fileType === 'application/pdf'
        );
      }
    }
    
    // Search filtering
    if (searchQuery.trim()) {
      const term = searchQuery.toLowerCase();
      result = result.filter(asset => 
        asset.title?.toLowerCase().includes(term) ||
        asset.url?.toLowerCase().includes(term) ||
        asset.tags?.some(tag => tag.toLowerCase().includes(term))
      );
    }
    return result;
  }, [assets, searchQuery, filterType]);

  return (
    <div className="h-screen w-full p-4 md:p-6 lg:p-8 bg-gradient-to-br from-[#d9f3ef] via-[#eef6f7] to-[#ebe6f7] flex overflow-hidden relative">
      {/* Animated Background Blobs */}
      <div className="absolute top-[-10%] left-[-5%] w-96 h-96 bg-purple-300/40 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse" style={{ animationDuration: '4s' }} />
      <div className="absolute top-[20%] right-[-5%] w-80 h-80 bg-teal-300/40 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse" style={{ animationDuration: '6s', animationDelay: '1s' }} />
      <div className="absolute bottom-[-10%] left-[30%] w-96 h-96 bg-blue-300/40 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse" style={{ animationDuration: '5s', animationDelay: '2s' }} />

      <div className="flex flex-col md:flex-row w-full h-full max-w-[1400px] mx-auto bg-white/80 backdrop-blur-sm rounded-[32px] shadow-xl overflow-hidden border border-white/40 relative z-10 animate-fade-in">
        
        {/* Sidebar */}
        <aside className="w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-gray-100/50 bg-transparent p-6 flex flex-col z-10">
          <h1 className="text-xl font-bold text-slate-800 tracking-tight mb-8 hidden md:block">
            Personal Asset Vault
          </h1>
          <h1 className="text-lg font-bold text-slate-800 tracking-tight mb-4 md:hidden">
            Vault
          </h1>
          <Suspense>
            <FilterTabs activeFilter={filterType} onFilterChange={handleFilterChange} />
          </Suspense>
        </aside>

        {/* Main Dashboard Area */}
        <div className="flex-1 flex flex-col relative h-full overflow-hidden bg-transparent">
          <Suspense>
            <Navbar onAddAsset={scrollToForm} searchQuery={searchQuery} onSearchChange={setSearchQuery} />
          </Suspense>

          <main id="main-scroll-area" className="flex-1 overflow-y-auto px-6 py-8 md:px-10 lg:px-12 space-y-10 scroll-smooth">
            {/* Add Asset Form */}
            <section id="add-asset-section" className="scroll-mt-8">
              <AddAssetForm />
            </section>

            {/* Asset Grid */}
            <section id="asset-grid-section" className="pb-8 scroll-mt-8">
              <AssetGrid assets={filteredAssets} />
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
