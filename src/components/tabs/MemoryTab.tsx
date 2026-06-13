"use client";

import { Award, Clock, PlayCircle } from "lucide-react";
import { DocumentItem } from "./SummariesTab";

interface MemoryTabProps {
  memoryStats: {
    total_cards: number;
    due_cards: number;
    avg_retention: number;
    study_deck?: any[];
  };
  selectedDoc: DocumentItem | null;
  quizActive: boolean;
  setQuizActive: (val: boolean) => void;
  quizLoading: boolean;
  quizResult: any | null;
  setQuizResult: (val: any | null) => void;
  correctAnswersCount: number;
  setCorrectAnswersCount: (val: number | ((c: number) => number)) => void;
  quizQuestions: any[];
  currentQuestionIdx: number;
  setCurrentQuestionIdx: (val: number | ((i: number) => number)) => void;
  selectedAnswer: string | null;
  setSelectedAnswer: (val: string | null) => void;
  submittingQuiz: boolean;
  handleSubmitQuiz: () => void;
  handleStartQuiz: () => void;
}

export default function MemoryTab({
  memoryStats,
  selectedDoc,
  quizActive,
  setQuizActive,
  quizLoading,
  quizResult,
  setQuizResult,
  correctAnswersCount,
  setCorrectAnswersCount,
  quizQuestions,
  currentQuestionIdx,
  setCurrentQuestionIdx,
  selectedAnswer,
  setSelectedAnswer,
  submittingQuiz,
  handleSubmitQuiz,
  handleStartQuiz,
}: MemoryTabProps) {
  return (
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
                              buttonStyle = "border-emerald-500 bg-emerald-50 text-emerald-850";
                            } else if (isSelected) {
                              buttonStyle = "border-rose-500 bg-rose-50 text-rose-850";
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
                            <p className="text-xs text-slate-600 leading-relaxed font-medium">{question.explanation}</p>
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
  );
}
