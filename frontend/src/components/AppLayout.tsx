import {
  BookOpen,
  Brain,
  ChartNoAxesCombined,
  Dumbbell,
  GraduationCap,
  Library,
  Mic,
  Settings,
  ShieldCheck,
  UserRound
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

const navItems = [
  { to: "/dashboard", label: "Tổng quan", icon: ChartNoAxesCombined },
  { to: "/vocabulary-sets", label: "Bộ từ", icon: Library },
  { to: "/learn/flashcards", label: "Thẻ học", icon: BookOpen },
  { to: "/review/today", label: "Ôn tập", icon: Brain },
  { to: "/grammar", label: "Ngữ pháp", icon: GraduationCap },
  { to: "/exercises", label: "Bài tập", icon: Dumbbell },
  { to: "/pronunciation", label: "Phát âm", icon: Mic },
  { to: "/profile", label: "Hồ sơ", icon: UserRound },
  { to: "/settings", label: "Cài đặt", icon: Settings }
];

export function AppLayout() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-line bg-white px-3 py-4 lg:block">
        <div className="mb-5 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-sm font-black text-white">LL</div>
          <div>
            <div className="font-bold">LinguaLoop</div>
            <div className="text-xs text-ink/60">{user?.fullName ?? "Chế độ học thử"}</div>
          </div>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-semibold transition ${
                  isActive ? "bg-ink text-white" : "text-ink/75 hover:bg-paper hover:text-ink"
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
          {user?.role === "admin" && (
            <NavLink
              to="/admin/dashboard"
              className={({ isActive }) =>
                `flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-semibold transition ${
                  isActive ? "bg-ink text-white" : "text-ink/75 hover:bg-paper hover:text-ink"
                }`
              }
            >
              <ShieldCheck size={18} />
              Quản trị
            </NavLink>
          )}
        </nav>
      </aside>

      <header className="sticky top-0 z-10 border-b border-line bg-white/95 px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-ink text-xs text-white">LL</span>
            LinguaLoop
          </div>
        </div>
        <nav className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {navItems.slice(0, 7).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex min-h-9 shrink-0 items-center gap-2 rounded-md px-3 text-xs font-semibold ${
                  isActive ? "bg-ink text-white" : "border border-line bg-white text-ink"
                }`
              }
            >
              <item.icon size={15} />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
