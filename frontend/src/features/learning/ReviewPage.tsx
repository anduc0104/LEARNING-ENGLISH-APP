import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Brain, CheckCircle, RotateCcw, Calendar, CheckCircle2, Flame, RefreshCcw } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { RatingPanel } from "../../components/RatingPanel";
import { SessionSummary } from "../../components/SessionSummary";
import { LearningCardRenderer } from "../../components/LearningCardRenderer";
import { api, getErrorMessage } from "../../services/api";
import type { ApiList, LearningProgress } from "../../types";
import { useAuthStore } from "../../store/authStore";
import { StreakFire } from "../../components/StreakFire";
import { detectLanguage } from "../../utils/language";

export function ReviewPage() {
  const user = useAuthStore((state) => state.user);
  const [progresses, setProgresses] = useState<LearningProgress[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Card interaction state
  const [userAnswer, setUserAnswer] = useState<any>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // Session results tracking
  const [sessionResults, setSessionResults] = useState<{ passed: number; failed: number }>({
    passed: 0,
    failed: 0
  });

  const isCompleted = progresses.length > 0 && index >= progresses.length;
  const currentProgress = isCompleted ? undefined : progresses[index];
  const currentCard = currentProgress?.card;

  // Load due reviews
  const loadDueCards = () => {
    setLoading(true);
    setError("");
    setIndex(0);
    setFlipped(false);
    setUserAnswer(null);
    setIsCorrect(null);
    setSessionResults({ passed: 0, failed: 0 });

    api
      .get<ApiList<LearningProgress>>("/learning/due-today")
      .then(({ data }) => {
        // Shuffle reviews for maximum variety
        const shuffled = [...data.data].sort(() => Math.random() - 0.5);
        setProgresses(shuffled);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDueCards();
  }, []);

  const speak = (word: string) => {
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = detectLanguage(word);
    window.speechSynthesis.speak(utterance);
  };

  const rateMemory = async (rating: "again" | "hard" | "good" | "easy") => {
    if (!currentCard || submitting) return;
    setSubmitting(true);
    try {
      const { data: resData } = await api.post<{ user?: any }>("/learning/review", { cardId: currentCard.id, rating });
      if (resData.user) {
        useAuthStore.setState({ user: resData.user });
        localStorage.setItem("lingualoop_user", JSON.stringify(resData.user));
      }

      const isFail = rating === "again" || rating === "hard";
      setSessionResults((prev) => ({
        passed: prev.passed + (isFail ? 0 : 1),
        failed: prev.failed + (isFail ? 1 : 0)
      }));

      // Next card
      setFlipped(false);
      setUserAnswer(null);
      setIsCorrect(null);
      setIndex((idx) => {
        const nextIdx = idx + 1;
        if (nextIdx >= progresses.length) {
          // Trigger profile sync to update streak in layout
          useAuthStore.getState().loadMe().catch(console.error);
        }
        return nextIdx;
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") {
        return;
      }

      if (!isCompleted && progresses.length > 0) {
        if (event.code === "Space") {
          event.preventDefault();
          setFlipped((f) => !f);
        } else if (event.key.toLowerCase() === "l") {
          event.preventDefault();
          if (currentCard) {
            let textToSpeak = "";
            if (currentCard.cardType === "vocabulary") {
              textToSpeak = currentCard.frontContent?.word || "";
            } else if (currentCard.cardType === "grammar") {
              textToSpeak = currentCard.frontContent?.topic || "";
            } else if (currentCard.cardType === "sentence") {
              textToSpeak = currentCard.frontContent?.sentence || "";
            } else if (currentCard.cardType === "pronunciation") {
              textToSpeak = currentCard.frontContent?.text || "";
            } else if (currentCard.cardType === "speaking") {
              textToSpeak = currentCard.frontContent?.text || "";
            } else if (currentCard.cardType === "listening") {
              textToSpeak = currentCard.frontContent?.textToSpeak || "";
            } else if (currentCard.cardType === "fill_blank") {
              textToSpeak = currentCard.frontContent?.sentence || "";
            } else if (currentCard.cardType === "multiple_choice") {
              textToSpeak = currentCard.frontContent?.question || "";
            } else if (currentCard.cardType === "translation") {
              textToSpeak = currentCard.frontContent?.sentence || "";
            } else if (currentCard.cardType === "image") {
              textToSpeak = currentCard.backContent?.correctAnswer || "";
            }
            if (textToSpeak) speak(textToSpeak);
          }
        } else if (flipped) {
          if (event.key === "1") {
            rateMemory("again");
          } else if (event.key === "2") {
            rateMemory("hard");
          } else if (event.key === "3") {
            rateMemory("good");
          } else if (event.key === "4") {
            rateMemory("easy");
          }
        } else {
          // If not flipped, support option selection for multiple_choice and fill_blank
          const options = currentCard?.frontContent?.options;
          if (options && (currentCard.cardType === "multiple_choice" || currentCard.cardType === "fill_blank")) {
            const keyIndex = parseInt(event.key) - 1;
            if (keyIndex >= 0 && keyIndex < options.length) {
              event.preventDefault();
              const selectedOption = options[keyIndex];
              setUserAnswer(selectedOption);
              const isRight = selectedOption === currentCard.backContent?.correctAnswer;
              setIsCorrect(isRight);
              setFlipped(true);
            }
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCompleted, progresses, flipped, currentCard, rateMemory]);

  const getCardTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      vocabulary: "Từ vựng",
      grammar: "Ngữ pháp",
      sentence: "Mẫu câu",
      pronunciation: "Phát âm",
      listening: "Luyện nghe",
      speaking: "Luyện nói",
      fill_blank: "Điền trống",
      multiple_choice: "Trắc nghiệm",
      translation: "Dịch thuật",
      image: "Hình ảnh"
    };
    return labels[type] || "Học tập";
  };

  const progressPercent = useMemo(() => {
    if (!progresses.length) return 0;
    return Math.round((index / progresses.length) * 100);
  }, [index, progresses.length]);

  const correctPercentage = useMemo(() => {
    if (!progresses.length) return 0;
    return Math.round((sessionResults.passed / progresses.length) * 100);
  }, [sessionResults.passed, progresses.length]);

  return (
    <>
      <PageHeader eyebrow="Spaced Repetition" title="Ôn tập hôm nay (Review)" />

      {error && <div className="mb-6 rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm font-bold text-coral">{error}</div>}

      {loading ? (
        <div className="panel p-6 text-sm text-ink/50 font-bold">Đang tải các thẻ ôn tập hôm nay...</div>
      ) : isCompleted ? (
        /* Premium Review Complete UI */
        <div className="panel max-w-xl mx-auto p-8 shadow-xl border-2 border-white/60 bg-gradient-to-br from-white/75 to-white/45 backdrop-blur-xl text-center space-y-6 hover:scale-[1.01] transition-all duration-300">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-400/20 to-teal-500/25 border border-emerald-500/20 text-emerald-600 shadow-sm animate-bounce">
            <CheckCircle2 size={30} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-ink/80 tracking-tight">✅ Ôn tập hoàn thành!</h2>
            <p className="text-sm font-bold text-ink/50 mt-2">Tuyệt vời! Bạn đã hoàn thành tất cả các thẻ ôn tập của hôm nay.</p>
          </div>

          <div className="grid grid-cols-3 gap-4 py-5 border-y border-white/30 text-center">
            <div>
              <div className="text-3xl font-black text-ink/80">{progresses.length}</div>
              <div className="text-[10px] uppercase font-black text-ink/40 tracking-wider mt-1">Đã Ôn Tập</div>
            </div>
            <div>
              <div className="text-3xl font-black text-emerald-600">{correctPercentage}%</div>
              <div className="text-[10px] uppercase font-black text-ink/40 tracking-wider mt-1">Tỉ lệ Nhớ</div>
            </div>
            <div>
              <div className="text-3xl font-black text-rose-500 flex items-center justify-center gap-1.5">
                <StreakFire completed={!!user?.streakCompletedToday} size={24} />
                {user?.currentStreak || 0} ngày
              </div>
              <div className="text-[10px] uppercase font-black text-ink/40 tracking-wider mt-1">Chuỗi Học</div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/50 bg-white/40 p-4 text-sm font-bold text-ink/75 shadow-sm">
            📅 Ngày ôn tập kế tiếp: <span className="text-emerald-600 font-extrabold">Ngày mai</span>. Hãy duy trì thói quen học tập đều đặn!
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/progress" className="btn-primary flex items-center gap-2 shadow-sm">
              <Calendar size={17} /> Xem Tiến độ
            </Link>
            <Link to="/learn" className="btn-soft shadow-sm">
              Học Thẻ Mới
            </Link>
            <button onClick={loadDueCards} className="btn-soft flex items-center gap-2 shadow-sm">
              <RefreshCcw size={15} /> Làm Lại
            </button>
          </div>
        </div>
      ) : progresses.length === 0 ? (
        /* Victory Empty State */
        <div className="panel max-w-lg mx-auto p-8 text-center space-y-5 shadow-xl border-2 border-white/60 bg-gradient-to-br from-white/75 to-white/45 backdrop-blur-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-400/20 to-teal-500/25 border border-emerald-500/20 text-emerald-600 shadow-sm animate-pulse">
            <CheckCircle2 size={24} />
          </div>
          <h2 className="text-xl font-black text-ink/80">Bạn đã hoàn thành mục tiêu!</h2>
          <p className="text-sm font-bold text-ink/50 leading-relaxed">
            Tuyệt vời! Bạn không còn thẻ nào cần ôn hôm nay. Hãy học thêm thẻ mới hoặc nghỉ ngơi thư giãn.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link to="/learn" className="btn-primary shadow-sm">
              Học Thẻ Mới (Learn)
            </Link>
            <Link to="/progress" className="btn-soft shadow-sm">
              Xem Tiến Độ
            </Link>
          </div>
        </div>
      ) : currentCard ? (
        <div className="space-y-6">
          {/* Progress bar */}
          <div className="w-full h-2.5 bg-white/40 rounded-full overflow-hidden border border-white/60 shadow-inner">
            <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(52,211,153,0.3)]" style={{ width: `${progressPercent}%` }} />
          </div>

          <section className="grid gap-6 lg:grid-cols-[1fr_300px]">
            {/* Unified card renderer */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="badge bg-amber-500/10 border border-amber-500/20 text-amber-700 font-extrabold uppercase">
                  {getCardTypeLabel(currentCard.cardType)}
                </span>
                <span className="badge font-extrabold">Thẻ {index + 1} / {progresses.length}</span>
              </div>
              
              <LearningCardRenderer
                card={currentCard}
                flipped={flipped}
                onFlip={() => setFlipped(true)}
                userAnswer={userAnswer}
                setUserAnswer={setUserAnswer}
                isCorrect={isCorrect}
                setIsCorrect={setIsCorrect}
              />

              {/* Keyboard shortcuts quick guide below the card */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 px-4 py-3 rounded-2xl border border-white/40 bg-white/20 backdrop-blur-md text-xs font-bold text-ink/65 shadow-sm">
                <span className="text-[10px] uppercase font-black tracking-wider text-[#6d5bd0] mr-2 flex items-center gap-1">
                  ⌨️ Phím tắt nhanh:
                </span>
                {!flipped ? (
                  <>
                    <div className="flex items-center gap-1.5">
                      <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">Space</kbd>
                      <span>Lật thẻ</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">L</kbd>
                      <span>Nghe phát âm</span>
                    </div>
                    {currentCard && (currentCard.cardType === "multiple_choice" || currentCard.cardType === "fill_blank") && (
                      <div className="flex items-center gap-1.5">
                        <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">1 - 4</kbd>
                        <span>Chọn đáp án</span>
                      </div>
                    )}
                    {currentCard && ["listening", "translation", "image"].includes(currentCard.cardType) && (
                      <div className="flex items-center gap-1.5">
                        <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">Enter</kbd>
                        <span>Gửi</span>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-1.5">
                      <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">1</kbd>
                      <span className="text-rose-600 font-black">Again (Học lại)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">2</kbd>
                      <span className="text-amber-600 font-black">Hard (Khó)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">3</kbd>
                      <span className="text-emerald-600 font-black">Good (Nhớ)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">4</kbd>
                      <span className="text-indigo-600 font-black">Easy (Dễ)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">L</kbd>
                      <span>Nghe phát âm</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* SRS rating sidebar */}
            <aside className="space-y-4">
              {/* Keyboard shortcuts hints panel */}
              <div className="panel rounded-[1.5rem] bg-white/30 backdrop-blur-md p-4 border border-white/40 shadow-sm">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-ink/40 mb-2">Phím tắt nhanh</h4>
                <ul className="text-xs space-y-1.5 font-bold text-ink/65">
                  <li className="flex justify-between items-center">
                    <span>Space</span> 
                    <span className="font-extrabold text-[10px] text-indigo-600 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded">Lật thẻ</span>
                  </li>
                  <li className="flex justify-between items-center">
                    <span>Phím L</span> 
                    <span className="font-extrabold text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded">Nghe phát âm</span>
                  </li>
                  {!flipped ? (
                    <>
                      {currentCard && (currentCard.cardType === "multiple_choice" || currentCard.cardType === "fill_blank") && (
                        <li className="flex justify-between items-center">
                          <span>Phím 1 - 4</span>
                          <span className="font-extrabold text-[10px] text-amber-600 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded">Chọn đáp án</span>
                        </li>
                      )}
                      {currentCard && ["listening", "translation", "image"].includes(currentCard.cardType) && (
                        <li className="flex justify-between items-center">
                          <span>Enter</span>
                          <span className="font-extrabold text-[10px] text-plum bg-plum/5 border border-plum/10 px-1.5 py-0.5 rounded">Gửi</span>
                        </li>
                      )}
                    </>
                  ) : (
                    <>
                      <li className="flex justify-between items-center"><span>Phím 1</span> <span className="text-rose-600 font-extrabold">Again (Quên)</span></li>
                      <li className="flex justify-between items-center"><span>Phím 2</span> <span className="text-amber-600 font-extrabold">Hard (Khó)</span></li>
                      <li className="flex justify-between items-center"><span>Phím 3</span> <span className="text-emerald-600 font-extrabold">Good (Nhớ)</span></li>
                      <li className="flex justify-between items-center"><span>Phím 4</span> <span className="text-indigo-600 font-extrabold">Easy (Dễ)</span></li>
                    </>
                  )}
                </ul>
              </div>

              {/* Memory rating action buttons */}
              <div className="panel rounded-[2rem] p-5 bg-white/50 backdrop-blur-md border border-white/40 shadow-md">
                <h4 className="text-sm font-black text-ink/70 uppercase tracking-wider mb-4 border-b border-white/30 pb-2">Đánh giá độ nhớ</h4>
                <div className="space-y-3">
                  <button
                    disabled={!flipped || submitting}
                    onClick={() => rateMemory("again")}
                    className={`btn w-full justify-start gap-3 py-2.5 rounded-2xl transition-all duration-300 active:scale-[0.98] ${
                      flipped
                        ? "bg-rose-500/10 text-rose-700 border border-rose-500/25 hover:bg-rose-500 hover:text-white hover:shadow-lg hover:shadow-rose-500/10 hover:scale-[1.02]"
                        : "bg-ink/5 text-ink/20 border border-transparent cursor-not-allowed"
                    }`}
                  >
                    <span className="text-sm">🔴</span>
                    <div className="text-left leading-tight">
                      <div className="font-extrabold text-sm">Again</div>
                      <div className="text-[10px] font-bold opacity-75">Quên rồi, cần học lại</div>
                    </div>
                  </button>

                  <button
                    disabled={!flipped || submitting}
                    onClick={() => rateMemory("hard")}
                    className={`btn w-full justify-start gap-3 py-2.5 rounded-2xl transition-all duration-300 active:scale-[0.98] ${
                      flipped
                        ? "bg-amber-500/10 text-amber-700 border border-amber-500/25 hover:bg-amber-500 hover:text-white hover:shadow-lg hover:shadow-amber-500/10 hover:scale-[1.02]"
                        : "bg-ink/5 text-ink/20 border border-transparent cursor-not-allowed"
                    }`}
                  >
                    <span className="text-sm">🟡</span>
                    <div className="text-left leading-tight">
                      <div className="font-extrabold text-sm">Hard</div>
                      <div className="text-[10px] font-bold opacity-75">Khó nhớ, cần xem lại sớm</div>
                    </div>
                  </button>

                  <button
                    disabled={!flipped || submitting}
                    onClick={() => rateMemory("good")}
                    className={`btn w-full justify-start gap-3 py-2.5 rounded-2xl transition-all duration-300 active:scale-[0.98] ${
                      flipped
                        ? "bg-emerald-500/10 text-emerald-700 border border-emerald-500/25 hover:bg-emerald-500 hover:text-white hover:shadow-lg hover:shadow-emerald-500/10 hover:scale-[1.02]"
                        : "bg-ink/5 text-ink/20 border border-transparent cursor-not-allowed"
                    }`}
                  >
                    <span className="text-sm">🟢</span>
                    <div className="text-left leading-tight">
                      <div className="font-extrabold text-sm">Good</div>
                      <div className="text-[10px] font-bold opacity-75">Đã nhớ, ôn tập sau vài ngày</div>
                    </div>
                  </button>

                  <button
                    disabled={!flipped || submitting}
                    onClick={() => rateMemory("easy")}
                    className={`btn w-full justify-start gap-3 py-2.5 rounded-2xl transition-all duration-300 active:scale-[0.98] ${
                      flipped
                        ? "bg-indigo-500/10 text-indigo-700 border border-indigo-500/25 hover:bg-indigo-500 hover:text-white hover:shadow-lg hover:shadow-indigo-500/10 hover:scale-[1.02]"
                        : "bg-ink/5 text-ink/20 border border-transparent cursor-not-allowed"
                    }`}
                  >
                    <span className="text-sm">🔵</span>
                    <div className="text-left leading-tight">
                      <div className="font-extrabold text-sm">Easy</div>
                      <div className="text-[10px] font-bold opacity-75">Rất dễ, tăng khoảng cách ôn</div>
                    </div>
                  </button>
                </div>
              </div>
            </aside>
          </section>
        </div>
      ) : null}
    </>
  );
}
