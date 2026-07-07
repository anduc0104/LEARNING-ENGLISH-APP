import { FormEvent, useEffect, useState } from "react";
import { Save } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { getErrorMessage } from "../../services/api";
import { useAuthStore } from "../../store/authStore";

export function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const updateProfile = useAuthStore((state) => state.updateProfile);
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await updateProfile({ fullName, avatarUrl });
      setMessage("Đã cập nhật hồ sơ.");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  useEffect(() => {
    setFullName(user?.fullName ?? "");
    setAvatarUrl(user?.avatarUrl ?? "");
  }, [user?.fullName, user?.avatarUrl]);

  return (
    <>
      <PageHeader eyebrow="Người học" title="Hồ sơ" />
      <section className="panel max-w-2xl rounded-md p-5">
        <form className="space-y-4" onSubmit={submit}>
          <label className="block text-sm font-semibold">
            Họ tên
            <input className="input mt-1" value={fullName} onChange={(event) => setFullName(event.target.value)} />
          </label>
          <label className="block text-sm font-semibold">
            Avatar URL
            <input className="input mt-1" value={avatarUrl} onChange={(event) => setAvatarUrl(event.target.value)} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              Email
              <input className="input mt-1" value={user?.email ?? ""} disabled />
            </label>
            <label className="block text-sm font-semibold">
              Vai trò
              <input className="input mt-1" value={user?.role === "admin" ? "Quản trị viên" : "Người học"} disabled />
            </label>
          </div>
          {message && <div className="rounded-md border border-mint/30 bg-mint/10 px-3 py-2 text-sm text-mint">{message}</div>}
          {error && <div className="rounded-md border border-coral/30 bg-coral/10 px-3 py-2 text-sm text-coral">{error}</div>}
          <button className="btn-primary">
            <Save size={17} /> Lưu hồ sơ
          </button>
        </form>
      </section>
    </>
  );
}
