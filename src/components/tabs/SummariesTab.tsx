"use client";

import { BookOpen, AlertCircle, ChevronRight, Brain } from "lucide-react";

export interface DocumentItem {
  id?: string;
  _id?: string;
  title: string;
  filename: string;
  file_size: number;
  status: "pending" | "processing" | "completed" | "failed";
  error_message?: string;
  overall_summary?: string;
  key_takeaways: string[];
  action_items: string[];
  summary_level_4?: string;
  summary_level_2?: { name: string; explanation: string }[];
  summary_level_1?: string;
  created_at: string;
}

interface SummariesTabProps {
  selectedDoc: DocumentItem | null;
  formatBytes: (bytes: number) => string;
  compressionLevel: number;
  setCompressionLevel: (level: number) => void;
  docChunks: any[];
  chunksLoading: boolean;
}

export default function SummariesTab({
  selectedDoc,
  formatBytes,
  compressionLevel,
  setCompressionLevel,
  docChunks,
  chunksLoading,
}: SummariesTabProps) {
  if (!selectedDoc) {
    return (
      <div className="glass-panel border border-slate-200/60 rounded-2xl p-6 flex-1 flex flex-col items-center justify-center text-center space-y-4 min-h-[400px] bg-white/50 shadow-sm">
        <div className="p-4 rounded-full bg-slate-100 border border-slate-200/60 text-slate-400">
          <Brain className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-md font-bold text-slate-800">Select a Document</h3>
          <p className="text-sm text-slate-505 mt-1 max-w-sm font-medium">
            Click on an active document in your archive list to load its extracted AI summaries, takeaways, and action items.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel border border-slate-200/60 rounded-2xl p-6 flex-1 flex flex-col space-y-6 bg-white/50 shadow-sm">
      {/* Document Header */}
      <div className="border-b border-slate-200/60 pb-4 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-[#0d9488] mb-1">
            <BookOpen className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-widest">Compressed Intelligence</span>
          </div>
          <h2 className="text-xl font-bold font-display text-slate-800">{selectedDoc.title}</h2>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-505 font-mono font-medium">{formatBytes(selectedDoc.file_size)}</p>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">
            Uploaded {new Date(selectedDoc.created_at).toLocaleDateString()}
          </p>
        </div>
      </div>

      {selectedDoc.status === "completed" && (
        <div className="px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200/50 flex flex-col space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Compression Depth</span>
            <span className="px-2.5 py-0.5 rounded bg-[#0d9488]/10 text-[#0d9488] text-[9px] font-bold uppercase tracking-wider">
              {compressionLevel === 1 && "Level 1: Core Insight"}
              {compressionLevel === 2 && "Level 2: Conceptual Pillars"}
              {compressionLevel === 3 && "Level 3: Executive Summary"}
              {compressionLevel === 4 && "Level 4: Detailed Analysis"}
              {compressionLevel === 5 && "Level 5: Raw Source Chunks"}
            </span>
          </div>
          
          {/* Range slider */}
          <div className="relative pt-1">
            <input
              type="range"
              min="1"
              max="5"
              step="1"
              value={compressionLevel}
              onChange={(e) => setCompressionLevel(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0d9488] focus:outline-none"
            />
            <div className="flex justify-between text-[9px] font-bold text-slate-400 mt-2 px-1">
              <span className={compressionLevel === 1 ? "text-[#0d9488]" : ""}>Insight</span>
              <span className={compressionLevel === 2 ? "text-[#0d9488]" : ""}>Pillars</span>
              <span className={compressionLevel === 3 ? "text-[#0d9488]" : ""}>Executive</span>
              <span className={compressionLevel === 4 ? "text-[#0d9488]" : ""}>Detailed</span>
              <span className={compressionLevel === 5 ? "text-[#0d9488]" : ""}>Source</span>
            </div>
          </div>

          {/* Level description banner */}
          <p className="text-[11px] text-slate-500 italic font-medium leading-relaxed">
            {compressionLevel === 1 && "💡 Distills the entire document down to a single, high-impact core thesis."}
            {compressionLevel === 2 && "🔑 Maps out the top 3 core intellectual foundations and their definitions."}
            {compressionLevel === 3 && "📝 Standard multi-aspect breakdown with summaries, takeaways, and actionable tasks."}
            {compressionLevel === 4 && "📖 Full-scale comprehensive summary covering all details, methodologies, and data."}
            {compressionLevel === 5 && "🧩 Complete list of raw semantic text chunks extracted from the source PDF."}
          </p>
        </div>
      )}

      {selectedDoc.status === "failed" ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-red-500" />
          <div>
            <h3 className="font-semibold text-slate-800">Ingestion Failure</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md">
              {selectedDoc.error_message || "An unexpected error occurred during processing."}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 space-y-6 overflow-y-auto pr-1">
          {/* LEVEL 1: Insight */}
          {compressionLevel === 1 && (
            <div className="space-y-4 py-2">
              <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2 uppercase tracking-widest text-left">
                <ChevronRight className="w-4 h-4 text-purple-600" />
                Ultimate Document Essence
              </h3>
              <div className="p-6 rounded-2xl border border-purple-100 bg-gradient-to-r from-purple-500/5 to-teal-500/5 relative overflow-hidden shadow-sm">
                <div className="absolute top-3 left-4 text-6xl text-purple-600/10 font-serif select-none pointer-events-none">“</div>
                <p className="text-slate-700 font-display font-medium text-lg leading-relaxed pt-2 pl-4 pr-4 italic relative z-10 text-left">
                  {selectedDoc.summary_level_1 || "Distilling single core insight... Please wait a moment."}
                </p>
                <div className="absolute bottom-3 right-4 text-6xl text-teal-600/10 font-serif select-none pointer-events-none">”</div>
              </div>
            </div>
          )}

          {/* LEVEL 2: Pillars */}
          {compressionLevel === 2 && (
            <div className="space-y-4 py-2">
              <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2 uppercase tracking-widest text-left">
                <ChevronRight className="w-4 h-4 text-purple-600" />
                Top 3 Conceptual Pillars
              </h3>
              {selectedDoc.summary_level_2 && selectedDoc.summary_level_2.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                  {selectedDoc.summary_level_2.map((pillar, idx) => (
                    <div key={idx} className="p-5 rounded-2xl bg-white/60 border border-slate-200/60 shadow-sm flex gap-4 items-start">
                      <span className="w-7 h-7 rounded-full bg-[#9333ea]/10 border border-[#9333ea]/20 text-[#9333ea] flex items-center justify-center text-xs font-mono font-bold shrink-0">
                        {idx + 1}
                      </span>
                      <div className="space-y-1 text-left">
                        <h4 className="text-sm font-bold text-slate-800">{pillar.name}</h4>
                        <p className="text-xs text-slate-655 leading-relaxed font-medium">{pillar.explanation}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-500 text-sm font-medium">
                  Extracting conceptual pillars... Please wait a moment.
                </div>
              )}
            </div>
          )}

          {/* LEVEL 3: Executive Summary */}
          {compressionLevel === 3 && (
            <div className="space-y-6">
              {/* Overall Summary block */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2 uppercase tracking-widest text-left">
                  <ChevronRight className="w-4 h-4 text-[#0d9488]" />
                  Overall Summary
                </h3>
                <div className="glass-card p-5 rounded-xl leading-relaxed text-sm text-slate-700 font-medium text-left">
                  {selectedDoc.overall_summary || "No summary content available."}
                </div>
              </div>

              {/* Key Takeaways */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2 uppercase tracking-widest text-left">
                  <ChevronRight className="w-4 h-4 text-[#9333ea]" />
                  Key Takeaways
                </h3>
                <ul className="space-y-3">
                  {selectedDoc.key_takeaways?.map((takeaway, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 font-medium text-left">
                      <span className="w-5 h-5 rounded-full bg-[#9333ea]/10 border border-[#9333ea]/20 text-[#9333ea] flex items-center justify-center text-xs font-mono shrink-0 mt-0.5 font-bold">
                        {idx + 1}
                      </span>
                      <span className="leading-normal">{takeaway}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Items */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2 uppercase tracking-widest text-left">
                  <ChevronRight className="w-4 h-4 text-emerald-600" />
                  Action Items
                </h3>
                <div className="space-y-3">
                  {selectedDoc.action_items?.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-white/40 border border-slate-200/60 shadow-sm text-left">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 mt-0.5 rounded border-slate-300 text-[#0d9488] focus:ring-0 focus:ring-offset-0 cursor-pointer"
                      />
                      <span className="text-sm text-slate-700 leading-normal font-medium">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* LEVEL 4: Detailed Summary */}
          {compressionLevel === 4 && (
            <div className="space-y-3 py-2">
              <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2 uppercase tracking-widest text-left">
                <ChevronRight className="w-4 h-4 text-[#0d9488]" />
                Comprehensive Technical Analysis
              </h3>
              <div className="glass-card p-6 rounded-2xl leading-relaxed text-xs text-slate-700 whitespace-pre-wrap font-medium text-left">
                {selectedDoc.summary_level_4 || "Compiling comprehensive summary... Please wait a moment."}
              </div>
            </div>
          )}

          {/* LEVEL 5: Raw Source Chunks */}
          {compressionLevel === 5 && (
            <div className="space-y-4 py-2">
              <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2 uppercase tracking-widest text-left">
                <ChevronRight className="w-4 h-4 text-[#06b6d4]" />
                Raw Source Fragments ({docChunks.length} Chunks)
              </h3>
              {chunksLoading ? (
                <div className="flex flex-col items-center justify-center py-16 space-y-3">
                  <span className="w-6 h-6 border-2 border-[#06b6d4] border-t-transparent rounded-full animate-spin"></span>
                  <p className="text-[11px] text-slate-500 font-semibold tracking-wide">Loading raw semantic chunks...</p>
                </div>
              ) : docChunks.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-sm font-medium">
                  No source chunks found for this document.
                </div>
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                  {docChunks.map((chunk) => (
                    <div key={chunk.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200/50 space-y-2 text-left">
                      <div className="flex justify-between items-center text-[9px] text-slate-400 font-bold uppercase">
                        <span>Chunk #{chunk.index + 1}</span>
                        <span>ID: {chunk.id.substring(0, 8)}...</span>
                      </div>
                      <p className="text-slate-600 text-xs leading-relaxed font-mono font-medium">{chunk.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
