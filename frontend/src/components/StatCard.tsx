import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "mint" | "plum" | "coral" | "honey";
}

const tones = {
  mint: "bg-gradient-to-tr from-emerald-400/20 to-teal-500/25 text-emerald-600 border border-emerald-500/20 shadow-sm",
  plum: "bg-gradient-to-tr from-purple-400/20 to-indigo-500/25 text-purple-600 border border-purple-500/20 shadow-sm",
  coral: "bg-gradient-to-tr from-rose-400/20 to-red-500/25 text-rose-600 border border-rose-500/20 shadow-sm",
  honey: "bg-gradient-to-tr from-amber-400/20 to-orange-500/25 text-amber-600 border border-amber-500/20 shadow-sm"
};

export function StatCard({ label, value, icon: Icon, tone = "mint" }: StatCardProps) {
  return (
    <div className="panel p-5 hover:scale-[1.03] transition-all duration-300">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-xs font-black uppercase tracking-wider text-ink/40">{label}</div>
          <div className="mt-2.5 text-3xl font-black text-ink/90">{value}</div>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tones[tone]}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}
