import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  eyebrow?: string;
  action?: ReactNode;
}

export function PageHeader({ title, eyebrow, action }: PageHeaderProps) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <div className="mb-1 text-sm font-semibold uppercase tracking-normal text-mint">{eyebrow}</div>}
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">{title}</h1>
      </div>
      {action}
    </div>
  );
}
