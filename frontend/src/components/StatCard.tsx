import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "mint" | "plum" | "coral" | "honey";
}

const tones = {
  mint: "bg-mint/10 text-mint",
  plum: "bg-plum/10 text-plum",
  coral: "bg-coral/10 text-coral",
  honey: "bg-honey/10 text-honey"
};

export function StatCard({ label, value, icon: Icon, tone = "mint" }: StatCardProps) {
  return (
    <div className="panel rounded-md p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-ink/60">{label}</div>
          <div className="mt-2 text-2xl font-bold">{value}</div>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-md ${tones[tone]}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}
