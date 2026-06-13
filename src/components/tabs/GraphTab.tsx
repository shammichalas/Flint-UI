"use client";

import { GitBranch, Brain } from "lucide-react";
import ConceptGraph from "../ConceptGraph";
import { DocumentItem } from "./SummariesTab";

interface GraphTabProps {
  conceptsLoading: boolean;
  concepts: any[];
  selectedConcept: any | null;
  setSelectedConcept: (concept: any | null) => void;
  documents: DocumentItem[];
}

export default function GraphTab({
  conceptsLoading,
  concepts,
  selectedConcept,
  setSelectedConcept,
  documents,
}: GraphTabProps) {
  return (
    <div className="glass-panel border border-slate-200/60 rounded-2xl p-6 flex-1 flex flex-col space-y-6 min-h-[400px] bg-white/50 shadow-sm">
      <div>
        <div className="flex items-center gap-1.5 text-[#9333ea] mb-1">
          <GitBranch className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Concept Hub</span>
        </div>
        <h2 className="text-xl font-bold font-display text-slate-800">Cognitive Connection Map</h2>
      </div>

      {conceptsLoading ? (
        <div className="flex-1 flex flex-col items-center justify-center py-12 space-y-3">
          <span className="w-8 h-8 border-3 border-[#9333ea] border-t-transparent rounded-full animate-spin"></span>
          <p className="text-xs text-slate-505 font-medium">Loading concept graph...</p>
        </div>
      ) : concepts.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-12 text-slate-500 text-sm space-y-2">
          <Brain className="w-8 h-8 text-slate-400" />
          <p className="font-medium">No concepts extracted yet. Upload a document to trigger concept and connection mapping.</p>
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 min-h-0">
          {/* Left Concept Graph Workspace */}
          <div className="md:col-span-8 min-h-0">
            <ConceptGraph
              concepts={concepts}
              selectedConceptId={selectedConcept?.id || null}
              onSelectConcept={setSelectedConcept}
            />
          </div>

          {/* Right Detail Pane */}
          <div className="md:col-span-4 flex flex-col space-y-4 overflow-y-auto max-h-[520px] pl-2 min-h-0">
            {selectedConcept ? (
              <div className="space-y-4 text-left">
                <div>
                  <span className="text-[9px] text-[#9333ea] font-bold uppercase tracking-wider block">Definition</span>
                  <h3 className="text-sm font-bold text-slate-800 mt-0.5">{selectedConcept.name}</h3>
                </div>
                
                <p className="text-slate-605 text-xs leading-relaxed p-3.5 rounded-xl bg-white/60 border border-slate-200/60 shadow-sm font-medium">
                  {selectedConcept.description}
                </p>
                
                <div className="space-y-2">
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold block">Referenced In</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedConcept.document_ids.map((docId: string) => {
                      const docObj = documents.find(d => (d.id || d._id) === docId);
                      return (
                        <span key={docId} className="px-2 py-0.5 rounded-lg text-[9px] bg-slate-100 border border-slate-200 text-slate-600 font-semibold shadow-sm">
                          {docObj?.title || "Document Link"}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[9px] text-slate-505 uppercase tracking-widest font-bold block">Semantic Connections</span>
                  {selectedConcept.relations && selectedConcept.relations.length > 0 ? (
                    <div className="space-y-2">
                      {selectedConcept.relations.map((rel: any, idx: number) => {
                        const targetConcept = concepts.find(c => c.name.toLowerCase() === rel.target.toLowerCase());
                        return (
                          <div key={idx} className="flex flex-col p-2.5 rounded-xl bg-purple-50/50 border border-purple-100 space-y-1 shadow-sm">
                            <div className="flex items-center gap-1.5 text-xs flex-wrap">
                              <span className="font-bold text-slate-800 text-[11px]">{selectedConcept.name}</span>
                              <span className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 font-mono text-[8px] uppercase font-bold">
                                {rel.type}
                              </span>
                              {targetConcept ? (
                                <button
                                  onClick={() => setSelectedConcept(targetConcept)}
                                  className="font-bold text-[#0d9488] hover:underline cursor-pointer text-left text-[11px]"
                                >
                                  {rel.target}
                                </button>
                              ) : (
                                <span className="font-bold text-slate-505 text-[11px]">{rel.target}</span>
                              )}
                            </div>
                            <p className="text-slate-500 text-[10px] leading-normal font-medium">{rel.description}</p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-500 italic">No semantic connections defined for this concept.</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-16 text-slate-400 text-xs italic font-medium flex flex-col items-center justify-center h-full">
                <Brain className="w-8 h-8 text-slate-350 mb-2 animate-pulse" />
                Select a node on the workspace graph to view details and connections.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
