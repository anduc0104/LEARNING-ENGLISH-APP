import { useEffect, useState } from "react";
import { BookMarked, Brain, CheckCircle2, Dumbbell, Flame, Mic2, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "../../components/PageHeader";
import { StatCard } from "../../components/StatCard";
import { api, getErrorMessage } from "../../services/api";
import type { ApiItem, LearningStats } from "../../types";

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

export function DashboardPage() {
  const [stats, setStats] = useState<LearningStats>(emptyStats);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<ApiItem<LearningStats>>("/learning/stats")
      .then(({ data }) => setStats(data.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="Học tập"
        title="Tổng quan"
        action={
          <Link className="btn-primary" to="/review/today">
            <RotateCcw size={17} /> Ôn tập ngay
          </Link>
        }
      />
      {error && <div className="mb-4 rounded-md border border-coral/30 bg-coral/10 px-3 py-2 text-sm text-coral">{error}</div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Tổng từ" value={stats.totalWords} icon={BookMarked} tone="mint" />
        <StatCard label="Cần ôn" value={stats.dueToday} icon={Brain} tone="honey" />
        <StatCard label="Đã thành thạo" value={stats.masteredWords} icon={CheckCircle2} tone="plum" />
        <StatCard label="Chuỗi ngày học" value={`${stats.streakDays} ngày`} icon={Flame} tone="coral" />
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
        <section className="panel rounded-md p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="section-title">Tiến độ theo chủ đề</h2>
            <span className="badge">{stats.learnedWords} từ đã học</span>
          </div>
          <div className="space-y-4">
            {stats.topicProgress.length === 0 && <div className="text-sm text-ink/60">Chưa có dữ liệu tiến độ.</div>}
            {stats.topicProgress.map((topic) => {
              const percent = topic.total ? Math.round((topic.mastered / topic.total) * 100) : 0;
              return (
                <div key={topic.topic}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-semibold">{topic.topic}</span>
                    <span className="text-ink/60">
                      {topic.mastered}/{topic.total}
                    </span>
                  </div>
                  <div className="h-2 rounded-md bg-paper">
                    <div className="h-2 rounded-md bg-mint" style={{ width: `${percent}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <StatCard label="Điểm phát âm TB" value={`${stats.averagePronunciation}%`} icon={Mic2} tone="mint" />
          <StatCard label="Bài tập đã làm" value={stats.exercisesDone} icon={Dumbbell} tone="plum" />
          <StatCard label="Tỷ lệ đúng" value={`${stats.correctRate}%`} icon={CheckCircle2} tone="honey" />
        </section>
      </div>
    </>
  );
}
