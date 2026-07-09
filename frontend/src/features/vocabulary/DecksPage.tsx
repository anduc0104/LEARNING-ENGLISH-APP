import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Edit3, Library, Plus, Save, Trash2 } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { api, getErrorMessage } from "../../services/api";
import type { ApiItem, ApiList, Deck } from "../../types";

const blankSet = { title: "", topic: "", level: "A1", description: "", isPublic: false };

export function DecksPage() {
  const [sets, setSets] = useState<Deck[]>([]);
  const [form, setForm] = useState(blankSet);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editing, setEditing] = useState(blankSet);
  const [error, setError] = useState("");

  const loadSets = () =>
    api
      .get<ApiList<Deck>>("/decks")
      .then(({ data }) => setSets(data.data))
      .catch((err) => setError(getErrorMessage(err)));

  useEffect(() => {
    loadSets();
  }, []);

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      await api.post<ApiItem<Deck>>("/decks", form);
      setForm(blankSet);
      loadSets();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const startEdit = (set: Deck) => {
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
    try {
      await api.put(`/decks/${editingId}`, editing);
      setEditingId(null);
      loadSets();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const deleteSet = async (id: number) => {
    if (!confirm("Xóa bộ thẻ học này?")) return;
    try {
      await api.delete(`/decks/${id}`);
      loadSets();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <>
      <PageHeader eyebrow="Spaced Repetition" title="Bộ từ vựng & Thẻ học" />
      {error && <div className="mb-6 rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm font-bold text-coral">{error}</div>}
      
      {/* Create New Deck Card */}
      <section className="panel mb-8 p-6">
        <h3 className="text-sm font-black text-ink/70 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Plus size={16} className="text-plum" /> Tạo bộ thẻ học mới
        </h3>
        <form className="space-y-4" onSubmit={handleCreate}>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <input className="input" placeholder="Tên bộ thẻ học (ví dụ: Từ vựng IELTS)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div>
              <input className="input" placeholder="Trình độ (A1, B2, IELTS...)" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <input className="input" placeholder="Chủ đề (ví dụ: Công việc, Du lịch)" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
            </div>
            <div className="flex items-center">
              <label className="flex items-center gap-2.5 text-sm font-bold text-ink/65 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="rounded text-plum focus:ring-plum/30 h-4.5 w-4.5 border-white/50 bg-white/60 cursor-pointer"
                  checked={form.isPublic}
                  onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
                />
                <span>Bộ thẻ công khai</span>
              </label>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 items-end justify-between">
            <div className="w-full">
              <textarea
                className="input"
                placeholder="Mô tả tóm tắt nội dung bộ thẻ..."
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <button className="btn-primary shrink-0 py-3 px-6 h-11 shadow-sm">
              <Plus size={18} /> Tạo bộ thẻ
            </button>
          </div>
        </form>
      </section>

      {/* Decks Grid */}
      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {sets.map((set) => (
          <article className="panel p-6 flex flex-col justify-between hover:-translate-y-1.5 hover:shadow-[0_20px_40px_rgba(109,91,208,0.05)] transition-all duration-300 relative group" key={set.id}>
            {editingId === set.id ? (
              <div className="space-y-4 w-full">
                <h4 className="text-xs font-black uppercase text-ink/40">Chỉnh sửa thông tin</h4>
                <input className="input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required />
                <div className="grid grid-cols-2 gap-2.5">
                  <input className="input" value={editing.topic} onChange={(e) => setEditing({ ...editing, topic: e.target.value })} />
                  <input className="input" value={editing.level} onChange={(e) => setEditing({ ...editing, level: e.target.value })} />
                </div>
                <textarea
                  className="input"
                  rows={2}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                />
                <button className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 shadow-sm" onClick={saveEdit}>
                  <Save size={17} /> Lưu thay đổi
                </button>
              </div>
            ) : (
              <>
                <div>
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-purple-400/20 to-indigo-500/25 text-purple-600 border border-purple-500/20 shadow-sm">
                        <Library size={18} />
                      </div>
                      <h2 className="font-black text-lg text-ink/80 line-clamp-1 group-hover:text-plum transition-all duration-300">{set.title}</h2>
                    </div>
                    <span className="badge shrink-0 font-extrabold">{set.level || "A1"}</span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-ink/50 font-bold min-h-10 leading-relaxed">{set.description || "Chưa có mô tả chi tiết."}</p>
                  
                  <div className="mb-6 mt-4 flex flex-wrap gap-2 text-xs">
                    <span className="badge bg-purple-500/10 border-purple-500/20 text-purple-600">{set.topic || "Chung"}</span>
                    <span className="badge bg-emerald-500/10 border-emerald-500/20 text-emerald-600">{set.cards?.length ?? 0} thẻ học</span>
                    {set.isPublic && <span className="badge bg-amber-500/10 border-amber-500/20 text-amber-600">Công khai</span>}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/30">
                  <Link className="btn-primary py-2.5 px-5 shadow-sm text-xs" to={`/decks/${set.id}`}>
                    Xem chi tiết
                  </Link>
                  <div className="flex items-center gap-2">
                    <button className="btn-soft p-2.5 min-h-0 rounded-full hover:scale-110 active:scale-95" onClick={() => startEdit(set)} title="Sửa">
                      <Edit3 size={15} />
                    </button>
                    <button className="btn-soft text-coral hover:bg-coral/10 hover:text-coral border-coral/20 p-2.5 min-h-0 rounded-full hover:scale-110 active:scale-95" onClick={() => deleteSet(set.id)} title="Xóa">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </article>
        ))}
      </section>
    </>
  );
}
