import { useEffect, useMemo, useState } from "react";
import { Mic, Square, Volume2 } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { api, getErrorMessage } from "../../services/api";
import type { ApiList, PronunciationAttempt, Vocabulary } from "../../types";

export function PronunciationPage() {
  const [words, setWords] = useState<Vocabulary[]>([]);
  const [selectedId, setSelectedId] = useState<number | "">("");
  const [recognizedText, setRecognizedText] = useState("");
  const [history, setHistory] = useState<PronunciationAttempt[]>([]);
  const [recording, setRecording] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const selectedWord = useMemo(() => words.find((word) => word.id === Number(selectedId)), [selectedId, words]);

  const load = () => {
    api.get<ApiList<Vocabulary>>("/vocabularies").then(({ data }) => {
      setWords(data.data);
      setSelectedId((current) => current || data.data[0]?.id || "");
    });
    api.get<ApiList<PronunciationAttempt>>("/pronunciation/history").then(({ data }) => setHistory(data.data));
  };

  useEffect(() => {
    load();
  }, []);

  const speak = () => {
    if (!selectedWord) return;
    const utterance = new SpeechSynthesisUtterance(selectedWord.word);
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  };

  const startRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Trình duyệt chưa hỗ trợ SpeechRecognition.");
      return;
    }
    setError("");
    setRecording(true);
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event: any) => {
      setRecognizedText(event.results[0][0].transcript);
      setRecording(false);
    };
    recognition.onerror = () => {
      setRecording(false);
      setError("Không nhận diện được giọng nói.");
    };
    recognition.onend = () => setRecording(false);
    recognition.start();
  };

  const submit = async () => {
    if (!selectedWord || !recognizedText.trim()) return;
    try {
      const { data } = await api.post("/pronunciation/attempt", {
        vocabularyId: selectedWord.id,
        recognizedText
      });
      setResult(data.data);
      setRecognizedText("");
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <PageHeader eyebrow="Phát âm" title="Luyện nói" />
      {error && <div className="mb-4 rounded-md border border-coral/30 bg-coral/10 px-3 py-2 text-sm text-coral">{error}</div>}
      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <section className="panel rounded-md p-5">
          <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto]">
            <select className="input" value={selectedId} onChange={(event) => setSelectedId(Number(event.target.value))}>
              {words.map((word) => (
                <option value={word.id} key={word.id}>
                  {word.word} - {word.meaning}
                </option>
              ))}
            </select>
            <button className="btn-soft" onClick={speak}>
              <Volume2 size={17} /> Nghe
            </button>
            <button className={recording ? "btn-danger" : "btn-primary"} onClick={startRecognition}>
              {recording ? <Square size={17} /> : <Mic size={17} />} {recording ? "Đang nghe" : "Ghi âm"}
            </button>
          </div>
          {selectedWord && (
            <div className="mt-8 rounded-md border border-line bg-paper p-5 text-center">
              <div className="text-5xl font-black">{selectedWord.word}</div>
              {selectedWord.phonetic && <div className="mt-3 text-lg text-ink/55">{selectedWord.phonetic}</div>}
              <div className="mt-3 text-sm font-semibold text-mint">{selectedWord.meaning}</div>
            </div>
          )}
          <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
            <input
              className="input"
              value={recognizedText}
              placeholder="Kết quả nhận diện"
              onChange={(event) => setRecognizedText(event.target.value)}
            />
            <button className="btn-primary" onClick={submit}>
              Chấm điểm
            </button>
          </div>
          {result && (
            <div className="mt-5 rounded-md border border-mint/30 bg-mint/10 p-4">
              <div className="text-2xl font-bold text-mint">{result.score}%</div>
              <div className="mt-1 text-sm font-semibold">{result.result}</div>
              <div className="mt-2 text-sm text-ink/65">Hệ thống nghe: {result.recognizedText}</div>
            </div>
          )}
        </section>
        <aside className="panel h-fit rounded-md p-4">
          <h2 className="section-title mb-3">Lịch sử</h2>
          <div className="space-y-3">
            {history.slice(0, 10).map((attempt) => (
              <div className="rounded-md border border-line bg-white p-3" key={attempt.id}>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold">{attempt.vocabulary?.word}</span>
                  <span className="badge">{attempt.score}%</span>
                </div>
                <div className="mt-1 text-xs text-ink/55">{attempt.recognizedText}</div>
              </div>
            ))}
            {history.length === 0 && <div className="text-sm text-ink/60">Chưa có lịch sử.</div>}
          </div>
        </aside>
      </div>
    </>
  );
}
