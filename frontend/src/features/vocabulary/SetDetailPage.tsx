import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Eye, FileJson, Plus, Trash2, Volume2 } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { api, getErrorMessage } from "../../services/api";
import type { ApiItem, Vocabulary, VocabularySet } from "../../types";

const blankWord = {
  word: "",
  meaning: "",
  phonetic: "",
  partOfSpeech: "",
  example: "",
  exampleMeaning: "",
  topic: "",
  level: "A1"
};

export function SetDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const setId = Number(id);
  const [set, setSet] = useState<VocabularySet | null>(null);
  const [wordForm, setWordForm] = useState(blankWord);
  const [importText, setImportText] = useState("");
  const [importResult, setImportResult] = useState<any>(null);
  const [error, setError] = useState("");

  const loadSet = () =>
    api
      .get<ApiItem<VocabularySet>>(`/vocabulary-sets/${setId}`)
      .then(({ data }) => setSet(data.data))
      .catch((err) => setError(getErrorMessage(err)));

  useEffect(() => {
    if (Number.isFinite(setId)) loadSet();
  }, [setId]);

  const addWord = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      await api.post("/vocabularies", { ...wordForm, setId });
      setWordForm(blankWord);
      loadSet();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const deleteWord = async (word: Vocabulary) => {
    if (!confirm(`Xóa từ "${word.word}"?`)) return;
    await api.delete(`/vocabularies/${word.id}`);
    loadSet();
  };

  const speak = (word: string) => {
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  };

  const previewImport = async () => {
    setError("");
    try {
      const { data } = await api.post("/vocabularies/import-json", { setId, payload: importText, preview: true });
      setImportResult(data);
    } catch (err: any) {
      setImportResult(err.response?.data ?? null);
      setError(getErrorMessage(err));
    }
  };

  const runImport = async () => {
    setError("");
    try {
      const { data } = await api.post("/vocabularies/import-json", { setId, payload: importText, preview: false });
      setImportResult(data);
      setImportText("");
      loadSet();
    } catch (err: any) {
      setImportResult(err.response?.data ?? null);
      setError(getErrorMessage(err));
    }
  };

  if (!set) {
    return (
      <>
        <button className="btn-soft" onClick={() => navigate("/vocabulary-sets")}>
          <ArrowLeft size={17} /> Quay lại
        </button>
        <div className="mt-5 text-sm text-ink/60">Đang tải bộ từ...</div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={set.topic || "Từ vựng"}
        title={set.title}
        action={
          <Link className="btn-soft" to="/vocabulary-sets">
            <ArrowLeft size={17} /> Bộ từ
          </Link>
        }
      />
      {error && <div className="mb-4 rounded-md border border-coral/30 bg-coral/10 px-3 py-2 text-sm text-coral">{error}</div>}
      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="space-y-5">
          <div className="panel rounded-md p-4">
            <h2 className="section-title mb-4">Thêm từ mới</h2>
            <form className="grid gap-3 sm:grid-cols-2" onSubmit={addWord}>
              <input className="input" placeholder="Từ tiếng Anh" value={wordForm.word} onChange={(e) => setWordForm({ ...wordForm, word: e.target.value })} />
              <input
                className="input"
                placeholder="Nghĩa tiếng Việt"
                value={wordForm.meaning}
                onChange={(e) => setWordForm({ ...wordForm, meaning: e.target.value })}
              />
              <input
                className="input"
                placeholder="Phiên âm"
                value={wordForm.phonetic}
                onChange={(e) => setWordForm({ ...wordForm, phonetic: e.target.value })}
              />
              <input
                className="input"
                placeholder="Loại từ"
                value={wordForm.partOfSpeech}
                onChange={(e) => setWordForm({ ...wordForm, partOfSpeech: e.target.value })}
              />
              <textarea
                className="input sm:col-span-2"
                placeholder="Ví dụ tiếng Anh"
                value={wordForm.example}
                onChange={(e) => setWordForm({ ...wordForm, example: e.target.value })}
              />
              <textarea
                className="input sm:col-span-2"
                placeholder="Dịch nghĩa ví dụ"
                value={wordForm.exampleMeaning}
                onChange={(e) => setWordForm({ ...wordForm, exampleMeaning: e.target.value })}
              />
              <button className="btn-primary sm:col-span-2">
                <Plus size={17} /> Thêm từ
              </button>
            </form>
          </div>
          <div className="panel rounded-md p-4">
            <h2 className="section-title mb-4">Nhập JSON</h2>
            <textarea
              className="input min-h-40 font-mono text-xs"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='[{"word":"learn","meaning":"học","topic":"Động từ cơ bản","level":"A1"}]'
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
                {"imported" in importResult && <div className="font-semibold text-mint">Đã nhập {importResult.imported} từ.</div>}
                {"total" in importResult && <div className="font-semibold">Tổng dòng: {importResult.total}</div>}
                {importResult.errors?.map((item: any) => (
                  <div className="mt-1 text-coral" key={`${item.row}-${item.field}-${item.message}`}>
                    Dòng {item.row}: {item.field} {item.message}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
        <section className="panel rounded-md p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="section-title">Danh sách từ</h2>
            <span className="badge">{set.vocabularies?.length ?? 0} từ</span>
          </div>
          <div className="divide-y divide-line overflow-hidden rounded-md border border-line">
            {set.vocabularies?.map((word) => (
              <div className="grid gap-3 bg-white p-3 sm:grid-cols-[1fr_auto]" key={word.id}>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-bold">{word.word}</span>
                    {word.phonetic && <span className="text-sm text-ink/55">{word.phonetic}</span>}
                    {word.partOfSpeech && <span className="badge">{word.partOfSpeech}</span>}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-mint">{word.meaning}</div>
                  {word.example && <div className="mt-2 text-sm text-ink/70">{word.example}</div>}
                </div>
                <div className="flex items-center gap-2">
                  <button className="btn-soft" onClick={() => speak(word.word)} title="Nghe">
                    <Volume2 size={17} />
                  </button>
                  <button className="btn-soft text-coral" onClick={() => deleteWord(word)} title="Xóa">
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
            {set.vocabularies?.length === 0 && <div className="p-4 text-sm text-ink/60">Chưa có từ nào.</div>}
          </div>
        </section>
      </div>
    </>
  );
}
