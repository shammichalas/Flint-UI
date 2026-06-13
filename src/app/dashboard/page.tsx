"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  LogOut, RefreshCw, FileText, Brain, Trash2, 
  BookOpen, ChevronRight, CheckSquare, ListTodo, AlertCircle,
  Search, GitBranch, Compass, GitMerge, Award, Clock, PlayCircle,
  MessageSquare, TrendingUp, Activity, Layers, Zap, Check, Shield, HelpCircle
} from "lucide-react";

import UploadDropzone from "@/components/UploadDropzone";
import ConceptGraph from "@/components/ConceptGraph";
import SummariesTab from "@/components/tabs/SummariesTab";
import SearchTab from "@/components/tabs/SearchTab";
import GraphTab from "@/components/tabs/GraphTab";
import ModelsTab from "@/components/tabs/ModelsTab";
import MemoryTab from "@/components/tabs/MemoryTab";
import SimulationTab from "@/components/tabs/SimulationTab";
import IntelligenceTab from "@/components/tabs/IntelligenceTab";


interface DocumentItem {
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


interface UserProfile {
  email: string;
  full_name?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Phase 2 tab & search/graph states
  const [activeTab, setActiveTab] = useState<"summaries" | "search" | "graph" | "models" | "memory" | "simulation" | "intelligence">("summaries");

  // Phase 7 Simulation States
  const [simulations, setSimulations] = useState<any[]>([]);
  const [simulationsLoading, setSimulationsLoading] = useState<boolean>(false);
  const [simulationHypothesis, setSimulationHypothesis] = useState<string>("");
  const [runningSimulation, setRunningSimulation] = useState<boolean>(false);
  const [activeSimulation, setActiveSimulation] = useState<any | null>(null);

