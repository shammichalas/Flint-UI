"use client";

import { Activity, Zap, Shield, HelpCircle } from "lucide-react";
import { DocumentItem } from "./SummariesTab";

interface SimulationTabProps {
  selectedDoc: DocumentItem | null;
  simulationHypothesis: string;
  setSimulationHypothesis: (val: string) => void;
  handleRunSimulation: () => void;
  runningSimulation: boolean;
  simulationsLoading: boolean;
  simulations: any[];
  activeSimulation: any | null;
  setActiveSimulation: (sim: any | null) => void;
}

export default function SimulationTab({
  selectedDoc,
  simulationHypothesis,
  setSimulationHypothesis,
  handleRunSimulation,
  runningSimulation,
  simulationsLoading,
  simulations,
  activeSimulation,
  setActiveSimulation,
}: SimulationTabProps) {
  if (!selectedDoc) {
    return (
      <div className="glass-panel border border-slate-200/60 rounded-2xl p-6 flex-1 flex flex-col items-center justify-center text-center space-y-4 min-h-[400px] bg-white/50 shadow-sm animate-fadeIn">
        <div className="p-4 rounded-full bg-slate-100 border border-slate-200/60 text-slate-400">
          <Activity className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-md font-bold text-slate-800">Select a Document</h3>
          <p className="text-sm text-slate-505 mt-1 max-w-sm font-medium">
            Select a document from the archives to run what-if simulations and model future scenarios.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel border border-slate-200/60 rounded-2xl p-6 flex-1 flex flex-col space-y-6 min-h-[500px] bg-white/50 shadow-sm text-left animate-fadeIn">
      <div>
        <div className="flex items-center gap-1.5 text-[#e11d48] mb-1">
          <Activity className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Simulation Lab</span>
        </div>
        <h2 className="text-xl font-bold font-display text-slate-800">Scenario Modeling Workspace</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 flex-1 min-h-0">
        {/* Left Pane: Controls & History */}
        <div className="md:col-span-5 flex flex-col space-y-4 min-h-0">
          <div className="space-y-3">
            <label className="text-[10px] text-slate-505 uppercase tracking-widest font-bold">What-If Hypothesis</label>
            <textarea
              placeholder="e.g. What if key requirements increase by 50%? How does that impact our implementation?"
              value={simulationHypothesis}
              onChange={(e) => setSimulationHypothesis(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 rounded-xl bg-white/80 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#e11d48] focus:border-[#e11d48] transition-all text-xs font-medium shadow-sm"
            />
            <button
              onClick={handleRunSimulation}
              disabled={runningSimulation || !simulationHypothesis.trim()}
              className="w-full py-3 rounded-xl bg-[#e11d48] hover:bg-[#be123c] text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 shadow-sm shadow-rose-500/10 flex items-center justify-center gap-2"
            >
              {runningSimulation ? (
                <>
                  <span className="w-4.5 h-4.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Modeling Scenario...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  Run Scenario Simulation
                </>
              )}
            </button>
          </div>

          {/* Templates */}
          <div className="space-y-2">
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Hypothesis Templates</span>
            <div className="grid grid-cols-1 gap-2">
              {[
                "What happens if resources or pricing model doubles?",
                "What if a competitor launches a direct alternative next quarter?",
                "What if system integration encounters a major technical delay?",
              ].map((tmpl, idx) => (
                <button
                  key={idx}
                  onClick={() => setSimulationHypothesis(tmpl)}
                  className="p-2.5 rounded-lg border border-slate-200/50 bg-white/30 text-left text-[11px] text-slate-600 hover:bg-white/70 hover:border-slate-300 font-medium transition-all"
                >
                  💡 "{tmpl}"
                </button>
              ))}
            </div>
          </div>

          {/* History */}
          <div className="flex-1 flex flex-col min-h-0 border-t border-slate-200/60 pt-4">
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-2">Simulations Log</span>
            {simulationsLoading ? (
              <div className="flex-1 flex items-center justify-center py-6">
                <span className="w-5 h-5 border-2 border-[#e11d48] border-t-transparent rounded-full animate-spin"></span>
              </div>
            ) : simulations.length === 0 ? (
              <p className="text-[10px] text-slate-405 italic py-4">No simulations run yet for this document.</p>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[200px]">
                {simulations.map((sim) => {
                  const isActive = activeSimulation && activeSimulation.id === sim.id;
                  return (
                    <div
                      key={sim.id}
                      onClick={() => setActiveSimulation(sim)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                        isActive
                          ? "border-[#e11d48]/40 bg-[#e11d48]/5 shadow-sm"
                          : "border-slate-200/60 bg-white/30 hover:bg-white/60"
                      }`}
                    >
                      <p className="text-[11px] font-bold text-slate-800 line-clamp-1">{sim.hypothesis}</p>
                      <span className="text-[9px] text-slate-400 font-medium block mt-1">
                        {new Date(sim.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Pane: Outcome deconstruction */}
        <div className="md:col-span-7 flex flex-col space-y-4 min-h-0 overflow-y-auto max-h-[500px] pl-2 border-l border-slate-200/50">
          {activeSimulation ? (
            <div className="space-y-5 animate-fadeIn">
              {/* Risk Badge and Title */}
              <div className="flex justify-between items-center gap-4 bg-white/40 p-4 rounded-2xl border border-slate-200/50">
                <div className="min-w-0">
                  <span className="text-[9px] text-slate-400 font-bold uppercase block tracking-wider">Scenario Impact Scope</span>
                  <h3 className="text-sm font-bold text-slate-800 mt-0.5 line-clamp-1">"{activeSimulation.hypothesis}"</h3>
                </div>
                <div className="flex flex-col items-end shrink-0">
                  <span className="text-[9px] text-slate-400 font-bold uppercase block tracking-wider mb-1">System Risk</span>
                  {activeSimulation.risk_level.toLowerCase() === "high" && (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 animate-pulse">
                      🚨 High Risk
                    </span>
                  )}
                  {activeSimulation.risk_level.toLowerCase() === "medium" && (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      ⚠️ Medium Risk
                    </span>
                  )}
                  {activeSimulation.risk_level.toLowerCase() === "low" && (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      ✅ Low Risk
                    </span>
                  )}
                </div>
              </div>

              {/* Predicted Outcome */}
              <div className="space-y-2">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Outcome Forecasting</span>
                <div className="p-4 rounded-2xl bg-white/60 border border-slate-200/60 text-xs leading-relaxed text-slate-700 font-medium">
                  {activeSimulation.predicted_outcome}
                </div>
              </div>

              {/* Causal Chain */}
              {activeSimulation.causal_chain && activeSimulation.causal_chain.length > 0 && (
                <div className="space-y-3">
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Causal Chain Matrix</span>
                  <div className="space-y-3 relative before:absolute before:left-5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200/80">
                    {activeSimulation.causal_chain.map((link: any, i: number) => (
                      <div key={i} className="flex gap-4 items-start relative z-10 text-left">
                        <span className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-mono font-bold text-xs shadow-md border border-slate-750 shrink-0">
                          {i + 1}
                        </span>
                        <div className="flex-1 p-3.5 rounded-xl bg-white/60 border border-slate-200/50 shadow-sm flex justify-between gap-4 items-center">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 font-bold text-slate-800 text-[11px]">
                              <span className="text-slate-400">Trigger:</span>
                              <span>{link.trigger}</span>
                            </div>
                            <div className="flex items-center gap-1.5 font-semibold text-slate-605 text-[10px]">
                              <span className="text-slate-400">Impact:</span>
                              <span>{link.impact}</span>
                            </div>
                          </div>
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase shrink-0 ${
                            link.probability.toLowerCase() === "high" ? "bg-rose-100 text-rose-700" :
                            link.probability.toLowerCase() === "medium" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                          }`}>
                            {link.probability} Prob
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Mitigation Protocols */}
              {activeSimulation.mitigation_strategies && activeSimulation.mitigation_strategies.length > 0 && (
                <div className="space-y-3">
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Mitigation & Safety Protocols</span>
                  <div className="grid grid-cols-1 gap-2.5">
                    {activeSimulation.mitigation_strategies.map((strat: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 shadow-inner">
                        <Shield className="w-4 h-4 text-[#e11d48] shrink-0 mt-0.5" />
                        <span className="text-xs text-slate-700 leading-relaxed font-semibold">{strat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Long Term */}
              <div className="space-y-2">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Long-term Systems projection</span>
                <div className="p-4 rounded-xl bg-gradient-to-r from-rose-500/5 to-amber-500/5 border border-slate-200/40 text-xs leading-relaxed text-slate-600 font-medium italic">
                  {activeSimulation.long_term_projection}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center text-slate-400 space-y-2">
              <HelpCircle className="w-10 h-10 text-slate-350 mb-2 animate-pulse" />
              <p className="text-xs font-semibold">Select a simulation log from the side panel or enter a custom hypothesis to start modeling.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
