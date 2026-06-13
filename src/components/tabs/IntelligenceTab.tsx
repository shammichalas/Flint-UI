"use client";

import { 
  Layers, Activity, TrendingUp, FileText, Award, 
  MessageSquare, CheckSquare 
} from "lucide-react";
import { DocumentItem } from "./SummariesTab";

interface IntelligenceTabProps {
  intelligenceSubTab: "dashboard" | "tutor" | "cross_reasoning";
  setIntelligenceSubTab: (sub: "dashboard" | "tutor" | "cross_reasoning") => void;
  dashboardStatsLoading: boolean;
  dashboardStats: any | null;
  selectedDoc: DocumentItem | null;
  tutorChatHistory: any[];
  tutorLoading: boolean;
  tutorMessage: string;
  setTutorMessage: (msg: string) => void;
  handleSendTutorMessage: () => void;
  documents: DocumentItem[];
  selectedDocIds: string[];
  setSelectedDocIds: (val: string[] | ((ids: string[]) => string[])) => void;
  crossQuery: string;
  setCrossQuery: (query: string) => void;
  handleCrossReasoning: () => void;
  crossLoading: boolean;
  crossResult: any | null;
}

export default function IntelligenceTab({
  intelligenceSubTab,
  setIntelligenceSubTab,
  dashboardStatsLoading,
  dashboardStats,
  selectedDoc,
  tutorChatHistory,
  tutorLoading,
  tutorMessage,
  setTutorMessage,
  handleSendTutorMessage,
  documents,
  selectedDocIds,
  setSelectedDocIds,
  crossQuery,
  setCrossQuery,
  handleCrossReasoning,
  crossLoading,
  crossResult,
}: IntelligenceTabProps) {
  return (
    <div className="glass-panel border border-slate-200/60 rounded-2xl p-6 flex-1 flex flex-col space-y-6 min-h-[500px] bg-white/50 shadow-sm text-left animate-fadeIn">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4 pb-2 border-b border-slate-200/60">
        <div>
          <div className="flex items-center gap-1.5 text-[#2563eb] mb-1">
            <Layers className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-widest">Cognitive OS</span>
          </div>
          <h2 className="text-xl font-bold font-display text-slate-800">Intelligence OS Hub</h2>
        </div>

        {/* Sub-tabs selector */}
        <div className="flex bg-slate-100/80 p-0.5 rounded-lg border border-slate-200/60 text-[10px]">
          {(["dashboard", "tutor", "cross_reasoning"] as const).map((sub) => (
            <button
              key={sub}
              onClick={() => setIntelligenceSubTab(sub)}
              className={`px-3 py-1.5 rounded-md font-bold uppercase tracking-wider transition-all cursor-pointer ${
                intelligenceSubTab === sub
                  ? "bg-white text-[#2563eb] shadow-sm"
                  : "text-slate-500 hover:text-slate-805"
              }`}
            >
              {sub === "dashboard" && "Dashboard"}
              {sub === "tutor" && "AI Tutor"}
              {sub === "cross_reasoning" && "Cross-Doc RAG"}
            </button>
          ))}
        </div>
      </div>

      {/* Sub Tab Contents */}
      {intelligenceSubTab === "dashboard" && (
        dashboardStatsLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-16 space-y-3">
            <span className="w-8 h-8 border-3 border-[#2563eb] border-t-transparent rounded-full animate-spin"></span>
            <p className="text-xs text-slate-555 font-medium">Synchronizing cognitive analytics...</p>
          </div>
        ) : dashboardStats ? (
          <div className="space-y-6 flex-1 overflow-y-auto max-h-[520px]">
            {/* Grid cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-white/60 border border-slate-200/50 shadow-sm text-center space-y-1">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest block">Archives Size</span>
                <span className="text-2xl font-extrabold text-slate-800">{dashboardStats.total_documents} Documents</span>
              </div>
              <div className="p-4 rounded-2xl bg-white/60 border border-slate-200/50 shadow-sm text-center space-y-1">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest block">Extracted Concepts</span>
                <span className="text-2xl font-extrabold text-slate-800">{dashboardStats.total_concepts} Nodes</span>
              </div>
              <div className="p-4 rounded-2xl bg-white/60 border border-slate-200/50 shadow-sm text-center space-y-1">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest block">Recall Cards</span>
                <span className="text-2xl font-extrabold text-slate-850">
                  {dashboardStats.total_memory_cards} Cards ({dashboardStats.due_memory_cards} Due)
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-[#2563eb]/5 border border-[#2563eb]/20 shadow-sm text-center space-y-1">
                <span className="text-[9px] text-[#2563eb] font-bold uppercase tracking-widest block">Memory Retention</span>
                <span className="text-2xl font-extrabold text-[#2563eb]">{dashboardStats.avg_retention}%</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
              {/* Domain Categorization */}
              <div className="md:col-span-5 space-y-3">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-[#2563eb]" />
                  Knowledge Partitioning
                </h3>
                <div className="p-4.5 rounded-2xl border border-slate-200/60 bg-white/40 shadow-sm space-y-3.5">
                  {Object.entries(dashboardStats.categories || {}).length === 0 ? (
                    <p className="text-xs text-slate-404 italic">No document metrics available.</p>
                  ) : (
                    Object.entries(dashboardStats.categories || {}).map(([cat, val]: any) => {
                      const total = Object.values(dashboardStats.categories).reduce((a: any, b: any) => a + b, 0) as number;
                      const pct = total > 0 ? (val / total) * 100 : 0;
                      return (
                        <div key={cat} className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] font-bold text-slate-650">
                            <span>{cat}</span>
                            <span>{val} items ({Math.round(pct)}%)</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-[#2563eb] to-[#06b6d4] rounded-full"
                              style={{ width: `${pct}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Timeline */}
              <div className="md:col-span-7 space-y-3">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-[#2563eb]" />
                  Cognitive Activity Timeline
                </h3>
                {dashboardStats.timeline && dashboardStats.timeline.length > 0 ? (
                  <div className="space-y-2.5">
                    {dashboardStats.timeline.map((act: any, idx: number) => (
                      <div key={idx} className="p-3.5 rounded-xl border border-slate-200/50 bg-white/40 shadow-sm flex items-start gap-3">
                        {act.type === "document" && <FileText className="w-4.5 h-4.5 text-[#0d9488] shrink-0 mt-0.5" />}
                        {act.type === "simulation" && <Activity className="w-4.5 h-4.5 text-[#e11d48] shrink-0 mt-0.5" />}
                        {act.type === "memory" && <Award className="w-4.5 h-4.5 text-[#ec4899] shrink-0 mt-0.5" />}
                        <div className="space-y-0.5">
                          <p className="text-xs font-bold text-slate-800">{act.title}</p>
                          <p className="text-[10px] text-slate-600 leading-relaxed font-semibold">{act.details}</p>
                          <span className="text-[9px] text-slate-400 font-medium block">
                            {new Date(act.timestamp).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-405 italic py-6">Timeline is currently clean.</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-16 text-slate-500">Failed to render dashboard analytics.</div>
        )
      )}

      {intelligenceSubTab === "tutor" && (
        <div className="flex-grow flex flex-col min-h-[400px]">
          {/* Focus Info */}
          <div className="bg-slate-50 border border-slate-200/60 px-4 py-2.5 rounded-xl flex justify-between items-center text-xs font-bold text-slate-600 mb-4">
            <span>Tutor Focus: {selectedDoc ? `Document "${selectedDoc.title}"` : "Global Knowledge Base"}</span>
            <span className="text-[9px] uppercase tracking-wider bg-[#2563eb]/10 text-[#2563eb] px-1.5 py-0.5 rounded">RAG Active</span>
          </div>

          {/* Chat Messages */}
          <div className="flex-grow bg-white/60 border border-slate-200/60 rounded-2xl p-4 overflow-y-auto space-y-4 max-h-[280px] min-h-[220px] mb-3">
            {tutorChatHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 text-center p-8 space-y-2">
                <MessageSquare className="w-8 h-8 text-slate-300 animate-pulse" />
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Interactive tutor chat</h4>
                <p className="text-[11px] max-w-sm font-medium">Ask questions about document concepts, equations, or structures. Your AI tutor answers with clear analogies.</p>
              </div>
            ) : (
              tutorChatHistory.map((turn, i) => {
                const isUser = turn.role === "user";
                return (
                  <div key={i} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs font-medium leading-relaxed ${
                      isUser
                        ? "bg-[#2563eb] text-white rounded-br-none"
                        : "bg-slate-100 border border-slate-200/50 text-slate-700 rounded-bl-none whitespace-pre-wrap animate-fadeIn"
                    }`}>
                      <span className="text-[8px] uppercase tracking-widest block font-bold text-slate-400 mb-1">
                        {isUser ? "Student" : "AI Tutor"}
                      </span>
                      {turn.content}
                    </div>
                  </div>
                );
              })
            )}
            {tutorLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-100 border border-slate-200/50 rounded-2xl rounded-bl-none p-3.5 max-w-[85%] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-slate-450 animate-bounce"></span>
                  <span className="w-2 h-2 rounded-full bg-slate-450 animate-bounce delay-100"></span>
                  <span className="w-2 h-2 rounded-full bg-slate-450 animate-bounce delay-200"></span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Suggest Buttons */}
          <div className="flex gap-1.5 overflow-x-auto whitespace-nowrap py-1 mb-3 scrollbar-none">
            {[
              "Explain this using a simple analogy",
              "Ask me a question to test my knowledge",
              "Summarize key parameters discussed",
              "Contrast the core viewpoints"
            ].map((s, idx) => (
              <button
                key={idx}
                onClick={() => setTutorMessage(s)}
                className="px-3 py-1.5 rounded-lg border border-slate-200/60 bg-white/40 hover:bg-white/80 text-[10px] text-slate-655 font-semibold cursor-pointer shrink-0"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Chat Input */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder={tutorLoading ? "Thinking..." : "Type your question to your cognitive tutor..."}
              value={tutorMessage}
              onChange={(e) => setTutorMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendTutorMessage()}
              className="flex-1 px-4 py-3 rounded-xl bg-white/80 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#2563eb] focus:border-[#2563eb] transition-all text-xs font-semibold shadow-sm"
              disabled={tutorLoading}
            />
            <button
              onClick={handleSendTutorMessage}
              disabled={tutorLoading || !tutorMessage.trim()}
              className="px-5 py-3 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50 shadow shadow-blue-500/10 shrink-0"
            >
              Send
            </button>
          </div>
        </div>
      )}

      {intelligenceSubTab === "cross_reasoning" && (
        <div className="flex-1 flex flex-col space-y-4 min-h-[400px]">
          {/* Document Selection Checklist */}
          <div className="space-y-2">
            <span className="text-[10px] text-slate-505 uppercase tracking-widest font-bold block">Select Scope of Reasoning (PDFs)</span>
            <div className="flex flex-wrap gap-2">
              {documents.map((d: any) => {
                const docId = d.id || d._id;
                const isChecked = selectedDocIds.includes(docId);
                return (
                  <button
                    key={docId}
                    onClick={() => {
                      if (isChecked) {
                        setSelectedDocIds(prev => prev.filter(id => id !== docId));
                      } else {
                        setSelectedDocIds(prev => [...prev, docId]);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                      isChecked
                        ? "border-blue-500/40 bg-blue-500/5 text-blue-700"
                        : "border-slate-200 bg-white/50 text-slate-500 hover:bg-slate-100"
                    }`}
                  >
                    <CheckSquare className={`w-3.5 h-3.5 ${isChecked ? "text-blue-600" : "text-slate-300"}`} />
                    {d.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Query Input */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Compare and synthesize ideas... e.g. Compare the methodologies of these documents."
              value={crossQuery}
              onChange={(e) => setCrossQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCrossReasoning()}
              className="flex-1 px-4 py-3 rounded-xl bg-white/80 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#2563eb] focus:border-[#2563eb] transition-all text-xs font-semibold shadow-sm"
              disabled={crossLoading}
            />
            <button
              onClick={handleCrossReasoning}
              disabled={crossLoading || !crossQuery.trim()}
              className="px-5 py-3 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50 shadow-md shadow-blue-500/10 shrink-0"
            >
              {crossLoading ? "Synthesizing..." : "Synthesize"}
            </button>
          </div>

          {/* Cross Reasoning Result */}
          <div className="flex-grow overflow-y-auto max-h-[300px] space-y-4">
            {crossLoading ? (
              <div className="flex flex-col items-center justify-center py-16 space-y-3">
                <span className="w-8 h-8 border-3 border-[#2563eb] border-t-transparent rounded-full animate-spin"></span>
                <p className="text-xs text-slate-500 font-medium">Embedding documents and synthesizing comparative outcomes...</p>
              </div>
            ) : crossResult ? (
              <div className="space-y-4 animate-fadeIn">
                {/* Comparative Synthesis Text */}
                <div className="space-y-1">
                  <span className="text-[9px] text-[#2563eb] font-bold uppercase tracking-wider block">Comparative Synthesis</span>
                  <div className="p-4.5 rounded-2xl bg-white/60 border border-slate-200/60 shadow-sm text-xs leading-relaxed text-slate-700 font-medium whitespace-pre-wrap">
                    {crossResult.synthesis}
                  </div>
                </div>

                {/* Aspect breakdown */}
                {crossResult.comparisons && crossResult.comparisons.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[9px] text-[#2563eb] font-bold uppercase tracking-wider block">Aspect-by-Aspect Breakdown</span>
                    <div className="grid grid-cols-1 gap-2">
                      {crossResult.comparisons.map((c: any, i: number) => (
                        <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 shadow-sm flex flex-col space-y-1">
                          <h4 className="text-xs font-bold text-slate-800">{c.aspect}</h4>
                          <p className="text-xs text-slate-600 leading-relaxed font-semibold">{c.findings}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Source Citations */}
                {crossResult.citations && crossResult.citations.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Reference Citations</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {crossResult.citations.map((cit: any, idx: number) => (
                        <div key={idx} className="p-3 rounded-xl bg-white/40 border border-slate-200/50 flex flex-col space-y-1 shadow-sm">
                          <div className="flex justify-between items-center text-[8px] font-bold uppercase">
                            <span className="text-blue-600 line-clamp-1">{cit.document_title}</span>
                            <span className="text-slate-400 font-mono">Sim: {Math.round(cit.score * 100)}%</span>
                          </div>
                          <p className="text-[10px] text-slate-600 leading-normal line-clamp-2 italic">"{cit.snippet}"</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-404 italic text-xs font-semibold">
                Select the documents scope, enter a comparison query, and hit synthesize to analyze cross-document logic.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
