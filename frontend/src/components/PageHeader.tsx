import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  eyebrow?: string;
  action?: ReactNode;
}

export function PageHeader({ title, eyebrow, action }: PageHeaderProps) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {eyebrow && (
          <div className="mb-1.5 text-xs font-black uppercase tracking-wider text-plum/85">
            {eyebrow}
          </div>
        )}
        <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl lg:text-4xl bg-gradient-to-r from-ink to-ink/80 bg-clip-text text-transparent py-1.5 leading-normal">
          {title}
        </h1>
      </div>
      {action && <div className="flex flex-wrap gap-2 shrink-0">{action}</div>}
    </div>
  );
}
