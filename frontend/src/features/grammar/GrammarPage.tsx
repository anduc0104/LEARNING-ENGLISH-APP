import { FormEvent, useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Check,
  FileText,
  Info,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  X
} from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { api, getErrorMessage } from "../../services/api";
import type { ApiList, ApiItem, Deck, LearningCard } from "../../types";

type Tab = "compose" | "library";

interface AISynthesizeResult {
  topic: string;
  formula: string;
  explanation: string;
  usageNote: string;
  examples: string[];
}

export function GrammarPage() {
  const [activeTab, setActiveTab] = useState<Tab>("compose");
  const [decks, setDecks] = useState<Deck[]>([]);
  const [selectedDeckId, setSelectedDeckId] = useState<number | "">("");
  const [grammarCards, setGrammarCards] = useState<LearningCard[]>([]);
  const [isLoadingCards, setIsLoadingCards] = useState(false);

  // Connection status with local Ollama
  const [connectionStatus, setConnectionStatus] = useState<"checking" | "connected" | "error">("checking");
  const [connectionError, setConnectionError] = useState("");

  // Input states for composition
  const [rawTopic, setRawTopic] = useState("");
  const [rawFormula, setRawFormula] = useState("");
  const [rawExplanation, setRawExplanation] = useState("");
  const [rawExamples, setRawExamples] = useState("");
  const [rawUsageNote, setRawUsageNote] = useState("");

  // AI Output / Edit states
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AISynthesizeResult | null>(null);
  const [editTopic, setEditTopic] = useState("");
  const [editFormula, setEditFormula] = useState("");
  const [editExplanation, setEditExplanation] = useState("");
  const [editUsageNote, setEditUsageNote] = useState("");
  const [editExamplesText, setEditExamplesText] = useState("");

  // Save State
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState("");

  // Detail Modal State
  const [selectedCard, setSelectedCard] = useState<LearningCard | null>(null);

  // Initial Load
  useEffect(() => {
    // Check AI connection status
    api
      .get<{ status: string; model: string; error?: string }>("/ai/status")
      .then(({ data }) => {
        if (data.status === "connected") {
          setConnectionStatus("connected");
        } else {
          setConnectionStatus("error");
          setConnectionError(data.error || "Không thể kết nối tới máy chủ Ollama.");
        }
      })
      .catch((err) => {
        setConnectionStatus("error");
        setConnectionError(getErrorMessage(err));
      });

    // Load Decks
    api
      .get<ApiList<Deck>>("/decks")
      .then(({ data }) => {
        setDecks(data.data);
        if (data.data.length > 0) {
          setSelectedDeckId(data.data[0].id);
        }
      })
      .catch((err) => console.error("Lỗi khi tải bộ từ vựng:", err));

    // Load Grammar Cards
    loadGrammarCards();
  }, []);

  const loadGrammarCards = async () => {
    setIsLoadingCards(true);
    try {
      const { data } = await api.get<ApiList<LearningCard>>("/cards?cardType=grammar");
      setGrammarCards(data.data);
    } catch (err) {
      console.error("Lỗi khi tải danh sách ngữ pháp:", err);
    } finally {
      setIsLoadingCards(false);
    }
  };

  // Trigger AI to synthesize raw fields
  const handleAiSynthesize = async (e: FormEvent) => {
    e.preventDefault();
    if (!rawTopic.trim() || isAiLoading) return;

    setIsAiLoading(true);
    setError("");
    setAiResult(null);

    try {
      const { data } = await api.post<{ data: AISynthesizeResult }>("/ai/synthesize-grammar", {
        topic: rawTopic.trim(),
        formula: rawFormula.trim() || undefined,
        explanation: rawExplanation.trim() || undefined,
        examples: rawExamples.trim() || undefined,
        usageNote: rawUsageNote.trim() || undefined
      });

      const result = data.data;
      setAiResult(result);
      setEditTopic(result.topic);
      setEditFormula(result.formula);
      setEditExplanation(result.explanation);
      setEditUsageNote(result.usageNote);
      setEditExamplesText(result.examples.join("\n"));
    } catch (err) {
      setError(`Lỗi AI: ${getErrorMessage(err)}. Vui lòng kiểm tra Docker Ollama.`);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Save finalized grammar card to Deck
  const handleSaveCard = async () => {
    if (!selectedDeckId || isSaving) return;
    setIsSaving(true);
    setError("");

    try {
      await api.post<ApiItem<LearningCard>>("/cards", {
        deckId: Number(selectedDeckId),
        cardType: "grammar",
        frontContent: {
          topic: editTopic.trim(),
          formula: editFormula.trim(),
          explanation: editExplanation.trim()
        },
        backContent: {
          usageNote: editUsageNote.trim(),
          examples: editExamplesText ? editExamplesText.split("\n").filter(Boolean) : []
        },
        difficulty: 0,
        audioUrl: "",
        imageUrl: ""
      });

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);

      // Reset composition fields
      setRawTopic("");
      setRawFormula("");
      setRawExplanation("");
      setRawExamples("");
      setRawUsageNote("");
      setAiResult(null);

      // Refresh list
      loadGrammarCards();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  // Delete grammar card
  const handleDeleteCard = async (cardId: number, title: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa bài học ngữ pháp "${title}" này không?`)) return;
    try {
      await api.delete(`/cards/${cardId}`);
      loadGrammarCards();
      if (selectedCard?.id === cardId) {
        setSelectedCard(null);
      }
    } catch (err) {
      alert(`Lỗi khi xóa thẻ: ${getErrorMessage(err)}`);
    }
  };

  return (
    <div className="flex flex-col space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-plum">Học liệu thông minh</span>
          <h1 className="text-2xl font-black tracking-tight text-ink flex items-center gap-2.5">
            <FileText className="text-plum" size={24} /> Quản Lý Ngữ Pháp & Tối Ưu AI
          </h1>
        </div>

        {/* Ollama Connection Indicator */}
        <div className="flex items-center gap-2 text-xs">
          {connectionStatus === "checking" && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/40 border border-white/50 px-3 py-1.5 text-ink/50 font-bold">
              <Loader2 className="animate-spin" size={12} /> Đang kết nối Ollama...
            </span>
          )}
          {connectionStatus === "connected" && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 text-emerald-600 font-extrabold shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> Ollama Sẵn sàng
            </span>
          )}
          {connectionStatus === "error" && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 text-rose-600 font-extrabold shadow-sm">
              <AlertCircle size={12} /> Ollama Chưa kết nối
            </span>
          )}
        </div>
      </div>

      {/* Ollama Error Warning */}
      {connectionStatus === "error" && (
        <div className="rounded-2xl border border-rose-500/15 bg-rose-500/5 p-4.5 text-sm text-rose-700/95 leading-relaxed shadow-sm">
          <p className="font-black mb-1 flex items-center gap-1"><AlertCircle size={16} /> Cảnh báo kết nối AI:</p>
          <p className="font-bold">{connectionError}</p>
          <p className="mt-2 text-xs text-ink/50 leading-relaxed font-bold">
            * Hệ thống không thể kết nối tới local Ollama. Bạn vẫn có thể soạn bài học ngữ pháp thủ công, nhưng tính năng tối ưu hóa/sửa câu từ bằng AI sẽ tạm ngưng hoạt động.
          </p>
        </div>
      )}

      {/* Tab Switcher */}
      <div className="flex border border-white/60 bg-white/30 backdrop-blur-md rounded-[1.5rem] p-1 shadow-sm">
        <button
          onClick={() => setActiveTab("compose")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-black rounded-2xl transition-all duration-300 ${
            activeTab === "compose"
              ? "bg-gradient-to-r from-plum to-[#806ae6] text-white shadow-md shadow-plum/20 scale-[1.01]"
              : "text-ink/60 hover:bg-white/40 hover:text-ink"
          }`}
        >
          <Sparkles size={16} /> Biên soạn tối ưu AI
        </button>
        <button
          onClick={() => setActiveTab("library")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-black rounded-2xl transition-all duration-300 ${
            activeTab === "library"
              ? "bg-gradient-to-r from-plum to-[#806ae6] text-white shadow-md shadow-plum/20 scale-[1.01]"
              : "text-ink/60 hover:bg-white/40 hover:text-ink"
          }`}
        >
          <BookOpen size={16} /> Thư viện ngữ pháp ({grammarCards.length})
        </button>
      </div>

      {/* Main Tab Content */}
      <div className="min-h-[500px]">
        {error && (
          <div className="mb-5 rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm font-bold text-coral flex items-center gap-2 shadow-sm">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* TAB 1: COMPOSE */}
        {activeTab === "compose" && (
          <div className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
            {/* Input Form Column */}
            <section className="space-y-4">
              <div className="panel p-6 shadow-md border-white/50 bg-white/50 space-y-4">
                <h2 className="section-title text-base flex items-center gap-2">
                  <FileText size={18} className="text-plum" /> Thông tin Ngữ pháp Thô
                </h2>
                <p className="text-xs font-bold text-ink/40 leading-relaxed">
                  Nhập các trường thông tin ngữ pháp thô bên dưới, Ollama AI sẽ giúp bạn cấu trúc lại công thức, chỉnh sửa câu từ giải thích tiếng Việt rõ ràng, thêm ví dụ trực quan và các ghi chú cảnh báo.
                </p>

                <form onSubmit={handleAiSynthesize} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-ink/40 uppercase tracking-widest mb-1.5">Bộ học tập lưu trữ (Deck)</label>
                    <select
                      className="input font-bold bg-white/80"
                      value={selectedDeckId}
                      onChange={(e) => setSelectedDeckId(e.target.value ? Number(e.target.value) : "")}
                      required
                    >
                      {decks.length === 0 ? (
                        <option value="">-- Không có bộ từ nào --</option>
                      ) : (
                        decks.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.title} ({d.topic || "Chung"})
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-ink/40 uppercase tracking-widest mb-1.5">Chủ đề / Tên cấu trúc</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="Ví dụ: Thì hiện tại hoàn thành, Cấu trúc Used to..."
                      value={rawTopic}
                      onChange={(e) => setRawTopic(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-ink/40 uppercase tracking-widest mb-1.5">Công thức thô (Formula)</label>
                    <input
                      type="text"
                      className="input font-mono text-plum font-bold"
                      placeholder="Ví dụ: S + have/has + V3/ed"
                      value={rawFormula}
                      onChange={(e) => setRawFormula(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-ink/40 uppercase tracking-widest mb-1.5">Cách dùng / Giải thích sơ lược</label>
                    <textarea
                      className="input text-sm"
                      placeholder="Giải thích ngắn gọn cách dùng cấu trúc này..."
                      rows={3}
                      value={rawExplanation}
                      onChange={(e) => setRawExplanation(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-ink/40 uppercase tracking-widest mb-1.5">Ví dụ minh họa thô (Mỗi dòng 1 câu - Không bắt buộc)</label>
                    <textarea
                      className="input text-sm"
                      placeholder="Nhập ví dụ nếu có (AI sẽ dịch nghĩa giúp bạn)"
                      rows={2}
                      value={rawExamples}
                      onChange={(e) => setRawExamples(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-ink/40 uppercase tracking-widest mb-1.5">Ghi chú đặc biệt (Nếu có)</label>
                    <textarea
                      className="input text-sm"
                      placeholder="Các lưu ý đặc biệt, lỗi thường gặp..."
                      rows={2}
                      value={rawUsageNote}
                      onChange={(e) => setRawUsageNote(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn bg-gradient-to-r from-plum to-[#806ae6] text-white hover:from-[#7663e0] hover:to-[#8a77f0] shadow-md shadow-plum/20 w-full py-3 flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 disabled:bg-plum/30 disabled:hover:scale-100 disabled:hover:shadow-none"
                    disabled={isAiLoading || connectionStatus !== "connected"}
                  >
                    {isAiLoading ? (
                      <>
                        <Loader2 className="animate-spin" size={18} /> Đang tổng hợp bằng Ollama...
                      </>
                    ) : (
                      <>
                        <Sparkles size={18} /> Tổng hợp & Tối ưu bằng AI
                      </>
                    )}
                  </button>
                </form>
              </div>
            </section>

            {/* AI Preview & Editor Column */}
            <section className="space-y-4">
              {!aiResult && !isAiLoading && (
                <div className="panel border-dashed border-2 border-white/50 bg-white/20 p-12 text-center h-full flex flex-col items-center justify-center space-y-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-plum/10 text-plum shadow-sm">
                    <Sparkles size={24} />
                  </div>
                  <h3 className="text-base font-black text-ink/60">Chưa có bản xem trước</h3>
                  <p className="text-xs font-bold text-ink/40 max-w-xs leading-relaxed">
                    Hãy điền thông tin và bấm nút "Tổng hợp & Tối ưu bằng AI" để tạo trang kiến thức ngữ pháp định dạng hoàn chỉnh.
                  </p>
                </div>
              )}

              {isAiLoading && (
                <div className="panel border-2 border-white/50 bg-white/60 p-12 text-center h-full flex flex-col items-center justify-center space-y-4 shadow-xl">
                  <Loader2 className="animate-spin text-plum" size={40} />
                  <h3 className="text-lg font-black text-plum animate-pulse">Ollama AI đang làm việc...</h3>
                  <p className="text-xs font-bold text-ink/50 max-w-xs leading-relaxed">
                    AI đang cấu trúc lại công thức, sửa lỗi câu từ giải thích, biên dịch ví dụ tiếng Anh và tạo ghi chú chú ý cho bạn. Quá trình này mất khoảng vài giây.
                  </p>
                </div>
              )}

              {aiResult && (
                <div className="space-y-6 animate-fadeIn">
                  {/* Beautiful Mockup Presentation Card */}
                  <div className="relative rounded-[2rem] border-2 border-white/60 bg-white/50 backdrop-blur-xl p-7 shadow-xl space-y-6 shadow-indigo-500/5">
                    <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-tr from-plum/5 to-white/10 opacity-30 pointer-events-none" />
                    
                    <div className="flex items-center justify-between border-b border-white/30 pb-3">
                      <div>
                        <span className="text-[10px] font-black text-plum uppercase tracking-wider">Trang Kiến Thức Ngữ Pháp</span>
                        <h2 className="text-2xl font-black text-ink mt-0.5">{editTopic}</h2>
                      </div>
                      <span className="badge font-extrabold bg-plum/10 border-plum/20 text-plum uppercase">Ngữ pháp</span>
                    </div>

                    {editFormula && (
                      <div className="rounded-2xl border border-purple-200/50 bg-gradient-to-r from-purple-500/5 to-indigo-500/5 backdrop-blur-md p-4 font-mono text-base font-black text-center text-plum shadow-inner shadow-indigo-100">
                        {editFormula}
                      </div>
                    )}

                    <div className="space-y-2.5">
                      <h4 className="text-xs font-black text-ink/40 uppercase tracking-widest flex items-center gap-1.5">
                        <Info size={13} /> Giải thích cấu trúc
                      </h4>
                      <p className="text-sm text-ink/80 leading-relaxed font-bold whitespace-pre-wrap">{editExplanation}</p>
                    </div>

                    {editExamplesText && (
                      <div className="space-y-3">
                        <h4 className="text-xs font-black text-ink/40 uppercase tracking-widest">Ví dụ ứng dụng</h4>
                        <div className="space-y-2.5">
                          {editExamplesText.split("\n").filter(Boolean).map((ex, i) => (
                            <div key={i} className="rounded-2xl border border-white/50 bg-white/40 p-4 text-xs font-bold text-ink/85 flex items-start gap-2.5 shadow-sm">
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-plum text-white font-black text-[9px] mt-0.5">{i + 1}</span>
                              <span className="leading-relaxed">{ex}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {editUsageNote && (
                      <div className="rounded-2xl border border-amber-500/10 bg-amber-500/5 p-4 text-xs leading-relaxed font-bold space-y-1.5 shadow-sm border-l-4 border-l-amber-400">
                        <span className="font-black text-amber-700 uppercase tracking-widest block">⚠️ Ghi chú quan trọng:</span>
                        <p className="text-ink/80">{editUsageNote}</p>
                      </div>
                    )}
                  </div>

                  {/* Editable Form for user adjustments */}
                  <div className="panel p-6 shadow-md border-white/50 bg-white/50 space-y-4">
                    <h3 className="section-title text-sm flex items-center gap-2 font-black uppercase tracking-wider text-ink/60 border-b border-white/30 pb-2">Chỉnh sửa kết quả của AI</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-black text-ink/40 uppercase tracking-wider mb-1">Chủ đề</label>
                        <input className="input" value={editTopic} onChange={(e) => setEditTopic(e.target.value)} />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-black text-ink/40 uppercase tracking-wider mb-1">Công thức</label>
                        <input className="input font-mono text-plum font-bold" value={editFormula} onChange={(e) => setEditFormula(e.target.value)} />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-black text-ink/40 uppercase tracking-wider mb-1">Giải thích</label>
                        <textarea className="input py-2 text-sm" rows={3} value={editExplanation} onChange={(e) => setEditExplanation(e.target.value)} />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-black text-ink/40 uppercase tracking-wider mb-1">Ví dụ (Mỗi dòng một câu kèm nghĩa)</label>
                        <textarea className="input py-2 font-mono text-xs" rows={3} value={editExamplesText} onChange={(e) => setEditExamplesText(e.target.value)} />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-black text-ink/40 uppercase tracking-wider mb-1">Ghi chú/Lưu ý</label>
                        <textarea className="input py-2 text-sm" rows={2} value={editUsageNote} onChange={(e) => setEditUsageNote(e.target.value)} />
                      </div>
                    </div>

                    <div className="flex gap-2 justify-end pt-3 border-t border-white/30">
                      <button
                        className={`btn font-black px-6 py-3 shadow-md ${
                          saveSuccess ? "bg-emerald-600" : "bg-gradient-to-r from-plum to-[#806ae6] text-white hover:from-[#7663e0] hover:to-[#8a77f0]"
                        }`}
                        onClick={handleSaveCard}
                        disabled={isSaving || !selectedDeckId}
                      >
                        {isSaving ? (
                          <>
                            <Loader2 className="animate-spin" size={15} /> Đang lưu...
                          </>
                        ) : saveSuccess ? (
                          <>
                            <Check size={15} /> Đã lưu thẻ thành công!
                          </>
                        ) : (
                          <>
                            <Plus size={15} /> Lưu vào bộ học tập (SRS)
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: LIBRARY */}
        {activeTab === "library" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/30 pb-3">
              <h2 className="section-title">Danh sách bài học ngữ pháp ({grammarCards.length})</h2>
              <span className="text-xs font-bold text-ink/40 uppercase tracking-wider">Cơ sở dữ liệu Spaced Repetition (SRS)</span>
            </div>

            {isLoadingCards ? (
              <div className="flex items-center justify-center p-20 text-ink/40 space-y-3 flex-col font-bold">
                <Loader2 className="animate-spin text-plum" size={32} />
                <span className="text-sm">Đang tải thư viện ngữ pháp...</span>
              </div>
            ) : grammarCards.length === 0 ? (
              <div className="panel border-dashed border-2 border-white/50 bg-white/20 p-16 text-center rounded-[2rem] max-w-xl mx-auto space-y-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-plum/10 text-plum shadow-sm mx-auto animate-pulse">
                  <BookOpen size={24} />
                </div>
                <p className="text-sm font-black text-ink/60">Thư viện ngữ pháp trống</p>
                <p className="text-xs font-bold text-ink/40 leading-relaxed max-w-sm mx-auto">
                  Bạn chưa có bài học ngữ pháp nào được lưu trữ. Hãy sử dụng tab "Biên soạn tối ưu AI" để soạn thảo và lưu các quy tắc ngữ pháp.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {grammarCards.map((card) => {
                  const topic = card.frontContent?.topic || `Thẻ ngữ pháp #${card.id}`;
                  const formula = card.frontContent?.formula;
                  const explanation = card.frontContent?.explanation;
                  const deckTitle = card.deck?.title || "Chưa phân loại";

                  return (
                    <div
                      key={card.id}
                      className="group panel p-6 flex flex-col justify-between hover:-translate-y-1.5 hover:shadow-[0_20px_40px_rgba(109,91,208,0.05)] transition-all duration-300 cursor-pointer relative"
                      onClick={() => setSelectedCard(card)}
                    >
                      <div className="space-y-4">
                        <div className="flex items-start justify-between">
                          <span className="text-[9px] font-black text-plum/70 bg-plum/5 rounded-md px-2.5 py-1 border border-plum/10 uppercase tracking-wide">
                            {deckTitle}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteCard(card.id, topic);
                            }}
                            className="text-ink/30 hover:text-coral transition-colors duration-300 p-1 hover:scale-110 active:scale-95"
                            title="Xóa bài học"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <div>
                          <h3 className="text-lg font-black text-ink/80 line-clamp-1 group-hover:text-plum transition-all duration-300">
                            {topic}
                          </h3>
                          {formula && (
                            <code className="text-xs font-mono font-bold text-plum bg-purple-500/5 px-2 py-0.5 rounded block mt-2 w-fit border border-purple-500/10">
                              {formula}
                            </code>
                          )}
                        </div>

                        {explanation && (
                          <p className="text-xs text-ink/50 leading-relaxed line-clamp-3 font-bold">
                            {explanation}
                          </p>
                        )}
                      </div>

                      <div className="mt-5 pt-3.5 border-t border-white/30 text-[9px] font-black text-ink/40 uppercase tracking-widest flex justify-between items-center">
                        <span>Độ khó: {card.difficulty}%</span>
                        <span className="text-plum group-hover:translate-x-1.5 transition-transform duration-300">
                          Chi tiết &rarr;
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* DETAIL MODAL / DRAWER */}
      {selectedCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="relative w-full max-w-2xl bg-white/80 backdrop-blur-xl rounded-[2.5rem] border-2 border-white/60 shadow-2xl p-8 overflow-y-auto max-h-[85vh] space-y-6">
            {/* Close Button */}
            <button
              onClick={() => setSelectedCard(null)}
              className="absolute right-5 top-5 text-ink/40 hover:text-ink hover:bg-white/50 p-2 rounded-full transition-all duration-300 hover:scale-110 active:scale-95 shadow-sm"
            >
              <X size={18} />
            </button>

            {/* Modal Content */}
            <div className="flex items-center justify-between border-b border-white/30 pb-4 pr-8">
              <div>
                <span className="text-[9px] font-black text-plum/70 bg-plum/5 rounded-md px-2.5 py-1 border border-plum/10 uppercase tracking-wide">
                  {selectedCard.deck?.title || "Bộ thẻ học"}
                </span>
                <h2 className="text-2xl font-black text-ink/80 mt-2">
                  {selectedCard.frontContent?.topic}
                </h2>
              </div>
            </div>

            {selectedCard.frontContent?.formula && (
              <div className="rounded-2xl border border-purple-200/50 bg-gradient-to-r from-purple-500/5 to-indigo-500/5 backdrop-blur-md p-4.5 font-mono text-base font-black text-center text-plum shadow-inner shadow-indigo-100">
                {selectedCard.frontContent.formula}
              </div>
            )}

            <div className="space-y-2">
              <h4 className="text-xs font-black text-ink/40 uppercase tracking-widest flex items-center gap-1.5">
                <Info size={13} /> Giải thích cách dùng
              </h4>
              <p className="text-sm text-ink/80 leading-relaxed font-bold whitespace-pre-wrap">
                {selectedCard.frontContent?.explanation}
              </p>
            </div>

            {selectedCard.backContent?.examples && selectedCard.backContent.examples.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-black text-ink/40 uppercase tracking-widest">Ví dụ minh họa</h4>
                <div className="space-y-2.5">
                  {selectedCard.backContent.examples.map((ex: string, i: number) => (
                    <div key={i} className="rounded-2xl border border-white/50 bg-white/40 p-4 text-xs font-bold text-ink/85 flex items-start gap-2.5 shadow-sm">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-plum text-white font-black text-[9px] mt-0.5">{i + 1}</span>
                      <span className="leading-relaxed">{ex}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedCard.backContent?.usageNote && (
              <div className="rounded-2xl border border-amber-500/10 bg-amber-500/5 p-4 text-xs leading-relaxed font-bold space-y-1.5 shadow-sm border-l-4 border-l-amber-400">
                <span className="font-black text-amber-700 uppercase tracking-widest block">⚠️ Ghi chú sử dụng:</span>
                <p className="text-ink/80">{selectedCard.backContent.usageNote}</p>
              </div>
            )}

            <div className="flex gap-4 justify-between pt-5 border-t border-white/30">
              <span className="text-[10px] font-black text-ink/30 uppercase tracking-widest self-center">
                Mã thẻ: #{selectedCard.id} | Cấu trúc: Grammar Card
              </span>
              <button
                className="btn-danger text-xs font-bold px-5 py-2.5 min-h-0 flex items-center gap-1.5 shadow-sm hover:scale-105 active:scale-95 transition-all duration-300"
                onClick={() => handleDeleteCard(selectedCard.id, selectedCard.frontContent?.topic || "")}
              >
                <Trash2 size={14} /> Xóa thẻ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
