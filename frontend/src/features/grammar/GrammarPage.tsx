import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpenCheck, Eye, FileJson } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { api, getErrorMessage } from "../../services/api";
import type { ApiList, GrammarLesson } from "../../types";

const sampleGrammarJson = JSON.stringify(
  [
    {
      title: "Thì tương lai đơn",
      description: "Dùng để nói về quyết định tại thời điểm nói, dự đoán hoặc lời hứa.",
      formula: "S + will + V nguyên mẫu",
      usageNote: "Dùng will not hoặc won't cho câu phủ định.",
      examples: ["I will call you tonight.", "She will study English tomorrow."],
      level: "A2",
      exercises: [
        {
          question: "I ___ help you with your homework.",
          type: "multiple_choice",
          options: ["will", "am", "did", "was"],
          correctAnswer: "will",
          explanation: "Câu diễn tả lời hứa hoặc quyết định tại thời điểm nói nên dùng will.",
          level: "A2"
        }
      ]
    }
  ],
  null,
  2
);

export function GrammarPage() {
  const [lessons, setLessons] = useState<GrammarLesson[]>([]);
  const [importText, setImportText] = useState(sampleGrammarJson);
  const [importResult, setImportResult] = useState<any>(null);
  const [error, setError] = useState("");

  const loadLessons = () =>
    api
      .get<ApiList<GrammarLesson>>("/grammar-lessons")
      .then(({ data }) => setLessons(data.data))
      .catch((err) => setError(getErrorMessage(err)));

  useEffect(() => {
    loadLessons();
  }, []);

  const previewImport = async () => {
    setError("");
    try {
      const { data } = await api.post("/grammar-lessons/import-json", { payload: importText, preview: true });
      setImportResult(data);
    } catch (err: any) {
      setImportResult(err.response?.data ?? null);
      setError(getErrorMessage(err));
    }
  };

  const runImport = async () => {
    setError("");
    try {
      const { data } = await api.post("/grammar-lessons/import-json", { payload: importText, preview: false });
      setImportResult(data);
      setImportText(sampleGrammarJson);
      loadLessons();
    } catch (err: any) {
      setImportResult(err.response?.data ?? null);
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <PageHeader eyebrow="Ngữ pháp" title="Bài học" />
      {error && <div className="mb-4 rounded-md border border-coral/30 bg-coral/10 px-3 py-2 text-sm text-coral">{error}</div>}

      <section className="panel mb-5 rounded-md p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="section-title">Nhập JSON ngữ pháp</h2>
          <span className="badge">{lessons.length} bài</span>
        </div>
        <textarea
          className="input min-h-64 font-mono text-xs"
          value={importText}
          onChange={(event) => setImportText(event.target.value)}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn-soft" type="button" onClick={previewImport}>
            <Eye size={17} /> Xem trước
          </button>
          <button className="btn-primary" type="button" onClick={runImport}>
            <FileJson size={17} /> Nhập dữ liệu
          </button>
        </div>
        {importResult && (
          <div className="mt-3 rounded-md border border-line bg-paper p-3 text-sm">
            {"created" in importResult && (
              <div className="font-semibold text-mint">
                Đã thêm {importResult.created} bài, cập nhật {importResult.updated} bài, nhập {importResult.exercisesImported} bài tập.
              </div>
            )}
            {"total" in importResult && <div className="mt-1 font-semibold">Tổng dòng: {importResult.total}</div>}
            {importResult.items?.map((item: any) => (
              <div className="mt-1 text-ink/70" key={item.title}>
                {item.title}: {item.action === "update" ? "cập nhật" : "tạo mới"}
              </div>
            ))}
            {importResult.errors?.map((item: any) => (
              <div className="mt-1 text-coral" key={`${item.row}-${item.field}-${item.message}`}>
                Dòng {item.row}: {item.field} {item.message}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {lessons.map((lesson) => (
          <Link className="panel rounded-md p-4 transition hover:border-mint" to={`/grammar/${lesson.id}`} key={lesson.id}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <BookOpenCheck className="text-mint" size={20} />
              <span className="badge">{lesson.level || "A1"}</span>
            </div>
            <h2 className="text-xl font-bold">{lesson.title}</h2>
            <p className="mt-2 text-sm text-ink/65">{lesson.description}</p>
            {lesson.formula && <div className="mt-4 rounded-md bg-paper p-3 font-mono text-sm">{lesson.formula}</div>}
          </Link>
        ))}
      </section>
    </>
  );
}
