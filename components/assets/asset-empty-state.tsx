import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface AssetEmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function AssetEmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = "",
}: AssetEmptyStateProps) {
  return (
    <div
      className={`animate-fade flex flex-1 flex-col items-center justify-center gap-3 px-6 py-10 text-center ${className}`}
    >
      <div className="flex size-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-accent">
        <Icon className="size-5" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="mx-auto max-w-xs text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}
