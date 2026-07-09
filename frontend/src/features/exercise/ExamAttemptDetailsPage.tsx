import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, CheckCircle, XCircle, Clock, Award, MessageSquare, AlertCircle } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { api, getErrorMessage } from "../../services/api";

interface Question {
  id: number;
  type: "multiple_choice" | "fill_blank" | "essay";
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

interface Exam {
  id: number;
  title: string;
  timeLimit: number;
  questions: Question[];
}

interface FeedbackDetail {
  id: number;
  correct: boolean;
  note: string;
}

interface AIFeedback {
  strengths: string;
  weaknesses: string;
  improvementTips: string;
  overallGenerated?: boolean;
  questionExplanations?: Record<number, string>;
  feedbackDetails: FeedbackDetail[];
}

interface ExamAttempt {
  id: number;
  score: number;
  timeSpent: number;
  answers: Record<string, string>;
  feedback: AIFeedback;
  createdAt: string;
  exam?: Exam;
}

export function ExamAttemptDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const attemptId = Number(id);

  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [overallLoading, setOverallLoading] = useState(false);
  const [explainingMap, setExplainingMap] = useState<Record<number, boolean>>({});
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAttempt = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/exams/attempts/${attemptId}`);
        setAttempt(data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    if (Number.isFinite(attemptId)) {
      loadAttempt();
    }
  }, [attemptId]);

  // Trigger overall feedback generation in background if not done
  useEffect(() => {
    if (!attempt || attempt.feedback?.overallGenerated) return;

    const fetchOverallFeedback = async () => {
      setOverallLoading(true);
      try {
        const { data } = await api.post(`/exams/attempts/${attemptId}/overall-feedback`);
        setAttempt(data.data);
      } catch (err) {
        console.error("Failed to generate overall feedback:", err);
      } finally {
        setOverallLoading(false);
      }
    };

    fetchOverallFeedback();
  }, [attempt?.id]);

  const handleExplainQuestion = async (qId: number) => {
    setExplainingMap((prev) => ({ ...prev, [qId]: true }));

    // Pre-clear the note to let user know it's loading/streaming
    setAttempt((prevAttempt) => {
      if (!prevAttempt) return null;
      const currentFeedback = prevAttempt.feedback || {};
      const updatedFeedback = {
        ...currentFeedback,
        feedbackDetails: (currentFeedback.feedbackDetails || []).map((detail: any) => {
          if (Number(detail.id) === qId) {
            return { ...detail, note: "" };
          }
          return detail;
        })
      };
      return {
        ...prevAttempt,
        feedback: updatedFeedback as any
      };
    });

    try {
      const response = await fetch(`/api/exams/attempts/${attemptId}/explain-question/${qId}/stream`);

      if (!response.body) {
        throw new Error("No response body");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumExplanation = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        // Process potential SSE lines
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.trim().startsWith("data: ")) {
            try {
              const dataText = line.trim().slice(6);
              const parsed = JSON.parse(dataText);
              if (parsed.error) {
                throw new Error(parsed.error);
              }
              if (parsed.token) {
                accumExplanation += parsed.token;
                
                // Update state in real-time
                setAttempt((prevAttempt) => {
                  if (!prevAttempt) return null;
                  const currentFeedback = prevAttempt.feedback || {};
                  const questionExplanations = currentFeedback.questionExplanations || {};
                  const updatedFeedback = {
                    ...currentFeedback,
                    questionExplanations: {
                      ...questionExplanations,
                      [qId]: accumExplanation
                    },
                    feedbackDetails: (currentFeedback.feedbackDetails || []).map((detail: any) => {
                      if (Number(detail.id) === qId) {
                        return { ...detail, note: accumExplanation };
                      }
                      return detail;
                    })
                  };

                  return {
                    ...prevAttempt,
                    feedback: updatedFeedback as any
                  };
                });
              }
              if (parsed.done) {
                break;
              }
            } catch (e) {
              // JSON parse error on incomplete chunks
            }
          }
        }
      }
    } catch (err) {
      console.error("Failed to stream explanation, falling back to POST:", err);
      // Fallback: call normal POST endpoint
      try {
        const { data } = await api.post(`/exams/attempts/${attemptId}/explain-question/${qId}`);
        const note = data.note;

        setAttempt((prevAttempt) => {
          if (!prevAttempt) return null;
          const currentFeedback = prevAttempt.feedback || {};
          const questionExplanations = currentFeedback.questionExplanations || {};
          const updatedFeedback = {
            ...currentFeedback,
            questionExplanations: {
              ...questionExplanations,
              [qId]: note
            },
            feedbackDetails: (currentFeedback.feedbackDetails || []).map((detail: any) => {
              if (Number(detail.id) === qId) {
                return { ...detail, note };
              }
              return detail;
            })
          };

          return {
            ...prevAttempt,
            feedback: updatedFeedback as any
          };
        });
      } catch (fallbackErr) {
        console.error("Fallback failed:", fallbackErr);
      }
    } finally {
      setExplainingMap((prev) => ({ ...prev, [qId]: false }));
    }
  };

  if (loading) {
    return (
      <div className="panel max-w-xl mx-auto p-12 text-center text-sm text-ink/50 font-bold border-white/50 bg-white/40">
        Đang tải kết quả bài thi từ Ollama...
      </div>
    );
  }

  if (!attempt || !attempt.exam) {
    return (
      <div className="panel max-w-lg mx-auto p-8 text-center text-sm font-bold text-coral border-white/50 bg-white/40">
        Không tìm thấy kết quả làm bài thi này.
      </div>
    );
  }

  const { score, timeSpent, answers, feedback, exam, createdAt } = attempt;
  const questions = exam.questions;

  // Find feedback detail for a question
  const getQuestionFeedback = (qId: number) => {
    return feedback?.feedbackDetails?.find((f) => f.id === qId);
  };

  const scoreColor = 
    score >= 80 
      ? "text-emerald-600 border-emerald-500/20 bg-emerald-500/10" 
      : score >= 50 
      ? "text-amber-600 border-amber-500/20 bg-amber-500/10" 
      : "text-rose-600 border-rose-500/20 bg-rose-500/10";

  return (
    <>
      <div className="mb-6">
        <Link
          to="/exams"
          className="flex items-center gap-2 text-sm font-black text-ink/50 hover:text-ink transition duration-300"
        >
          <ArrowLeft size={16} /> Quay lại danh sách đề thi
        </Link>
      </div>

      <PageHeader eyebrow="AI Grader Report" title={`Kết quả: ${exam.title}`} />

      {error && (
        <div className="mb-6 rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm font-bold text-coral">
          {error}
        </div>
      )}

      {/* Summary Score Card */}
      <section className="panel mb-8 p-6 grid gap-6 md:grid-cols-3 bg-gradient-to-tr from-white/80 to-white/40 border-white/60 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 rounded-full bg-indigo-500/5 blur-2xl pointer-events-none" />
        
        <div className="flex flex-col items-center justify-center p-4 border-r border-white/40 md:border-r-2 md:border-dashed">
          <span className="text-[10px] font-black uppercase tracking-widest text-ink/40 mb-2">Điểm Số</span>
          <div className={`text-4xl font-black px-5 py-2.5 rounded-2xl border shadow-sm ${scoreColor}`}>
            {score}/100
          </div>
          <span className="text-xs font-bold text-ink/50 mt-3">
            {score >= 80 ? "🏆 Xuất Sắc" : score >= 65 ? "🌟 Khá" : score >= 50 ? "👍 Đạt" : "📚 Cần Cố Gắng"}
          </span>
        </div>

        <div className="flex flex-col items-center justify-center p-4 border-r border-white/40 md:border-r-2 md:border-dashed">
          <span className="text-[10px] font-black uppercase tracking-widest text-ink/40 mb-2">Thời Gian Làm Bài</span>
          <div className="text-3xl font-black text-ink/80 flex items-center gap-1.5 mt-1">
            <Clock size={24} className="text-indigo-500" />
            {Math.floor(timeSpent / 60)}p {timeSpent % 60}s
          </div>
          <span className="text-xs font-bold text-ink/50 mt-3">
            Hạn giờ gốc: {Math.round(exam.timeLimit / 60)} phút
          </span>
        </div>

        <div className="flex flex-col items-center justify-center p-4">
          <span className="text-[10px] font-black uppercase tracking-widest text-ink/40 mb-2">Ngày Thực Hiện</span>
          <div className="text-xl font-black text-ink/75 mt-2">
            {new Date(createdAt).toLocaleDateString("vi-VN", {
              day: "numeric",
              month: "long",
              year: "numeric"
            })}
          </div>
          <span className="text-xs font-bold text-ink/40 mt-2">
            Lúc: {new Date(createdAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] items-start pb-12">
        {/* Left column: AI feedback evaluations */}
        <div className="space-y-6">
          <h3 className="text-sm font-black text-ink/50 uppercase tracking-wider">Đánh giá năng lực của AI</h3>
          
          <div className="panel p-6 shadow-md border-white/50 bg-white/50 space-y-5">
            {overallLoading || !feedback?.overallGenerated ? (
              <div className="space-y-6 py-4 animate-pulse">
                <div className="space-y-2">
                  <div className="h-4 bg-ink/10 rounded w-1/3"></div>
                  <div className="h-16 bg-white/50 rounded-2xl border border-white/40"></div>
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-ink/10 rounded w-1/3"></div>
                  <div className="h-16 bg-white/50 rounded-2xl border border-white/40"></div>
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-ink/10 rounded w-1/3"></div>
                  <div className="h-16 bg-white/50 rounded-2xl border border-white/40"></div>
                </div>
                <p className="text-xs text-ink/40 text-center font-bold">Ollama đang phân tích tổng quan bài làm...</p>
              </div>
            ) : (
              <>
                <div>
                  <span className="text-xs font-black text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full uppercase tracking-wider">
                    💪 Điểm Mạnh (Strengths)
                  </span>
                  <p className="mt-3 text-sm font-bold text-ink/75 leading-relaxed bg-white/40 p-4 border border-white/40 rounded-2xl">
                    {feedback?.strengths || "AI đánh giá điểm làm tốt của bạn."}
                  </p>
                </div>

                <div>
                  <span className="text-xs font-black text-rose-600 bg-rose-500/10 border border-rose-500/20 px-3 py-1 rounded-full uppercase tracking-wider">
                    ⚠️ Cần Cải Thiện (Weaknesses)
                  </span>
                  <p className="mt-3 text-sm font-bold text-ink/75 leading-relaxed bg-white/40 p-4 border border-white/40 rounded-2xl">
                    {feedback?.weaknesses || "AI chỉ ra các lỗi thường gặp của bạn."}
                  </p>
                </div>

                <div>
                  <span className="text-xs font-black text-indigo-600 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full uppercase tracking-wider">
                    💡 Lời Khuyên Ôn Tập (Improvement Tips)
                  </span>
                  <p className="mt-3 text-sm font-bold text-ink/75 leading-relaxed bg-white/40 p-4 border border-white/40 rounded-2xl">
                    {feedback?.improvementTips || "AI đưa ra lời khuyên ôn tập giúp cải thiện điểm số."}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right column: detailed question-by-question breakdown */}
        <div className="space-y-6">
          <h3 className="text-sm font-black text-ink/50 uppercase tracking-wider">Chi tiết sửa lỗi từng câu</h3>
          
          <div className="space-y-4">
            {questions.map((q, idx) => {
              const uAns = answers[String(q.id)] || "(Chưa trả lời)";
              const qFeedback = getQuestionFeedback(q.id);
              const isCorrect = qFeedback ? qFeedback.correct : false;

              return (
                <div
                  key={q.id}
                  className={`panel p-5 shadow-sm border transition duration-300 ${
                    isCorrect 
                      ? "bg-emerald-500/5 border-emerald-500/20 hover:shadow-emerald-500/5" 
                      : "bg-rose-500/5 border-rose-500/20 hover:shadow-rose-500/5"
                  }`}
                >
                  {/* Title & Status */}
                  <div className="flex items-center justify-between border-b border-white/30 pb-3 mb-4">
                    <span className="text-xs font-black text-ink/50">
                      Câu {idx + 1} ({q.type === "multiple_choice" ? "Trắc nghiệm" : q.type === "fill_blank" ? "Điền khuyết" : "Tự luận"})
                    </span>
                    <div className="flex items-center gap-1">
                      {isCorrect ? (
                        <span className="flex items-center gap-1 text-xs font-black text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                          <CheckCircle size={14} /> Đúng
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs font-black text-rose-600 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-full">
                          <XCircle size={14} /> Sai
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Question text */}
                  <p className="text-base font-bold text-ink/80 mb-4 font-sans leading-relaxed">
                    {q.question}
                  </p>

                  {/* Answers row */}
                  <div className="grid gap-3 sm:grid-cols-2 text-xs font-bold mb-4">
                    <div className="p-3 rounded-xl border border-white/40 bg-white/40">
                      <span className="text-ink/40 block text-[9px] uppercase tracking-wider mb-1">Bài làm của bạn</span>
                      <span className={isCorrect ? "text-emerald-700" : "text-rose-700"}>{uAns}</span>
                    </div>
                    
                    <div className="p-3 rounded-xl border border-white/40 bg-white/40">
                      <span className="text-ink/40 block text-[9px] uppercase tracking-wider mb-1">Đáp án mẫu chuẩn</span>
                      <span className="text-indigo-700">{q.correctAnswer}</span>
                    </div>
                  </div>

                  {/* AI Note on this question / On-demand explanation */}
                  {qFeedback?.note ? (
                    <div className="p-3.5 rounded-xl border border-indigo-500/10 bg-indigo-500/5 text-xs text-ink/75 leading-relaxed font-semibold mb-3">
                      💬 <span className="font-extrabold text-indigo-700">AI Nhận xét:</span> {qFeedback.note}
                    </div>
                  ) : explainingMap[q.id] ? (
                    <div className="p-3.5 rounded-xl border border-dashed border-indigo-300 bg-indigo-500/5 text-xs text-indigo-700 font-bold mb-3 animate-pulse text-center">
                      🤖 AI đang phân tích lỗi sai và chuẩn bị giải thích...
                    </div>
                  ) : (
                    <div className="mb-3">
                      <button
                        onClick={() => handleExplainQuestion(q.id)}
                        className="btn-soft text-xs py-2 px-4 shadow-sm min-h-0 text-indigo-600 border-indigo-500/20 hover:bg-indigo-500/10 active:scale-95 transition-all duration-300"
                      >
                        💡 Xem giải thích chi tiết từ AI
                      </button>
                    </div>
                  )}

                  {/* Standard Explanation */}
                  {q.explanation && (
                    <div className="p-3.5 rounded-xl border border-white/50 bg-white/40 text-xs text-ink/60 leading-relaxed">
                      💡 <span className="font-extrabold text-ink/50">Giải thích:</span> {q.explanation}
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
