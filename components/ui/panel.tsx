import type { ReactNode, Ref } from "react";

interface PanelProps {
  title: string;
  titleId: string;
  eyebrow?: string;
  aside?: ReactNode;
  id?: string;
  ref?: Ref<HTMLElement>;
  className?: string;
  headerClassName?: string;
  children: ReactNode;
}

export function Panel({
  title,
  titleId,
  eyebrow,
  aside,
  id,
  ref,
  className = "",
  headerClassName = "",
  children,
}: PanelProps) {
  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={titleId}
      className={`panel flex min-h-0 min-w-0 flex-col ${className}`}
    >
      <header className={`flex items-end justify-between gap-3 px-4 pt-4 pb-3 sm:px-5 sm:pt-5 sm:pb-4 ${headerClassName}`}>
        <div className="min-w-0 space-y-1">
          {eyebrow && (
            <p className="eyebrow text-[0.6875rem]" aria-hidden="true">
              {eyebrow}
            </p>
          )}
          <h2
            id={titleId}
            className="font-display text-lg leading-tight font-semibold"
          >
            {title}
          </h2>
        </div>
        {aside}
      </header>
      {children}
    </section>
  );
}
