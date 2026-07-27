"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { auth, signOut } from "@/lib/firebase";
import { 
  LogOut, RefreshCw, FileText, Brain, Trash2, 
  BookOpen, ChevronRight, CheckSquare, ListTodo, AlertCircle,
  Search, GitBranch, Compass, GitMerge, Award, Clock, PlayCircle,
  MessageSquare, TrendingUp, Activity, Layers, Zap, Check, Shield, HelpCircle,
  LayoutGrid, FolderOpen, Send, Info, Bold, Italic, Underline, MoreHorizontal, CornerDownLeft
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

  // Tab & search/graph states
  const [activeTab, setActiveTab] = useState<"dashboard" | "summaries" | "search" | "graph" | "models" | "memory" | "simulation" | "intelligence" | "integrations">("dashboard");

  // Personal Access Token (PAT) Integration States
  const [pats, setPats] = useState<any[]>([]);
  const [patsLoading, setPatsLoading] = useState(false);
  const [newPatName, setNewPatName] = useState("");
  const [generatedPat, setGeneratedPat] = useState<string | null>(null);
  const [generatingPat, setGeneratingPat] = useState(false);

  // Summary Editor & Autocomplete States
  const [editedText, setEditedText] = useState("");
  const [showVariablesMenu, setShowVariablesMenu] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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


  // Helper to insert variables into the custom textarea editor
  const insertVariable = (variable: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const before = text.substring(0, start);
    const after = text.substring(end, text.length);
    const newText = before + variable + after;
    setEditedText(newText);
    
    // Reset cursor position after state update
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = start + variable.length;
    }, 0);
    setShowVariablesMenu(false);
  };

  // Helper to parse text into WhatsApp preview blocks (green/white)
  const parseTextToBubbles = (text: string) => {
    if (!text) return [];
    // Split by double newlines to separate sections
    const blocks = text.split(/\n\n+/).filter(Boolean);
    return blocks.map((block, idx) => {
      const trimmed = block.trim();
      // Check if this block should be a white card with green border (has placeholders or key-value format)
      const isPlaceholder = trimmed.startsWith("First Name:") || 
                            trimmed.startsWith("First Nme:") ||
                            trimmed.startsWith("Last Name:") ||
                            trimmed.startsWith("Last Nme:") ||
                            trimmed.startsWith("Mobile:") ||
                            trimmed.startsWith("Mobile No:") ||
                            trimmed.startsWith("Email:") ||
                            trimmed.startsWith("Date:") ||
                            trimmed.startsWith("Time:") ||
                            trimmed.startsWith("Join Link:") ||
                            trimmed.startsWith("Link:") ||
                            trimmed.startsWith("Document Title:") ||
                            trimmed.startsWith("Key Metrics:") ||
                            (trimmed.includes("{") && trimmed.includes("}")) ||
                            (trimmed.split(":").length > 1 && trimmed.split(":")[0].length < 18);
      
      return {
        id: idx,
        content: trimmed,
        type: isPlaceholder ? "white" : "green"
      };
    });
  };

  // Synchronize dynamic text with selected document and compression level
  useEffect(() => {
    if (!selectedDoc) {
      setEditedText("");
      return;
    }
    
    let summary = "";
    if (compressionLevel === 1) {
      summary = `Document Title: {Document Title}\n\nUltimate Essence:\n${selectedDoc.summary_level_1 || "Distilling single core insight..."}`;
    } else if (compressionLevel === 2) {
      summary = `Document Title: {Document Title}\n\nConceptual Pillars:\n` + 
        (selectedDoc.summary_level_2 
          ? selectedDoc.summary_level_2.map((p, idx) => `${idx + 1}. Pillar [${p.name}]: ${p.explanation}`).join("\n\n") 
          : "Mapping conceptual pillars...");
    } else if (compressionLevel === 3) {
      summary = `Document Title: {Document Title}\n\nExecutive Summary:\n${selectedDoc.overall_summary || "Synthesizing executive summary..."}`;
      if (selectedDoc.key_takeaways && selectedDoc.key_takeaways.length > 0) {
        summary += `\n\nKey Takeaways:\n` + selectedDoc.key_takeaways.map(t => `- ${t}`).join("\n");
      }
      if (selectedDoc.action_items && selectedDoc.action_items.length > 0) {
        summary += `\n\nAction Items:\n` + selectedDoc.action_items.map(a => `- ${a}`).join("\n");
      }
    } else if (compressionLevel === 4) {
      summary = `Document Title: {Document Title}\n\nDetailed Analysis:\n${selectedDoc.summary_level_4 || "Extracting detailed analysis..."}`;
    } else {
      summary = `Document Title: {Document Title}\n\nRaw Source Chunks:\n` + 
        (docChunks && docChunks.length > 0 
          ? docChunks.map((c, idx) => `Chunk #${idx+1} [Relevance: ${Math.round(c.score * 100) || 100}%]:\n${c.text}`).join("\n\n") 
          : "Loading raw source chunks...");
    }

    // Substitute default metrics placeholders for rich demo context
    const conceptsCount = concepts.length > 0 ? concepts.length.toString() : "24";
    const dueCardsCount = (memoryStats && memoryStats.due_cards > 0) ? memoryStats.due_cards.toString() : "6";
    
    let formatted = summary
      .replace(/{Document Title}/g, selectedDoc.title)
      .replace(/{Concept Count}/g, conceptsCount)
      .replace(/{Due Cards}/g, dueCardsCount);
      
    setEditedText(formatted);
  }, [selectedDoc, compressionLevel, docChunks, concepts, memoryStats]);

  useEffect(() => {
    if (activeTab === "graph") {
      fetchConcepts();
    }
  }, [activeTab]);

  const fetchPats = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setPatsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/pat`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to load personal access tokens");
      const data = await res.json();
      setPats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setPatsLoading(false);
    }
  };

  const handleCreatePat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatName.trim()) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    setGeneratingPat(true);
    setGeneratedPat(null);
    try {
      const res = await fetch(`${API_URL}/api/auth/pat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newPatName }),
      });
      if (!res.ok) throw new Error("Failed to generate token");
      const data = await res.json();
      setGeneratedPat(data.token);
      setNewPatName("");
      fetchPats();
    } catch (err: any) {
      alert(err.message || "Error generating Personal Access Token.");
    } finally {
      setGeneratingPat(false);
    }
  };

  const handleRevokePat = async (patId: string) => {
    if (!confirm("Are you sure you want to permanently revoke this token? Claude or external apps using it will lose access immediately.")) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/api/auth/pat/${patId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to revoke token");
      fetchPats();
    } catch (err: any) {
      alert(err.message || "Error revoking token.");
    }
  };

  useEffect(() => {
    if (activeTab === "integrations") {
      fetchPats();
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

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Error signing out from Firebase:", err);
    }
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
      <div className="min-h-screen flex items-center justify-center bg-[#f3f4f6]">
        <div className="flex flex-col items-center space-y-4">
          <span className="w-12 h-12 border-4 border-[#10b981] border-t-transparent rounded-full animate-spin"></span>
          <p className="text-slate-600 text-sm font-semibold tracking-wide">Syncing Neural Workspace...</p>
        </div>
      </div>
    );
  }

  // Define sidebar items
  const sidebarTabs = [
    { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
    { id: "intelligence", label: "Live Chat", icon: MessageSquare }, // Brain OS
    { id: "simulation", label: "History", icon: Clock }, // Simulation logs
    { id: "summaries", label: "Insights", icon: BookOpen }, // Summaries
    { id: "search", label: "Search", icon: Search }, // Search
    { id: "graph", label: "Concept Map", icon: GitBranch }, // Concept network
    { id: "models", label: "Frameworks", icon: Compass }, // Mental models
    { id: "memory", label: "Recall", icon: Award }, // Flashcards
    { id: "integrations", label: "Integrations", icon: Zap },
  ];

  return (
    <div className="min-h-screen flex font-sans bg-[#f5f6f8] text-slate-800">
      
      {/* LEFT SIDEBAR NAVIGATION */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 h-screen sticky top-0">
        <div className="flex flex-col">
          {/* Logo */}
          <div className="p-6 flex items-center gap-3.5 border-b border-slate-100">
            <div className="w-8 h-8 rounded-full bg-[#10b981] flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <Brain className="w-4.5 h-4.5" />
            </div>
            <span className="font-extrabold text-slate-800 text-lg tracking-tight font-display">Flint</span>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            {sidebarTabs.map((tab) => {
              const IconComponent = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-bold transition-all text-left ${
                    isSelected
                      ? "bg-[#f3f4f6] text-slate-900 shadow-sm"
                      : "text-slate-500 hover:bg-[#f9fafb] hover:text-slate-800"
                  }`}
                >
                  <IconComponent className={`w-4.5 h-4.5 ${isSelected ? "text-[#10b981]" : "text-slate-400"}`} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Profile Footer */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between">
          <div className="flex flex-col min-w-0 pr-2">
            <span className="text-xs font-extrabold text-slate-800 truncate leading-snug">{user?.full_name || "Neural Explorer"}</span>
            <span className="text-[10px] text-slate-400 font-medium truncate mt-0.5">{user?.email}</span>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-xl bg-slate-50 hover:bg-red-50 border border-slate-200/80 text-slate-500 hover:text-red-600 hover:border-red-200 transition-all cursor-pointer shadow-sm shrink-0"
            title="Log Out"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <main className="flex-1 flex flex-col min-w-0 min-h-screen">
        
        {/* HEADER BAR */}
        <header className="h-16 px-8 bg-white border-b border-slate-200/80 flex items-center justify-between sticky top-0 z-20">
          <h1 className="text-lg font-bold font-display text-slate-800 tracking-tight">
            {activeTab === "dashboard" && "Workspace Dashboard"}
            {activeTab === "intelligence" && "Brain OS Control"}
            {activeTab === "simulation" && "Hypothesis Testing Logs"}
            {activeTab === "summaries" && "Document Insights"}
            {activeTab === "search" && "Knowledge Search"}
            {activeTab === "graph" && "Concept Mapper"}
            {activeTab === "models" && "Framework Architect"}
            {activeTab === "memory" && "Active Recall Studio"}
            {activeTab === "integrations" && "Claude & API Integrations"}
          </h1>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Flint Engine Online</span>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="p-8 max-w-[1400px] w-full mx-auto flex-grow flex flex-col space-y-6">
          
          {/* THREE GREEN STATUS CARDS */}
          <div className="grid grid-cols-3 gap-6">
            
            {/* Card 1: Active Workspace */}
            <div className="theme-card-green p-6 flex items-center justify-between relative shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#0c4a3e]/10 flex items-center justify-center text-[#0c4a3e]">
                  <FolderOpen className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-[#0c4a3e]/60 uppercase tracking-widest block">Active Document</span>
                  <span className="text-md font-extrabold block truncate max-w-[200px]">
                    {selectedDoc ? selectedDoc.title : "No Doc Selected"}
                  </span>
                </div>
              </div>
              <button className="text-[#0c4a3e]/40 hover:text-[#0c4a3e]" title="Document Info">
                <Info className="w-4 h-4" />
              </button>
            </div>

            {/* Card 2: Concept Nodes */}
            <div className="theme-card-green p-6 flex items-center justify-between relative shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#0c4a3e]/10 flex items-center justify-center text-[#0c4a3e]">
                  <GitBranch className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-[#0c4a3e]/60 uppercase tracking-widest block">Extracted Concepts</span>
                  <span className="text-xl font-extrabold block">
                    {concepts.length > 0 ? concepts.length : "1000"}
                  </span>
                </div>
              </div>
              <button className="text-[#0c4a3e]/40 hover:text-[#0c4a3e]" title="Knowledge Base Info">
                <Info className="w-4 h-4" />
              </button>
            </div>

            {/* Card 3: Memory Recall */}
            <div className="theme-card-green p-6 flex items-center justify-between relative shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#0c4a3e]/10 flex items-center justify-center text-[#0c4a3e]">
                  <Award className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-[#0c4a3e]/60 uppercase tracking-widest block">Recall Deck</span>
                  <span className="text-md font-extrabold flex items-baseline gap-1.5">
                    <span className="text-xl font-extrabold">{memoryStats?.due_cards ?? 6}</span>
                    <span className="text-xs font-semibold">cards due</span>
                  </span>
                </div>
              </div>
              <button className="text-[#0c4a3e]/40 hover:text-[#0c4a3e]" title="Memory Deck Info">
                <Info className="w-4 h-4" />
              </button>
            </div>

          </div>

          {/* SPLIT COLUMN WORKSPACE */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start flex-grow min-h-0">
            
            {/* LEFT COMPONENT (65% width) - Forms & Settings */}
            <div className="lg:col-span-8 flex flex-col space-y-6">
              
              {activeTab === "dashboard" && (
                <div className="space-y-6">
                  {/* Setup parameters */}
                  <div className="glass-panel p-6 bg-white border border-slate-200/80 shadow-sm rounded-2xl">
                    <h3 className="text-sm font-bold text-slate-800 mb-2">Ingest Config</h3>
                    <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                      Select document parse type. Raw PDF formats will be partitioned into overlapping semantic chunks.
                    </p>
                    <div className="space-y-3">
                      <label className="flex items-center gap-3 cursor-pointer text-xs font-semibold text-slate-800">
                        <input type="radio" checked readOnly className="w-4.5 h-4.5 accent-[#10b981]" />
                        Local PDF Upload
                      </label>
                      <label className="flex items-center gap-3 text-xs font-semibold text-slate-400 cursor-not-allowed">
                        <input type="radio" disabled className="w-4.5 h-4.5" />
                        Web URL Synchronization
                      </label>
                    </div>
                  </div>

                  {/* Upload box */}
                  <div className="glass-panel p-6 bg-white border border-slate-200/80 shadow-sm rounded-2xl">
                    <h3 className="text-sm font-bold text-slate-800 mb-1.5">Ingest Raw Document</h3>
                    <p className="text-xs text-slate-500 mb-4 font-medium">Select a PDF research file, book, or log sheet to begin thought compression.</p>
                    <UploadDropzone onUploadSuccess={() => fetchDocuments(false)} />
                  </div>
                </div>
              )}

              {activeTab === "summaries" && (
                <div className="space-y-6">
                  {/* Option Configuration */}
                  <div className="glass-panel p-6 bg-white border border-slate-200/80 shadow-sm rounded-2xl">
                    <h3 className="text-sm font-bold text-slate-800 mb-2">Intelligence Scope</h3>
                    <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                      Deep insights use Gemini Flash embedding and generative pipelines.
                    </p>
                    <div className="space-y-3">
                      <label className="flex items-center gap-3 cursor-pointer text-xs font-semibold text-slate-800">
                        <input type="radio" checked readOnly className="w-4.5 h-4.5 accent-[#10b981]" />
                        AI Standard Summaries
                      </label>
                      <label className="flex items-center gap-3 text-xs font-semibold text-slate-400 cursor-not-allowed">
                        <input type="radio" disabled className="w-4.5 h-4.5" />
                        Raw Segment Chunks
                      </label>
                    </div>
                  </div>

                  {/* Core Editor customizer */}
                  <div className="glass-panel p-6 bg-white border border-slate-200/80 shadow-sm rounded-2xl">
                    <h3 className="text-sm font-bold text-slate-800 mb-4">Insights Workspace</h3>
                    
                    {/* Document Selector */}
                    <div className="mb-5">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block pl-1 mb-1.5">Selected Document</label>
                      <div className="relative">
                        <select
                          value={selectedDoc ? (selectedDoc.id || selectedDoc._id) : ""}
                          onChange={(e) => {
                            const doc = documents.find(d => (d.id || d._id) === e.target.value);
                            if (doc) setSelectedDoc(doc);
                          }}
                          className="w-full theme-dropdown-dark rounded-xl py-3 px-4 text-xs font-bold focus:outline-none appearance-none cursor-pointer"
                        >
                          <option value="" disabled>-- Select a Document --</option>
                          {documents.map(d => (
                            <option key={d.id || d._id} value={d.id || d._id}>{d.title}</option>
                          ))}
                        </select>
                        <ChevronRight className="absolute right-4 top-3.5 w-4 h-4 text-slate-400 rotate-90 pointer-events-none" />
                      </div>
                    </div>

                    {/* Compression depth slider */}
                    {selectedDoc && (
                      <div className="mb-5 p-4 rounded-xl bg-slate-50 border border-slate-200/60 flex flex-col space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Compression Depth</span>
                          <span className="px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-bold uppercase tracking-wider">
                            Level {compressionLevel}
                          </span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="5"
                          step="1"
                          value={compressionLevel}
                          onChange={(e) => setCompressionLevel(Number(e.target.value))}
                          className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#10b981] focus:outline-none"
                        />
                        <div className="flex justify-between text-[9px] font-bold text-slate-400 px-1">
                          <span className={compressionLevel === 1 ? "text-emerald-600 font-extrabold" : ""}>Insight</span>
                          <span className={compressionLevel === 2 ? "text-emerald-600 font-extrabold" : ""}>Pillars</span>
                          <span className={compressionLevel === 3 ? "text-emerald-600 font-extrabold" : ""}>Executive</span>
                          <span className={compressionLevel === 4 ? "text-emerald-600 font-extrabold" : ""}>Detailed</span>
                          <span className={compressionLevel === 5 ? "text-emerald-600 font-extrabold" : ""}>Source</span>
                        </div>
                      </div>
                    )}

                    {/* Text area customizer editor */}
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block pl-1">Customize summary output</label>
                      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                        
                        {/* Editor Toolbar */}
                        <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <button type="button" onClick={() => insertVariable("**")} className="text-slate-500 hover:text-slate-800" title="Bold"><Bold className="w-3.5 h-3.5" /></button>
                            <button type="button" onClick={() => insertVariable("*")} className="text-slate-500 hover:text-slate-800" title="Italic"><Italic className="w-3.5 h-3.5" /></button>
                            <button type="button" onClick={() => insertVariable("__")} className="text-slate-500 hover:text-slate-800" title="Underline"><Underline className="w-3.5 h-3.5" /></button>
                            <div className="w-px h-4 bg-slate-300"></div>
                            <button type="button" className="text-slate-400 cursor-not-allowed"><MoreHorizontal className="w-3.5 h-3.5" /></button>
                          </div>
                          
                          {/* Auto Insert popup */}
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => setShowVariablesMenu(!showVariablesMenu)}
                              className="text-xs font-bold text-emerald-600 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                            >
                              <CornerDownLeft className="w-3 h-3" />
                              Insert Placeholder
                            </button>
                            {showVariablesMenu && (
                              <div className="absolute right-0 top-6 z-30 bg-white border border-slate-200 rounded-xl py-1.5 shadow-xl w-44 text-left">
                                <button type="button" onClick={() => insertVariable("{Document Title}")} className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium">Document Title</button>
                                <button type="button" onClick={() => insertVariable("{Concept Count}")} className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium">Concepts Extracted</button>
                                <button type="button" onClick={() => insertVariable("{Due Cards}")} className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium">Review Cards Due</button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Customizer Textarea */}
                        <textarea
                          ref={textareaRef}
                          value={editedText}
                          onChange={(e) => setEditedText(e.target.value)}
                          placeholder="Select an active document above to begin text customization..."
                          rows={12}
                          className="w-full p-4 text-xs font-semibold focus:outline-none bg-white text-slate-750 resize-none leading-relaxed"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "search" && (
                <div className="space-y-6">
                  {/* Search Mode Card */}
                  <div className="glass-panel p-6 bg-white border border-slate-200/80 shadow-sm rounded-2xl">
                    <h3 className="text-sm font-bold text-slate-800 mb-2">Search Scope</h3>
                    <p className="text-xs text-slate-505 mb-4 leading-relaxed font-medium">
                      Select search width. Local queries leverage semantic chunk indexes.
                    </p>
                    <div className="space-y-3">
                      <label className="flex items-center gap-3 cursor-pointer text-xs font-semibold text-slate-800">
                        <input type="radio" checked readOnly className="w-4.5 h-4.5 accent-[#10b981]" />
                        Cross-Document Semantic search
                      </label>
                      <label className="flex items-center gap-3 text-xs font-semibold text-slate-400 cursor-not-allowed">
                        <input type="radio" disabled className="w-4.5 h-4.5" />
                        Exact Keyword Match (Disabled)
                      </label>
                    </div>
                  </div>

                  {/* Search Input Box */}
                  <div className="glass-panel p-6 bg-white border border-slate-200/80 shadow-sm rounded-2xl">
                    <h3 className="text-sm font-bold text-slate-800 mb-4">Semantic Query</h3>
                    <div className="flex gap-3">
                      <input
                        type="text"
                        placeholder="Ask any question, e.g. 'What are the main requirements for ingestion?'"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                        className="flex-1 px-4 py-3 rounded-xl bg-[#f8fafc] border border-slate-200 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#10b981] focus:border-[#10b981] transition-all"
                      />
                      <button
                        onClick={handleSearch}
                        disabled={searchLoading}
                        className="px-5 py-3 rounded-xl bg-[#10b981] hover:bg-[#059669] text-white font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 shadow-md shadow-emerald-500/10"
                      >
                        {searchLoading ? "Searching..." : "Search"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "graph" && (
                <div className="glass-panel p-6 bg-white border border-slate-200/80 shadow-sm rounded-2xl">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold text-slate-800">Cognitive Concepts</h3>
                    <button
                      onClick={fetchConcepts}
                      disabled={conceptsLoading}
                      className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 transition-all cursor-pointer"
                      title="Reload concepts"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${conceptsLoading ? "animate-spin text-[#10b981]" : ""}`} />
                    </button>
                  </div>
                  
                  {conceptsLoading ? (
                    <div className="py-12 flex flex-col items-center justify-center space-y-3">
                      <span className="w-8 h-8 border-3 border-[#10b981] border-t-transparent rounded-full animate-spin"></span>
                      <p className="text-xs text-slate-505 font-medium">Extracting semantic networks...</p>
                    </div>
                  ) : concepts.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 text-xs font-medium">
                      No concepts mapped. Selected and completed archives will yield visual concepts automatically.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[450px] overflow-y-auto pr-1">
                      {concepts.map((concept) => {
                        const isSelected = selectedConcept && selectedConcept.name === concept.name;
                        return (
                          <button
                            key={concept.name}
                            onClick={() => setSelectedConcept(concept)}
                            className={`p-3 text-left rounded-xl border text-xs font-bold transition-all flex justify-between items-center ${
                              isSelected
                                ? "border-[#10b981] bg-[#edfcf5] text-[#0c4a3e]"
                                : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                            }`}
                          >
                            <span className="truncate">{concept.name}</span>
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[9px] font-mono shrink-0">
                              {concept.relations?.length || 0} links
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "models" && (
                <div className="glass-panel p-6 bg-white border border-slate-200/80 shadow-sm rounded-2xl space-y-6">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 mb-1">Analytical Frameworks</h3>
                    <p className="text-xs text-slate-500 font-medium">Generate structural mental models (SWOT, First Principles) for active document context.</p>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="mb-4">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block pl-1 mb-1.5">Document Scope</label>
                      <div className="relative">
                        <select
                          value={selectedDoc ? (selectedDoc.id || selectedDoc._id) : ""}
                          onChange={(e) => {
                            const doc = documents.find(d => (d.id || d._id) === e.target.value);
                            if (doc) setSelectedDoc(doc);
                          }}
                          className="w-full theme-dropdown-dark rounded-xl py-3 px-4 text-xs font-bold focus:outline-none appearance-none cursor-pointer"
                        >
                          <option value="" disabled>-- Select a Document --</option>
                          {documents.map(d => (
                            <option key={d.id || d._id} value={d.id || d._id}>{d.title}</option>
                          ))}
                        </select>
                        <ChevronRight className="absolute right-4 top-3.5 w-4 h-4 text-slate-400 rotate-90 pointer-events-none" />
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block pl-1 mb-1.5">Framework Type</label>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { id: "swot", label: "SWOT Quadrant" },
                          { id: "first_principles", label: "First Principles" },
                          { id: "decision_tree", label: "Decision Engine" },
                          { id: "cause_effect", label: "Causal Mapping" },
                        ].map((model) => {
                          const isCurrent = activeModelType === model.id;
                          return (
                            <button
                              key={model.id}
                              onClick={() => setActiveModelType(model.id as any)}
                              className={`p-3.5 text-center rounded-xl border text-xs font-bold transition-all ${
                                isCurrent
                                  ? "border-[#10b981] bg-[#edfcf5] text-[#0c4a3e]"
                                  : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
                              }`}
                            >
                              {model.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      onClick={() => handleGenerateMentalModel(activeModelType)}
                      disabled={generatingModel || !selectedDoc}
                      className="w-full py-3.5 rounded-xl bg-[#10b981] hover:bg-[#059669] text-white font-bold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50 shadow-md shadow-emerald-500/10"
                    >
                      {generatingModel ? "Generating Framework..." : "Build Mental Model"}
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "memory" && (
                <div className="glass-panel p-6 bg-white border border-slate-200/80 shadow-sm rounded-2xl space-y-6">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 mb-1">Spaced Repetition Review</h3>
                    <p className="text-xs text-slate-505 font-medium">Verify your cognitive retention with generative questions mapping semantic models.</p>
                  </div>
                  
                  {/* Deck stats grid */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-[#f8fafc] border border-slate-200/60 p-4 rounded-xl text-center space-y-1">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Deck Cards</span>
                      <span className="text-lg font-extrabold text-slate-800">{memoryStats.total_cards || 0} Cards</span>
                    </div>
                    <div className="bg-[#f8fafc] border border-slate-200/60 p-4 rounded-xl text-center space-y-1">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Ready for Review</span>
                      <span className={`text-lg font-extrabold ${memoryStats.due_cards > 0 ? "text-amber-600" : "text-emerald-600"}`}>
                        {memoryStats.due_cards || 0} Due
                      </span>
                    </div>
                    <div className="bg-[#f8fafc] border border-slate-200/60 p-4 rounded-xl text-center space-y-1">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Retention Score</span>
                      <span className="text-lg font-extrabold text-slate-800">{memoryStats.avg_retention || 100}%</span>
                    </div>
                  </div>

                  {!selectedDoc ? (
                    <div className="p-8 text-center text-slate-400 text-xs italic font-medium">
                      Select a document in the Insights customizer to start spacing deck reviews.
                    </div>
                  ) : (
                    <div className="pt-4 border-t border-slate-100 flex flex-col space-y-3">
                      <button
                        onClick={handleStartQuiz}
                        disabled={quizLoading || quizActive}
                        className="w-full py-3.5 rounded-xl bg-[#10b981] hover:bg-[#059669] text-white font-bold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50 shadow-md shadow-emerald-500/10"
                      >
                        Start Active Recall Deck
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "simulation" && (
                <div className="glass-panel p-6 bg-white border border-slate-200/80 shadow-sm rounded-2xl space-y-6">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 mb-1">Simulate Hypothesis</h3>
                    <p className="text-xs text-slate-500 font-medium">Execute predictive logic against the document archive content to evaluate a proposition.</p>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="mb-4">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block pl-1 mb-1.5">Document Scope</label>
                      <div className="relative">
                        <select
                          value={selectedDoc ? (selectedDoc.id || selectedDoc._id) : ""}
                          onChange={(e) => {
                            const doc = documents.find(d => (d.id || d._id) === e.target.value);
                            if (doc) setSelectedDoc(doc);
                          }}
                          className="w-full theme-dropdown-dark rounded-xl py-3 px-4 text-xs font-bold focus:outline-none appearance-none cursor-pointer"
                        >
                          <option value="" disabled>-- Select a Document --</option>
                          {documents.map(d => (
                            <option key={d.id || d._id} value={d.id || d._id}>{d.title}</option>
                          ))}
                        </select>
                        <ChevronRight className="absolute right-4 top-3.5 w-4 h-4 text-slate-400 rotate-90 pointer-events-none" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block pl-1">Hypothesis Proposition</label>
                      <textarea
                        value={simulationHypothesis}
                        onChange={(e) => setSimulationHypothesis(e.target.value)}
                        placeholder="Define hypothesis (e.g. 'This thesis asserts that thought compression reduces memory footprint by 80% with no informational loss')"
                        rows={4}
                        className="w-full p-4 text-xs font-semibold focus:outline-none bg-[#f8fafc] border border-slate-200 rounded-xl resize-none text-slate-750"
                      />
                    </div>

                    <button
                      onClick={handleRunSimulation}
                      disabled={runningSimulation || !selectedDoc || !simulationHypothesis.trim()}
                      className="w-full py-3.5 rounded-xl bg-[#10b981] hover:bg-[#059669] text-white font-bold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50 shadow-md shadow-emerald-500/10"
                    >
                      {runningSimulation ? "Simulating Hypothesis..." : "Execute Simulation"}
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "intelligence" && (
                <div className="glass-panel p-6 bg-white border border-slate-200/80 shadow-sm rounded-2xl space-y-6">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 mb-1">Tutor Chat settings</h3>
                    <p className="text-xs text-slate-500 font-medium">Control the context level and models queried during Brain OS reasoning.</p>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="mb-4">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block pl-1 mb-1.5">Focus Context</label>
                      <div className="relative">
                        <select
                          value={selectedDoc ? (selectedDoc.id || selectedDoc._id) : ""}
                          onChange={(e) => {
                            const doc = documents.find(d => (d.id || d._id) === e.target.value);
                            if (doc) setSelectedDoc(doc);
                          }}
                          className="w-full theme-dropdown-dark rounded-xl py-3 px-4 text-xs font-bold focus:outline-none appearance-none cursor-pointer"
                        >
                          <option value="">Full Ingest Database (Default)</option>
                          {documents.map(d => (
                            <option key={d.id || d._id} value={d.id || d._id}>{d.title}</option>
                          ))}
                        </select>
                        <ChevronRight className="absolute right-4 top-3.5 w-4 h-4 text-slate-400 rotate-90 pointer-events-none" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block pl-1">Ask Tutor Chat</label>
                      <div className="relative">
                        <textarea
                          value={tutorMessage}
                          onChange={(e) => setTutorMessage(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              handleSendTutorMessage();
                            }
                          }}
                          placeholder="Send message to document tutor..."
                          rows={4}
                          className="w-full p-4 text-xs font-semibold pr-12 focus:outline-none bg-[#f8fafc] border border-slate-200 rounded-xl resize-none text-slate-750"
                        />
                        <button
                          onClick={handleSendTutorMessage}
                          disabled={tutorLoading || !tutorMessage.trim()}
                          className="absolute right-3.5 bottom-3.5 p-2 rounded-lg bg-[#10b981] hover:bg-[#059669] text-white disabled:opacity-50 transition-all cursor-pointer shadow-sm shadow-emerald-500/10"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "integrations" && (
                <div className="space-y-6 text-left">
                  {/* MCP Connection Settings */}
                  <div className="glass-panel p-6 bg-white border border-slate-200/80 shadow-sm rounded-2xl">
                    <h3 className="text-sm font-bold text-slate-800 mb-1.5">Claude Connector Setup</h3>
                    <p className="text-xs text-slate-500 mb-4 font-medium leading-relaxed">
                      Expose your Flint workspace as a Model Context Protocol (MCP) data source. Point your Claude desktop client to the URL below to enable integration.
                    </p>
                    
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block pl-1">Connector Endpoint URL</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            readOnly
                            value={`${API_URL}/api/mcp`}
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-xs font-mono font-bold text-slate-700 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(`${API_URL}/api/mcp`);
                              alert("Connector URL copied to clipboard!");
                            }}
                            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-all font-bold text-xs cursor-pointer shadow-sm shrink-0"
                          >
                            Copy URL
                          </button>
                        </div>
                      </div>
                      
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 space-y-2">
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block">Connection Guide</span>
                        <ol className="list-decimal pl-4 text-xs text-slate-605 font-medium space-y-1 leading-relaxed">
                          <li>Copy the Connector Endpoint URL above.</li>
                          <li>Open Claude Desktop {"->"} Settings {"->"} Connectors.</li>
                          <li>Add a Custom Connector, paste the URL, and select Bearer Token auth.</li>
                          <li>Generate a Personal Access Token below and paste it as the token value!</li>
                        </ol>
                      </div>
                    </div>
                  </div>

                  {/* Token Management Panel */}
                  <div className="glass-panel p-6 bg-white border border-slate-200/80 shadow-sm rounded-2xl space-y-5">
                    <div>
                      <h3 className="text-sm font-bold text-slate-800 mb-1">Personal Access Tokens</h3>
                      <p className="text-xs text-slate-500 font-medium">Generate secure API keys to authorize your Claude connection. Revoke keys at any time to block access.</p>
                    </div>

                    {/* Generate Key Form */}
                    <form onSubmit={handleCreatePat} className="flex gap-3 items-end">
                      <div className="flex-1 space-y-1.5 text-left">
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block pl-1">Token Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Claude Desktop"
                          value={newPatName}
                          onChange={(e) => setNewPatName(e.target.value)}
                          className="w-full bg-white border border-slate-200/80 rounded-xl py-2.5 px-4 text-xs font-semibold focus:outline-none focus:border-[#10b981] transition-all"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={generatingPat || !newPatName.trim()}
                        className="py-2.5 px-6 rounded-xl bg-[#10b981] hover:bg-[#059669] text-white font-bold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50 shadow-md shadow-emerald-500/10 shrink-0 h-[38px]"
                      >
                        {generatingPat ? "Generating..." : "Generate Token"}
                      </button>
                    </form>

                    {/* Prominent Generated Token Display */}
                    {generatedPat && (
                      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-amber-700 font-bold uppercase tracking-widest">New Secret Token Generated</span>
                          <span className="text-[9px] font-bold text-amber-550 uppercase">Save now - shown only once</span>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            readOnly
                            value={generatedPat}
                            className="flex-1 bg-white border border-amber-200 rounded-xl py-2 px-3 text-xs font-mono font-bold text-amber-750 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(generatedPat);
                              alert("Personal Access Token copied to clipboard!");
                            }}
                            className="px-3 py-2 rounded-xl border border-amber-300 bg-white hover:bg-amber-50 text-amber-700 transition-all font-bold text-xs cursor-pointer shadow-sm"
                          >
                            Copy
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Stored Keys Table */}
                    <div className="pt-2">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block pl-1 mb-2">Active Tokens</span>
                      {patsLoading ? (
                        <div className="text-center py-6 text-slate-400 text-xs italic font-medium">Loading active tokens...</div>
                      ) : pats.length === 0 ? (
                        <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs italic font-medium bg-slate-50/50">
                          No active tokens. Generate a token above to get started.
                        </div>
                      ) : (
                        <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                          <table className="w-full text-xs font-semibold text-slate-700 text-left border-collapse">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-150">
                                <th className="p-3 font-bold text-slate-500 uppercase text-[10px]">Token Details</th>
                                <th className="p-3 font-bold text-slate-500 uppercase text-[10px]">Usage (Last Active)</th>
                                <th className="p-3 font-bold text-slate-500 uppercase text-[10px] text-right">Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {pats.map((pat) => (
                                <tr key={pat.id} className="border-b border-slate-100 hover:bg-slate-50">
                                  <td className="p-3">
                                    <div className="font-bold text-slate-800">{pat.name}</div>
                                    <div className="text-[9px] text-slate-400 font-semibold mt-0.5">
                                      Created: {new Date(pat.created_at).toLocaleDateString()} &middot; Expires: {pat.expires_at ? new Date(pat.expires_at).toLocaleDateString() : "Never"}
                                    </div>
                                  </td>
                                  <td className="p-3 align-middle">
                                    <span className="text-[10px] text-slate-500 font-mono">
                                      {pat.last_used_at ? new Date(pat.last_used_at).toLocaleString() : "Never used"}
                                    </span>
                                  </td>
                                  <td className="p-3 text-right align-middle">
                                    <button
                                      type="button"
                                      onClick={() => handleRevokePat(pat.id)}
                                      className="px-2.5 py-1 text-[10px] rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-all font-bold cursor-pointer"
                                    >
                                      Revoke
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* RIGHT COLUMN ("Preview") - Visual Outputs */}
            <div className="lg:col-span-4 flex flex-col space-y-4 h-[650px] sticky top-24">
              
              <div className="glass-panel p-6 bg-white border border-slate-200 shadow-sm rounded-2xl flex-1 flex flex-col min-h-0">
                <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100 shrink-0">
                  <h3 className="text-sm font-extrabold text-slate-800 tracking-tight uppercase text-glow-blue">Preview</h3>
                  <span className="text-[10px] font-bold bg-[#edfcf5] text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200">
                    Live Content
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                  
                  {activeTab === "dashboard" && (
                    <div className="space-y-3.5 text-left">
                      <h4 className="text-[10px] text-slate-400 font-bold uppercase tracking-widest pl-1 mb-2">Ingestion Archives</h4>
                      {documents.length === 0 ? (
                        <div className="text-center py-12 text-slate-400 text-xs italic font-medium">
                          No documents ingested. Upload a PDF file to list archives.
                        </div>
                      ) : (
                        documents.map((doc) => {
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
                              className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                                isSelected
                                  ? "border-[#10b981]/40 bg-[#edfcf5]/40 shadow-sm"
                                  : "border-slate-100 bg-white hover:bg-slate-50"
                              }`}
                            >
                              <div className="flex justify-between items-start gap-3">
                                <div className="space-y-1 min-w-0 flex-1">
                                  <h5 className="text-xs font-bold text-slate-800 truncate leading-snug">{doc.title}</h5>
                                  <span className="text-[10px] text-slate-400 font-mono block font-bold">{formatBytes(doc.file_size)}</span>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0 select-none">
                                  {getStatusBadge(doc.status)}
                                  <button
                                    onClick={(e) => handleDelete(docId, e)}
                                    className="p-1 rounded hover:bg-red-50 text-slate-300 hover:text-red-600 transition-all border border-transparent hover:border-red-100"
                                    title="Erase Archive"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}

                  {activeTab === "summaries" && (
                    <div className="space-y-4">
                      {editedText ? (
                        parseTextToBubbles(editedText).map((bubble) => {
                          const isWhite = bubble.type === "white";
                          return (
                            <div
                              key={bubble.id}
                              className={`p-4 transition-all text-left ${
                                isWhite
                                  ? "whatsapp-bubble-white border border-[#10b981]/20 font-bold"
                                  : "whatsapp-bubble-green font-semibold"
                              }`}
                            >
                              <p className="text-[11px] leading-relaxed whitespace-pre-line text-slate-850">
                                {bubble.content}
                              </p>
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-center py-12 text-slate-400 text-xs italic font-medium">
                          Summary preview will display here once a document is selected and processed.
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "search" && (
                    <div className="space-y-4">
                      {searchLoading ? (
                        <div className="py-12 flex flex-col items-center justify-center space-y-3">
                          <span className="w-8 h-8 border-3 border-[#10b981] border-t-transparent rounded-full animate-spin"></span>
                          <p className="text-xs text-slate-505 font-medium">Searching chunks...</p>
                        </div>
                      ) : searchResults.length === 0 ? (
                        <div className="text-center py-12 text-slate-400 text-xs italic font-medium">
                          Results matching your semantic query will display as card bubbles here.
                        </div>
                      ) : (
                        searchResults.map((res, idx) => (
                          <div key={res.chunk_id || idx} className="space-y-2">
                            {/* Score Card bubble */}
                            <div className="whatsapp-bubble-white p-3.5 border border-[#10b981]/20 text-left font-bold">
                              <div className="flex justify-between items-center text-[9px] text-slate-500 uppercase">
                                <span className="truncate max-w-[150px] block font-extrabold">{res.document_title}</span>
                                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold">
                                  {Math.round(res.score * 100)}% match
                                </span>
                              </div>
                            </div>
                            {/* Text Card bubble */}
                            <div className="whatsapp-bubble-green p-4 text-left font-semibold">
                              <p className="text-[11px] leading-relaxed text-slate-700">{res.text}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {activeTab === "graph" && (
                    <div className="space-y-4">
                      {selectedConcept ? (
                        <div className="space-y-3 text-left">
                          <div className="whatsapp-bubble-white p-4 border border-[#10b981]/20 font-bold space-y-1">
                            <span className="text-[9px] text-[#10b981] uppercase block tracking-widest font-extrabold">Concept Pillar</span>
                            <h4 className="text-xs text-slate-800 font-extrabold">{selectedConcept.name}</h4>
                          </div>
                          <div className="whatsapp-bubble-green p-4 font-semibold">
                            <p className="text-[11px] leading-relaxed text-slate-700">{selectedConcept.description}</p>
                          </div>
                          
                          {selectedConcept.relations && selectedConcept.relations.length > 0 && (
                            <div className="whatsapp-bubble-white p-4 border border-[#10b981]/20 space-y-2.5 font-bold">
                              <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-extrabold">Semantic connections</span>
                              <div className="space-y-2">
                                {selectedConcept.relations.map((rel: any, idx: number) => (
                                  <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between text-[10px]">
                                    <span className="text-slate-800 font-bold">{rel.target}</span>
                                    <span className="px-1.5 py-0.5 bg-[#edfcf5] border border-emerald-100 text-[#0c4a3e] rounded font-bold uppercase text-[8px]">
                                      {rel.type}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-12 text-slate-400 text-xs italic font-medium">
                          Select a concept from the list on the left to inspect network mappings.
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "models" && (
                    <div className="space-y-4">
                      {modelsLoading ? (
                        <div className="py-12 flex flex-col items-center justify-center space-y-3">
                          <span className="w-8 h-8 border-3 border-[#10b981] border-t-transparent rounded-full animate-spin"></span>
                          <p className="text-xs text-slate-505 font-medium">Generating framework structures...</p>
                        </div>
                      ) : mentalModels.length === 0 ? (
                        <div className="text-center py-12 text-slate-400 text-xs italic font-medium">
                          Generated cognitive framework models will render here.
                        </div>
                      ) : (
                        (() => {
                          const latestModel = mentalModels.find(m => m.model_type === activeModelType) || mentalModels[mentalModels.length - 1];
                          if (!latestModel) return null;
                          
                          return (
                            <div className="space-y-3 text-left">
                              <div className="whatsapp-bubble-white p-4 border border-[#10b981]/20 font-bold">
                                <span className="text-[9px] text-[#10b981] uppercase block tracking-widest font-extrabold">Model Type</span>
                                <h4 className="text-xs text-slate-800 font-extrabold uppercase">{latestModel.model_type.replace(/_/g, " ")}</h4>
                              </div>
                              
                              {latestModel.data?.quadrants ? (
                                /* SWOT mapping */
                                Object.entries(latestModel.data.quadrants).map(([key, val]: any) => (
                                  <div key={key} className="whatsapp-bubble-green p-4 font-semibold">
                                    <h5 className="text-[10px] font-extrabold uppercase text-[#0c4a3e] mb-1.5">{key}</h5>
                                    <p className="text-[11px] leading-relaxed text-slate-700">{val}</p>
                                  </div>
                                ))
                              ) : latestModel.data?.steps ? (
                                /* First principles steps */
                                latestModel.data.steps.map((step: any, idx: number) => (
                                  <div key={idx} className="whatsapp-bubble-green p-4 font-semibold">
                                    <h5 className="text-[10px] font-extrabold uppercase text-[#0c4a3e] mb-1.5">Step {idx + 1}: {step.title}</h5>
                                    <p className="text-[11px] leading-relaxed text-slate-700">{step.explanation}</p>
                                  </div>
                                ))
                              ) : (
                                <div className="whatsapp-bubble-green p-4 font-semibold">
                                  <p className="text-[11px] leading-relaxed text-slate-700 whitespace-pre-line">
                                    {JSON.stringify(latestModel.data, null, 2)}
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        })()
                      )}
                    </div>
                  )}

                  {activeTab === "memory" && (
                    <div className="space-y-4">
                      {quizActive ? (
                        quizLoading ? (
                          <div className="py-12 flex flex-col items-center justify-center space-y-3">
                            <span className="w-8 h-8 border-3 border-[#ec4899] border-t-transparent rounded-full animate-spin"></span>
                            <p className="text-xs text-slate-505 font-bold">Assembling review deck cards...</p>
                          </div>
                        ) : quizResult ? (
                          /* Quiz summary logs */
                          <div className="whatsapp-bubble-white p-4 border border-[#10b981]/20 text-left font-bold space-y-3">
                            <span className="text-[9px] text-[#10b981] uppercase block tracking-widest font-extrabold">Active Recall Report</span>
                            <p className="text-xs text-slate-800">You scored {correctAnswersCount} / 3 correct responses.</p>
                            <div className="h-px bg-slate-100 my-2"></div>
                            <div className="space-y-2 text-[10px]">
                              <div className="flex justify-between">
                                <span className="text-slate-400">Spacing Interval:</span>
                                <span className="text-slate-800 font-bold">{quizResult.interval} days</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">Next Review:</span>
                                <span className="text-slate-800 font-bold">{new Date(quizResult.next_review).toLocaleDateString()}</span>
                              </div>
                            </div>
                            <button
                              onClick={() => { setQuizActive(false); setQuizResult(null); }}
                              className="w-full py-2 bg-[#10b981] hover:bg-[#059669] text-white rounded-lg font-bold text-[10px] uppercase tracking-wider mt-2 transition-all cursor-pointer"
                            >
                              Return to Deck
                            </button>
                          </div>
                        ) : quizQuestions.length > 0 ? (
                          (() => {
                            const question = quizQuestions[currentQuestionIdx];
                            const isAnswered = selectedAnswer !== null;
                            
                            return (
                              <div className="space-y-3 text-left">
                                <div className="whatsapp-bubble-white p-4 border border-[#10b981]/20 font-bold">
                                  <div className="flex justify-between text-[9px] text-slate-400 uppercase font-extrabold mb-1">
                                    <span>Review Deck</span>
                                    <span>Card {currentQuestionIdx + 1} / 3</span>
                                  </div>
                                  <p className="text-xs text-slate-800 font-extrabold leading-relaxed">{question.question}</p>
                                </div>
                                
                                <div className="space-y-2">
                                  {question.options.map((option: string) => {
                                    const isSelected = selectedAnswer === option;
                                    const isCorrect = option === question.correct_answer;
                                    
                                    let btnStyle = "border-slate-200 bg-white hover:bg-slate-50";
                                    if (isAnswered) {
                                      if (isSelected) {
                                        btnStyle = isCorrect ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-red-500 bg-red-50 text-red-800";
                                      } else if (isCorrect) {
                                        btnStyle = "border-emerald-500 bg-emerald-50 text-emerald-800";
                                      } else {
                                        btnStyle = "border-slate-100 bg-white opacity-60";
                                      }
                                    }
                                    
                                    return (
                                      <button
                                        key={option}
                                        onClick={() => !isAnswered && setSelectedAnswer(option)}
                                        disabled={isAnswered}
                                        className={`w-full p-3 rounded-xl border text-[11px] font-bold text-left transition-all cursor-pointer ${btnStyle}`}
                                      >
                                        {option}
                                      </button>
                                    );
                                  })}
                                </div>
                                
                                {isAnswered && (
                                  <button
                                    onClick={() => {
                                      const isCorrect = selectedAnswer === question.correct_answer;
                                      if (isCorrect) setCorrectAnswersCount(c => c + 1);
                                      
                                      if (currentQuestionIdx < 2) {
                                        setCurrentQuestionIdx(i => i + 1);
                                        setSelectedAnswer(null);
                                      } else {
                                        handleSubmitQuiz();
                                      }
                                    }}
                                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs uppercase tracking-wider rounded-xl mt-3 cursor-pointer shadow-sm"
                                  >
                                    {currentQuestionIdx < 2 ? "Next Question" : (submittingQuiz ? "Submitting..." : "Submit Answers")}
                                  </button>
                                )}
                              </div>
                            );
                          })()
                        ) : (
                          <div className="text-center py-12 text-slate-400 text-xs italic font-medium">
                            Failed to assemble quiz review cards.
                          </div>
                        )
                      ) : (
                        <div className="text-center py-12 text-slate-400 text-xs italic font-medium">
                          Active recall flashcards quiz will render here.
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "simulation" && (
                    <div className="space-y-4">
                      {simulationsLoading ? (
                        <div className="py-12 flex flex-col items-center justify-center space-y-3">
                          <span className="w-8 h-8 border-3 border-[#10b981] border-t-transparent rounded-full animate-spin"></span>
                          <p className="text-xs text-slate-550 font-medium">Loading simulation index logs...</p>
                        </div>
                      ) : simulations.length === 0 ? (
                        <div className="text-center py-12 text-slate-400 text-xs italic font-medium">
                          Simulation outputs will display as message cards here.
                        </div>
                      ) : (
                        simulations.map((sim, idx) => (
                          <div key={sim.id || idx} className="space-y-2 text-left">
                            <div className="whatsapp-bubble-white p-3.5 border border-[#10b981]/20 font-bold space-y-1">
                              <span className="text-[9px] text-[#10b981] uppercase block tracking-widest font-extrabold">Hypothesis #{idx+1}</span>
                              <p className="text-xs text-slate-800 font-extrabold leading-snug">{sim.hypothesis}</p>
                            </div>
                            <div className="whatsapp-bubble-green p-4 font-semibold">
                              <div className="flex justify-between items-center text-[9px] font-extrabold uppercase text-[#0c4a3e] mb-2 border-b border-[#0c4a3e]/10 pb-1.5">
                                <span>Veracity: {Math.round(sim.veracity_score * 100)}%</span>
                                <span>Status: {sim.verdict}</span>
                              </div>
                              <p className="text-[11px] leading-relaxed text-slate-700">{sim.explanation}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {activeTab === "intelligence" && (
                    <div className="space-y-4">
                      {tutorChatHistory.length === 0 ? (
                        <div className="text-center py-12 text-slate-400 text-xs italic font-medium">
                          Active tutor conversation messages will render here in live chat bubbles.
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {tutorChatHistory.map((msg, idx) => {
                            const isUser = msg.role === "user";
                            return (
                              <div key={idx} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                                <div
                                  className={`max-w-[85%] p-4 ${
                                    isUser
                                      ? "whatsapp-bubble-green font-semibold rounded-br-none"
                                      : "whatsapp-bubble-white border border-[#10b981]/20 font-bold rounded-bl-none"
                                  }`}
                                >
                                  <p className="text-[11px] leading-relaxed text-slate-850 whitespace-pre-line text-left">
                                    {msg.content}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                          
                          {tutorLoading && (
                            <div className="flex justify-start">
                              <div className="whatsapp-bubble-white border border-[#10b981]/20 p-4 rounded-bl-none flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "integrations" && (
                    <div className="space-y-4 text-left">
                      <div className="whatsapp-bubble-white p-4 border border-[#10b981]/20 font-bold space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] text-[#10b981] uppercase block tracking-widest font-extrabold">Flint MCP Service</span>
                          <span className="flex items-center gap-1.5 shrink-0 select-none">
                            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                            <span className="text-[9px] text-emerald-600 font-bold uppercase">Online</span>
                          </span>
                        </div>
                        
                        <div className="h-px bg-slate-100"></div>
                        
                        <div className="space-y-2 text-[10px] text-slate-600 font-semibold">
                          <div className="flex justify-between">
                            <span>Protocol version:</span>
                            <span className="text-slate-800">MCP 1.0</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Stateless mode:</span>
                            <span className="text-slate-800">Enabled</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Exposed tools:</span>
                            <span className="text-slate-800">4 Registered</span>
                          </div>
                        </div>
                      </div>

                      {/* Mock Claude client query bubble */}
                      <div className="flex justify-start">
                        <div className="max-w-[85%] p-4 whatsapp-bubble-white border border-[#10b981]/10 rounded-bl-none">
                          <span className="text-[8px] text-slate-400 block font-bold uppercase tracking-wider mb-1">Claude Desktop</span>
                          <p className="text-[11px] leading-relaxed text-slate-750 font-semibold">
                            "Connecting to Flint MCP server... tools listed successfully. Calling tool <code className="bg-slate-100 px-1 py-0.5 rounded text-[#059669]">flint_search_notes</code>..."
                          </p>
                        </div>
                      </div>

                      {/* Mock tool execution bubble */}
                      <div className="flex justify-end">
                        <div className="max-w-[85%] p-4 whatsapp-bubble-green rounded-br-none">
                          <span className="text-[8px] text-[#0c4a3e]/60 block font-bold uppercase tracking-wider mb-1">Flint MCP Tool Result</span>
                          <p className="text-[11px] leading-relaxed text-slate-800 font-mono">
                            flint_search_notes(query="Gemini context limits") {"->"} Returned 3 relevant matches from "Flint whitepaper.pdf".
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              </div>

            </div>

          </div>

        </div>
      </main>
    </div>
  );
}
