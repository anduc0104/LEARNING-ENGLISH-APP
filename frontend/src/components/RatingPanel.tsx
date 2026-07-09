import { BadgeCheck, Brain, ThumbsDown, ThumbsUp } from "lucide-react";

/**
 * Cấu hình rating cho flashcard/review
 * - alert: chưa nhớ (forgot)
 * - review: khó nhớ (hard)
 * - pass: đã biết (good/easy/very_easy)
 */
const ratings = [
  { value: "forgot", label: "Chưa nhớ", icon: ThumbsDown, className: "btn-danger", group: "alert" },
  { value: "hard", label: "Khó nhớ", icon: Brain, className: "btn-warning-soft", group: "review" },
  { value: "good", label: "Biết rồi", icon: ThumbsUp, className: "btn-success-soft", group: "pass" },
  { value: "easy", label: "Dễ", icon: BadgeCheck, className: "btn-success-medium", group: "pass" },
  { value: "very_easy", label: "Rất dễ", icon: BadgeCheck, className: "btn-success", group: "pass" }
];

interface RatingPanelProps {
  /** Callback khi user chọn rating */
  onRate: (rating: string) => void;
  /** Vô hiệu hoá tất cả button (khi đang xử lý) */
  disabled?: boolean;
}

export function RatingPanel({ onRate, disabled = false }: RatingPanelProps) {
  return (
    <div className="panel rounded-md p-4">
      <div className="mb-3 text-sm font-bold">Đánh giá</div>
      <div className="space-y-4">
        {/* Báo động / Chưa nhớ */}
        <div className="space-y-1.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-coral/95">Báo động</div>
          {ratings
            .filter((r) => r.group === "alert")
            .map((rating) => (
              <button
                className={`${rating.className} w-full`}
                key={rating.value}
                onClick={() => onRate(rating.value)}
                disabled={disabled}
              >
                <rating.icon size={17} /> {rating.label}
              </button>
            ))}
        </div>

        {/* Cần ôn tập / Khó nhớ */}
        <div className="space-y-1.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-honey">Cần ôn tập</div>
          {ratings
            .filter((r) => r.group === "review")
            .map((rating) => (
              <button
                className={`${rating.className} w-full`}
                key={rating.value}
                onClick={() => onRate(rating.value)}
                disabled={disabled}
              >
                <rating.icon size={17} /> {rating.label}
              </button>
            ))}
        </div>

        {/* Đã thuộc / Pass */}
        <div className="space-y-1.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-mint">Đã thuộc (Pass)</div>
          <div className="grid gap-2">
            {ratings
              .filter((r) => r.group === "pass")
              .map((rating) => (
                <button
                  className={`${rating.className} w-full`}
                  key={rating.value}
                  onClick={() => onRate(rating.value)}
                  disabled={disabled}
                >
                  <rating.icon size={17} /> {rating.label}
                </button>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
