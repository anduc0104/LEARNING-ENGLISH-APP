import { Link } from "react-router-dom";
import { CheckCircle2, XCircle, BarChart3 } from "lucide-react";
import type { LucideIcon } from "lucide-react";

/**
 * Thống kê phiên học - hiển thị trong SessionSummary
 */
export interface SessionStats {
  /** Tổng số từ/câu hỏi trong phiên */
  total: number;
  /** Số từ đã biết / trả lời đúng */
  correct: number;
  /** Số từ chưa nhớ / trả lời sai */
  incorrect: number;
}

/**
 * Action button dẫn đến bước tiếp theo
 */
export interface SessionAction {
  /** Nhãn hiển thị trên button */
  label: string;
  /** Đường dẫn navigate đến */
  to: string;
  /** Kiểu button: primary (nổi bật) hoặc soft (phụ) */
  variant: "primary" | "soft";
  /** Icon hiển thị trước label */
  icon?: LucideIcon;
}

interface SessionSummaryProps {
  /** Tiêu đề summary (vd: "Hoàn thành phiên học!") */
  title: string;
  /** Mô tả phụ bên dưới tiêu đề */
  description?: string;
  /** Thống kê phiên */
  stats: SessionStats;
  /** Danh sách CTA buttons dẫn đến bước tiếp theo */
  actions: SessionAction[];
}

/**
 * Component hiển thị kết quả sau phiên học/ôn tập/bài tập.
 * Bao gồm progress ring, thống kê chi tiết, và CTA buttons.
 */
export function SessionSummary({ title, description, stats, actions }: SessionSummaryProps) {
  const percent = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;

  // SVG circular progress ring
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <div className="panel mx-auto max-w-lg p-8 shadow-xl border-2 border-white/60 bg-gradient-to-br from-white/75 to-white/45 backdrop-blur-xl hover:scale-[1.01] transition-all duration-300">
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-400/20 to-teal-500/25 border border-emerald-500/20 text-emerald-600 shadow-sm animate-bounce">
          <CheckCircle2 size={26} />
        </div>
        <h2 className="text-2xl font-black text-ink tracking-tight">{title}</h2>
        {description && <p className="mt-2 text-sm font-bold text-ink/50 leading-relaxed">{description}</p>}
      </div>

      {/* Progress Ring + Stats */}
      <div className="mb-8 flex flex-col sm:flex-row items-center justify-center gap-8">
        {/* Circular Progress */}
        <div className="relative flex h-32 w-32 items-center justify-center shrink-0">
          <svg className="-rotate-90" width="128" height="128" viewBox="0 0 128 128">
            <circle cx="64" cy="64" r={radius} fill="none" stroke="currentColor" strokeWidth="8" className="text-white/40" />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="text-[#2f9b73] transition-all duration-700 filter drop-shadow-[0_2px_8px_rgba(47,155,115,0.2)]"
            />
          </svg>
          <div className="absolute text-center">
            <div className="text-3xl font-black text-ink">{percent}%</div>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="space-y-3.5 w-full">
          <div className="flex items-center gap-3.5 rounded-2xl border border-white/50 bg-white/40 p-3 shadow-sm">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 border border-purple-500/20 font-bold">
              <BarChart3 size={18} />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-ink/40">Tổng cộng</div>
              <div className="text-lg font-black text-ink/80">{stats.total}</div>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-2xl border border-white/50 bg-white/40 p-3 shadow-sm">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 font-bold">
              <CheckCircle2 size={18} />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-ink/40">Đã biết</div>
              <div className="text-lg font-black text-emerald-600">{stats.correct}</div>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-2xl border border-white/50 bg-white/40 p-3 shadow-sm">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 border border-rose-500/20 font-bold">
              <XCircle size={18} />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-ink/40">Chưa nhớ</div>
              <div className="text-lg font-black text-rose-600">{stats.incorrect}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3 pt-4 border-t border-white/30">
        <div className="mb-2 text-center text-[10px] font-black uppercase tracking-widest text-ink/30">Bước tiếp theo</div>
        {actions.map((action) => (
          <Link
            key={action.to}
            to={action.to}
            className={`${action.variant === "primary" ? "btn-primary" : "btn-soft"} w-full justify-center py-3 min-h-11 shadow-sm`}
          >
            {action.icon && <action.icon size={17} />}
            {action.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
