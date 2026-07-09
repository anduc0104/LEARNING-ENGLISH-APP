import { useEffect, useState } from "react";
import { BookOpen, Calendar, CheckCircle2, Flame, Award, BarChart3, Clock, LayoutGrid } from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { StatCard } from "../../components/StatCard";
import { api, getErrorMessage } from "../../services/api";
import type { ApiItem, ApiList, LearningStats, LearningProgress } from "../../types";
import { StreakFire } from "../../components/StreakFire";

const emptyStats: LearningStats = {
  totalWords: 0,
  learnedWords: 0,
  dueToday: 0,
  masteredWords: 0,
  streakDays: 0,
  averagePronunciation: 0,
  exercisesDone: 0,
  correctRate: 0,
  topicProgress: []
};

export function ProgressPage() {
  const [stats, setStats] = useState<LearningStats>(emptyStats);
  const [progressList, setProgressList] = useState<LearningProgress[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get<ApiItem<LearningStats>>("/learning/stats"),
      api.get<ApiList<LearningProgress>>("/learning/progress")
    ])
      .then(([statsRes, progressRes]) => {
        setStats(statsRes.data.data);
        setProgressList(progressRes.data.data);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Format dates nicely
  const formatNextReview = (nextReviewStr?: string, status?: string) => {
    if (status === "new") return "Chưa bắt đầu";
    if (!nextReviewStr) return "Sắp ôn";
    const date = new Date(nextReviewStr);
    const now = new Date();
    
    const diffMs = date.getTime() - now.getTime();
    const diffMins = Math.round(diffMs / (1000 * 60));
    
    if (diffMins <= 0) return "Cần ôn tập ngay";
    if (diffMins < 60) return `Trong ${diffMins} phút`;
    
    const diffHours = Math.round(diffMs / (1000 * 60 * 60));
    if (diffHours < 24) return `Trong ${diffHours} giờ`;

    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 1) return "Ngày mai";
    return date.toLocaleDateString("vi-VN", { day: "numeric", month: "numeric" });
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      new: "bg-ink/5 text-ink/60 border border-ink/10",
      learning: "bg-honey/10 text-honey border border-honey/20",
      review: "bg-plum/10 text-plum border border-plum/20",
      mature: "bg-mint/10 text-mint border border-mint/20"
    };
    const labels: Record<string, string> = {
      new: "Mới",
      learning: "Đang Học",
      review: "Ôn Tập",
      mature: "Thành Thạo"
    };
    return (
      <span className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider ${styles[status] || styles.new}`}>
        {labels[status] || "Mới"}
      </span>
    );
  };

  // Status breakdown calculations
  const statusCounts = progressList.reduce(
    (acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    },
    { new: 0, learning: 0, review: 0, mature: 0 } as Record<string, number>
  );

  const cardTypeLabels: Record<string, string> = {
    vocabulary: "Từ vựng",
    grammar: "Ngữ pháp",
    sentence: "Mẫu câu",
    pronunciation: "Phát âm",
    listening: "Nghe",
    speaking: "Nói",
    fill_blank: "Điền trống",
    multiple_choice: "Trắc nghiệm",
    translation: "Dịch thuật",
    image: "Hình ảnh"
  };

  const getCardPreviewText = (card: any) => {
    if (!card) return "-";
    const front = card.frontContent;
    if (front?.word) return front.word;
    if (front?.topic) return front.topic;
    if (front?.sentence) return front.sentence;
    if (front?.text) return front.text;
    if (front?.question) return front.question;
    if (front?.instruction) return front.instruction;
    return `Thẻ học #${card.id}`;
  };

  return (
    <>
      <PageHeader eyebrow="Thống kê SRS" title="Tiến độ học tập" />

      {error && <div className="mb-6 rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm font-bold text-coral">{error}</div>}

      {loading ? (
        <div className="panel p-6 text-sm text-ink/50 font-bold">Đang tải thống kê chi tiết...</div>
      ) : (
        <div className="space-y-6">
          {/* Stat Cards Row */}
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Tổng số thẻ" value={stats.totalWords} icon={LayoutGrid} tone="mint" />
            <StatCard label="Thẻ đã học" value={stats.learnedWords} icon={BookOpen} tone="plum" />
            <StatCard label="Cần ôn hôm nay" value={stats.dueToday} icon={Clock} tone="honey" />
            <StatCard label="Lượt ôn tập" value={stats.exercisesDone} icon={Flame} tone="coral" />
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            {/* Left: Decks progress & card list */}
            <div className="space-y-6">
              {/* Decks Progress Section */}
              <section className="panel p-6 border-white/50 bg-white/50">
                <h3 className="section-title flex items-center gap-2.5 mb-5">
                  <BarChart3 size={18} className="text-plum" /> Tiến độ theo bộ thẻ
                </h3>
                <div className="space-y-5">
                  {stats.topicProgress.map((topic) => {
                    const percent = topic.total ? Math.round((topic.mastered / topic.total) * 100) : 0;
                    return (
                      <div key={topic.topic} className="space-y-2">
                        <div className="flex justify-between text-sm font-bold text-ink/80">
                          <span>{topic.topic}</span>
                          <span className="text-ink/40 text-xs">
                            Thành thạo {topic.mastered}/{topic.total} thẻ
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-white/40 rounded-full overflow-hidden border border-white/50 shadow-inner">
                          <div className="h-full bg-gradient-to-r from-plum to-[#806ae6] rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(109,91,208,0.2)]" style={{ width: `${percent}%` }} />
                        </div>
                      </div>
                    );
                  })}
                  {stats.topicProgress.length === 0 && (
                    <p className="text-sm text-ink/40 py-2 font-bold">Chưa có dữ liệu tiến độ bộ thẻ.</p>
                  )}
                </div>
              </section>

              {/* Cards List Section */}
              <section className="panel p-6 border-white/50 bg-white/50">
                <h3 className="section-title flex items-center gap-2.5 mb-4">
                  <Clock size={18} className="text-[#2f9b73]" /> Danh sách thẻ học & Lịch ôn
                </h3>
                <div className="overflow-x-auto rounded-2xl border border-white/30 bg-white/20 shadow-inner">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-white/40 text-ink/40 font-black text-xs uppercase tracking-wider bg-white/30">
                        <th className="py-3 px-4">Thẻ học</th>
                        <th className="py-3 px-4">Loại</th>
                        <th className="py-3 px-4">Trạng thái</th>
                        <th className="py-3 px-4 text-center sm:text-left">Lượt ôn</th>
                        <th className="py-3 px-4">Lần ôn tới</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/20 font-semibold text-ink/80">
                      {progressList.map((item) => (
                        <tr key={item.id} className="hover:bg-white/40 transition-colors duration-300">
                          <td className="py-3 px-4 font-black truncate max-w-[200px]" title={getCardPreviewText(item.card)}>
                            {getCardPreviewText(item.card)}
                          </td>
                          <td className="py-3 px-4 text-xs font-bold text-ink/50">
                            {cardTypeLabels[item.card?.cardType || ""] || "Từ vựng"}
                          </td>
                          <td className="py-3 px-4">
                            {getStatusBadge(item.status)}
                          </td>
                          <td className="py-3 px-4 font-mono text-center sm:text-left text-xs font-bold">
                            {item.repetitions}
                          </td>
                          <td className="py-3 px-4 text-xs text-ink/50 font-bold">
                            {formatNextReview(item.nextReview, item.status)}
                          </td>
                        </tr>
                      ))}
                      {progressList.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-ink/40 font-bold">
                            Chưa có thẻ nào trong kho tiến độ.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            {/* Right: SRS Status distribution & summary */}
            <div className="space-y-6">
              {/* SRS Distribution */}
              <section className="panel p-6 border-white/50 bg-white/50">
                <h3 className="section-title flex items-center gap-2.5 mb-5">
                  <Award size={18} className="text-[#c98a18]" /> Phân phối thẻ SRS
                </h3>
                <div className="space-y-5">
                  {/* New progress bar visualization */}
                  <div className="h-7 w-full rounded-full overflow-hidden flex text-white text-[10px] font-black border border-white/60 shadow-inner">
                    {progressList.length > 0 ? (
                      <>
                        <div
                          style={{ width: `${(statusCounts.new / progressList.length) * 100}%` }}
                          className="bg-slate-400/80 flex items-center justify-center transition-all duration-500"
                          title={`Mới: ${statusCounts.new}`}
                        >
                          {statusCounts.new > 0 && `${Math.round((statusCounts.new / progressList.length) * 100)}%`}
                        </div>
                        <div
                          style={{ width: `${(statusCounts.learning / progressList.length) * 100}%` }}
                          className="bg-amber-500 flex items-center justify-center transition-all duration-500 shadow-inner"
                          title={`Đang học: ${statusCounts.learning}`}
                        >
                          {statusCounts.learning > 0 && `${Math.round((statusCounts.learning / progressList.length) * 100)}%`}
                        </div>
                        <div
                          style={{ width: `${(statusCounts.review / progressList.length) * 100}%` }}
                          className="bg-[#6d5bd0] flex items-center justify-center transition-all duration-500 shadow-inner"
                          title={`Ôn tập: ${statusCounts.review}`}
                        >
                          {statusCounts.review > 0 && `${Math.round((statusCounts.review / progressList.length) * 100)}%`}
                        </div>
                        <div
                          style={{ width: `${(statusCounts.mature / progressList.length) * 100}%` }}
                          className="bg-[#2f9b73] flex items-center justify-center transition-all duration-500 shadow-inner"
                          title={`Thành thạo: ${statusCounts.mature}`}
                        >
                          {statusCounts.mature > 0 && `${Math.round((statusCounts.mature / progressList.length) * 100)}%`}
                        </div>
                      </>
                    ) : (
                      <div className="w-full bg-white/40 flex items-center justify-center text-ink/30 font-bold">Chưa có dữ liệu</div>
                    )}
                  </div>

                  {/* Status Legend list */}
                  <div className="grid grid-cols-2 gap-4 pt-2 text-sm font-bold text-ink/70">
                    <div className="flex items-center gap-3 border-r border-white/30">
                      <span className="h-3.5 w-3.5 shrink-0 rounded-lg bg-slate-400/80 shadow-sm border border-white/50" />
                      <div>
                        <div className="text-[10px] font-black text-ink/40 tracking-wider">MỚI (NEW)</div>
                        <div className="text-base font-black mt-1 text-ink/70">{statusCounts.new} thẻ</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="h-3.5 w-3.5 shrink-0 rounded-lg bg-amber-500 shadow-sm border border-white/50" />
                      <div>
                        <div className="text-[10px] font-black text-ink/40 tracking-wider">ĐANG HỌC</div>
                        <div className="text-base font-black mt-1 text-amber-600">{statusCounts.learning} thẻ</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 border-r border-white/30">
                      <span className="h-3.5 w-3.5 shrink-0 rounded-lg bg-[#6d5bd0] shadow-sm border border-white/50" />
                      <div>
                        <div className="text-[10px] font-black text-ink/40 tracking-wider">ÔN TẬP</div>
                        <div className="text-base font-black mt-1 text-purple-600">{statusCounts.review} thẻ</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="h-3.5 w-3.5 shrink-0 rounded-lg bg-[#2f9b73] shadow-sm border border-white/50" />
                      <div>
                        <div className="text-[10px] font-black text-ink/40 tracking-wider">THÀNH THẠO</div>
                        <div className="text-base font-black mt-1 text-emerald-600">{statusCounts.mature} thẻ</div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Premium Streak Card */}
              <section className="panel p-6 border-white/50 bg-white/50 flex flex-col items-center justify-center text-center space-y-3 relative overflow-hidden">
                <div className={`absolute -right-10 -bottom-10 w-24 h-24 rounded-full blur-2xl transition-all duration-500 ${stats.streakCompletedToday ? "bg-orange-400/15" : "bg-slate-400/5"}`} />
                <div className={`absolute -left-10 -top-10 w-24 h-24 rounded-full blur-2xl transition-all duration-500 ${stats.streakCompletedToday ? "bg-red-400/10" : "bg-slate-400/5"}`} />

                <div className="relative z-10 flex flex-col items-center">
                  <StreakFire completed={!!stats.streakCompletedToday} size={70} />
                  <div className="text-3xl font-black text-ink/90 mt-2">{stats.streakDays} ngày</div>
                  <div className="text-xs font-black uppercase tracking-wider text-ink/40 mt-1">Chuỗi liên tục (Streak)</div>
                  
                  <p className="text-xs text-ink/50 font-bold mt-3.5 max-w-[220px] leading-relaxed">
                    {stats.streakCompletedToday 
                      ? "Tuyệt vời! Bạn đã duy trì được chuỗi học tập hôm nay." 
                      : "Hôm nay bạn chưa ôn tập. Hãy ôn tập ngay để giữ streak nhé!"}
                  </p>
                </div>
              </section>

              {/* Extra Stats */}
              <section className="panel p-6 border-white/50 bg-white/50 space-y-4">
                <h3 className="section-title flex items-center gap-2.5">
                  <Award size={18} className="text-[#d95f59]" /> Chỉ số Ghi nhớ
                </h3>
                <div className="border-t border-white/30 pt-4 space-y-3.5 font-bold text-sm">
                  <div className="flex justify-between">
                    <span className="text-ink/50">Tỉ lệ nhớ chính xác (Recall rate)</span>
                    <span className="text-emerald-600 font-black">{stats.correctRate}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/50">Điểm phát âm AI trung bình</span>
                    <span className="text-amber-600 font-black">82%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/50">Số lượt ôn tập hoàn thành</span>
                    <span className="text-purple-600 font-black">{stats.exercisesDone} lần</span>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