  const fetchSimulations = async (docId: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setSimulationsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/intelligence/documents/${docId}/simulations`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to load simulations");
      const data = await res.json();
      setSimulations(data);
      if (data.length > 0) {
        setActiveSimulation(data[0]);
      } else {
        setActiveSimulation(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSimulationsLoading(false);
    }
  };

  const handleRunSimulation = async () => {
    if (!selectedDoc || !simulationHypothesis.trim()) return;
    const docId = selectedDoc.id || selectedDoc._id;
    if (!docId) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    setRunningSimulation(true);
    try {
      const res = await fetch(`${API_URL}/api/intelligence/documents/${docId}/simulate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ hypothesis: simulationHypothesis }),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Simulation run failed");
      }
      const data = await res.json();
      setSimulations(prev => [data, ...prev]);
      setActiveSimulation(data);
      setSimulationHypothesis("");
    } catch (err: any) {
      alert(err.message || "Error running simulation.");
    } finally {
      setRunningSimulation(false);
    }
  };

  // Phase 8 Intelligence OS States
  const [intelligenceSubTab, setIntelligenceSubTab] = useState<"dashboard" | "tutor" | "cross_reasoning">("dashboard");
  const [tutorMessage, setTutorMessage] = useState<string>("");
  const [tutorChatHistory, setTutorChatHistory] = useState<any[]>([]);
  const [tutorLoading, setTutorLoading] = useState<boolean>(false);
  const [crossQuery, setCrossQuery] = useState<string>("");
  const [crossResult, setCrossResult] = useState<any | null>(null);
  const [crossLoading, setCrossLoading] = useState<boolean>(false);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [dashboardStats, setDashboardStats] = useState<any | null>(null);
  const [dashboardStatsLoading, setDashboardStatsLoading] = useState<boolean>(false);

  const fetchDashboardStats = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setDashboardStatsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/intelligence/dashboard/stats`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to load dashboard statistics");
      const data = await res.json();
      setDashboardStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setDashboardStatsLoading(false);
    }
  };

  const handleSendTutorMessage = async () => {
    if (!tutorMessage.trim()) return;
    const userMsg = { role: "user", content: tutorMessage };
    setTutorChatHistory(prev => [...prev, userMsg]);
    setTutorMessage("");
    setTutorLoading(true);

    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const docId = selectedDoc ? (selectedDoc.id || selectedDoc._id) : null;
      const res = await fetch(`${API_URL}/api/intelligence/tutor/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: userMsg.content,
          chat_history: [...tutorChatHistory, userMsg],
          doc_id: docId
        }),
      });
      if (!res.ok) throw new Error("Failed to chat with tutor");
      const data = await res.json();
      setTutorChatHistory(prev => [...prev, { role: "assistant", content: data.response }]);
    } catch (err: any) {
      setTutorChatHistory(prev => [...prev, { role: "assistant", content: "Error: Could not retrieve answer from tutor." }]);
    } finally {
      setTutorLoading(false);
    }
  };

  const handleCrossReasoning = async () => {
    if (!crossQuery.trim()) return;
    setCrossLoading(true);
    setCrossResult(null);

    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/api/intelligence/cross-reasoning`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          query: crossQuery,
          document_ids: selectedDocIds.length > 0 ? selectedDocIds : null
        }),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Synthesis request failed");
      }
      const data = await res.json();
      setCrossResult(data);
    } catch (err: any) {
      alert(err.message || "Error running cross-document reasoning.");
    } finally {
      setCrossLoading(false);
    }
  };
  
  // Phase 5 Mental Models States
  const [mentalModels, setMentalModels] = useState<any[]>([]);
  const [modelsLoading, setModelsLoading] = useState<boolean>(false);
  const [activeModelType, setActiveModelType] = useState<"swot" | "first_principles" | "decision_tree" | "cause_effect">("swot");
  const [generatingModel, setGeneratingModel] = useState<boolean>(false);

  // Phase 6 Memory Engine States
  const [memoryStats, setMemoryStats] = useState<any>({
    total_cards: 0,
    due_cards: 0,
    avg_retention: 100,
    study_deck: []
  });
  const [statsLoading, setStatsLoading] = useState<boolean>(false);
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [quizLoading, setQuizLoading] = useState<boolean>(false);
  const [quizActive, setQuizActive] = useState<boolean>(false);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [correctAnswersCount, setCorrectAnswersCount] = useState<number>(0);
  const [quizResult, setQuizResult] = useState<any | null>(null);
  const [submittingQuiz, setSubmittingQuiz] = useState<boolean>(false);

  const fetchMemoryStats = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setStatsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/documents/memory/stats`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to load memory statistics");
      const data = await res.json();
      setMemoryStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setStatsLoading(false);
    }
  };

  const handleStartQuiz = async () => {
    if (!selectedDoc) return;
    const docId = selectedDoc.id || selectedDoc._id;
    if (!docId) return;
    
    const token = localStorage.getItem("token");
    if (!token) return;

    setQuizLoading(true);
    setQuizActive(true);
    setQuizQuestions([]);
    setCurrentQuestionIdx(0);
    setSelectedAnswer(null);
    setCorrectAnswersCount(0);
    setQuizResult(null);

    try {
      const res = await fetch(`${API_URL}/api/documents/${docId}/quiz`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to load active recall session");
      const data = await res.json();
      setQuizQuestions(data.questions || []);
    } catch (err: any) {
      alert(err.message || "Error generating quiz questions.");
      setQuizActive(false);
    } finally {
      setQuizLoading(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!selectedDoc) return;
    const docId = selectedDoc.id || selectedDoc._id;
    if (!docId) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    setSubmittingQuiz(true);
    try {
      const res = await fetch(`${API_URL}/api/documents/${docId}/quiz/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ score: correctAnswersCount }),
      });
      if (!res.ok) throw new Error("Failed to submit review results");
      const data = await res.json();
      setQuizResult(data);
      
      fetchMemoryStats();
    } catch (err: any) {
      alert(err.message || "Error updating spaced repetition database.");
    } finally {
      setSubmittingQuiz(false);
    }
  };

  useEffect(() => {
    if (activeTab === "memory") {
      fetchMemoryStats();
    }
  }, [activeTab]);


  const fetchMentalModels = async (docId: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setModelsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/documents/${docId}/mental-models`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to load mental models");
      const data = await res.json();
      setMentalModels(data);
    } catch (err) {
      console.error(err);
    } finally {
      setModelsLoading(false);
    }
  };

  const handleGenerateMentalModel = async (type: string) => {
    if (!selectedDoc) return;
    const docId = selectedDoc.id || selectedDoc._id;
    if (!docId) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    setGeneratingModel(true);
    try {
      const res = await fetch(`${API_URL}/api/documents/${docId}/mental-models`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ model_type: type }),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Failed to generate mental model");
      }
      const data = await res.json();
      
      setMentalModels((prev) => {
        const filtered = prev.filter((m) => m.model_type !== type);
        return [...filtered, data];
      });
    } catch (err: any) {
      alert(err.message || "Error generating cognitive framework.");
    } finally {
      setGeneratingModel(false);
    }
  };

  useEffect(() => {
    if (activeTab === "models" && selectedDoc) {
      const docId = selectedDoc.id || selectedDoc._id;
      if (docId) fetchMentalModels(docId);
    }
  }, [activeTab, selectedDoc]);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [concepts, setConcepts] = useState<any[]>([]);
  const [selectedConcept, setSelectedConcept] = useState<any | null>(null);
  const [conceptsLoading, setConceptsLoading] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    setSearchLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/documents/search?q=${encodeURIComponent(searchQuery)}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      setSearchResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setSearchLoading(false);
    }
  };

  const fetchConcepts = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setConceptsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/concepts/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to load concepts");
      const data = await res.json();
      setConcepts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setConceptsLoading(false);
    }
  };

  // Phase 4 Compression Engine States
  const [compressionLevel, setCompressionLevel] = useState<number>(3); // 1 to 5
  const [docChunks, setDocChunks] = useState<any[]>([]);
  const [chunksLoading, setChunksLoading] = useState<boolean>(false);

  const fetchDocChunks = async (docId: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setChunksLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/documents/${docId}/chunks`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to load chunks");
      const data = await res.json();
      setDocChunks(data);
    } catch (err) {
      console.error(err);
    } finally {
      setChunksLoading(false);
    }
  };

  useEffect(() => {
    if (compressionLevel === 5 && selectedDoc) {
      const docId = selectedDoc.id || selectedDoc._id;
      if (docId) fetchDocChunks(docId);
    }
  }, [compressionLevel, selectedDoc]);

  useEffect(() => {
    setCompressionLevel(3);
    setDocChunks([]);
    setSimulationHypothesis("");
    setSimulations([]);
    setActiveSimulation(null);
  }, [selectedDoc]);

  useEffect(() => {
    if (activeTab === "simulation" && selectedDoc) {
      const docId = selectedDoc.id || selectedDoc._id;
      if (docId) fetchSimulations(docId);
    }
  }, [activeTab, selectedDoc]);

  useEffect(() => {
    if (activeTab === "intelligence" && intelligenceSubTab === "dashboard") {
      fetchDashboardStats();
    }
  }, [activeTab, intelligenceSubTab]);


  useEffect(() => {
    if (activeTab === "graph") {
      fetchConcepts();
    }
  }, [activeTab]);

  // Authenticate and load profile
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/");
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API_URL}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          throw new Error("Session expired");
        }

        const data = await res.json();
        setUser(data);
      } catch (err) {
        localStorage.removeItem("token");
        router.push("/");
      }
    };

    fetchProfile();
  }, [router]);

  // Load documents list
  const fetchDocuments = async (showRefreshIndicator = false) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    if (showRefreshIndicator) setRefreshing(true);

    try {
      const res = await fetch(`${API_URL}/api/documents/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Failed to load documents");
      const data = await res.json();
      setDocuments(data);
      
      // Update selected document reference if it's currently selected to refresh status
      if (selectedDoc) {
        const docId = selectedDoc.id || selectedDoc._id;
        const updatedDoc = data.find((d: DocumentItem) => (d.id || d._id) === docId);
        if (updatedDoc) {
          setSelectedDoc(updatedDoc);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDocuments();
    }
  }, [user]);

  // Refresh status loop every 8 seconds if there are pending or processing docs
  useEffect(() => {
    const hasActiveTasks = documents.some(
      (doc) => doc.status === "pending" || doc.status === "processing"
    );

    if (!hasActiveTasks) return;

    const interval = setInterval(() => {
      fetchDocuments();
    }, 8000);

    return () => clearInterval(interval);
  }, [documents]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/");
  };

  const handleDelete = async (docId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent selection
    const token = localStorage.getItem("token");
    if (!token) return;

    if (!confirm("Are you sure you want to permanently erase this document from cognitive memory?")) return;

    try {
      const res = await fetch(`${API_URL}/api/documents/${docId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Failed to delete");
      
      // Clear selection if deleted
      if (selectedDoc && (selectedDoc.id === docId || selectedDoc._id === docId)) {
        setSelectedDoc(null);
      }

      fetchDocuments();
    } catch (err) {
      alert("Error erasing document.");
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            Queued
          </span>
        );
      case "processing":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 animate-pulse">
            Processing...
          </span>
        );
      case "completed":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            Ready
          </span>
        );
      case "failed":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
            Failed
          </span>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <span className="w-12 h-12 border-4 border-[#0d9488] border-t-transparent rounded-full animate-spin"></span>
          <p className="text-slate-600 text-sm font-semibold tracking-wide">Syncing Neural Workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-sans">
      
      {/* Header bar */}
      <header className="glass-panel border-b border-slate-200/80 px-6 py-4 flex items-center justify-between sticky top-0 z-20 rounded-none border-x-0 border-t-0 bg-white/70 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Brain className="w-8 h-8 text-[#0d9488]" />
          <div>
            <h1 className="text-lg font-bold font-display tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-slate-800 to-[#9333ea]">Thought Compression Engine</h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Cognitive OS Dashboard</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-sm font-bold text-slate-800">{user?.full_name || "Neural Explorer"}</span>
            <span className="text-xs text-slate-500 font-medium">{user?.email}</span>
          </div>

          <button
            onClick={handleLogout}
            className="p-2.5 rounded-xl bg-slate-50 hover:bg-red-50 border border-slate-200/80 text-slate-500 hover:text-red-600 hover:border-red-200 transition-all cursor-pointer shadow-sm hover:shadow"
            title="Log Out"
          >
            <LogOut className="w-4.5 h-4.5" />
          </button>
        </div>
      </header>

      {/* Main split grid */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 max-w-7xl w-full mx-auto">
        
        {/* Left Column: Upload and Document list (span 5) */}
        <section className="lg:col-span-5 flex flex-col space-y-6">
          
          {/* Upload card */}
          <div className="glass-panel border border-slate-200/60 rounded-2xl p-6 bg-white/50 shadow-sm">
            <h2 className="text-xs font-bold text-slate-500 mb-4 uppercase tracking-widest flex items-center gap-1.5">
              <Brain className="w-4 h-4 text-[#0d9488]" />
              Ingest Raw Document
            </h2>
            <UploadDropzone onUploadSuccess={() => fetchDocuments(false)} />
          </div>

          {/* List panel */}
          <div className="glass-panel border border-slate-200/60 rounded-2xl p-6 flex-1 flex flex-col min-h-[400px] bg-white/50 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#06b6d4]" />
                Cognitive Archives
              </h2>
              <button
                onClick={() => fetchDocuments(true)}
                disabled={refreshing}
                className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-800 transition-all cursor-pointer shadow-sm"
                title="Refresh listings"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-[#0d9488]" : ""}`} />
              </button>
            </div>

            {documents.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-3">
                <FileText className="w-10 h-10 text-slate-400" />
                <p className="text-sm text-slate-500 font-medium">No documents found. Drag in your first PDF above to begin AI processing.</p>
              </div>
            ) : (
              <div className="space-y-3 overflow-y-auto max-h-[500px] pr-1">
                {documents.map((doc) => {
                  const docId = doc.id || doc._id || "";
                  const isSelected = selectedDoc && (selectedDoc.id === docId || selectedDoc._id === docId);

                  return (
                    <div
                      key={docId}
                      onClick={() => {
                        if (doc.status === "completed" || doc.status === "failed") {
                          setSelectedDoc(doc);
                        }
                      }}
                      className={`p-4 rounded-xl border transition-all cursor-pointer text-left ${
                        isSelected 
                          ? "border-[#0d9488]/40 bg-[#0d9488]/5 shadow-sm" 
                          : "border-slate-200/80 bg-white/40 hover:bg-white/70 hover:border-slate-300 hover:shadow-sm"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1">
                          <h3 className="text-sm font-bold text-slate-800 line-clamp-1 leading-snug">{doc.title}</h3>
                          <p className="text-xs text-slate-500 font-mono font-medium">
                            {formatBytes(doc.file_size)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {getStatusBadge(doc.status)}
                          <button
                            onClick={(e) => handleDelete(docId, e)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 border border-transparent hover:border-red-200 transition-all"
                            title="Erase document"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Cognitive Workspace (span 7) */}
        <section className="lg:col-span-7 flex flex-col space-y-4">
          
          {/* Tab Switcher */}
          <div className="flex mb-2 gap-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200/50 backdrop-blur-sm shadow-sm overflow-x-auto scrollbar-none scroll-smooth shrink-0">
            <button
              onClick={() => setActiveTab("summaries")}
              className={`flex-grow py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 ${
                activeTab === "summaries"
                  ? "bg-white text-[#0d9488] border border-slate-200/60 shadow-sm"
                  : "text-slate-500 hover:text-slate-800 border border-transparent"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Insights
            </button>
            <button
              onClick={() => setActiveTab("search")}
              className={`flex-grow py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 ${
                activeTab === "search"
                  ? "bg-white text-[#06b6d4] border border-slate-200/60 shadow-sm"
                  : "text-slate-500 hover:text-slate-800 border border-transparent"
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              Search
            </button>
            <button
              onClick={() => setActiveTab("graph")}
              className={`flex-grow py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 ${
                activeTab === "graph"
                  ? "bg-white text-[#9333ea] border border-slate-200/60 shadow-sm"
                  : "text-slate-500 hover:text-slate-800 border border-transparent"
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              Concept Map
            </button>
            <button
              onClick={() => setActiveTab("models")}
              className={`flex-grow py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 ${
                activeTab === "models"
                  ? "bg-white text-[#f59e0b] border border-slate-200/60 shadow-sm"
                  : "text-slate-500 hover:text-slate-800 border border-transparent"
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              Frameworks
            </button>
            <button
              onClick={() => setActiveTab("memory")}
              className={`flex-grow py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 ${
                activeTab === "memory"
                  ? "bg-white text-[#ec4899] border border-slate-200/60 shadow-sm"
                  : "text-slate-500 hover:text-slate-800 border border-transparent"
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              Recall
            </button>
            <button
              onClick={() => setActiveTab("simulation")}
              className={`flex-grow py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 ${
                activeTab === "simulation"
                  ? "bg-white text-[#e11d48] border border-slate-200/60 shadow-sm"
                  : "text-slate-500 hover:text-slate-800 border border-transparent"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              Simulation
            </button>
            <button
              onClick={() => setActiveTab("intelligence")}
              className={`flex-grow py-2.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 ${
                activeTab === "intelligence"
                  ? "bg-white text-[#2563eb] border border-slate-200/60 shadow-sm"
                  : "text-slate-500 hover:text-slate-800 border border-transparent"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Brain OS
            </button>
          </div>


          {/* Active Tab Content */}
          <div className="flex-1 flex flex-col min-h-0">
            {activeTab === "summaries" && (
              <SummariesTab
                selectedDoc={selectedDoc}
                formatBytes={formatBytes}
                compressionLevel={compressionLevel}
                setCompressionLevel={setCompressionLevel}
                docChunks={docChunks}
                chunksLoading={chunksLoading}
              />
            )}

            {activeTab === "search" && (
              <SearchTab
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                handleSearch={handleSearch}
                searchLoading={searchLoading}
                searchResults={searchResults}
              />
            )}

            {activeTab === "graph" && (
              <GraphTab
                conceptsLoading={conceptsLoading}
                concepts={concepts}
                selectedConcept={selectedConcept}
                setSelectedConcept={setSelectedConcept}
                documents={documents}
              />
            )}

            {activeTab === "models" && (
              <ModelsTab
                modelsLoading={modelsLoading}
                selectedDoc={selectedDoc}
                activeModelType={activeModelType}
                setActiveModelType={setActiveModelType}
                generatingModel={generatingModel}
                mentalModels={mentalModels}
                handleGenerateMentalModel={handleGenerateMentalModel}
              />
            )}

            {activeTab === "memory" && (
              <MemoryTab
                memoryStats={memoryStats}
                selectedDoc={selectedDoc}
                quizActive={quizActive}
                setQuizActive={setQuizActive}
                quizLoading={quizLoading}
                quizResult={quizResult}
                setQuizResult={setQuizResult}
                correctAnswersCount={correctAnswersCount}
                setCorrectAnswersCount={setCorrectAnswersCount}
                quizQuestions={quizQuestions}
                currentQuestionIdx={currentQuestionIdx}
                setCurrentQuestionIdx={setCurrentQuestionIdx}
                selectedAnswer={selectedAnswer}
                setSelectedAnswer={setSelectedAnswer}
                submittingQuiz={submittingQuiz}
                handleSubmitQuiz={handleSubmitQuiz}
                handleStartQuiz={handleStartQuiz}
              />
            )}

            {activeTab === "simulation" && (
              <SimulationTab
                selectedDoc={selectedDoc}
                simulationHypothesis={simulationHypothesis}
                setSimulationHypothesis={setSimulationHypothesis}
                handleRunSimulation={handleRunSimulation}
                runningSimulation={runningSimulation}
                simulationsLoading={simulationsLoading}
                simulations={simulations}
                activeSimulation={activeSimulation}
                setActiveSimulation={setActiveSimulation}
              />
            )}

            {activeTab === "intelligence" && (
              <IntelligenceTab
                intelligenceSubTab={intelligenceSubTab}
                setIntelligenceSubTab={setIntelligenceSubTab}
                dashboardStatsLoading={dashboardStatsLoading}
                dashboardStats={dashboardStats}
                selectedDoc={selectedDoc}
                tutorChatHistory={tutorChatHistory}
                tutorLoading={tutorLoading}
                tutorMessage={tutorMessage}
                setTutorMessage={setTutorMessage}
                handleSendTutorMessage={handleSendTutorMessage}
                documents={documents}
                selectedDocIds={selectedDocIds}
                setSelectedDocIds={setSelectedDocIds}
                crossQuery={crossQuery}
                setCrossQuery={setCrossQuery}
                handleCrossReasoning={handleCrossReasoning}
                crossLoading={crossLoading}
                crossResult={crossResult}
              />
            )}
          </div>

        </section>

      </main>
    </div>
  );
}
