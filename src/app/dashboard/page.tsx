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
              selectedDoc ? (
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
                      <p className="text-xs text-slate-500 font-mono font-medium">{formatBytes(selectedDoc.file_size)}</p>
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
                                    <p className="text-xs text-slate-600 leading-relaxed font-medium">{pillar.explanation}</p>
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
                                  <p className="text-slate-650 text-xs leading-relaxed font-mono font-medium">{chunk.text}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="glass-panel border border-slate-200/60 rounded-2xl p-6 flex-1 flex flex-col items-center justify-center text-center space-y-4 min-h-[400px] bg-white/50 shadow-sm">
                  <div className="p-4 rounded-full bg-slate-100 border border-slate-200/60 text-slate-400">
                    <Brain className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-md font-bold text-slate-800">Select a Document</h3>
                    <p className="text-sm text-slate-500 mt-1 max-w-sm font-medium">
                      Click on an active document in your archive list to load its extracted AI summaries, takeaways, and action items.
                    </p>
                  </div>
                </div>
              )
            )}

            {activeTab === "search" && (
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
                        <p className="text-xs text-slate-500 font-medium">Embedding query and searching chunks...</p>
                      </div>
                    ) : searchResults.length === 0 ? (
                      <div className="text-center py-12 text-slate-500 text-sm font-medium">
                        Enter a query above to fetch semantically relevant chunks across all your PDFs.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {searchResults.map((res, idx) => (
                          <div key={res.chunk_id || idx} className="p-4 rounded-xl bg-white/60 border border-slate-200/60 space-y-2.5 hover:border-[#06b6d4]/30 hover:shadow-sm transition-all">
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
            )}

            {activeTab === "graph" && (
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
                    <p className="text-xs text-slate-500 font-medium">Loading concept graph...</p>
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
                          
                          <p className="text-slate-600 text-xs leading-relaxed p-3.5 rounded-xl bg-white/60 border border-slate-200/60 shadow-sm font-medium">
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
                            <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold block">Semantic Connections</span>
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
                                          <span className="font-bold text-slate-500 text-[11px]">{rel.target}</span>
                                        )}
                                      </div>
                                      <p className="text-slate-550 text-[10px] leading-normal font-medium">{rel.description}</p>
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
            )}

            {activeTab === "models" && (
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
                    <p className="text-xs text-slate-500 font-medium">Synchronizing model library...</p>
                  </div>
                ) : !selectedDoc ? (
                  <div className="glass-panel border border-slate-200/60 rounded-2xl p-6 flex-1 flex flex-col items-center justify-center text-center space-y-4 min-h-[300px] bg-white/50 shadow-sm">
                    <div className="p-4 rounded-full bg-slate-100 border border-slate-200/60 text-slate-400">
                      <Compass className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-md font-bold text-slate-800">Select a Document</h3>
                      <p className="text-sm text-slate-500 mt-1 max-w-sm font-medium">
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
                          className={`flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                            activeModelType === type
                              ? "bg-white text-[#f59e0b] border border-slate-200/30 shadow-sm"
                              : "text-slate-500 hover:text-slate-855"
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
                          <p className="text-xs text-slate-500 font-semibold">Gemini AI extracting cognitive map... Please wait</p>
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
                                  <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-705 font-medium">
                                    {currentModel.data.strengths?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                                  </ul>
                                </div>
                                <div className="p-4 rounded-xl border border-rose-100 bg-rose-500/5 space-y-2 text-left">
                                  <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-850 text-[9px] font-bold uppercase tracking-wider">Weaknesses</span>
                                  <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-705 font-medium">
                                    {currentModel.data.weaknesses?.map((w: string, i: number) => <li key={i}>{w}</li>)}
                                  </ul>
                                </div>
                                <div className="p-4 rounded-xl border border-sky-100 bg-sky-500/5 space-y-2 text-left">
                                  <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-850 text-[9px] font-bold uppercase tracking-wider">Opportunities</span>
                                  <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-705 font-medium">
                                    {currentModel.data.opportunities?.map((o: string, i: number) => <li key={i}>{o}</li>)}
                                  </ul>
                                </div>
                                <div className="p-4 rounded-xl border border-amber-100 bg-amber-500/5 space-y-2 text-left">
                                  <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-805 text-[9px] font-bold uppercase tracking-wider">Threats</span>
                                  <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-705 font-medium">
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
                                        <p className="text-xs text-slate-650 font-medium leading-relaxed">{node.result}</p>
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
                                        <p className="text-xs text-slate-650 font-medium leading-relaxed">{conn.description}</p>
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
            )}

            {activeTab === "memory" && (
              <div className="glass-panel border border-slate-200/60 rounded-2xl p-6 flex-1 flex flex-col space-y-6 min-h-[450px] bg-white/50 shadow-sm text-left">
                <div>
                  <div className="flex items-center gap-1.5 text-[#ec4899] mb-1">
                    <Award className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-widest">Memory Engine</span>
                  </div>
                  <h2 className="text-xl font-bold font-display text-slate-800">Spaced Repetition Analytics</h2>
                </div>

                {/* Spaced Repetition Stats Panel */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white/60 border border-slate-200/60 p-4 rounded-2xl text-center space-y-1 shadow-sm">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Recall Deck</span>
                    <span className="text-xl font-extrabold text-slate-800">{memoryStats.total_cards || 0} Cards</span>
                  </div>
                  <div className="bg-white/60 border border-slate-200/60 p-4 rounded-2xl text-center space-y-1 shadow-sm">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Due for Review</span>
                    <span className={`text-xl font-extrabold ${memoryStats.due_cards > 0 ? "text-[#ec4899]" : "text-emerald-600"}`}>
                      {memoryStats.due_cards || 0} Due
                    </span>
                  </div>
                  <div className="bg-white/60 border border-slate-200/60 p-4 rounded-2xl text-center space-y-1 shadow-sm">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Memory Retention</span>
                    <span className="text-xl font-extrabold text-slate-800">{memoryStats.avg_retention || 100}%</span>
                  </div>
                </div>

                {/* Main Recall Workspace */}
                {!selectedDoc ? (
                  <div className="glass-panel border border-slate-200/60 rounded-2xl p-6 flex-1 flex flex-col items-center justify-center text-center space-y-4 min-h-[200px] bg-white/50 shadow-sm">
                    <div className="p-4 rounded-full bg-slate-100 border border-slate-200/60 text-slate-400">
                      <Award className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-md font-bold text-slate-800">Select a Document</h3>
                      <p className="text-sm text-slate-505 mt-1 max-w-sm font-medium">
                        Select a document from the archive list to initiate an active recall study session.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col space-y-4 min-h-0 border-t border-slate-200/60 pt-4">
                    {quizActive ? (
                      <div className="flex-1 flex flex-col justify-center">
                        {quizLoading ? (
                          <div className="flex flex-col items-center justify-center py-12 space-y-3">
                            <span className="w-8 h-8 border-3 border-[#ec4899] border-t-transparent rounded-full animate-spin"></span>
                            <p className="text-xs text-slate-505 font-bold">Gemini AI assembling study questions...</p>
                          </div>
                        ) : quizResult ? (
                          /* Quiz Results Layout */
                          <div className="p-6 rounded-2xl border border-pink-100 bg-gradient-to-r from-pink-500/5 to-purple-500/5 text-center space-y-4 max-w-md mx-auto w-full shadow-sm">
                            <Award className="w-12 h-12 text-[#ec4899] mx-auto" />
                            <div className="space-y-1">
                              <h3 className="text-md font-bold text-slate-800">Spaced Repetition Updated</h3>
                              <p className="text-xs text-slate-550 font-medium">You got {correctAnswersCount} out of 3 questions correct.</p>
                            </div>
                            <div className="h-px bg-pink-100/50 my-2"></div>
                            <div className="grid grid-cols-2 gap-3 text-left">
                              <div className="p-3 rounded-xl bg-white/60 border border-pink-100/50">
                                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Spacing Interval</span>
                                <span className="text-sm font-bold text-slate-800">{quizResult.interval} Days</span>
                              </div>
                              <div className="p-3 rounded-xl bg-white/60 border border-pink-100/50">
                                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Next Review Due</span>
                                <span className="text-sm font-bold text-slate-850 truncate block">
                                  {new Date(quizResult.next_review).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <button
                              onClick={() => { setQuizActive(false); setQuizResult(null); }}
                              className="w-full py-2.5 rounded-xl bg-[#ec4899] hover:bg-[#db2777] text-white font-bold text-xs uppercase tracking-wider cursor-pointer shadow"
                            >
                              Return to Study Deck
                            </button>
                          </div>
                        ) : quizQuestions.length > 0 ? (
                          /* Current Question Card */
                          (() => {
                            const question = quizQuestions[currentQuestionIdx];
                            const isAnswered = selectedAnswer !== null;

                            return (
                              <div className="space-y-5 max-w-xl mx-auto w-full">
                                <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                  <span>Active Recall Deck</span>
                                  <span>Question {currentQuestionIdx + 1} of 3</span>
                                </div>
                                
                                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                                  <p className="text-sm font-bold text-slate-800 leading-relaxed">{question.question}</p>
                                </div>

                                <div className="grid grid-cols-1 gap-2.5">
                                  {question.options.map((option: string, idx: number) => {
                                    const isSelected = selectedAnswer === option;
                                    const isCorrect = option === question.correct_answer;
                                    
                                    let buttonStyle = "border-slate-200 bg-white hover:border-pink-300 hover:bg-pink-50/20";
                                    if (isAnswered) {
                                      if (isCorrect) {
                                        buttonStyle = "border-emerald-500 bg-emerald-50 text-emerald-800";
                                      } else if (isSelected) {
                                        buttonStyle = "border-rose-500 bg-rose-50 text-rose-800";
                                      } else {
                                        buttonStyle = "border-slate-200 bg-white opacity-50";
                                      }
                                    }

                                    return (
                                      <button
                                        key={idx}
                                        disabled={isAnswered}
                                        onClick={() => {
                                          setSelectedAnswer(option);
                                          if (option === question.correct_answer) {
                                            setCorrectAnswersCount(c => c + 1);
                                          }
                                        }}
                                        className={`w-full p-3.5 rounded-xl border text-xs text-left font-bold transition-all ${
                                          isAnswered ? "" : "cursor-pointer"
                                        } ${buttonStyle}`}
                                      >
                                        {option}
                                      </button>
                                    );
                                  })}
                                </div>

                                {isAnswered && (
                                  <div className="space-y-4">
                                    <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-100 text-left space-y-1 shadow-inner">
                                      <span className="text-[9px] text-emerald-600 font-bold uppercase tracking-wider block">Explanation</span>
                                      <p className="text-xs text-slate-650 leading-relaxed font-medium">{question.explanation}</p>
                                    </div>
                                    
                                    <button
                                      onClick={() => {
                                        setSelectedAnswer(null);
                                        if (currentQuestionIdx < 2) {
                                          setCurrentQuestionIdx(idx => idx + 1);
                                        } else {
                                          handleSubmitQuiz();
                                        }
                                      }}
                                      disabled={submittingQuiz}
                                      className="w-full py-3 rounded-xl bg-[#ec4899] hover:bg-[#db2777] text-white font-bold text-xs uppercase tracking-wider cursor-pointer shadow flex items-center justify-center gap-1.5"
                                    >
                                      {submittingQuiz ? "Scheduling Card..." : currentQuestionIdx < 2 ? "Next Question" : "Complete Active Recall"}
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })()
                        ) : (
                          <div className="text-center py-12 text-slate-400 text-sm font-medium">
                            No study questions available.
                          </div>
                        )}
                      </div>
                    ) : (() => {
                      // Show scheduling details of selected document
                      const docId = selectedDoc.id || selectedDoc._id;
                      const card = memoryStats.study_deck?.find((c: any) => c.document_id === docId);
                      const isDue = card ? card.is_due : true;

                      return (
                        <div className="space-y-6 max-w-md mx-auto w-full py-4 text-center">
                          <div className="p-5 rounded-2xl bg-white/60 border border-slate-200/60 shadow-sm flex gap-4 items-center text-left">
                            <Clock className={`w-10 h-10 ${isDue ? "text-[#ec4899] animate-pulse" : "text-emerald-500"}`} />
                            <div className="space-y-1">
                              <h4 className="text-sm font-bold text-slate-800">Spaced Repetition Schedule</h4>
                              <p className="text-xs text-slate-500 font-medium">
                                {card 
                                  ? isDue 
                                    ? "🚨 Memory review is currently due! Test your retention."
                                    : `📅 Next review scheduled for ${new Date(card.next_review).toLocaleDateString()}.`
                                  : "🆕 Document memory card not initialized yet. Take your first quiz!"}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-4">
                            <div className="space-y-1">
                              <h3 className="text-md font-bold text-slate-800">Initiate active recall</h3>
                              <p className="text-xs text-slate-505 max-w-sm mx-auto leading-relaxed font-medium">
                                Generate a quick 3-question Multiple Choice Quiz using Gemini to measure your conceptual retention and update spaced spacing intervals.
                              </p>
                            </div>
                            <button
                              onClick={handleStartQuiz}
                              className="px-6 py-3 rounded-xl bg-[#ec4899] hover:bg-[#db2777] text-white font-bold text-xs uppercase tracking-wider cursor-pointer shadow-md shadow-pink-500/10 flex items-center justify-center gap-1.5 mx-auto"
                            >
                              <PlayCircle className="w-4 h-4" />
                              Start Active Study Session
                            </button>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            )}

            {activeTab === "simulation" && (
              !selectedDoc ? (
                <div className="glass-panel border border-slate-200/60 rounded-2xl p-6 flex-1 flex flex-col items-center justify-center text-center space-y-4 min-h-[400px] bg-white/50 shadow-sm animate-fadeIn">
                  <div className="p-4 rounded-full bg-slate-100 border border-slate-200/60 text-slate-400">
                    <Activity className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-md font-bold text-slate-800">Select a Document</h3>
                    <p className="text-sm text-slate-500 mt-1 max-w-sm font-medium">
                      Select a document from the archives to run what-if simulations and model future scenarios.
                    </p>
                  </div>
                </div>
              ) : (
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
                        <label className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">What-If Hypothesis</label>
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
                          <p className="text-[10px] text-slate-400 italic py-4">No simulations run yet for this document.</p>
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
                                        <div className="flex items-center gap-1.5 font-semibold text-slate-600 text-[10px]">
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
                            <div className="p-4 rounded-xl bg-gradient-to-r from-rose-500/5 to-amber-500/5 border border-slate-200/40 text-xs leading-relaxed text-slate-650 font-medium italic">
                              {activeSimulation.long_term_projection}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-center text-slate-400 space-y-2">
                          <HelpCircle className="w-10 h-10 text-slate-300 animate-pulse" />
                          <p className="text-xs font-semibold">Select a simulation log from the side panel or enter a custom hypothesis to start modeling.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            )}

            {activeTab === "intelligence" && (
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
                            : "text-slate-500 hover:text-slate-800"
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
                      <p className="text-xs text-slate-500 font-medium">Synchronizing cognitive analytics...</p>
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
                          <span className="text-2xl font-extrabold text-slate-800">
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
                              <p className="text-xs text-slate-400 italic">No document metrics available.</p>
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

                        {/* Milestones Log */}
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
                          className="px-3 py-1.5 rounded-lg border border-slate-200/60 bg-white/40 hover:bg-white/80 text-[10px] text-slate-650 font-semibold cursor-pointer shrink-0"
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
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">Select Scope of Reasoning (PDFs)</span>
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
                        <div className="text-center py-12 text-slate-400 italic text-xs font-semibold">
                          Select the documents scope, enter a comparison query, and hit synthesize to analyze cross-document logic.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

        </section>

      </main>
    </div>
  );
}
