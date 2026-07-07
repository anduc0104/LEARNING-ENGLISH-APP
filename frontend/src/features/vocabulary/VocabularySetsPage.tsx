import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Edit3, Library, Plus, Save, Trash2 } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { api, getErrorMessage } from "../../services/api";
import type { ApiItem, ApiList, VocabularySet } from "../../types";

const blankSet = { title: "", topic: "", level: "A1", description: "", isPublic: false };

export function VocabularySetsPage() {
  const [sets, setSets] = useState<VocabularySet[]>([]);
  const [form, setForm] = useState(blankSet);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editing, setEditing] = useState(blankSet);
  const [error, setError] = useState("");

  const loadSets = () =>
    api
      .get<ApiList<VocabularySet>>("/vocabulary-sets")
      .then(({ data }) => setSets(data.data))
      .catch((err) => setError(getErrorMessage(err)));

  useEffect(() => {
    loadSets();
  }, []);

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      await api.post<ApiItem<VocabularySet>>("/vocabulary-sets", form);
      setForm(blankSet);
      loadSets();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const startEdit = (set: VocabularySet) => {
    setEditingId(set.id);
    setEditing({
      title: set.title,
      topic: set.topic ?? "",
      level: set.level ?? "",
      description: set.description ?? "",
      isPublic: set.isPublic
    });
  };

  const saveEdit = async () => {
    if (!editingId) return;
    await api.put(`/vocabulary-sets/${editingId}`, editing);
    setEditingId(null);
    loadSets();
  };

  const deleteSet = async (id: number) => {
    if (!confirm("Xóa bộ từ này?")) return;
    try {
      await api.delete(`/vocabulary-sets/${id}`);
      loadSets();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <PageHeader eyebrow="Từ vựng" title="Bộ từ vựng" />
      {error && <div className="mb-4 rounded-md border border-coral/30 bg-coral/10 px-3 py-2 text-sm text-coral">{error}</div>}
      <section className="panel mb-5 rounded-md p-4">
        <form className="grid gap-3 md:grid-cols-[1.2fr_0.8fr_0.5fr_auto]" onSubmit={handleCreate}>
          <input className="input" placeholder="Tên bộ từ" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className="input" placeholder="Chủ đề" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
          <input className="input" placeholder="Trình độ" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} />
          <button className="btn-primary">
            <Plus size={17} /> Tạo
          </button>
          <textarea
            className="input md:col-span-3"
            placeholder="Mô tả"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={form.isPublic}
              onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
            />
            Công khai
          </label>
        </form>
      </section>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sets.map((set) => (
          <article className="panel rounded-md p-4" key={set.id}>
            {editingId === set.id ? (
              <div className="space-y-3">
                <input className="input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
                <div className="grid grid-cols-2 gap-2">
                  <input className="input" value={editing.topic} onChange={(e) => setEditing({ ...editing, topic: e.target.value })} />
                  <input className="input" value={editing.level} onChange={(e) => setEditing({ ...editing, level: e.target.value })} />
                </div>
                <textarea
                  className="input"
                  rows={2}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                />
                <button className="btn-primary" onClick={saveEdit}>
                  <Save size={17} /> Lưu
                </button>
              </div>
            ) : (
              <>
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Library size={18} className="text-mint" />
                      <h2 className="font-bold">{set.title}</h2>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-ink/60">{set.description || "Chưa có mô tả"}</p>
                  </div>
                  <span className="badge">{set.level || "A1"}</span>
                </div>
                <div className="mb-4 flex flex-wrap gap-2 text-xs">
                  <span className="badge">{set.topic || "Chung"}</span>
                  <span className="badge">{set.vocabularies?.length ?? 0} từ</span>
                  {set.isPublic && <span className="badge">Công khai</span>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link className="btn-primary" to={`/vocabulary-sets/${set.id}`}>
                    Mở
                  </Link>
                  <button className="btn-soft" onClick={() => startEdit(set)} title="Sửa">
                    <Edit3 size={17} />
                  </button>
                  <button className="btn-soft text-coral" onClick={() => deleteSet(set.id)} title="Xóa">
                    <Trash2 size={17} />
                  </button>
                </div>
              </>
            )}
          </article>
        ))}
      </section>
    </>
  );
}
