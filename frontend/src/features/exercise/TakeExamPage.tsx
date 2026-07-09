import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Clock, AlertTriangle, CheckCircle, ArrowLeft, ArrowRight, Save } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { api, getErrorMessage } from "../../services/api";
import { useAuthStore } from "../../store/authStore";

interface Question {
  id: number;
  type: "multiple_choice" | "fill_blank" | "essay";
  question: string;
  options?: string[];
  correctAnswer: string;
}

interface Exam {
  id: number;
  title: string;
  timeLimit: number;
  questions: Question[];
}

export function TakeExamPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const examId = Number(id);

  const [exam, setExam] = useState<Exam | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [timeSpent, setTimeSpent] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const timerRef = useRef<any>(null);
  const initialTimeLimit = useRef<number>(0);

  useEffect(() => {
    const loadExam = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/exams/${examId}`);
        setExam(data.data);
        setTimeLeft(data.data.timeLimit);
        initialTimeLimit.current = data.data.timeLimit;
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    if (Number.isFinite(examId)) {
      loadExam();
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [examId]);

  // Start countdown timer
  useEffect(() => {
    if (loading || !exam) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          // Auto submit when time runs out
          handleAutoSubmit();
          return 0;
        }
        setTimeSpent((spent) => spent + 1);
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [loading, exam]);

  const handleAnswerChange = (qId: number, value: string) => {
    setAnswers((prev) => ({
      ...prev,
      [String(qId)]: value
    }));
  };

  const handleAutoSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const { data } = await api.post<{ data: any; user?: any }>(`/exams/${examId}/submit`, {
        answers,
        timeSpent: initialTimeLimit.current
      });
      if (data.user) {
        useAuthStore.setState({ user: data.user });
        localStorage.setItem("lingualoop_user", JSON.stringify(data.user));
      }
      navigate(`/exams/attempts/${data.data.id}`);
    } catch (err) {
      setError("Hết thời gian làm bài, nhưng có lỗi xảy ra khi nộp bài: " + getErrorMessage(err));
      setSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    if (!exam) return;
    
    // Check if there are unanswered questions
    const unansweredCount = exam.questions.filter((q) => !answers[String(q.id)]?.trim()).length;
    if (unansweredCount > 0) {
      if (!confirm(`Bạn còn ${unansweredCount} câu hỏi chưa trả lời. Bạn vẫn muốn nộp bài?`)) {
        return;
      }
    } else {
      if (!confirm("Bạn chắc chắn muốn nộp bài làm này chứ?")) {
        return;
      }
    }

    if (timerRef.current) clearInterval(timerRef.current);
    setSubmitting(true);
    setError("");

    try {
      const { data } = await api.post<{ data: any; user?: any }>(`/exams/${examId}/submit`, {
        answers,
        timeSpent
      });
      if (data.user) {
        useAuthStore.setState({ user: data.user });
        localStorage.setItem("lingualoop_user", JSON.stringify(data.user));
      }
      navigate(`/exams/attempts/${data.data.id}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="panel max-w-xl mx-auto p-12 text-center text-sm text-ink/50 font-bold border-white/50 bg-white/40">
        Đang chuẩn bị đề thi... Vui lòng đợi trong giây lát.
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="panel max-w-lg mx-auto p-8 text-center text-sm font-bold text-coral border-white/50 bg-white/40">
        Không tìm thấy đề thi hoặc có lỗi xảy ra.
      </div>
    );
  }

  const isLowTime = timeLeft < 60; // Less than 1 minute

  return (
    <>
      {submitting && (
        <div className="fixed inset-0 bg-ink/30 backdrop-blur-md z-50 flex flex-col items-center justify-center text-white">
          <div className="panel p-8 max-w-md bg-white text-ink text-center space-y-4 shadow-2xl rounded-3xl border border-white/60">
            <span className="flex h-16 w-16 mx-auto items-center justify-center rounded-full bg-indigo-500/10 text-indigo-600 animate-pulse">
              <Clock size={32} />
            </span>
            <h3 className="text-xl font-black text-ink/80">Đang nộp bài thi...</h3>
            <p className="text-sm font-bold text-ink/50 leading-relaxed">
              Hệ thống đang lưu bài làm và tính toán điểm số của bạn. Bạn sẽ được chuyển hướng tới trang báo cáo kết quả ngay lập tức.
            </p>
          </div>
        </div>
      )}

      {/* Floating Exam Info Bar */}
      <div className="sticky top-4 z-30 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/60 bg-white/70 backdrop-blur-md px-6 py-4 shadow-md mb-8">
        <div>
          <h2 className="text-lg font-black text-ink/80 tracking-tight leading-tight">{exam.title}</h2>
          <p className="text-xs font-bold text-ink/40 mt-1">Tổng số: {exam.questions.length} câu hỏi</p>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Timer block */}
          <div className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 shadow-sm font-black transition-all duration-300 ${
            isLowTime 
              ? "bg-rose-500/10 text-rose-600 border-rose-500/30 animate-pulse scale-105" 
              : "bg-white text-ink/80 border-white/50"
          }`}>
            <Clock size={16} className={isLowTime ? "text-rose-500" : "text-indigo-500"} />
            <span className="font-mono text-lg tracking-wider">{formatTime(timeLeft)}</span>
          </div>

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="btn-primary py-2.5 px-6 shadow-md text-sm font-black active:scale-95 flex items-center gap-1.5"
          >
            <Save size={16} /> Nộp bài
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm font-bold text-coral">
          {error}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[280px_1fr] items-start pb-12">
        
        {/* Navigation Sidebar (Show all questions) */}
        <aside className="panel p-5 bg-white/50 backdrop-blur-md border border-white/50 sticky top-28 hidden lg:block rounded-3xl">
          <h4 className="text-[10px] font-black uppercase tracking-wider text-ink/40 mb-3.5 border-b border-white/30 pb-2">Danh sách câu hỏi</h4>
          <div className="grid grid-cols-4 gap-2">
            {exam.questions.map((q, idx) => {
              const answered = !!answers[String(q.id)]?.trim();
              return (
                <a
                  key={q.id}
                  href={`#question-card-${q.id}`}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl text-xs font-black transition-all duration-300 border ${
                    answered
                      ? "bg-indigo-500/10 text-indigo-700 border-indigo-500/20 scale-[1.03]"
                      : "bg-white text-ink/50 border-white/60 hover:bg-white/80"
                  }`}
                >
                  {idx + 1}
                </a>
              );
            })}
          </div>
        </aside>

        {/* Main Questions Area */}
        <div className="space-y-6">
          {exam.questions.map((q, idx) => {
            return (
              <article
                key={q.id}
                id={`question-card-${q.id}`}
                className="panel p-6 shadow-md border-white/50 bg-white/50 hover:shadow-lg transition-all duration-300 relative group scrolling-margin"
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/30 pb-3.5 mb-5">
                  <span className="text-xs font-black text-indigo-600 bg-indigo-500/10 border border-indigo-500/15 px-3 py-1 rounded-full uppercase tracking-wider">
                    Câu {idx + 1}
                  </span>
                  <span className="text-[10px] font-black text-ink/30 uppercase tracking-widest">
                    {q.type === "multiple_choice" ? "Trắc nghiệm" : q.type === "fill_blank" ? "Điền vào chỗ trống" : "Tự luận ngắn"}
                  </span>
                </div>

                {/* Multiple choice rendering */}
                {q.type === "multiple_choice" && (
                  <div className="space-y-5">
                    <p className="text-lg font-bold text-ink leading-relaxed px-1">{q.question}</p>
                    
                    <div className="grid gap-3 max-w-2xl">
                      {q.options?.map((option) => {
                        const selected = answers[String(q.id)] === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => handleAnswerChange(q.id, option)}
                            className={`btn justify-start text-left px-5 py-4 rounded-2xl text-sm font-bold border-2 transition-all duration-300 active:scale-[0.99] ${
                              selected
                                ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white border-transparent shadow-md shadow-indigo-500/20"
                                : "border-white/80 bg-white/60 hover:bg-white/95 text-ink/80 shadow-sm"
                            }`}
                          >
                            <span className={`inline-flex items-center justify-center h-6 w-6 rounded-lg text-xs font-black mr-3 shrink-0 ${
                              selected ? "bg-white text-indigo-600 shadow-sm" : "bg-ink/5 text-ink/40"
                            }`}>
                              {option.slice(0, 1).match(/[A-D]/) ? option.slice(0, 1) : option.slice(0, 1).toUpperCase()}
                            </span>
                            <span className="truncate">{option}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Fill Blank rendering */}
                {q.type === "fill_blank" && (
                  <div className="space-y-5">
                    <p className="text-lg font-bold text-ink leading-relaxed px-1">
                      {q.question}
                    </p>
                    
                    <div className="max-w-md">
                      <label className="block text-[10px] font-black text-ink/40 uppercase tracking-widest mb-1.5">Đáp án điền từ</label>
                      <input
                        type="text"
                        className="input text-center font-bold bg-white/80"
                        placeholder="Nhập từ còn thiếu..."
                        value={answers[String(q.id)] || ""}
                        onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {/* Essay/Short Answer rendering */}
                {q.type === "essay" && (
                  <div className="space-y-5">
                    <p className="text-lg font-bold text-ink leading-relaxed px-1">{q.question}</p>
                    
                    <div>
                      <label className="block text-[10px] font-black text-ink/40 uppercase tracking-widest mb-1.5">Câu trả lời tự luận</label>
                      <textarea
                        className="input bg-white/80"
                        rows={3}
                        placeholder="Nhập câu trả lời của bạn bằng tiếng Anh..."
                        value={answers[String(q.id)] || ""}
                        onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                      />
                    </div>
                  </div>
                )}

              </article>
            );
          })}
        </div>

      </div>
    </>
  );
}
