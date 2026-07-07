import { useEffect, useState } from "react";
import { Check, Dumbbell, X } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { api, getErrorMessage } from "../../services/api";
import type { ApiList, Exercise, ExerciseAttempt } from "../../types";

export function ExercisePage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [history, setHistory] = useState<ExerciseAttempt[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [results, setResults] = useState<Record<number, { isCorrect: boolean; explanation?: string; correctAnswer?: string }>>({});
  const [error, setError] = useState("");

  const load = () => {
    api
      .get<ApiList<Exercise>>("/exercises")
      .then(({ data }) => setExercises(data.data))
      .catch((err) => setError(getErrorMessage(err)));
    api
      .get<ApiList<ExerciseAttempt>>("/exercises/history")
      .then(({ data }) => setHistory(data.data))
      .catch(() => undefined);
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (exercise: Exercise) => {
    const answer = answers[exercise.id];
    if (!answer) return;
    const { data } = await api.post("/exercises/submit", { exerciseId: exercise.id, answer });
    setResults((value) => ({ ...value, [exercise.id]: data.data }));
    load();
  };

  return (
    <>
      <PageHeader eyebrow="Bài tập" title="Luyện tập" />
      {error && <div className="mb-4 rounded-md border border-coral/30 bg-coral/10 px-3 py-2 text-sm text-coral">{error}</div>}
      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <section className="space-y-4">
          {exercises.map((exercise, index) => {
            const result = results[exercise.id];
            return (
              <article className="panel rounded-md p-4" key={exercise.id}>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="badge">Câu {index + 1}</span>
                  <span className="badge">{exercise.level || "A1"}</span>
                </div>
                <h2 className="text-lg font-bold">{exercise.question}</h2>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {exercise.options?.map((option) => (
                    <label
                      className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm font-semibold ${
                        answers[exercise.id] === option ? "border-mint bg-mint/10" : "border-line bg-white hover:bg-paper"
                      }`}
                      key={option}
                    >
                      <input
                        type="radio"
                        name={`exercise-${exercise.id}`}
                        checked={answers[exercise.id] === option}
                        onChange={() => setAnswers((value) => ({ ...value, [exercise.id]: option }))}
                      />
                      {option}
                    </label>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button className="btn-primary" onClick={() => submit(exercise)}>
                    <Dumbbell size={17} /> Kiểm tra
                  </button>
                  {result && (
                    <span className={`badge ${result.isCorrect ? "text-mint" : "text-coral"}`}>
                      {result.isCorrect ? <Check size={14} /> : <X size={14} />}{" "}
                      {result.isCorrect ? "Đúng" : `Sai: ${result.correctAnswer}`}
                    </span>
                  )}
                </div>
                {result?.explanation && <p className="mt-3 text-sm text-ink/65">{result.explanation}</p>}
              </article>
            );
          })}
        </section>
        <aside className="panel h-fit rounded-md p-4">
          <h2 className="section-title mb-3">Lịch sử</h2>
          <div className="space-y-3">
            {history.slice(0, 8).map((attempt) => (
              <div className="rounded-md border border-line bg-white p-3" key={attempt.id}>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold line-clamp-1">{attempt.exercise?.question}</span>
                  <span className={attempt.isCorrect ? "text-mint" : "text-coral"}>{attempt.isCorrect ? "Đúng" : "Sai"}</span>
                </div>
                <div className="mt-1 text-xs text-ink/55">{attempt.answer}</div>
              </div>
            ))}
            {history.length === 0 && <div className="text-sm text-ink/60">Chưa có lịch sử.</div>}
          </div>
        </aside>
      </div>
    </>
  );
}
