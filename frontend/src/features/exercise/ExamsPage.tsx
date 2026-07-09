import { useEffect, useState, ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FileText, Plus, Upload, Play, Clock, Award, History, ArrowRight, BookOpen, AlertCircle, FileJson } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { api, getErrorMessage } from "../../services/api";

interface Exam {
  id: number;
  title: string;
  timeLimit: number; // in seconds
  questions: any[];
  createdAt: string;
}

interface ExamAttempt {
  id: number;
  examId: number;
  score: number;
  timeSpent: number;
  createdAt: string;
  exam?: Exam;
}

export function ExamsPage() {
  const navigate = useNavigate();
  const [exams, setExams] = useState<Exam[]>([]);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  
  // Import Form State
  const [title, setTitle] = useState("");
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(15);
  const [rawText, setRawText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  
  const [loadingExams, setLoadingExams] = useState(true);
  const [loadingAttempts, setLoadingAttempts] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadExams = async () => {
    setLoadingExams(true);
    try {
      const { data } = await api.get("/exams");
      setExams(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoadingExams(false);
    }
  };

  const loadAttempts = async () => {
    setLoadingAttempts(true);
    try {
      const { data } = await api.get("/exams/attempts");
      setAttempts(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoadingAttempts(false);
    }
  };

  useEffect(() => {
    loadExams();
    loadAttempts();
  }, []);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    
    if (!rawText.trim() && !file) {
      setError("Vui lòng nhập văn bản tiếng Anh hoặc chọn file tài liệu (.docx, .json, .txt).");
      return;
    }

    setSubmitting(true);
    
    try {
      let fileData = "";
      let fileType = "";

      if (file) {
        // Read file as Base64
        fileData = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => {
            const result = reader.result as string;
            // Extract pure base64 string from data URL
            const base64Data = result.split(",")[1];
            resolve(base64Data);
          };
          reader.onerror = (error) => reject(error);
        });

        const extension = file.name.split(".").pop()?.toLowerCase();
        if (extension === "docx") fileType = "docx";
        else if (extension === "json") fileType = "json";
        else fileType = "txt";
      }

      const payload = {
        title: title.trim() || undefined,
        timeLimit: timeLimitMinutes * 60,
        text: rawText.trim() || undefined,
        fileData: fileData || undefined,
        fileType: fileType || undefined
      };

      const { data } = await api.post("/exams/import", payload);
      setSuccess(`Tạo đề thi thành công: "${data.data.title}"`);
      setTitle("");
      setRawText("");
      setFile(null);
      
      // Reset file input
      const fileInput = document.getElementById("file-upload") as HTMLInputElement;
      if (fileInput) fileInput.value = "";

      loadExams();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader eyebrow="Practice Section" title="Luyện đề thi tiếng Anh" />

      {error && (
        <div className="mb-6 rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm font-bold text-coral flex items-center gap-2">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-bold text-emerald-600">
          {success}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] items-start">
        {/* Left Side: Create / Import exam & List available exams */}
        <div className="space-y-8">
          
          {/* AI Exam Creator */}
          <section className="panel p-6 shadow-md border-white/50 bg-white/50 relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 rounded-full bg-indigo-500/5 blur-xl pointer-events-none" />
            <h2 className="section-title mb-4 flex items-center gap-2">
              <Plus size={18} className="text-indigo-600" /> Tạo đề thi mới bằng AI (Ollama)
            </h2>
            <form onSubmit={handleImport} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-ink/40 uppercase tracking-widest mb-1.5">Tên đề thi (Tùy chọn)</label>
                <input
                  type="text"
                  className="input bg-white/80"
                  placeholder="Ví dụ: Đề thi thử học kỳ, Luyện đọc hiểu IELTS..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-black text-ink/40 uppercase tracking-widest mb-1.5">Thời gian làm bài (Phút)</label>
                  <input
                    type="number"
                    min="1"
                    max="180"
                    className="input bg-white/80"
                    value={timeLimitMinutes}
                    onChange={(e) => setTimeLimitMinutes(Number(e.target.value))}
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-ink/40 uppercase tracking-widest mb-1.5">Chọn file tài liệu (.docx, .json, .txt)</label>
                  <label className="flex items-center gap-2 px-4 py-2.5 rounded-2xl border-2 border-dashed border-white/60 bg-white/40 hover:bg-white/70 text-sm font-bold text-ink/70 cursor-pointer shadow-inner transition-all duration-300">
                    <Upload size={16} className="text-indigo-500" />
                    <span className="truncate">{file ? file.name : "Tải lên tài liệu..."}</span>
                    <input
                      id="file-upload"
                      type="file"
                      accept=".docx,.json,.txt"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-ink/40 uppercase tracking-widest mb-1.5">Hoặc dán nội dung bài tập / Đoạn văn học tập</label>
                <textarea
                  className="input bg-white/80"
                  rows={4}
                  placeholder="Dán đoạn văn tiếng Anh, danh sách câu hỏi thô hoặc bài đọc vào đây để AI phân tích và dựng đề thi trắc nghiệm, tự luận..."
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full py-3 flex items-center justify-center gap-2 shadow-sm font-black text-sm active:scale-[0.98] transition-all duration-300 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                    Đang xử lý & dựng đề thi bằng Ollama...
                  </>
                ) : (
                  <>
                    <FileText size={18} />
                    Tạo đề thi thông minh
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Available Exams */}
          <section className="space-y-4">
            <h3 className="text-sm font-black text-ink/50 uppercase tracking-wider">Danh sách đề thi hiện có</h3>
            
            {loadingExams ? (
              <div className="panel p-6 text-sm text-ink/50 font-bold">Đang tải danh sách đề thi...</div>
            ) : exams.length === 0 ? (
              <div className="panel p-10 text-center text-sm font-bold text-ink/40 border-dashed">
                Chưa có đề thi nào. Hãy dùng công cụ AI ở trên để tạo đề thi đầu tiên!
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {exams.map((exam) => (
                  <article
                    key={exam.id}
                    className="panel p-5 bg-white/50 backdrop-blur-md border border-white/50 flex flex-col justify-between hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group"
                  >
                    <div>
                      <h4 className="font-extrabold text-base text-ink/80 group-hover:text-indigo-600 transition-colors line-clamp-2">
                        {exam.title}
                      </h4>
                      <div className="flex gap-4 mt-3 text-xs font-bold text-ink/50">
                        <span className="flex items-center gap-1">
                          <Clock size={14} className="text-indigo-500" />
                          {Math.round(exam.timeLimit / 60)} phút
                        </span>
                        <span className="flex items-center gap-1">
                          <BookOpen size={14} className="text-emerald-500" />
                          {exam.questions?.length ?? 0} câu hỏi
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => navigate(`/exams/${exam.id}`)}
                      className="btn-primary mt-5 py-2 px-4 text-xs font-black flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Play size={12} className="fill-current" /> Bắt đầu thi
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>

        </div>

        {/* Right Side: Exam attempts history */}
        <div>
          <section className="panel p-6 shadow-md border-white/50 bg-white/50 h-fit">
            <h2 className="section-title mb-4 flex items-center gap-2">
              <History size={18} className="text-emerald-600" /> Lịch sử luyện đề
            </h2>

            {loadingAttempts ? (
              <div className="text-sm font-bold text-ink/50 p-4">Đang tải lịch sử...</div>
            ) : attempts.length === 0 ? (
              <div className="text-center p-8 text-sm font-bold text-ink/40 border-dashed border-2 rounded-2xl border-white/40">
                Bạn chưa thực hiện bài thi nào. Kết quả làm bài sẽ xuất hiện tại đây!
              </div>
            ) : (
              <div className="space-y-4">
                {attempts.map((attempt) => (
                  <div
                    key={attempt.id}
                    className="p-4 rounded-2xl border border-white/40 bg-white/40 hover:bg-white/70 transition duration-300 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1">
                      <h4 className="font-extrabold text-sm text-ink/80 truncate">
                        {attempt.exam?.title || "Đề thi tự tạo"}
                      </h4>
                      <p className="text-[10px] font-bold text-ink/40 mt-1">
                        Ngày làm: {new Date(attempt.createdAt).toLocaleDateString("vi-VN", {
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </p>
                      <div className="flex gap-3 text-[10px] font-bold text-ink/50 mt-1.5">
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {Math.floor(attempt.timeSpent / 60)}m {attempt.timeSpent % 60}s
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end shrink-0 gap-2">
                      <span className={`text-xl font-black px-2.5 py-1 rounded-xl shadow-sm border ${
                        attempt.score >= 80
                          ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                          : attempt.score >= 50
                          ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                          : "bg-rose-500/10 text-rose-600 border-rose-500/20"
                      }`}>
                        {attempt.score}/100
                      </span>
                      
                      <Link
                        to={`/exams/attempts/${attempt.id}`}
                        className="text-[10px] font-black text-indigo-500 hover:text-indigo-700 flex items-center gap-0.5"
                      >
                        Xem đánh giá <ArrowRight size={10} />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
