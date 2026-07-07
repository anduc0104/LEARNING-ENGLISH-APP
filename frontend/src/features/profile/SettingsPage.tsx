import { Bell, Palette, Volume2 } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "../../components/PageHeader";

export function SettingsPage() {
  const [dailyReminder, setDailyReminder] = useState(true);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [compactMode, setCompactMode] = useState(false);

  return (
    <>
      <PageHeader eyebrow="Ứng dụng" title="Cài đặt" />
      <section className="panel max-w-2xl rounded-md p-5">
        <div className="space-y-4">
          <label className="flex items-center justify-between gap-4 rounded-md border border-line bg-white p-4">
            <span className="flex items-center gap-3">
              <Bell className="text-mint" size={20} />
              <span>
                <span className="block font-semibold">Nhắc học mỗi ngày</span>
                <span className="block text-sm text-ink/60">Hiển thị lời nhắc ôn tập trong giao diện.</span>
              </span>
            </span>
            <input type="checkbox" checked={dailyReminder} onChange={(event) => setDailyReminder(event.target.checked)} />
          </label>

          <label className="flex items-center justify-between gap-4 rounded-md border border-line bg-white p-4">
            <span className="flex items-center gap-3">
              <Volume2 className="text-plum" size={20} />
              <span>
                <span className="block font-semibold">Tự phát âm từ mới</span>
                <span className="block text-sm text-ink/60">Chuẩn bị cho chế độ học nhanh bằng flashcard.</span>
              </span>
            </span>
            <input type="checkbox" checked={autoSpeak} onChange={(event) => setAutoSpeak(event.target.checked)} />
          </label>

          <label className="flex items-center justify-between gap-4 rounded-md border border-line bg-white p-4">
            <span className="flex items-center gap-3">
              <Palette className="text-honey" size={20} />
              <span>
                <span className="block font-semibold">Giao diện gọn</span>
                <span className="block text-sm text-ink/60">Giảm khoảng cách giữa các khối nội dung.</span>
              </span>
            </span>
            <input type="checkbox" checked={compactMode} onChange={(event) => setCompactMode(event.target.checked)} />
          </label>
        </div>
      </section>
    </>
  );
}
