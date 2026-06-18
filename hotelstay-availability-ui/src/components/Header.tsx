import React from "react";
import { Compass, SearchCode, History } from "lucide-react";

interface HeaderProps {
  currentTab: "search" | "find";
  onTabChange: (tab: "search" | "find") => void;
}

export default function Header({ currentTab, onTabChange }: HeaderProps) {
  return (
    <header className="bg-slate-950 border-b border-slate-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
        
        {/* Brand logo */}
        <div className="flex items-end gap-3 cursor-pointer select-none" onClick={() => onTabChange("search")}>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold tracking-[0.3em] text-indigo-500 uppercase leading-none mb-1">
              Engine v1.0 // .NET 8
            </span>
            <h1 className="text-3xl md:text-4xl font-black tracking-tighter leading-none text-white">
              HOTEL<span className="text-indigo-500">STAY</span>
            </h1>
          </div>
        </div>

        {/* Navigation tabs */}
        <nav className="flex items-center gap-6 text-xs font-black uppercase tracking-widest">
          <button
            id="tab-btn-search"
            onClick={() => onTabChange("search")}
            className={`pb-1 transition-all border-b-2 hover:text-indigo-400 ${
              currentTab === "search"
                ? "text-indigo-400 border-indigo-500"
                : "text-slate-400 border-transparent"
            }`}
          >
            Search
          </button>
          
          <button
            id="tab-btn-find"
            onClick={() => onTabChange("find")}
            className={`pb-1 transition-all border-b-2 hover:text-indigo-400 ${
              currentTab === "find"
                ? "text-indigo-400 border-indigo-500"
                : "text-slate-400 border-transparent"
            }`}
          >
            My Bookings
          </button>
        </nav>
      </div>
    </header>
  );
}
