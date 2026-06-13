"use client";

import { Compass, Brain, ChevronRight } from "lucide-react";
import { DocumentItem } from "./SummariesTab";

interface ModelsTabProps {
  modelsLoading: boolean;
  selectedDoc: DocumentItem | null;
  activeModelType: "swot" | "first_principles" | "decision_tree" | "cause_effect";
  setActiveModelType: (type: "swot" | "first_principles" | "decision_tree" | "cause_effect") => void;
  generatingModel: boolean;
  mentalModels: any[];
  handleGenerateMentalModel: (type: string) => void;
}

export default function ModelsTab({
  modelsLoading,
  selectedDoc,
  activeModelType,
  setActiveModelType,
  generatingModel,
  mentalModels,
  handleGenerateMentalModel,
}: ModelsTabProps) {
  return (
    <div className="glass-panel border border-slate-200/60 rounded-2xl p-6 flex-1 flex flex-col space-y-6 min-h-[400px] bg-white/50 shadow-sm">
      <div>
        <div className="flex items-center gap-1.5 text-[#f59e0b] mb-1">
          <Compass className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Mental Models</span>
        </div>
        <h2 className="text-xl font-bold font-display text-slate-800">Cognitive Frameworks</h2>
      </div>

      {modelsLoading ? (
        <div className="flex-1 flex flex-col items-center justify-center py-12 space-y-3">
          <span className="w-8 h-8 border-3 border-[#f59e0b] border-t-transparent rounded-full animate-spin"></span>
          <p className="text-xs text-slate-505 font-medium">Synchronizing model library...</p>
        </div>
      ) : !selectedDoc ? (
        <div className="glass-panel border border-slate-200/60 rounded-2xl p-6 flex-1 flex flex-col items-center justify-center text-center space-y-4 min-h-[300px] bg-white/50 shadow-sm font-sans">
          <div className="p-4 rounded-full bg-slate-100 border border-slate-200/60 text-slate-400">
            <Compass className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-md font-bold text-slate-800">Select a Document</h3>
            <p className="text-sm text-slate-505 mt-1 max-w-sm font-medium">
              Select an active document in your archive list to extract cognitive models, SWOT, First Principles, and flows.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col space-y-6 min-h-0">
          {/* Model Type Selector tabs */}
          <div className="flex gap-1.5 bg-slate-100/50 p-1 rounded-xl border border-slate-200/40">
            {(["swot", "first_principles", "decision_tree", "cause_effect"] as const).map((type) => (
              <button
                key={type}
                onClick={() => setActiveModelType(type)}
                className={`flex-grow py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  activeModelType === type
                    ? "bg-white text-[#f59e0b] border border-slate-200/30 shadow-sm"
                    : "text-slate-505 hover:text-slate-800"
                }`}
              >
                {type === "swot" && "SWOT"}
                {type === "first_principles" && "First Principles"}
                {type === "decision_tree" && "Decision Tree"}
                {type === "cause_effect" && "Causal Loop"}
              </button>
            ))}
          </div>

          {/* Active Model View */}
          <div className="flex-1 overflow-y-auto pr-1">
            {generatingModel ? (
              <div className="flex flex-col items-center justify-center py-16 space-y-3">
                <span className="w-8 h-8 border-3 border-[#f59e0b] border-t-transparent rounded-full animate-spin"></span>
                <p className="text-xs text-slate-505 font-semibold">Gemini AI extracting cognitive map... Please wait</p>
              </div>
            ) : (() => {
              const currentModel = mentalModels.find((m) => m.model_type === activeModelType);
              if (!currentModel) {
                return (
                  <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
                    <Brain className="w-10 h-10 text-slate-300 animate-pulse" />
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Deconstruct Framework</h4>
                      <p className="text-xs text-slate-505 max-w-xs leading-relaxed font-medium">
                        Generate structured {activeModelType.replace("_", " ")} logic from this document using Gemini.
                      </p>
                    </div>
                    <button
                      onClick={() => handleGenerateMentalModel(activeModelType)}
                      className="px-5 py-2.5 rounded-xl bg-[#f59e0b] hover:bg-[#d97706] text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-amber-500/10"
                    >
                      Extract {activeModelType === "swot" ? "SWOT Analysis" : activeModelType.replace("_", " ")}
                    </button>
                  </div>
                );
              }

              return (
                <div className="space-y-6">
                  {/* SWOT */}
                  {activeModelType === "swot" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-500/5 space-y-2 text-left">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold uppercase tracking-wider">Strengths</span>
                        <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-700 font-medium">
                          {currentModel.data.strengths?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                        </ul>
                      </div>
                      <div className="p-4 rounded-xl border border-rose-100 bg-rose-500/5 space-y-2 text-left">
                        <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-850 text-[9px] font-bold uppercase tracking-wider">Weaknesses</span>
                        <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-700 font-medium">
                          {currentModel.data.weaknesses?.map((w: string, i: number) => <li key={i}>{w}</li>)}
                        </ul>
                      </div>
                      <div className="p-4 rounded-xl border border-sky-100 bg-sky-500/5 space-y-2 text-left">
                        <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-850 text-[9px] font-bold uppercase tracking-wider">Opportunities</span>
                        <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-700 font-medium">
                          {currentModel.data.opportunities?.map((o: string, i: number) => <li key={i}>{o}</li>)}
                        </ul>
                      </div>
                      <div className="p-4 rounded-xl border border-amber-100 bg-amber-500/5 space-y-2 text-left">
                        <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-805 text-[9px] font-bold uppercase tracking-wider">Threats</span>
                        <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-700 font-medium">
                          {currentModel.data.threats?.map((t: string, i: number) => <li key={i}>{t}</li>)}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* First Principles */}
                  {activeModelType === "first_principles" && (
                    <div className="space-y-4">
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-left">
                        <span className="text-[9px] text-[#f59e0b] font-bold uppercase tracking-wider block">Step 1: Core Objective Problem</span>
                        <p className="text-xs font-bold text-slate-800 mt-1">{currentModel.data.core_problem}</p>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-3">
                        <span className="text-[9px] text-rose-500 font-bold uppercase tracking-wider block">Step 2: Challenging Status-Quo Assumptions</span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {currentModel.data.assumptions_challenged?.map((pair: any, i: number) => (
                            <div key={i} className="p-3 rounded-lg bg-white border border-slate-200/60 shadow-sm space-y-1.5">
                              <p className="text-xs text-slate-400 line-through">Assumption: {pair.assumption}</p>
                              <p className="text-xs text-emerald-600 font-bold">Reality: {pair.reality}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-2">
                        <span className="text-[9px] text-purple-500 font-bold uppercase tracking-wider block">Step 3: Indisputable Fundamental Truths</span>
                        <ul className="space-y-2">
                          {currentModel.data.fundamental_truths?.map((truth: string, i: number) => (
                            <li key={i} className="flex gap-2.5 items-start text-xs text-slate-700 font-medium">
                              <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-[10px] font-bold shrink-0">
                                {i + 1}
                              </span>
                              <span className="pt-0.5">{truth}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-200 text-left">
                        <span className="text-[9px] text-purple-700 font-bold uppercase tracking-wider block">Step 4: Reconstructed Innovation Solution</span>
                        <p className="text-xs text-purple-900 leading-relaxed font-bold mt-1.5">{currentModel.data.new_solution}</p>
                      </div>
                    </div>
                  )}

                  {/* Decision Tree */}
                  {activeModelType === "decision_tree" && (
                    <div className="space-y-6 flex flex-col items-center">
                      <div className="p-4 rounded-2xl bg-slate-900 border border-purple-500 text-white max-w-sm w-full text-center relative shadow-[0_4px_20px_rgba(147,81,234,0.15)]">
                        <span className="text-[8px] text-purple-400 font-bold uppercase tracking-widest block mb-1">Starting Question</span>
                        <p className="text-xs font-bold leading-normal">{currentModel.data.root_question}</p>
                      </div>

                      <svg className="w-8 h-8 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 13l-7 7-7-7m14-6l-7 7-7-7" />
                      </svg>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                        {currentModel.data.nodes?.map((node: any, i: number) => (
                          <div key={i} className="p-4 rounded-2xl bg-white/60 border border-slate-200/60 shadow-sm flex flex-col space-y-2 text-left relative hover:border-purple-300 hover:shadow-md transition-all">
                            <div className="flex items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-700 text-[8px] font-mono font-bold uppercase">IF</span>
                              <h4 className="text-xs font-bold text-slate-800 line-clamp-2">{node.label}</h4>
                            </div>
                            <div className="h-px bg-slate-100 my-1"></div>
                            <div className="flex items-start gap-1.5">
                              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[8px] font-mono font-bold uppercase shrink-0 mt-0.5">THEN</span>
                              <p className="text-xs text-slate-600 font-medium leading-relaxed">{node.result}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Causal Loop */}
                  {activeModelType === "cause_effect" && (
                    <div className="space-y-6">
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-2">
                        <span className="text-[9px] text-[#06b6d4] font-bold uppercase tracking-wider block">Identified System Variables</span>
                        <div className="flex flex-wrap gap-2 pt-1">
                          {currentModel.data.factors?.map((f: string, idx: number) => (
                            <span key={idx} className="px-3 py-1 rounded-xl bg-white border border-[#06b6d4]/20 text-slate-700 text-xs font-bold shadow-sm flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#06b6d4]"></span>
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h4 className="text-xs font-bold text-slate-700 text-left flex items-center gap-1.5 uppercase tracking-widest">
                          <ChevronRight className="w-4 h-4 text-[#06b6d4]" />
                          Causal Loops & Feedback Connections
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {currentModel.data.connections?.map((conn: any, idx: number) => (
                            <div key={idx} className="p-4 rounded-xl bg-white/60 border border-slate-200/60 shadow-sm text-left flex flex-col space-y-2">
                              <div className="flex justify-between items-center flex-wrap gap-2">
                                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                                  <span>{conn.source}</span>
                                  <span className="text-slate-400">➔</span>
                                  <span>{conn.target}</span>
                                </div>
                                <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                                  conn.direction === "positive" 
                                    ? "bg-emerald-100 text-emerald-800" 
                                    : "bg-rose-100 text-rose-800"
                                }`}>
                                  {conn.direction === "positive" ? "➕ Positive Feedback" : "➖ Negative Feedback"}
                                </span>
                              </div>
                              <p className="text-xs text-slate-605 font-medium leading-relaxed">{conn.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
