import {
  BookOpen,
  Brain,
  GraduationCap,
  Library,
  ShieldCheck,
  FileText,
  Award
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { StreakFire } from "./StreakFire";

const navItems = [
  { to: "/decks", label: "Bộ từ vựng", icon: Library },
  { to: "/learn", label: "Học từ mới", icon: BookOpen },
  { to: "/exams", label: "Luyện đề", icon: Award },
  { to: "/review", label: "Ôn tập", icon: Brain },
  { to: "/grammar", label: "Ngữ pháp", icon: FileText },
  { to: "/progress", label: "Tiến độ", icon: GraduationCap }
];

export function AppLayout() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="min-h-screen bg-[#f5f6f9] text-ink relative pb-24 lg:pb-0">
      {/* Dynamic Pastel Backdrop Blobs */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none">
        <div className="absolute -top-[15%] -left-[10%] w-[55%] h-[55%] rounded-full bg-indigo-200/40 blur-[130px] animate-float-slow" />
        <div className="absolute -bottom-[15%] -right-[10%] w-[50%] h-[50%] rounded-full bg-purple-200/35 blur-[120px] animate-float-medium" />
        <div className="absolute top-[25%] right-[5%] w-[40%] h-[40%] rounded-full bg-emerald-100/30 blur-[110px] animate-float-slow" />
        <div className="absolute top-[45%] -left-[10%] w-[45%] h-[45%] rounded-full bg-pink-200/30 blur-[120px] animate-float-medium" />
      </div>

      {/* Floating Desktop Sidebar (macOS style Dock) */}
      <aside className="fixed left-6 top-6 bottom-6 z-20 hidden w-64 border border-white/50 bg-white/40 backdrop-blur-xl px-4 py-6 lg:flex lg:flex-col lg:justify-between shadow-[0_8px_32px_0_rgba(31,38,135,0.06)] rounded-[2.5rem]">
        <div>
          <div className="mb-8 flex items-center gap-3 px-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-plum to-[#806ae6] text-base font-black text-white shadow-md shadow-plum/20">
              LL
            </div>
            <div>
              <div className="font-extrabold tracking-tight text-ink/90">LinguaLoop</div>
              <div className="text-[11px] font-bold text-ink/50">{user?.fullName ?? "Chế độ học thử"}</div>
            </div>
          </div>
          <nav className="space-y-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-3 rounded-2xl px-4 text-sm font-bold transition-all duration-300 ${
                    isActive
                      ? "bg-gradient-to-r from-plum to-[#7f6de3] text-white shadow-md shadow-plum/10 scale-[1.02]"
                      : "text-ink/65 hover:bg-white/45 hover:text-ink hover:translate-x-1"
                  }`
                }
              >
                <item.icon size={18} className="shrink-0" />
                {item.label}
              </NavLink>
            ))}
            {user?.role === "admin" && (
              <NavLink
                to="/admin/dashboard"
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-3 rounded-2xl px-4 text-sm font-bold transition-all duration-300 ${
                    isActive
                      ? "bg-gradient-to-r from-plum to-[#7f6de3] text-white shadow-md shadow-plum/10 scale-[1.02]"
                      : "text-ink/65 hover:bg-white/45 hover:text-ink hover:translate-x-1"
                  }`
                }
              >
                <ShieldCheck size={18} className="shrink-0" />
                Quản trị
              </NavLink>
            )}
          </nav>
        </div>
        <div className="px-3 py-2 text-center text-[10px] font-extrabold uppercase tracking-wider text-ink/30 border-t border-white/30 pt-4">
          LinguaLoop v1.1
        </div>
      </aside>

      {/* Floating Desktop Top-Right Streak Widget */}
      {user && (
        <div 
          className="fixed right-8 top-8 z-30 hidden lg:flex items-center gap-2 rounded-2xl border border-white/60 bg-white/40 backdrop-blur-md px-3.5 py-1.5 shadow-md hover:scale-105 transition-all duration-300"
          title={user.streakCompletedToday ? "Đã giữ streak hôm nay" : "Chưa học hôm nay"}
        >
          <StreakFire completed={!!user.streakCompletedToday} size={28} />
          <span className={`text-xl font-black tracking-tight ${user.streakCompletedToday ? "text-orange-600" : "text-ink/70"}`}>
            {user.currentStreak || 0}
          </span>
        </div>
      )}

      {/* Floating Mobile Header */}
      <header className="sticky top-4 mx-4 z-30 flex items-center justify-between rounded-[1.5rem] border border-white/50 bg-white/40 backdrop-blur-md px-5 py-3 shadow-[0_8px_32px_0_rgba(31,38,135,0.04)] lg:hidden">
        <div className="flex items-center gap-2.5 font-black text-ink">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-plum to-[#806ae6] text-xs font-black text-white shadow-md shadow-plum/10">
            LL
          </span>
          <span className="tracking-tight">LinguaLoop</span>
        </div>
        <div className="flex items-center gap-3.5">
          {user && (
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 bg-white/40 border border-white/50 rounded-full shadow-sm">
              <StreakFire completed={!!user.streakCompletedToday} size={18} />
              <span className={`text-xs font-black ${user.streakCompletedToday ? "text-orange-600" : "text-ink/40"}`}>
                {user.currentStreak || 0}
              </span>
            </div>
          )}
          <div className="text-right">
            <div className="text-[11px] font-bold text-ink/60">{user?.fullName ?? "Học thử"}</div>
          </div>
        </div>
      </header>

      {/* Floating Mobile Bottom Navigation Dock */}
      <nav className="fixed bottom-6 left-6 right-6 z-40 rounded-full border border-white/55 bg-white/50 backdrop-blur-lg shadow-[0_10px_35px_0_rgba(0,0,0,0.07)] py-2.5 px-4 flex justify-around items-center lg:hidden">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex h-11 w-11 items-center justify-center rounded-full transition-all duration-300 ${
                isActive
                  ? "bg-gradient-to-r from-plum to-[#7f6de3] text-white shadow-lg shadow-plum/15 scale-110"
                  : "text-ink/60 hover:bg-white/40 hover:text-ink"
              }`
            }
            title={item.label}
          >
            <item.icon size={20} />
          </NavLink>
        ))}
        {user?.role === "admin" && (
          <NavLink
            to="/admin/dashboard"
            className={({ isActive }) =>
              `flex h-11 w-11 items-center justify-center rounded-full transition-all duration-300 ${
                isActive
                  ? "bg-gradient-to-r from-plum to-[#7f6de3] text-white shadow-lg shadow-plum/15 scale-110"
                  : "text-ink/60 hover:bg-white/40 hover:text-ink"
              }`
            }
            title="Quản trị"
          >
            <ShieldCheck size={20} />
          </NavLink>
        )}
      </nav>

      {/* Main Content Area */}
      <main className="lg:pl-80 min-h-screen">
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
