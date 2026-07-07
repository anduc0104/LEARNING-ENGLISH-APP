import { useEffect, useState } from "react";
import { BadgeCheck, Brain, CheckCircle2, ThumbsDown, ThumbsUp, Volume2 } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { api, getErrorMessage } from "../../services/api";
import type { ApiList, Progress } from "../../types";

const ratings = [
  { value: "forgot", label: "Chưa nhớ", icon: ThumbsDown, className: "btn-danger" },
  { value: "hard", label: "Khó nhớ", icon: Brain, className: "btn-soft" },
  { value: "good", label: "Biết rồi", icon: ThumbsUp, className: "btn-soft" },
  { value: "easy", label: "Dễ", icon: BadgeCheck, className: "btn-soft" },
  { value: "very_easy", label: "Rất dễ", icon: BadgeCheck, className: "btn-primary" }
];

export function ReviewTodayPage() {
  const [items, setItems] = useState<Progress[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [error, setError] = useState("");
  const current = items[0];
  const word = current?.vocabulary;

  const loadDue = () =>
    api
      .get<ApiList<Progress>>("/learning/due-today")
      .then(({ data }) => setItems(data.data))
      .catch((err) => setError(getErrorMessage(err)));

  useEffect(() => {
    loadDue();
  }, []);

  const speak = () => {
    if (!word) return;
    const utterance = new SpeechSynthesisUtterance(word.word);
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  };

  const review = async (rating: string) => {
    if (!word) return;
    await api.post("/learning/review", { vocabularyId: word.id, rating });
    setFlipped(false);
    setItems((value) => value.slice(1));
  };

  return (
    <>
      <PageHeader eyebrow="Ôn tập" title="Từ cần ôn hôm nay" />
      {error && <div className="mb-4 rounded-md border border-coral/30 bg-coral/10 px-3 py-2 text-sm text-coral">{error}</div>}
      {!word ? (
        <div className="panel rounded-md p-6">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-md bg-mint/10 text-mint">
            <CheckCircle2 />
          </div>
          <h2 className="text-xl font-bold">Đã xong phần ôn tập</h2>
        </div>
      ) : (
        <section className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <button className="panel min-h-[340px] rounded-md p-6 text-left" onClick={() => setFlipped((value) => !value)}>
            <div className="mb-6 flex items-center justify-between gap-3">
              <span className="badge">{items.length} đang chờ</span>
              <span className="badge">{current.status}</span>
            </div>
            {!flipped ? (
              <div className="flex min-h-56 flex-col items-center justify-center text-center">
                <div className="text-5xl font-black">{word.word}</div>
                {word.phonetic && <div className="mt-4 text-lg text-ink/55">{word.phonetic}</div>}
              </div>
            ) : (
              <div className="mx-auto flex min-h-56 max-w-2xl flex-col justify-center">
                <div className="text-3xl font-bold text-mint">{word.meaning}</div>
                {word.example && <p className="mt-6 text-lg font-semibold">{word.example}</p>}
                {word.exampleMeaning && <p className="mt-2 text-sm text-ink/60">{word.exampleMeaning}</p>}
              </div>
            )}
          </button>
          <aside className="space-y-3">
            <button className="btn-soft w-full" onClick={speak}>
              <Volume2 size={17} /> Nghe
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
