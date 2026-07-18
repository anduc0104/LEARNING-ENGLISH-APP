import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, Trash2, Volume2, Plus, Eye, FileJson } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { api, getErrorMessage } from "../../services/api";
import type { ApiItem, Deck, LearningCard } from "../../types";
import { detectLanguage } from "../../utils/language";

export function DeckDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const deckId = Number(id);

  const [deck, setDeck] = useState<Deck | null>(null);
  const [cardType, setCardType] = useState<string>("vocabulary");
  
  // Custom Dynamic Form Fields based on cardType
  const [formFields, setFormFields] = useState<Record<string, string>>({
    // vocabulary
    word: "", meaning: "", phonetic: "", partOfSpeech: "", example: "", exampleMeaning: "",
    // grammar
    topic: "", formula: "", explanation: "", examples: "", usageNote: "",
    // sentence / pronunciation / speaking
    sentence: "", text: "", instruction: "", translation: "", targetText: "", tip: "",
    // listening / fill_blank / multiple_choice / translation / image
    question: "", options: "", correctAnswer: "", transcript: "", alternatives: "", imageUrl: "",
    textToSpeak: ""
  });

  const [importText, setImportText] = useState("");
  const [importResult, setImportResult] = useState<any>(null);
  const [error, setError] = useState("");

  const loadDeck = () =>
    api
      .get<ApiItem<Deck>>(`/decks/${deckId}`)
      .then(({ data }) => setDeck(data.data))
      .catch((err) => setError(getErrorMessage(err)));

  useEffect(() => {
    if (Number.isFinite(deckId)) loadDeck();
  }, [deckId]);

  const updateField = (key: string, value: string) => {
    setFormFields((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddCard = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    let frontContent: any = {};
    let backContent: any = {};
    let audioUrl = "";
    let imageUrl = formFields.imageUrl || "";

    // Build frontContent & backContent structures based on selected type
    if (cardType === "vocabulary") {
      frontContent = { word: formFields.word, phonetic: formFields.phonetic };
      backContent = {
        meaning: formFields.meaning,
        partOfSpeech: formFields.partOfSpeech,
        example: formFields.example,
        exampleMeaning: formFields.exampleMeaning
      };
    } else if (cardType === "grammar") {
      frontContent = {
        topic: formFields.topic,
        formula: formFields.formula,
        explanation: formFields.explanation
      };
      backContent = {
        examples: formFields.examples ? formFields.examples.split("\n").filter(Boolean) : [],
        usageNote: formFields.usageNote
      };
    } else if (cardType === "sentence") {
      frontContent = { sentence: formFields.sentence };
      backContent = { explanation: formFields.explanation };
    } else if (cardType === "pronunciation") {
      frontContent = { text: formFields.text, phonetic: formFields.phonetic, instruction: formFields.instruction };
      backContent = { meaning: formFields.meaning, tip: formFields.tip };
    } else if (cardType === "speaking") {
      frontContent = { text: formFields.text, instruction: formFields.instruction };
      backContent = { translation: formFields.translation, targetText: formFields.text };
    } else if (cardType === "listening") {
      frontContent = { instruction: formFields.instruction, textToSpeak: formFields.textToSpeak };
      backContent = { correctAnswer: formFields.correctAnswer, transcript: formFields.transcript, meaning: formFields.meaning };
    } else if (cardType === "fill_blank") {
      frontContent = {
        sentence: formFields.sentence,
        options: formFields.options ? formFields.options.split(",").map(o => o.trim()) : []
      };
      backContent = { correctAnswer: formFields.correctAnswer, explanation: formFields.explanation };
    } else if (cardType === "multiple_choice") {
      frontContent = {
        question: formFields.question,
        options: formFields.options ? formFields.options.split(",").map(o => o.trim()) : []
      };
      backContent = { correctAnswer: formFields.correctAnswer, explanation: formFields.explanation };
    } else if (cardType === "translation") {
      frontContent = { sentence: formFields.sentence, instruction: formFields.instruction };
      backContent = {
        correctAnswer: formFields.correctAnswer,
        alternatives: formFields.alternatives ? formFields.alternatives.split("\n").filter(Boolean) : [],
        explanation: formFields.explanation
      };
    } else if (cardType === "image") {
      frontContent = { imageUrl: formFields.imageUrl, instruction: formFields.instruction };
      backContent = { correctAnswer: formFields.correctAnswer, meaning: formFields.meaning, explanation: formFields.explanation };
    }

    try {
      await api.post("/cards", {
        deckId,
        cardType,
        frontContent,
        backContent,
        difficulty: 0,
        audioUrl,
        imageUrl
      });

      // Reset specific fields
      setFormFields({
        word: "", meaning: "", phonetic: "", partOfSpeech: "", example: "", exampleMeaning: "",
        topic: "", formula: "", explanation: "", examples: "", usageNote: "",
        sentence: "", text: "", instruction: "", translation: "", targetText: "", tip: "",
        question: "", options: "", correctAnswer: "", transcript: "", alternatives: "", imageUrl: "",
        textToSpeak: ""
      });
      loadDeck();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const deleteCard = async (cardId: number, previewText: string) => {
    if (!confirm(`Xóa thẻ học "${previewText}"?`)) return;
    await api.delete(`/cards/${cardId}`);
    loadDeck();
  };

  const speak = (word: string) => {
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = detectLanguage(word);
    window.speechSynthesis.speak(utterance);
  };

  const previewImport = async () => {
    setError("");
    try {
      const { data } = await api.post(`/decks/${deckId}/import`, { payload: importText, preview: true });
      setImportResult(data);
    } catch (err: any) {
      setImportResult(err.response?.data ?? null);
      setError(getErrorMessage(err));
    }
  };

  const runImport = async () => {
    setError("");
    try {
      const { data } = await api.post(`/decks/${deckId}/import`, { payload: importText, preview: false });
      setImportResult(data);
      setImportText("");
      loadDeck();
    } catch (err: any) {
      setImportResult(err.response?.data ?? null);
      setError(getErrorMessage(err));
    }
  };

  const getCardPreviewText = (card: LearningCard) => {
    const front = card.frontContent;
    if (front?.word) return front.word;
    if (front?.topic) return front.topic;
    if (front?.sentence) return front.sentence;
    if (front?.text) return front.text;
    if (front?.question) return front.question;
    if (front?.instruction) return front.instruction;
    return `Thẻ học #${card.id}`;
  };

  const getCardBackPreviewText = (card: LearningCard) => {
    const back = card.backContent;
    if (back?.meaning) return back.meaning;
    if (back?.explanation) return back.explanation;
    if (back?.correctAnswer) return `Đáp án: ${back.correctAnswer}`;
    if (back?.translation) return back.translation;
    return "-";
  };

  const cardTypeLabels: Record<string, string> = {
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

  if (!deck) {
    return (
      <>
        <button className="btn-soft" onClick={() => navigate("/decks")}>
          <ArrowLeft size={17} /> Quay lại
        </button>
        <div className="mt-5 text-sm text-ink/60">Đang tải chi tiết bộ thẻ...</div>
      </>
    );
  }

  const cardsCount = deck.cards?.length ?? 0;

  return (
    <>
      <PageHeader
        eyebrow={deck.topic || "Bộ thẻ học"}
        title={deck.title}
        action={
          <>
            {cardsCount > 0 && (
              <Link className="btn-primary shadow-sm" to={`/learn`}>
                <BookOpen size={17} /> Học thẻ mới
              </Link>
            )}
            <Link className="btn-soft shadow-sm" to="/decks">
              <ArrowLeft size={17} /> Danh sách bộ thẻ
            </Link>
          </>
        }
      />

      {error && <div className="mb-6 rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm font-bold text-coral">{error}</div>}

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        {/* Dynamic Card Creator & JSON Importer */}
        <section className="space-y-6">
          <div className="panel p-6 shadow-md border-white/50 bg-white/50">
            <h2 className="section-title mb-4 flex items-center gap-2">
              <Plus size={18} className="text-purple-600" /> Thêm thẻ học mới
            </h2>
            
            <div className="mb-4">
              <label className="block text-[10px] font-black text-ink/40 uppercase tracking-widest mb-1.5">Loại thẻ học (Card Type)</label>
              <select
                className="input py-2.5 font-bold cursor-pointer bg-white/80"
                value={cardType}
                onChange={(e) => setCardType(e.target.value)}
              >
                {Object.entries(cardTypeLabels).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>

            <form onSubmit={handleAddCard} className="space-y-4">
              {/* Conditional inputs depending on cardType */}
              {cardType === "vocabulary" && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <input className="input" placeholder="Từ tiếng Anh (word)" value={formFields.word} onChange={(e) => updateField("word", e.target.value)} required />
                  <input className="input" placeholder="Nghĩa tiếng Việt (meaning)" value={formFields.meaning} onChange={(e) => updateField("meaning", e.target.value)} required />
                  <input className="input" placeholder="Phiên âm (/im'pru:v/)" value={formFields.phonetic} onChange={(e) => updateField("phonetic", e.target.value)} />
                  <input className="input" placeholder="Loại từ (noun, verb...)" value={formFields.partOfSpeech} onChange={(e) => updateField("partOfSpeech", e.target.value)} />
                  <textarea className="input sm:col-span-2" placeholder="Ví dụ tiếng Anh" value={formFields.example} onChange={(e) => updateField("example", e.target.value)} rows={2} />
                  <textarea className="input sm:col-span-2" placeholder="Dịch ví dụ tiếng Việt" value={formFields.exampleMeaning} onChange={(e) => updateField("exampleMeaning", e.target.value)} rows={2} />
                </div>
              )}

              {cardType === "grammar" && (
                <div className="space-y-3">
                  <input className="input" placeholder="Chủ đề ngữ pháp (ví dụ: Thì hiện tại đơn)" value={formFields.topic} onChange={(e) => updateField("topic", e.target.value)} required />
                  <input className="input font-mono font-bold text-plum" placeholder="Công thức (S + V(s/es))" value={formFields.formula} onChange={(e) => updateField("formula", e.target.value)} required />
                  <textarea className="input" placeholder="Giải thích cách dùng..." value={formFields.explanation} onChange={(e) => updateField("explanation", e.target.value)} rows={2} />
                  <textarea className="input font-semibold" placeholder="Các ví dụ minh họa (Mỗi dòng một ví dụ)" value={formFields.examples} onChange={(e) => updateField("examples", e.target.value)} rows={3} />
                  <textarea className="input text-xs" placeholder="Ghi chú sử dụng bổ sung..." value={formFields.usageNote} onChange={(e) => updateField("usageNote", e.target.value)} rows={2} />
                </div>
              )}

              {cardType === "sentence" && (
                <div className="space-y-3">
                  <textarea className="input" placeholder="Câu mẫu tiếng Anh..." value={formFields.sentence} onChange={(e) => updateField("sentence", e.target.value)} rows={2} required />
                  <textarea className="input" placeholder="Giải thích ngữ pháp hoặc Dịch nghĩa..." value={formFields.explanation} onChange={(e) => updateField("explanation", e.target.value)} rows={3} required />
                </div>
              )}

              {cardType === "pronunciation" && (
                <div className="space-y-3">
                  <input className="input" placeholder="Từ / Cụm từ cần phát âm" value={formFields.text} onChange={(e) => updateField("text", e.target.value)} required />
                  <input className="input" placeholder="Phiên âm (/.../)" value={formFields.phonetic} onChange={(e) => updateField("phonetic", e.target.value)} />
                  <input className="input text-xs" placeholder="Nghĩa tiếng Việt" value={formFields.meaning} onChange={(e) => updateField("meaning", e.target.value)} />
                  <input className="input text-xs" placeholder="Hướng dẫn phát âm ngắn gọn" value={formFields.instruction} onChange={(e) => updateField("instruction", e.target.value)} />
                  <textarea className="input text-xs" placeholder="Mẹo đặt lưỡi, khẩu hình miệng..." value={formFields.tip} onChange={(e) => updateField("tip", e.target.value)} rows={2} />
                </div>
              )}

              {cardType === "speaking" && (
                <div className="space-y-3">
                  <textarea className="input font-bold" placeholder="Câu tiếng Anh cần đọc mẫu..." value={formFields.text} onChange={(e) => updateField("text", e.target.value)} rows={2} required />
                  <input className="input text-xs" placeholder="Dịch nghĩa tiếng Việt" value={formFields.translation} onChange={(e) => updateField("translation", e.target.value)} />
                  <input className="input text-xs" placeholder="Hướng dẫn/Yêu cầu (ví dụ: Bấm nút nói...)" value={formFields.instruction} onChange={(e) => updateField("instruction", e.target.value)} />
                </div>
              )}

              {cardType === "listening" && (
                <div className="space-y-3">
                  <input className="input font-bold" placeholder="Từ/Câu hệ thống sẽ phát âm" value={formFields.textToSpeak} onChange={(e) => updateField("textToSpeak", e.target.value)} required />
                  <input className="input text-xs" placeholder="Hướng dẫn (Nghe và điền từ vào chỗ trống...)" value={formFields.instruction} onChange={(e) => updateField("instruction", e.target.value)} />
                  <input className="input" placeholder="Đáp án đúng cần điền" value={formFields.correctAnswer} onChange={(e) => updateField("correctAnswer", e.target.value)} required />
                  <textarea className="input text-xs" placeholder="Toàn bộ đoạn văn mẫu (Transcript)" value={formFields.transcript} onChange={(e) => updateField("transcript", e.target.value)} rows={2} />
                  <input className="input text-xs" placeholder="Dịch nghĩa tiếng Việt câu nghe" value={formFields.meaning} onChange={(e) => updateField("meaning", e.target.value)} />
                </div>
              )}

              {cardType === "fill_blank" && (
                <div className="space-y-3">
                  <textarea className="input" placeholder="Câu chứa chỗ trống (ví dụ: She ____ going home.)" value={formFields.sentence} onChange={(e) => updateField("sentence", e.target.value)} rows={2} required />
                  <input className="input" placeholder="Danh sách đáp án lựa chọn (phân cách bằng dấu phẩy: is, are, am)" value={formFields.options} onChange={(e) => updateField("options", e.target.value)} required />
                  <input className="input" placeholder="Đáp án chính xác" value={formFields.correctAnswer} onChange={(e) => updateField("correctAnswer", e.target.value)} required />
                  <textarea className="input text-xs" placeholder="Giải thích quy tắc ngữ pháp..." value={formFields.explanation} onChange={(e) => updateField("explanation", e.target.value)} rows={2} />
                </div>
              )}

              {cardType === "multiple_choice" && (
                <div className="space-y-3">
                  <textarea className="input" placeholder="Câu hỏi trắc nghiệm..." value={formFields.question} onChange={(e) => updateField("question", e.target.value)} rows={2} required />
                  <input className="input" placeholder="Danh sách các tùy chọn (phân cách bằng dấu phẩy)" value={formFields.options} onChange={(e) => updateField("options", e.target.value)} required />
                  <input className="input" placeholder="Đáp án chính xác giống hệt một trong các tùy chọn" value={formFields.correctAnswer} onChange={(e) => updateField("correctAnswer", e.target.value)} required />
                  <textarea className="input text-xs" placeholder="Giải thích tại sao đáp án đó đúng..." value={formFields.explanation} onChange={(e) => updateField("explanation", e.target.value)} rows={2} />
                </div>
              )}

              {cardType === "translation" && (
                <div className="space-y-3">
                  <textarea className="input font-bold" placeholder="Câu nguồn cần dịch (ví dụ câu Tiếng Việt)" value={formFields.sentence} onChange={(e) => updateField("sentence", e.target.value)} rows={2} required />
                  <input className="input text-xs" placeholder="Hướng dẫn dịch" value={formFields.instruction} onChange={(e) => updateField("instruction", e.target.value)} />
                  <textarea className="input font-mono" placeholder="Bản dịch Tiếng Anh chính xác" value={formFields.correctAnswer} onChange={(e) => updateField("correctAnswer", e.target.value)} rows={2} required />
                  <textarea className="input text-xs font-mono" placeholder="Các phương án dịch khác (Mỗi dòng một phương án)" value={formFields.alternatives} onChange={(e) => updateField("alternatives", e.target.value)} rows={2} />
                  <textarea className="input text-xs" placeholder="Giải thích các cụm từ, ngữ pháp trong câu..." value={formFields.explanation} onChange={(e) => updateField("explanation", e.target.value)} rows={2} />
                </div>
              )}

              {cardType === "image" && (
                <div className="space-y-3">
                  <input className="input" placeholder="Đường dẫn ảnh trực tuyến (Image URL)" value={formFields.imageUrl} onChange={(e) => updateField("imageUrl", e.target.value)} required />
                  <input className="input text-xs" placeholder="Hướng dẫn (Đoán từ tiếng Anh trong ảnh...)" value={formFields.instruction} onChange={(e) => updateField("instruction", e.target.value)} />
                  <input className="input" placeholder="Từ tiếng Anh chính xác" value={formFields.correctAnswer} onChange={(e) => updateField("correctAnswer", e.target.value)} required />
                  <input className="input text-xs" placeholder="Nghĩa tiếng Việt của từ" value={formFields.meaning} onChange={(e) => updateField("meaning", e.target.value)} />
                  <textarea className="input text-xs" placeholder="Giải thích chi tiết..." value={formFields.explanation} onChange={(e) => updateField("explanation", e.target.value)} rows={2} />
                </div>
              )}

              <button className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 shadow-sm">
                <Plus size={18} /> Thêm thẻ học mới
              </button>
            </form>
          </div>

          {/* JSON Importer */}
          <div className="panel p-6 shadow-md border-white/50 bg-white/50">
            <h2 className="section-title mb-2 flex items-center gap-2">
              <FileJson size={18} className="text-plum" /> Nhập JSON hàng loạt
            </h2>
            <p className="text-xs font-bold text-ink/40 mb-3 leading-relaxed">
              Cho phép nhập hàng loạt thẻ học ở bất kỳ định dạng nào (tương thích cấu trúc LearningCard).
            </p>
            <textarea
              className="input min-h-32 font-mono text-[11px] bg-white/80"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='[
  {
    "cardType": "vocabulary",
    "frontContent": {"word": "example", "phonetic": "/ɪɡˈzɑːm.pəl/"},
    "backContent": {"meaning": "ví dụ", "partOfSpeech": "danh từ"}
  }
]'
            />
            <div className="mt-4 flex gap-2.5">
              <button className="btn-soft text-xs py-2 px-4 shadow-sm min-h-0" type="button" onClick={previewImport}>
                <Eye size={15} /> Kiểm tra trước
              </button>
              <button className="btn-primary text-xs py-2 px-4 shadow-sm min-h-0" type="button" onClick={runImport}>
                <FileJson size={15} /> Nhập dữ liệu
              </button>
            </div>
            {importResult && (
              <div className="mt-4 rounded-2xl border border-white/60 bg-white/40 p-4 text-xs font-semibold shadow-inner">
                {"imported" in importResult && <div className="text-emerald-600 font-black">Đã nạp thành công: {importResult.imported} thẻ.</div>}
                {"total" in importResult && <div className="text-ink/50 font-bold mt-1">Tổng dòng kiểm tra: {importResult.total}</div>}
                {importResult.errors?.map((err: any) => (
                  <div className="mt-1.5 text-coral font-bold" key={`${err.row}-${err.field}`}>
                    Dòng {err.row}: {err.field} {err.message}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Learning Cards List inside Deck */}
        <section className="panel p-6 shadow-md border-white/50 bg-white/50 flex flex-col h-fit">
          <div className="mb-4 flex items-center justify-between border-b border-white/30 pb-3">
            <h2 className="section-title">Danh sách thẻ ({cardsCount})</h2>
            <span className="badge font-extrabold">{deck.level || "Tất cả"}</span>
          </div>

          <div className="divide-y divide-white/20 overflow-hidden rounded-[1.5rem] border border-white/40 shadow-sm bg-white/40 backdrop-blur-md">
            {deck.cards?.map((card) => {
              const previewFront = getCardPreviewText(card);
              return (
                <div className="grid gap-3 p-4 sm:grid-cols-[1fr_auto] hover:bg-white/45 transition duration-300" key={card.id}>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="badge font-black text-[9px] bg-purple-500/10 text-purple-600 border-purple-500/10">
                        {cardTypeLabels[card.cardType] || card.cardType}
                      </span>
                      <span className="text-base font-bold text-ink truncate max-w-[280px]">
                        {previewFront}
                      </span>
                      {card.frontContent?.word && (
                        <button className="text-ink/40 hover:text-ink transition shrink-0 p-1 hover:scale-110 active:scale-95" onClick={() => speak(card.frontContent.word)} title="Phát âm">
                          <Volume2 size={15} />
                        </button>
                      )}
                    </div>
                    <div className="mt-1.5 text-sm font-black text-emerald-600">
                      {getCardBackPreviewText(card)}
                    </div>
                  </div>
                  <div className="flex items-center">
                    <button
                      className="btn-soft text-coral hover:bg-coral/10 hover:text-coral border-coral/20 p-2 min-h-0 rounded-full hover:scale-110 active:scale-95 shadow-sm"
                      onClick={() => deleteCard(card.id, previewFront)}
                      title="Xóa thẻ"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
            {cardsCount === 0 && (
              <div className="p-12 text-center text-sm text-ink/40 font-bold">
                Bộ thẻ học này hiện chưa có thẻ nào. Hãy nhập JSON hoặc dùng công cụ ở bên trái để thêm!
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
