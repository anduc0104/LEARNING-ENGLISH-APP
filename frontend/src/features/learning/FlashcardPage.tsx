import { useEffect, useMemo, useState } from "react";
import { BadgeCheck, Brain, RotateCcw, ThumbsDown, ThumbsUp, Volume2 } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { api, getErrorMessage } from "../../services/api";
import type { ApiList, Vocabulary } from "../../types";

const ratings = [
  { value: "forgot", label: "Chưa nhớ", icon: ThumbsDown, className: "btn-danger" },
  { value: "hard", label: "Khó nhớ", icon: Brain, className: "btn-soft" },
  { value: "good", label: "Biết rồi", icon: ThumbsUp, className: "btn-soft" },
  { value: "easy", label: "Dễ", icon: BadgeCheck, className: "btn-soft" },
  { value: "very_easy", label: "Rất dễ", icon: BadgeCheck, className: "btn-primary" }
];

export function FlashcardPage() {
  const [words, setWords] = useState<Vocabulary[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [error, setError] = useState("");
  const current = words[index];

  const progressText = useMemo(() => (words.length ? `${index + 1}/${words.length}` : "0/0"), [index, words.length]);

  useEffect(() => {
    api
      .get<ApiList<Vocabulary>>("/vocabularies")
      .then(({ data }) => setWords(data.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  const speak = () => {
    if (!current) return;
    const utterance = new SpeechSynthesisUtterance(current.word);
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  };

  const review = async (rating: string) => {
    if (!current) return;
    await api.post("/learning/review", { vocabularyId: current.id, rating });
    setFlipped(false);
    setIndex((value) => (value + 1) % Math.max(words.length, 1));
  };

  return (
    <>
      <PageHeader eyebrow="Thẻ học" title="Học từ vựng" />
      {error && <div className="mb-4 rounded-md border border-coral/30 bg-coral/10 px-3 py-2 text-sm text-coral">{error}</div>}
      {!current ? (
        <div className="panel rounded-md p-6 text-sm text-ink/60">Chưa có từ vựng để học.</div>
      ) : (
        <section className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <button
            className="panel min-h-[360px] rounded-md p-6 text-left transition hover:border-mint"
            onClick={() => setFlipped((value) => !value)}
          >
            <div className="mb-6 flex items-center justify-between gap-3">
              <span className="badge">{progressText}</span>
              <span className="badge">{current.level || "A1"}</span>
            </div>
            {!flipped ? (
              <div className="flex min-h-60 flex-col items-center justify-center text-center">
                <div className="text-5xl font-black text-ink">{current.word}</div>
                {current.phonetic && <div className="mt-4 text-lg text-ink/55">{current.phonetic}</div>}
                <div className="mt-5 text-sm font-semibold text-mint">{current.topic || "Chung"}</div>
              </div>
            ) : (
              <div className="mx-auto flex min-h-60 max-w-2xl flex-col justify-center">
                <div className="text-3xl font-bold text-mint">{current.meaning}</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {current.partOfSpeech && <span className="badge">{current.partOfSpeech}</span>}
                  {current.topic && <span className="badge">{current.topic}</span>}
                </div>
                {current.example && <p className="mt-6 text-lg font-semibold">{current.example}</p>}
                {current.exampleMeaning && <p className="mt-2 text-sm text-ink/60">{current.exampleMeaning}</p>}
              </div>
            )}
          </button>
          <aside className="space-y-3">
            <button className="btn-soft w-full" onClick={speak}>
              <Volume2 size={17} /> Nghe phát âm
            </button>
            <button className="btn-soft w-full" onClick={() => setFlipped((value) => !value)}>
              <RotateCcw size={17} /> Lật thẻ
            </button>
            <div className="panel rounded-md p-3">
              <div className="mb-3 text-sm font-bold">Đánh giá</div>
              <div className="grid gap-2">
                {ratings.map((rating) => (
                  <button className={`${rating.className} w-full`} key={rating.value} onClick={() => review(rating.value)}>
                    <rating.icon size={17} /> {rating.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </section>
      )}
    </>
  );
}
