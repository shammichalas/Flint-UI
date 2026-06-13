"use client";

import { Search } from "lucide-react";

interface SearchTabProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  handleSearch: () => void;
  searchLoading: boolean;
  searchResults: any[];
}

export default function SearchTab({
  searchQuery,
  setSearchQuery,
  handleSearch,
  searchLoading,
  searchResults,
}: SearchTabProps) {
  return (
    <div className="glass-panel border border-slate-200/60 rounded-2xl p-6 flex-1 flex flex-col space-y-6 min-h-[400px] bg-white/50 shadow-sm">
      <div>
        <div className="flex items-center gap-1.5 text-[#06b6d4] mb-1">
          <Search className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Semantic Search</span>
        </div>
        <h2 className="text-xl font-bold font-display text-slate-800">Ask your knowledge base</h2>
      </div>

      <div className="space-y-4 flex-1 flex flex-col min-h-0">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Ask any question, e.g. 'What are the main requirements for ingestion?'"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="flex-1 px-4 py-3 rounded-xl bg-white/80 border border-slate-200 text-slate-850 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#06b6d4] focus:border-[#06b6d4] transition-all text-sm shadow-sm"
          />
          <button
            onClick={handleSearch}
            disabled={searchLoading}
            className="px-5 py-3 rounded-xl bg-[#06b6d4] hover:bg-[#0891b2] text-white font-bold text-sm transition-all cursor-pointer disabled:opacity-50 shadow-sm shadow-cyan-500/10"
          >
            {searchLoading ? "Searching..." : "Search"}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          {searchLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-3">
              <span className="w-8 h-8 border-3 border-[#06b6d4] border-t-transparent rounded-full animate-spin"></span>
              <p className="text-xs text-slate-505 font-medium">Embedding query and searching chunks...</p>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm font-medium">
              Enter a query above to fetch semantically relevant chunks across all your PDFs.
            </div>
          ) : (
            <div className="space-y-4">
              {searchResults.map((res, idx) => (
                <div key={res.chunk_id || idx} className="p-4 rounded-xl bg-white/60 border border-slate-200/60 space-y-2.5 hover:border-[#06b6d4]/30 hover:shadow-sm transition-all text-left">
                  <div className="flex justify-between items-center text-[10px] text-[#06b6d4] font-bold uppercase tracking-wider">
                    <span className="line-clamp-1">{res.document_title}</span>
                    <span className="text-slate-500 font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded">Relevance: {Math.round(res.score * 100)}%</span>
                  </div>
                  <p className="text-slate-700 text-xs leading-relaxed font-medium">{res.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
