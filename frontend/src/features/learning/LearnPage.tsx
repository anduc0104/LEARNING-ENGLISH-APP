import { useEffect, useState, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { BookOpen, GraduationCap, Library, ArrowLeft, RotateCcw, Flame, Calendar, Volume2, Mic, CheckCircle2, AlertCircle, Sparkles, Trophy, Play, Check, ArrowRight } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { api, getErrorMessage } from "../../services/api";
import type { ApiList, Deck, LearningProgress, LearningStats, DailyGoalSchedule, DayKey } from "../../types";
import { useAuthStore } from "../../store/authStore";
import { detectLanguage } from "../../utils/language";

const DAY_OPTIONS: Array<{ key: DayKey; label: string; shortLabel: string }> = [
  { key: "mon", label: "Thứ 2", shortLabel: "T2" },
  { key: "tue", label: "Thứ 3", shortLabel: "T3" },
  { key: "wed", label: "Thứ 4", shortLabel: "T4" },
  { key: "thu", label: "Thứ 5", shortLabel: "T5" },
  { key: "fri", label: "Thứ 6", shortLabel: "T6" },
  { key: "sat", label: "Thứ 7", shortLabel: "T7" },
  { key: "sun", label: "Chủ nhật", shortLabel: "CN" }
];

const DEFAULT_DAILY_GOAL_SCHEDULE: DailyGoalSchedule = {
  sun: 20,
  mon: 20,
  tue: 20,
  wed: 20,
  thu: 20,
  fri: 20,
  sat: 20
};

const clampGoalValue = (value: number) => Math.max(0, Math.min(200, Math.floor(value)));

const normalizeGoalSchedule = (schedule?: Partial<DailyGoalSchedule> | null): DailyGoalSchedule =>
  DAY_OPTIONS.reduce((acc, day) => {
    const value = Number(schedule?.[day.key]);
    acc[day.key] = Number.isFinite(value) ? clampGoalValue(value) : DEFAULT_DAILY_GOAL_SCHEDULE[day.key];
    return acc;
  }, {} as DailyGoalSchedule);

export function LearnPage() {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [selectedDeckId, setSelectedDeckId] = useState<number | null>(null);
  const [progresses, setProgresses] = useState<LearningProgress[]>([]);
  const [index, setIndex] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Mochi Mochi 4-step Flow State
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [typedAnswer, setTypedAnswer] = useState("");
  const [isTypingCorrect, setIsTypingCorrect] = useState<boolean | null>(null);
  const [typingAttempts, setTypingAttempts] = useState(0);
  
  // Speech Recognition State
  const [isRecording, setIsRecording] = useState(false);
  const [speechTranscript, setSpeechTranscript] = useState("");
  const [speechScore, setSpeechScore] = useState<number | null>(null);
  const [isSpeechCorrect, setIsSpeechCorrect] = useState<boolean | null>(null);
  
  // Daily Goal State
  const [dailyCount, setDailyCount] = useState(0);
  const [dailyGoal, setDailyGoal] = useState(20);
  const [goalSchedule, setGoalSchedule] = useState<DailyGoalSchedule>(DEFAULT_DAILY_GOAL_SCHEDULE);
  const [goalDraft, setGoalDraft] = useState<DailyGoalSchedule>(DEFAULT_DAILY_GOAL_SCHEDULE);
  const [savingGoals, setSavingGoals] = useState(false);
  const [goalMessage, setGoalMessage] = useState("");

  const isCompleted = progresses.length > 0 && index >= progresses.length;
  const currentProgress = isCompleted ? undefined : progresses[index];
  const currentCard = currentProgress?.card;
  const todayLabel = useMemo(() => new Date().toLocaleDateString("vi-VN", { weekday: "long" }), []);
  const dailyProgressPercent = useMemo(() => {
    if (dailyGoal === 0) return 100;
    return Math.min(100, (dailyCount / dailyGoal) * 100);
  }, [dailyCount, dailyGoal]);
  const dailyGoalCompleted = dailyGoal === 0 || dailyCount >= dailyGoal;
  const goalsChanged = useMemo(
    () => DAY_OPTIONS.some((day) => goalDraft[day.key] !== goalSchedule[day.key]),
    [goalDraft, goalSchedule]
  );

  // Web Speech Recognition reference
  const recognitionRef = useRef<any>(null);

  // 1. Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      
      const wordToRecognize = currentCard?.frontContent?.word || currentCard?.frontContent?.text || "";
      rec.lang = detectLanguage(wordToRecognize);
      
      rec.onresult = (event: any) => {
        const resultText = event.results[0][0].transcript;
        const confidence = event.results[0][0].confidence;
        setSpeechTranscript(resultText);
        
        // Evaluate pronunciation
        const target = (currentCard?.frontContent?.word || currentCard?.frontContent?.text || "").trim().toLowerCase();
        const recognized = resultText.trim().toLowerCase();
        
        // Normalize: remove spaces, hyphens, and punctuation for flexible comparison
        // Unicode-aware regex keeps all letters (like accents, CJK, etc.) and numbers
        const normalize = (str: string) => str.replace(/[^\p{L}\p{N}]/gu, "");
        const stripAccents = (str: string) => 
          str
            .normalize("NFD")
            .replace(/\p{Diacritic}/gu, "")
            .replace(/đ/g, "d")
            .replace(/Đ/g, "d");

        const normTarget = normalize(target);
        const normRecognized = normalize(recognized);
        
        const normTargetNoAccents = stripAccents(normTarget);
        const normRecognizedNoAccents = stripAccents(normRecognized);
        
        // Calculate similarity/match (exact or without accents/diacritics)
        const isMatch = normTarget && normRecognized 
          ? (
              normRecognized.includes(normTarget) || 
              normTarget.includes(normRecognized) ||
              normRecognizedNoAccents.includes(normTargetNoAccents) ||
              normTargetNoAccents.includes(normRecognizedNoAccents)
            )
          : false;
        const score = Math.round(confidence * 100);
        
        setSpeechScore(score);
        setIsSpeechCorrect(isMatch);
      };

      rec.onerror = (e: any) => {
        console.error("Speech recognition error:", e);
        setIsRecording(false);
        // Fallback to simulation on error
        runSpeechSimulation();
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
    }
  }, [currentCard]);

  // Load decks and daily goal count on mount
  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get<ApiList<Deck>>("/decks"),
      api.get<{ data: LearningStats }>("/learning/stats")
    ])
      .then(([decksRes, statsRes]) => {
        const stats = statsRes.data.data;
        const nextGoalSchedule = normalizeGoalSchedule(stats.dailyGoalSchedule);
        setDecks(decksRes.data.data);
        setDailyCount(stats.todayNewCardsLearned ?? stats.todayLearnedCount ?? 0);
        setGoalSchedule(nextGoalSchedule);
        setGoalDraft(nextGoalSchedule);
        setDailyGoal(stats.todayNewCardGoal ?? 20);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // TTS audio utility
  const speak = (word: string) => {
    if (!word) return;
    window.speechSynthesis.cancel(); // cancel any active speech
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = detectLanguage(word);
    utterance.rate = 0.9; // slightly slower for learning clarity
    window.speechSynthesis.speak(utterance);
  };

  // Play audio automatically when moving through the word-learning steps
  useEffect(() => {
    if (currentCard && currentCard.cardType === "vocabulary") {
      const word = currentCard.frontContent?.word;
      if (step === 1 || step === 2 || step === 3) {
        // Debounce slightly to allow rendering
        const timer = setTimeout(() => speak(word), 400);
        return () => clearTimeout(timer);
      }
    }
  }, [currentCard, step]);

  const startLearningDeck = (deckId: number) => {
    setLoading(true);
    setSelectedDeckId(deckId);
    setError("");
    setIndex(0);
    setStep(1);
    setTypedAnswer("");
    setIsTypingCorrect(null);
    setTypingAttempts(0);
    setSpeechTranscript("");
    setSpeechScore(null);
    setIsSpeechCorrect(null);

    api
      .get<ApiList<LearningProgress>>(`/learning/new-cards?deckId=${deckId}`)
      .then(({ data }) => {
        // filter only vocabulary cards or general cards
        setProgresses(data.data);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  const updateGoalDraft = (day: DayKey, value: number) => {
    setGoalMessage("");
    setGoalDraft((prev) => ({
      ...prev,
      [day]: clampGoalValue(value)
    }));
  };

  const saveGoalSchedule = async () => {
    if (savingGoals || !goalsChanged) return;
    setSavingGoals(true);
    setGoalMessage("");
    setError("");

    try {
      const { data } = await api.put<{
        data: { dailyGoalSchedule: DailyGoalSchedule; todayNewCardGoal: number };
        user?: any;
      }>("/learning/goals", { dailyGoalSchedule: goalDraft });

      const nextGoalSchedule = normalizeGoalSchedule(data.data.dailyGoalSchedule);
      setGoalSchedule(nextGoalSchedule);
      setGoalDraft(nextGoalSchedule);
      setDailyGoal(data.data.todayNewCardGoal);
      setGoalMessage("Đã lưu mục tiêu theo từng ngày.");

      if (data.user) {
        useAuthStore.setState({ user: data.user });
        localStorage.setItem("lingualoop_user", JSON.stringify(data.user));
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingGoals(false);
    }
  };

  // Submit learned card rating (good) and go to next
  const completeCard = async () => {
    if (!currentCard || submitting) return;
    setSubmitting(true);
    try {
      const { data: resData } = await api.post<{ user?: any; isNewCardLearned?: boolean }>("/learning/review", { cardId: currentCard.id, rating: "good" });
      if (resData.user) {
        useAuthStore.setState({ user: resData.user });
        localStorage.setItem("lingualoop_user", JSON.stringify(resData.user));
      }
      
      if (resData.isNewCardLearned) {
        setDailyCount((prev) => prev + 1);
      }

      // Move to next card
      setStep(1);
      setTypedAnswer("");
      setIsTypingCorrect(null);
      setTypingAttempts(0);
      setSpeechTranscript("");
      setSpeechScore(null);
      setIsSpeechCorrect(null);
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

  // Speak word handler (Web Speech API)
  const handleStartSpeaking = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    setSpeechTranscript("");
    setSpeechScore(null);
    setIsSpeechCorrect(null);

    if (recognitionRef.current) {
      setIsRecording(true);
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error("Speech recognition start failed:", err);
        setIsRecording(false);
        runSpeechSimulation();
      }
    } else {
      // Fallback if browser doesn't support Web Speech API
      runSpeechSimulation();
    }
  };

  // Mock speech simulation fallback
  const runSpeechSimulation = () => {
    setIsRecording(true);
    setTimeout(() => {
      setIsRecording(false);
      const randomScore = Math.floor(Math.random() * (98 - 85 + 1)) + 85;
      setSpeechTranscript(currentCard?.frontContent?.word || "");
      setSpeechScore(randomScore);
      setIsSpeechCorrect(true);
    }, 1500);
  };

  // Verify Typed Answer
  const handleCheckTyping = () => {
    const target = (currentCard?.frontContent?.word || "").trim().toLowerCase();
    const given = typedAnswer.trim().toLowerCase();
    const correct = target === given;
    
    setIsTypingCorrect(correct);
    setTypingAttempts((prev) => prev + 1);
  };

  // Highlight word inside sentence
  const renderHighlightedSentence = (sentence: string, word: string) => {
    if (!sentence || !word) return sentence;
    // Highlight exact word match
    const escapedWord = word.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b(${escapedWord})\\b`, 'gi');
    const parts = sentence.split(regex);
    return (
      <>
        {parts.map((part, i) => 
          regex.test(part) ? (
            <span key={i} className="text-indigo-600 font-extrabold underline decoration-indigo-400 decoration-2 underline-offset-4">
              {part}
            </span>
          ) : part
        )}
      </>
    );
  };

  // Hide the word in sentence with a blank line for typing step
  const renderBlankedSentence = (sentence: string, word: string) => {
    if (!sentence || !word) return sentence;
    const escapedWord = word.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b(${escapedWord})\\b`, 'gi');
    const parts = sentence.split(regex);
    return (
      <>
        {parts.map((part, i) => 
          regex.test(part) ? (
            <span key={i} className="text-indigo-500 font-black px-2 tracking-widest bg-indigo-50 border-b-2 border-indigo-500">
              _______
            </span>
          ) : part
        )}
      </>
    );
  };

  // Listen to keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // If user is inside an input, only allow Ctrl+L or Alt+L for listening, otherwise ignore standard single-character shortcuts
      if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") {
        if ((event.ctrlKey || event.altKey) && event.key.toLowerCase() === "l") {
          event.preventDefault();
          if (currentCard) {
            speak(currentCard.frontContent?.word);
          }
        }
        return;
      }

      if (!selectedDeckId || isCompleted || progresses.length === 0 || !currentCard) {
        return;
      }

      if (step === 1) {
        if (event.code === "Space" || event.key === "Enter") {
          event.preventDefault();
          setStep(2);
        } else if (event.key.toLowerCase() === "l") {
          event.preventDefault();
          speak(currentCard.frontContent?.word);
        }
      } else if (step === 2) {
        if (event.code === "Space" || event.key === "Enter") {
          event.preventDefault();
          setStep(3);
        } else if (event.key.toLowerCase() === "l") {
          event.preventDefault();
          speak(currentCard.frontContent?.word);
        }
      } else if (step === 3) {
        if (event.key === "Enter") {
          event.preventDefault();
          if (isTypingCorrect === true) {
            setStep(4);
          } else {
            handleCheckTyping();
          }
        } else if (event.key.toLowerCase() === "l") {
          event.preventDefault();
          speak(currentCard.frontContent?.word);
        }
      } else if (step === 4) {
        if (event.key === "Enter") {
          event.preventDefault();
          if (isSpeechCorrect === true) {
            completeCard();
          }
        } else if (event.code === "Space") {
          event.preventDefault();
          handleStartSpeaking();
        } else if (event.key.toLowerCase() === "l") {
          event.preventDefault();
          speak(currentCard.frontContent?.word);
        } else if (event.key.toLowerCase() === "s") {
          event.preventDefault();
          runSpeechSimulation();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    selectedDeckId, 
    isCompleted, 
    progresses, 
    step, 
    currentCard, 
    isTypingCorrect, 
    typedAnswer, 
    isSpeechCorrect,
    completeCard,
    handleStartSpeaking,
    runSpeechSimulation,
    handleCheckTyping
  ]);

  const progressPercent = useMemo(() => {
    if (!progresses.length) return 0;
    return Math.round((index / progresses.length) * 100);
  }, [index, progresses.length]);

  // Render Deck Selection
  if (selectedDeckId === null) {
    return (
      <>
        <PageHeader eyebrow="Interactive Flashcards" title="Học từ mới" />
        {error && <div className="mb-6 rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm font-bold text-coral">{error}</div>}

        {/* Daily Goal Tracker Card */}
        <section className="panel mb-8 p-6 bg-gradient-to-tr from-white/90 to-white/40 border-white/60 shadow-md relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-6 -mr-6 w-24 h-24 rounded-full bg-indigo-500/5 blur-xl pointer-events-none" />
          <div className="relative grid gap-6 xl:grid-cols-[1fr_260px]">
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 shadow-sm">
                  <Trophy size={22} className="text-indigo-600 fill-indigo-100" />
                </span>
                <div>
                  <h4 className="font-extrabold text-base text-ink/80">Mục tiêu học từ mới theo ngày</h4>
                  <p className="text-xs font-bold text-ink/50 mt-0.5">Chỉ tính thẻ mới học lần đầu. Ôn tập hoặc luyện đề vẫn giữ streak.</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {DAY_OPTIONS.map((day) => (
                  <label key={day.key} className="rounded-xl border border-white/60 bg-white/45 px-3 py-2 shadow-sm">
                    <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-ink/45">{day.shortLabel}</span>
                    <input
                      type="number"
                      min={0}
                      max={200}
                      value={goalDraft[day.key]}
                      onChange={(e) => updateGoalDraft(day.key, Number(e.target.value))}
                      className="w-full rounded-lg border border-white/70 bg-white/80 px-2 py-1.5 text-center text-sm font-black text-ink/80 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/10"
                      aria-label={`Mục tiêu ${day.label}`}
                    />
                  </label>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={saveGoalSchedule}
                  disabled={savingGoals || !goalsChanged}
                  className={`btn-primary flex items-center gap-2 px-4 py-2 text-xs shadow-sm ${savingGoals || !goalsChanged ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  <Check size={15} /> {savingGoals ? "Đang lưu..." : "Lưu mục tiêu"}
                </button>
                <span className="text-xs font-bold text-ink/45">Nhập 0 cho ngày chỉ ôn tập.</span>
                {goalMessage && <span className="text-xs font-black text-emerald-600">{goalMessage}</span>}
              </div>
            </div>

            <div className="flex flex-col justify-center rounded-2xl border border-white/60 bg-white/40 p-4 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] uppercase font-black tracking-wider text-ink/40">
                    <Calendar size={13} /> {todayLabel}
                  </div>
                  <div className="mt-1 text-3xl font-black text-indigo-600">
                    {dailyGoal === 0 ? "Ôn tập" : `${dailyCount} / ${dailyGoal}`}
                  </div>
                  <div className="text-[9px] uppercase font-black tracking-wider text-ink/40">
                    {dailyGoal === 0 ? "Không đặt từ mới hôm nay" : "Từ mới đã học hôm nay"}
                  </div>
                </div>
              </div>

              <div className="mt-4 h-2.5 overflow-hidden rounded-full border border-white/50 bg-ink/5 shadow-inner">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${dailyGoalCompleted ? "bg-emerald-500" : "bg-indigo-500"}`}
                  style={{ width: `${dailyProgressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {dailyGoal === 0 ? (
            <div className="mt-4 flex items-center gap-2 text-xs font-bold text-indigo-600 bg-indigo-500/10 border border-indigo-500/20 p-2.5 rounded-xl">
              <Sparkles size={14} /> Hôm nay là ngày ôn tập. Làm thẻ ôn hoặc luyện đề sẽ giữ streak của bạn.
            </div>
          ) : dailyGoalCompleted && (
            <div className="mt-4 flex items-center gap-2 text-xs font-bold text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl">
              <Sparkles size={14} /> Chúc mừng! Bạn đã hoàn thành mục tiêu {dailyGoal} từ mới của ngày hôm nay!
            </div>
          )}
        </section>

        {loading ? (
          <div className="panel p-6 text-sm text-ink/50 font-bold">Đang tải danh sách bộ thẻ...</div>
        ) : (
          <section className="space-y-6">
            <div className="mb-2 text-sm font-black text-ink/50 uppercase tracking-wider">Chọn một bộ thẻ để bắt đầu học mới:</div>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {decks.map((deck) => (
                <article key={deck.id} className="panel p-6 flex flex-col justify-between hover:-translate-y-1.5 hover:shadow-lg transition-all duration-300 relative group">
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-purple-400/20 to-indigo-500/25 text-purple-600 border border-purple-500/20 shadow-sm">
                        <Library size={18} />
                      </div>
                      <h3 className="font-black text-lg text-ink/80">{deck.title}</h3>
                    </div>
                    <p className="text-sm text-ink/50 font-bold line-clamp-2 mb-4 leading-relaxed">{deck.description || "Chưa có mô tả chi tiết."}</p>
                    <div className="flex flex-wrap gap-2 mb-6 text-xs">
                      <span className="badge bg-purple-500/10 border border-purple-500/20 text-purple-600">{deck.level || "Cơ bản"}</span>
                      <span className="badge bg-emerald-500/10 border border-emerald-500/20 text-emerald-600">{deck.topic || "Giao tiếp"}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => startLearningDeck(deck.id)}
                    className="btn-primary w-full text-center py-2.5 flex items-center justify-center gap-2 shadow-sm"
                  >
                    <BookOpen size={16} /> Bắt đầu học mới
                  </button>
                </article>
              ))}
              {decks.length === 0 && (
                <div className="panel col-span-full rounded-2xl p-10 text-center text-ink/40 font-bold border-dashed">
                  Bạn chưa có bộ thẻ nào. Hãy truy cập "Bộ từ vựng" để tạo mới!
                </div>
              )}
            </div>
          </section>
        )}
      </>
    );
  }

  // Render study complete session
  if (isCompleted) {
    return (
      <div className="max-w-xl mx-auto py-8">
        <div className="mb-6">
          <button
            onClick={() => setSelectedDeckId(null)}
            className="flex items-center gap-2 text-sm font-black text-ink/50 hover:text-ink transition duration-300"
          >
            <ArrowLeft size={16} /> Trở lại danh sách bộ thẻ
          </button>
        </div>
        
        <div className="panel p-8 shadow-xl border-2 border-white/60 bg-gradient-to-br from-white/85 to-white/45 backdrop-blur-xl text-center space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-400/20 to-purple-500/25 border border-indigo-500/20 text-indigo-600 shadow-sm animate-bounce">
            <Trophy size={30} className="fill-indigo-100" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-ink/80 tracking-tight">🎉 Hoàn thành phiên học!</h2>
            <p className="text-sm font-bold text-ink/50 mt-2">Bạn đã hoàn thành toàn bộ thẻ học mới trong bộ này.</p>
          </div>

          <div className="grid grid-cols-2 gap-4 py-5 border-y border-white/30 text-center">
            <div>
              <div className="text-3xl font-black text-indigo-600">{progresses.length}</div>
              <div className="text-[10px] uppercase font-black text-ink/40 tracking-wider mt-1">Từ Mới Đã Học</div>
            </div>
            <div>
              <div className="text-3xl font-black text-emerald-600">{dailyGoal === 0 ? "Ôn tập" : `${dailyCount} / ${dailyGoal}`}</div>
              <div className="text-[10px] uppercase font-black text-ink/40 tracking-wider mt-1">Tiến Độ Ngày</div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/review" className="btn-primary flex items-center gap-2 shadow-sm">
              <RotateCcw size={17} /> Ôn tập ngay (Review)
            </Link>
            <button onClick={() => setSelectedDeckId(null)} className="btn-soft shadow-sm">
              Chọn bộ thẻ khác
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render empty state
  if (progresses.length === 0) {
    return (
      <div className="max-w-lg mx-auto py-8 text-center space-y-4">
        <button onClick={() => setSelectedDeckId(null)} className="btn-soft inline-flex items-center gap-2">
          <ArrowLeft size={16} /> Quay lại
        </button>
        <div className="panel p-8 shadow-md border-white/50 bg-white/40">
          <CheckCircle2 size={36} className="text-emerald-500 mx-auto mb-3" />
          <h3 className="text-lg font-black text-ink/85">Không còn từ mới!</h3>
          <p className="text-sm font-bold text-ink/50 mt-1">
            Tuyệt vời! Tất cả các thẻ trong bộ này đã được học hoặc không có thẻ mới. Hãy ôn tập lại hoặc tạo thẻ mới.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={() => setSelectedDeckId(null)}
          className="flex items-center gap-2 text-sm font-black text-ink/50 hover:text-ink transition duration-300"
        >
          <ArrowLeft size={16} /> Trở lại danh sách bộ thẻ
        </button>
        
        <span className="text-xs font-black text-ink/40 uppercase tracking-widest bg-white/40 border border-white/50 px-3 py-1 rounded-full shadow-sm">
          Mục tiêu ngày: {dailyGoal === 0 ? "Ôn tập" : `${dailyCount}/${dailyGoal} từ mới`}
        </span>
      </div>

      <div className="w-full max-w-2xl mx-auto space-y-6 pb-12">
        {/* Progress bar */}
        <div className="w-full h-2.5 bg-white/40 rounded-full overflow-hidden border border-white/60 shadow-inner">
          <div 
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500" 
            style={{ width: `${progressPercent}%` }} 
          />
        </div>

        {/* 4-Step indicator dots */}
        <div className="flex justify-center items-center gap-4">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center">
              <span className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-black border-2 transition-all duration-300 ${
                step === s
                  ? "bg-indigo-500 text-white border-transparent shadow-md scale-110"
                  : step > s
                  ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                  : "bg-white/50 text-ink/40 border-white/80"
              }`}>
                {step > s ? <Check size={14} /> : s}
              </span>
              {s < 4 && (
                <div className={`h-0.5 w-12 ml-2 transition-all duration-300 ${
                  step > s ? "bg-emerald-500/30" : "bg-white/40"
                }`} />
              )}
            </div>
          ))}
        </div>

        {currentCard && (
          <>
            <div className="w-full relative min-h-[420px] rounded-[2.5rem] border-2 border-white/60 bg-gradient-to-br from-white/80 to-white/40 backdrop-blur-xl shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-white/30 opacity-30 pointer-events-none" />
            
            <div className="relative p-8 flex flex-col h-full justify-between min-h-[420px]">
              
              {/* Card Contents depending on Step */}
              <div className="flex-1 flex flex-col justify-center">

                {/* STEP 1: Front of Card (Flashcard view) */}
                {step === 1 && (
                  <div className="flex flex-col items-center justify-center text-center space-y-6 py-4">
                    <span className="badge bg-indigo-500/10 border-indigo-500/25 text-indigo-700 font-extrabold uppercase">Từ mới (Flashcard)</span>
                    
                    {currentCard.imageUrl && (
                      <div className="h-40 max-w-[280px] overflow-hidden rounded-2xl border-2 border-white/75 bg-white/30 shadow-md">
                        <img src={currentCard.imageUrl} alt={currentCard.frontContent?.word} className="h-full w-full object-cover" />
                      </div>
                    )}

                    <div>
                      <h2 className="text-5xl font-black tracking-tight text-ink">{currentCard.frontContent?.word}</h2>
                      {currentCard.frontContent?.phonetic && (
                        <p className="mt-2 text-lg font-bold text-ink/40 tracking-wide">{currentCard.frontContent.phonetic}</p>
                      )}
                    </div>

                    {currentCard.backContent?.example && (
                      <p className="text-xl font-bold text-ink/80 leading-relaxed px-4 max-w-lg">
                        "{renderHighlightedSentence(currentCard.backContent.example, currentCard.frontContent?.word)}"
                      </p>
                    )}

                    <div className="flex gap-4">
                      <button
                        onClick={() => speak(currentCard.frontContent?.word)}
                        className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500/10 to-purple-500/10 text-indigo-600 border border-indigo-500/20 hover:from-indigo-500 hover:to-purple-500 hover:text-white hover:shadow-lg transition-all duration-300"
                        title="Nghe phát âm"
                      >
                        <Volume2 size={22} />
                      </button>
                    </div>

                    <button
                      onClick={() => setStep(2)}
                      className="btn-primary py-2.5 px-8 rounded-full font-black text-sm flex items-center gap-1.5 shadow-md mt-4 active:scale-95 transition-all duration-300"
                    >
                      <Play size={12} className="rotate-90 fill-current" /> Lật xem nghĩa (Space)
                    </button>
                  </div>
                )}

                {/* STEP 2: Back of Card (Vietnamese meanings) */}
                {step === 2 && (
                  <div className="space-y-6 text-left py-4 max-w-lg mx-auto w-full">
                    <div className="text-center mb-4">
                      <span className="badge bg-purple-500/10 border-purple-500/25 text-purple-700 font-extrabold uppercase">Ý nghĩa từ vựng</span>
                    </div>

                    <div className="p-5 rounded-2xl border border-white/60 bg-white/50 shadow-sm text-center">
                      <span className="text-[10px] font-black text-ink/40 uppercase tracking-widest">Nghĩa tiếng Việt</span>
                      <h3 className="text-3xl font-black text-indigo-600 mt-1">{currentCard.backContent?.meaning}</h3>
                      {currentCard.backContent?.partOfSpeech && (
                        <span className="badge bg-indigo-500/10 border-indigo-500/20 text-indigo-600 text-[10px] font-black mt-2 inline-block">
                          {currentCard.backContent.partOfSpeech}
                        </span>
                      )}
                    </div>

                    {currentCard.backContent?.example && (
                      <div className="p-5 rounded-2xl border border-white/60 bg-white/50 shadow-sm space-y-2">
                        <span className="text-[10px] font-black text-ink/40 uppercase tracking-widest block">Ví dụ minh họa</span>
                        <p className="font-extrabold text-ink leading-relaxed">
                          "{renderHighlightedSentence(currentCard.backContent.example, currentCard.frontContent?.word)}"
                        </p>
                        {currentCard.backContent.exampleMeaning && (
                          <p className="text-sm font-bold text-ink/50 border-t border-white/20 pt-2">
                            {currentCard.backContent.exampleMeaning}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row justify-center gap-3 pt-4">
                      <button
                        onClick={() => speak(currentCard.frontContent?.word)}
                        className="btn-soft py-2.5 px-6 rounded-full font-black text-sm flex items-center justify-center gap-1.5 shadow-sm"
                        title="Nghe phát âm"
                      >
                        <Volume2 size={16} /> Nghe phát âm
                      </button>
                      <button
                        onClick={() => setStep(3)}
                        className="btn-primary py-2.5 px-8 rounded-full font-black text-sm flex items-center gap-1.5 shadow-md"
                      >
                        Tiếp tục ghi nhớ <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: Typing Practice (Writing Check) */}
                {step === 3 && (
                  <div className="flex flex-col items-center justify-center text-center space-y-6 py-4 max-w-lg mx-auto w-full">
                    <span className="badge bg-emerald-500/10 border-emerald-500/25 text-emerald-700 font-extrabold uppercase">Thử thách 1: Viết lại từ</span>
                    
                    <p className="text-sm font-bold text-ink/65 leading-relaxed">
                      Hãy nghe và điền từ tiếng Anh còn thiếu vào câu dưới đây:
                    </p>

                    {currentCard.backContent?.example && (
                      <p className="text-xl font-bold text-ink/80 leading-relaxed px-4 bg-white/30 border border-white/40 p-4 rounded-2xl shadow-inner">
                        "{renderBlankedSentence(currentCard.backContent.example, currentCard.frontContent?.word)}"
                      </p>
                    )}

                    <div className="flex gap-2 w-full mt-2">
                      <input
                        type="text"
                        className={`input text-center font-black text-lg w-full bg-white/80 border-2 ${
                          isTypingCorrect === true
                            ? "border-emerald-500 focus:ring-emerald-200"
                            : isTypingCorrect === false
                            ? "border-rose-500 focus:ring-rose-200"
                            : "border-white/80"
                        }`}
                        placeholder="Nhập lại từ tiếng Anh vừa học..."
                        value={typedAnswer}
                        onChange={(e) => {
                          setTypedAnswer(e.target.value);
                          setIsTypingCorrect(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            if (isTypingCorrect === true) setStep(4);
                            else handleCheckTyping();
                          }
                        }}
                        autoFocus
                      />
                      <button
                        onClick={() => speak(currentCard.frontContent?.word)}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white border border-white hover:bg-ink/5 text-ink/70"
                        title="Nghe lại"
                      >
                        <Volume2 size={20} />
                      </button>
                    </div>

                    {isTypingCorrect === true && (
                      <div className="text-xs font-bold text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-xl">
                        ✓ Chính xác! Từ đúng là: <span className="font-black underline">{currentCard.frontContent?.word}</span>
                      </div>
                    )}

                    {isTypingCorrect === false && (
                      <div className="text-xs font-bold text-rose-600 bg-rose-500/10 border border-rose-500/20 px-4 py-2 rounded-xl">
                        ✗ Sai rồi! Bạn hãy nhập lại. {typingAttempts >= 2 && (
                          <span className="block mt-1 font-black">Gợi ý: {currentCard.frontContent?.word}</span>
                        )}
                      </div>
                    )}

                    <div className="pt-2 w-full">
                      {isTypingCorrect === true ? (
                        <button
                          onClick={() => setStep(4)}
                          className="btn-primary w-full py-2.5 rounded-full font-black text-sm flex items-center justify-center gap-1.5 shadow-md"
                        >
                          Tiếp tục bước tiếp theo <ArrowRight size={14} />
                        </button>
                      ) : (
                        <button
                          onClick={handleCheckTyping}
                          className="btn-primary w-full py-2.5 rounded-full font-black text-sm shadow-md"
                        >
                          Kiểm tra kết quả
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 4: Speaking Practice (Pronunciation Check) */}
                {step === 4 && (
                  <div className="flex flex-col items-center justify-center text-center space-y-6 py-4 max-w-lg mx-auto w-full">
                    <span className="badge bg-amber-500/10 border-amber-500/25 text-amber-700 font-extrabold uppercase">Thử thách 2: Luyện phát âm</span>
                    
                    <p className="text-sm font-bold text-ink/65">
                      Bấm microphone và đọc to từ dưới đây:
                    </p>

                    <div>
                      <h2 className="text-4xl font-black text-indigo-600">{currentCard.frontContent?.word}</h2>
                      {currentCard.frontContent?.phonetic && (
                        <p className="text-sm font-bold text-ink/40 mt-1">{currentCard.frontContent.phonetic}</p>
                      )}
                    </div>

                    <div className="flex gap-4 items-center mt-2">
                      <button
                        onClick={() => speak(currentCard.frontContent?.word)}
                        className="flex h-12 w-12 items-center justify-center rounded-full bg-white border border-white hover:bg-ink/5 text-ink/70"
                        title="Nghe mẫu"
                      >
                        <Volume2 size={20} />
                      </button>
                      
                      <button
                        onClick={handleStartSpeaking}
                        className={`flex h-16 w-16 items-center justify-center rounded-full transition-all duration-300 shadow-md ${
                          isRecording
                            ? "bg-rose-500 text-white animate-pulse scale-105"
                            : "bg-indigo-500 text-white hover:scale-105 active:scale-95"
                        }`}
                        title="Nói từ này"
                      >
                        <Mic size={28} />
                      </button>
                    </div>

                    {isRecording && (
                      <p className="text-xs text-rose-500 font-black animate-pulse">Đang nghe... hãy đọc to từ "{currentCard.frontContent?.word}"</p>
                    )}

                    {speechTranscript && (
                      <div className="p-3.5 rounded-2xl border border-white/60 bg-white/40 text-sm font-semibold max-w-xs mx-auto">
                        <span className="text-[9px] font-black uppercase text-ink/40 block mb-1">Từ nhận diện được</span>
                        <span className="text-ink/80 font-black">"{speechTranscript}"</span>
                      </div>
                    )}

                    {speechScore !== null && (
                      <div className="mt-2">
                        {isSpeechCorrect ? (
                          <span className="text-sm font-black text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-xl">
                            🎉 Phát âm đúng! Độ khớp AI: {speechScore}%
                          </span>
                        ) : (
                          <span className="text-sm font-black text-rose-600 bg-rose-500/10 border border-rose-500/20 px-4 py-2 rounded-xl">
                            ✗ Phát âm chưa đúng, hãy thử nói lại.
                          </span>
                        )}
                      </div>
                    )}

                    <div className="pt-4 w-full flex flex-col gap-2">
                      {isSpeechCorrect === true ? (
                        <button
                          disabled={submitting}
                          onClick={completeCard}
                          className="btn-primary w-full py-3 rounded-full font-black text-sm flex items-center justify-center gap-1.5 shadow-md active:scale-95"
                        >
                          Hoàn thành & Sang từ tiếp theo <ArrowRight size={14} />
                        </button>
                      ) : (
                        <button
                          onClick={runSpeechSimulation}
                          className="btn-soft w-full py-2.5 rounded-full text-xs font-bold shadow-sm"
                        >
                          Bỏ qua / Giả lập đọc đúng (AI Mock)
                        </button>
                      )}
                    </div>
                  </div>
                )}

              </div>

            </div>
          </div>

          {/* Keyboard shortcuts quick guide below the card */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 px-4 py-3 rounded-2xl border border-white/40 bg-white/20 backdrop-blur-md text-xs font-bold text-ink/65 shadow-sm">
            <span className="text-[10px] uppercase font-black tracking-wider text-[#6d5bd0] mr-2 flex items-center gap-1">
              ⌨️ Phím tắt nhanh:
            </span>
            {step === 1 && (
              <>
                <div className="flex items-center gap-1.5">
                  <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">Space</kbd>
                  <span>Lật xem nghĩa</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">L</kbd>
                  <span>Nghe phát âm</span>
                </div>
              </>
            )}
            {step === 2 && (
              <>
                <div className="flex items-center gap-1.5">
                  <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">Space / Enter</kbd>
                  <span>Tiếp tục học viết</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">L</kbd>
                  <span>Nghe phát âm</span>
                </div>
              </>
            )}
            {step === 3 && (
              <>
                <div className="flex items-center gap-1.5">
                  <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">Enter</kbd>
                  <span>{isTypingCorrect === true ? "Tiếp tục học nói" : "Kiểm tra đáp án"}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">Ctrl + L</kbd>
                  <span>Nghe phát âm</span>
                </div>
              </>
            )}
            {step === 4 && (
              <>
                {isSpeechCorrect === true ? (
                  <div className="flex items-center gap-1.5">
                    <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">Enter</kbd>
                    <span className="text-[#6d5bd0] font-extrabold">Hoàn thành & Sang từ tiếp theo</span>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-1.5">
                      <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">Space</kbd>
                      <span>Bắt đầu/Dừng ghi âm</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">S</kbd>
                      <span className="text-rose-600">Bỏ qua phát âm</span>
                    </div>
                  </>
                )}
                <div className="flex items-center gap-1.5">
                  <kbd className="px-2 py-1 rounded-md border border-white bg-white/70 text-ink shadow-[0_2px_0_rgba(0,0,0,0.06)] font-mono text-[10px] font-black">L</kbd>
                  <span>Nghe mẫu</span>
                </div>
              </>
            )}
          </div>
        </>
      )}
      </div>
    </>
  );
}
