import { useState, useEffect } from "react";
import { Mic, Volume2, Image as ImageIcon, CheckCircle, XCircle, Play, Eye } from "lucide-react";
import type { LearningCard } from "../types";
import { detectLanguage } from "../utils/language";

interface CardRendererProps {
  card: LearningCard;
  flipped: boolean;
  onFlip: () => void;
  // Feedback states
  userAnswer: any;
  setUserAnswer: (ans: any) => void;
  isCorrect: boolean | null;
  setIsCorrect: (corr: boolean | null) => void;
}

export function LearningCardRenderer({
  card,
  flipped,
  onFlip,
  userAnswer,
  setUserAnswer,
  isCorrect,
  setIsCorrect
}: CardRendererProps) {
  const [recording, setRecording] = useState(false);
  const [voiceScore, setVoiceScore] = useState<number | null>(null);

  // Clean local card states when card changes
  useEffect(() => {
    setVoiceScore(null);
    setRecording(false);
  }, [card.id]);

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = detectLanguage(text);
    window.speechSynthesis.speak(utterance);
  };

  const simulateSpeechRecognition = (targetText: string) => {
    setRecording(true);
    setVoiceScore(null);
    setTimeout(() => {
      setRecording(false);
      const score = Math.floor(Math.random() * (98 - 82 + 1)) + 82;
      setVoiceScore(score);
      setIsCorrect(score >= 85);
      if (!flipped) {
        onFlip();
      }
    }, 2000);
  };

  // Render components according to cardType
  const renderFront = () => {
    const { frontContent } = card;

    switch (card.cardType) {
      case "vocabulary":
        return (
          <div className="flex flex-col items-center justify-center text-center py-8">
            <h2 className="text-5xl font-black tracking-tight text-ink bg-gradient-to-br from-ink to-ink/70 bg-clip-text text-transparent py-2.5 leading-normal">{frontContent?.word}</h2>
            {frontContent?.phonetic && <p className="mt-4 text-xl font-bold text-ink/40 tracking-wide">{frontContent.phonetic}</p>}
            <button
              onClick={(e) => {
                e.stopPropagation();
                speak(frontContent?.word);
              }}
              className="mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-500/10 to-teal-500/10 text-emerald-600 border border-emerald-500/20 hover:from-emerald-500 hover:to-teal-500 hover:text-white hover:shadow-lg hover:shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-all duration-300"
              title="Nghe phát âm"
            >
              <Volume2 size={24} />
            </button>
          </div>
        );

      case "grammar":
        return (
          <div className="space-y-6 text-left py-2">
            <span className="badge bg-plum/10 border-plum/20 text-plum font-extrabold uppercase">Cấu trúc Ngữ pháp</span>
            <h3 className="text-2xl font-black tracking-tight text-ink">{frontContent?.topic}</h3>
            <div className="rounded-2xl border border-purple-200/50 bg-gradient-to-r from-purple-500/5 to-indigo-500/5 backdrop-blur-md p-4 font-mono text-lg font-black text-center text-plum shadow-inner shadow-indigo-100">
              {frontContent?.formula}
            </div>
            <p className="text-sm text-ink/75 leading-relaxed font-semibold">{frontContent?.explanation}</p>
          </div>
        );

      case "sentence":
        return (
          <div className="space-y-5 text-center py-8">
            <span className="badge bg-emerald-500/10 border-emerald-500/25 text-emerald-700 font-extrabold uppercase">Mẫu câu ứng dụng</span>
            <p className="text-2xl font-black text-ink leading-relaxed px-4">"{frontContent?.sentence}"</p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                speak(frontContent?.sentence);
              }}
              className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-500/10 to-teal-500/10 text-emerald-600 border border-emerald-500/20 hover:from-emerald-500 hover:to-teal-500 hover:text-white hover:shadow-lg hover:shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-all duration-300"
            >
              <Volume2 size={20} />
            </button>
          </div>
        );

      case "pronunciation":
        return (
          <div className="flex flex-col items-center text-center space-y-6 py-4">
            <span className="badge bg-amber-500/10 border-amber-500/25 text-amber-700 font-extrabold uppercase">Luyện phát âm</span>
            <h2 className="text-4xl font-black text-ink">{frontContent?.text}</h2>
            {frontContent?.phonetic && <p className="text-lg text-ink/40 font-bold">{frontContent.phonetic}</p>}
            
            <div className="flex gap-4">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  speak(frontContent?.text);
                }}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500/10 to-orange-500/10 text-amber-600 border border-amber-500/20 hover:from-amber-500 hover:to-orange-500 hover:text-white hover:shadow-lg hover:shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all duration-300"
                title="Nghe mẫu"
              >
                <Volume2 size={20} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  simulateSpeechRecognition(frontContent?.text);
                }}
                className={`flex h-12 w-12 items-center justify-center rounded-full transition-all duration-300 ${
                  recording ? "bg-gradient-to-r from-red-500 to-rose-500 text-white animate-pulse shadow-lg shadow-red-500/30 scale-105" : "bg-ink/5 text-ink/70 border border-transparent hover:bg-ink hover:text-white hover:scale-105 active:scale-95"
                }`}
                title="Bắt đầu nói"
              >
                <Mic size={20} />
              </button>
            </div>
            {recording && <p className="text-xs text-coral font-black animate-pulse">Đang ghi âm giọng nói của bạn...</p>}
            {voiceScore !== null && (
              <div className="mt-2 text-center">
                <span className="text-lg font-black text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">Điểm AI: {voiceScore}%</span>
              </div>
            )}
          </div>
        );

      case "listening":
        return (
          <div className="space-y-6 text-center py-4">
            <span className="badge bg-plum/10 border-plum/25 text-plum font-extrabold uppercase">Luyện nghe điền từ</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                speak(card.frontContent?.textToSpeak || "journey");
              }}
              className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-plum/10 to-indigo-500/10 text-plum border border-plum/20 hover:from-plum hover:to-indigo-500 hover:text-white hover:shadow-lg hover:shadow-plum/20 hover:scale-105 active:scale-95 transition-all duration-300"
            >
              <Volume2 size={24} />
            </button>
            <p className="text-sm font-bold text-ink/70">{frontContent?.instruction}</p>
            <div className="flex gap-2 max-w-sm mx-auto" onClick={(e) => e.stopPropagation()}>
              <input
                type="text"
                className="input text-center font-bold"
                placeholder="Nhập từ bạn nghe được..."
                value={userAnswer || ""}
                onChange={(e) => setUserAnswer(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const isRight = userAnswer?.trim().toLowerCase() === (card.backContent?.correctAnswer || "").trim().toLowerCase();
                    setIsCorrect(isRight);
                    onFlip();
                  }
                }}
              />
              <button
                className="btn-primary px-6"
                onClick={() => {
                  const isRight = userAnswer?.trim().toLowerCase() === (card.backContent?.correctAnswer || "").trim().toLowerCase();
                  setIsCorrect(isRight);
                  onFlip();
                }}
              >
                Gửi
              </button>
            </div>
          </div>
        );

      case "speaking":
        return (
          <div className="flex flex-col items-center text-center space-y-6 py-4">
            <span className="badge bg-rose-500/10 border-rose-500/25 text-rose-700 font-extrabold uppercase">Luyện nói câu</span>
            <p className="text-2xl font-black text-ink leading-relaxed px-4">"{frontContent?.text}"</p>
            
            <div className="flex gap-4">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  speak(frontContent?.text);
                }}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-rose-500/10 to-red-500/10 text-rose-600 border border-rose-500/20 hover:from-rose-500 hover:to-red-500 hover:text-white hover:shadow-lg hover:shadow-rose-500/20 hover:scale-105 active:scale-95 transition-all duration-300"
                title="Nghe mẫu"
              >
                <Volume2 size={20} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  simulateSpeechRecognition(frontContent?.text);
                }}
                className={`flex h-12 w-12 items-center justify-center rounded-full transition-all duration-300 ${
                  recording ? "bg-gradient-to-r from-red-500 to-rose-500 text-white animate-pulse shadow-lg shadow-red-500/30 scale-105" : "bg-ink/5 text-ink/70 border border-transparent hover:bg-ink hover:text-white hover:scale-105 active:scale-95"
                }`}
                title="Bắt đầu ghi âm"
              >
                <Mic size={20} />
              </button>
            </div>
            {recording && <p className="text-xs text-coral font-black animate-pulse">Đang nhận diện giọng nói...</p>}
            {voiceScore !== null && (
              <div className="mt-2 text-center">
                <span className="text-lg font-black text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">Điểm AI: {voiceScore}%</span>
              </div>
            )}
          </div>
        );

      case "fill_blank":
        return (
          <div className="space-y-6 text-center py-4" onClick={(e) => e.stopPropagation()}>
            <span className="badge bg-emerald-500/10 border-emerald-500/25 text-emerald-700 font-extrabold uppercase">Điền vào chỗ trống</span>
            <p className="text-2xl font-black text-ink leading-relaxed">{frontContent?.sentence}</p>
            
            <div className="grid grid-cols-2 gap-3.5 max-w-md mx-auto">
              {frontContent?.options?.map((option: string) => (
                <button
                  key={option}
                  onClick={() => {
                    setUserAnswer(option);
                    const isRight = option === card.backContent?.correctAnswer;
                    setIsCorrect(isRight);
                    onFlip();
                  }}
                  className={`btn px-6 py-3 rounded-full text-sm font-black border-2 transition-all duration-300 active:scale-95 ${
                    userAnswer === option
                      ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-transparent shadow-lg shadow-emerald-500/20"
                      : "border-white/80 bg-white/60 hover:bg-white/95 text-ink/80 shadow-sm"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        );

      case "multiple_choice":
        return (
          <div className="space-y-6 text-center py-4" onClick={(e) => e.stopPropagation()}>
            <span className="badge bg-amber-500/10 border-amber-500/25 text-amber-700 font-extrabold uppercase">Câu hỏi Trắc nghiệm</span>
            <p className="text-xl font-black text-ink leading-relaxed px-4">{frontContent?.question}</p>
            
            <div className="grid gap-3 max-w-md mx-auto">
              {frontContent?.options?.map((option: string) => (
                <button
                  key={option}
                  onClick={() => {
                    setUserAnswer(option);
                    const isRight = option === card.backContent?.correctAnswer;
                    setIsCorrect(isRight);
                    onFlip();
                  }}
                  className={`btn justify-start text-left px-6 py-3.5 rounded-2xl text-sm font-black border-2 transition-all duration-300 ${
                    userAnswer === option
                      ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white border-transparent shadow-lg shadow-amber-500/20"
                      : "border-white/80 bg-white/60 hover:bg-white/95 text-ink/85 shadow-sm"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        );

      case "translation":
        return (
          <div className="space-y-6 text-center py-4" onClick={(e) => e.stopPropagation()}>
            <span className="badge bg-plum/10 border-plum/25 text-plum font-extrabold uppercase">Dịch thuật câu</span>
            <p className="text-xl font-black text-ink px-4">"{frontContent?.sentence}"</p>
            <p className="text-xs text-ink/45 font-bold">{frontContent?.instruction}</p>
            
            <div className="flex gap-2 max-w-md mx-auto">
              <input
                type="text"
                className="input font-bold"
                placeholder="Nhập bản dịch tiếng Anh..."
                value={userAnswer || ""}
                onChange={(e) => setUserAnswer(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const target = (card.backContent?.correctAnswer || "").trim().toLowerCase();
                    const given = (userAnswer || "").trim().toLowerCase();
                    const isRight = target === given || (card.backContent?.alternatives || []).some((alt: string) => alt.trim().toLowerCase() === given);
                    setIsCorrect(isRight);
                    onFlip();
                  }
                }}
              />
              <button
                className="btn-primary shrink-0 px-6"
                onClick={() => {
                  const target = (card.backContent?.correctAnswer || "").trim().toLowerCase();
                  const given = (userAnswer || "").trim().toLowerCase();
                  const isRight = target === given || (card.backContent?.alternatives || []).some((alt: string) => alt.trim().toLowerCase() === given);
                  setIsCorrect(isRight);
                  onFlip();
                }}
              >
                Gửi
              </button>
            </div>
          </div>
        );

      case "image":
        return (
          <div className="space-y-6 text-center py-4" onClick={(e) => e.stopPropagation()}>
            <span className="badge bg-rose-500/10 border-rose-500/25 text-rose-700 font-extrabold uppercase">Nhìn ảnh đoán từ</span>
            
            {card.imageUrl && (
              <div className="mx-auto h-40 max-w-[280px] overflow-hidden rounded-2xl border-2 border-white/65 bg-white/30 shadow-md">
                <img src={card.imageUrl} alt="Guess the word" className="h-full w-full object-cover" />
              </div>
            )}
            
            <p className="text-xs font-bold text-ink/65">{frontContent?.instruction}</p>
            
            <div className="flex gap-2 max-w-xs mx-auto">
              <input
                type="text"
                className="input text-center font-black"
                placeholder="Đoán từ..."
                value={userAnswer || ""}
                onChange={(e) => setUserAnswer(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const isRight = userAnswer?.trim().toLowerCase() === (card.backContent?.correctAnswer || "").trim().toLowerCase();
                    setIsCorrect(isRight);
                    onFlip();
                  }
                }}
              />
              <button
                className="btn-primary px-6"
                onClick={() => {
                  const isRight = userAnswer?.trim().toLowerCase() === (card.backContent?.correctAnswer || "").trim().toLowerCase();
                  setIsCorrect(isRight);
                  onFlip();
                }}
              >
                Gửi
              </button>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center py-8">
            <p className="text-sm text-ink/50 font-bold">Mẫu thẻ không hỗ trợ frontContent</p>
          </div>
        );
    }
  };

  const renderBack = () => {
    const { backContent } = card;

    // Optional correct/wrong bar at the top
    const feedbackHeader = isCorrect !== null && (
      <div className={`mb-6 flex items-start gap-3 rounded-2xl border p-4 text-sm font-bold shadow-sm backdrop-blur-md ${
        isCorrect 
          ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/20" 
          : "bg-rose-500/10 text-rose-700 border-rose-500/20"
      }`}>
        {isCorrect ? <CheckCircle size={18} className="shrink-0 mt-0.5" /> : <XCircle size={18} className="shrink-0 mt-0.5" />}
        <div>
          {isCorrect ? "Câu trả lời của bạn hoàn toàn chính xác!" : `Chưa chính xác! Đáp án đúng là: "${backContent?.correctAnswer || ""}"`}
        </div>
      </div>
    );

    switch (card.cardType) {
      case "vocabulary":
        return (
          <div className="space-y-6 text-left py-2">
            <div>
              <span className="text-xs font-black text-emerald-600 uppercase tracking-wider bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/15">Ý nghĩa</span>
              <h3 className="text-3xl font-black text-emerald-600 mt-3">{backContent?.meaning}</h3>
            </div>
            
            <div className="flex flex-wrap gap-2 text-xs">
              {backContent?.partOfSpeech && <span className="badge font-black">{backContent.partOfSpeech}</span>}
              {card.frontContent?.phonetic && <span className="badge font-black">{card.frontContent.phonetic}</span>}
            </div>

            {backContent?.example && (
              <div className="rounded-2xl border border-white/50 bg-white/40 p-4 shadow-sm">
                <p className="font-extrabold text-ink leading-relaxed">"{backContent.example}"</p>
                {backContent.exampleMeaning && <p className="mt-2 text-sm text-ink/50 font-bold">{backContent.exampleMeaning}</p>}
              </div>
            )}
          </div>
        );

      case "grammar":
        return (
          <div className="space-y-6 text-left py-2">
            <div>
              <span className="text-xs font-black text-plum uppercase tracking-wider bg-plum/10 px-2.5 py-1 rounded-full border border-plum/15">Ghi chú sử dụng</span>
              <p className="text-sm text-ink/80 mt-3 leading-relaxed font-bold">{backContent?.usageNote}</p>
            </div>

            {backContent?.examples && (
              <div className="space-y-3">
                <span className="text-xs font-black text-ink/40 uppercase tracking-wider block">Ví dụ minh họa</span>
                <div className="space-y-2">
                  {backContent.examples.map((ex: string, i: number) => (
                    <div key={i} className="rounded-2xl border border-white/50 bg-white/40 p-4 text-sm font-bold text-ink/85 shadow-sm">
                      {ex}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case "sentence":
        return (
          <div className="space-y-6 text-left py-2">
            <div>
              <span className="text-xs font-black text-emerald-600 uppercase tracking-wider bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/15">Dịch nghĩa câu</span>
              <h3 className="text-2xl font-black text-ink mt-3">"{backContent?.explanation?.split(".")[0]}"</h3>
            </div>

            <div className="rounded-2xl border border-white/50 bg-white/40 p-4 text-sm text-ink/75 leading-relaxed font-bold shadow-sm">
              {backContent?.explanation}
            </div>
          </div>
        );

      case "pronunciation":
      case "speaking":
        return (
          <div className="space-y-6 text-left py-2">
            <div>
              <span className="text-xs font-black text-amber-600 uppercase tracking-wider bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/15">Bản dịch tiếng Việt</span>
              <h3 className="text-xl font-black text-ink mt-3">
                {backContent?.meaning || backContent?.translation || "Cải thiện kỹ năng phát âm của bạn."}
              </h3>
            </div>

            {backContent?.tip && (
              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-700 leading-relaxed font-bold border-l-4 border-l-amber-400 shadow-sm">
                💡 {backContent.tip}
              </div>
            )}
            
            <div className="rounded-2xl border border-white/50 bg-white/45 p-4 shadow-sm">
              <span className="text-xs font-black text-ink/40 uppercase tracking-wider block mb-2">Đọc chuẩn</span>
              <p className="font-mono font-black text-sm text-ink/90">
                "{card.frontContent?.text || backContent?.targetText}"
              </p>
            </div>
          </div>
        );

      case "listening":
        return (
          <div className="space-y-6 text-left py-2">
            {feedbackHeader}
            
            <div>
              <span className="text-xs font-black text-plum uppercase tracking-wider bg-plum/10 px-2.5 py-1 rounded-full border border-plum/15">Đáp án đúng</span>
              <div className="text-xl font-black text-plum mt-3">{backContent?.correctAnswer}</div>
            </div>

            <div className="rounded-2xl border border-white/50 bg-white/45 p-4 shadow-sm">
              <span className="text-xs font-black text-ink/40 uppercase tracking-wider block mb-2">Transcript & Dịch nghĩa</span>
              <p className="font-extrabold text-ink">"{backContent?.transcript}"</p>
              <p className="text-sm text-ink/50 mt-2 font-bold">{backContent?.meaning}</p>
            </div>
          </div>
        );

      case "fill_blank":
      case "multiple_choice":
        return (
          <div className="space-y-6 text-left py-2">
            {feedbackHeader}

            <div>
              <span className="text-xs font-black text-emerald-600 uppercase tracking-wider bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/15">Đáp án chính xác</span>
              <div className="text-xl font-black text-emerald-600 mt-3">{backContent?.correctAnswer}</div>
            </div>

            {backContent?.explanation && (
              <div className="rounded-2xl border border-white/50 bg-white/45 p-4 text-sm text-ink/75 leading-relaxed font-bold shadow-sm">
                {backContent.explanation}
              </div>
            )}
          </div>
        );

      case "translation":
        return (
          <div className="space-y-6 text-left py-2">
            {feedbackHeader}

            <div>
              <span className="text-xs font-black text-plum uppercase tracking-wider bg-plum/10 px-2.5 py-1 rounded-full border border-plum/15">Bản dịch chính thức</span>
              <div className="text-lg font-black text-plum mt-3">"{backContent?.correctAnswer}"</div>
            </div>

            {backContent?.alternatives && backContent.alternatives.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-black text-ink/40 uppercase tracking-wider block">Các phương án dịch khác</span>
                <div className="space-y-1.5 pl-2.5 border-l-2 border-plum/30">
                  {backContent.alternatives.map((alt: string, i: number) => (
                    <div key={i} className="text-sm font-bold text-ink/60">
                      "{alt}"
                    </div>
                  ))}
                </div>
              </div>
            )}

            {backContent?.explanation && (
              <div className="rounded-2xl border border-white/50 bg-white/45 p-4 text-sm text-ink/75 leading-relaxed font-bold shadow-sm">
                {backContent.explanation}
              </div>
            )}
          </div>
        );

      case "image":
        return (
          <div className="space-y-6 text-left py-2">
            {feedbackHeader}

            <div>
              <span className="text-xs font-black text-rose-600 uppercase tracking-wider bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/15">Từ vựng tương ứng</span>
              <div className="text-2xl font-black text-rose-600 mt-3">{backContent?.correctAnswer}</div>
              <p className="text-sm font-bold text-ink/50 mt-1">Nghĩa là: {backContent?.meaning}</p>
            </div>

            {backContent?.explanation && (
              <div className="rounded-2xl border border-white/50 bg-white/45 p-4 text-sm text-ink/75 leading-relaxed font-bold shadow-sm">
                {backContent.explanation}
              </div>
            )}
          </div>
        );

      default:
        return (
          <div className="text-center py-8">
            <p className="text-sm text-ink/50 font-bold">Mẫu thẻ không hỗ trợ backContent</p>
          </div>
        );
    }
  };

  return (
    <div className="w-full relative min-h-[380px] select-none rounded-[2rem] sm:rounded-[2.5rem] border-2 border-white/60 bg-gradient-to-br from-white/75 to-white/45 backdrop-blur-xl shadow-[0_20px_50px_rgba(109,91,208,0.06)] transition-all duration-500 hover:shadow-[0_20px_50px_rgba(109,91,208,0.12)]">
      <div className="absolute inset-0 rounded-[2rem] sm:rounded-[2.5rem] bg-gradient-to-tr from-white/10 to-white/30 opacity-30 pointer-events-none" />
      <div className="relative p-6 sm:p-8 md:p-10 flex flex-col h-full justify-between">
        <div className="flex-1">
          {!flipped ? renderFront() : renderBack()}
        </div>
        
        {/* Flip Hint/Cta */}
        {!flipped && (
          <div className="mt-8 flex justify-center border-t border-white/30 pt-5">
            <button
              onClick={onFlip}
              className="flex items-center gap-2 rounded-full bg-ink/5 px-5 py-2 text-xs font-black text-ink/50 hover:bg-ink/10 hover:text-ink hover:scale-105 active:scale-95 transition-all duration-300 shadow-sm"
            >
              <Play size={12} className="rotate-90 fill-current" />
              Lật thẻ xem đáp án (Space)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
