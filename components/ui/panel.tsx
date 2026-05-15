import { ReactNode } from "react";
import clsx from "clsx";

export function Panel({
  title,
  eyebrow,
  children,
  className
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={clsx("min-w-0 overflow-hidden rounded-3xl border border-ink/10 bg-white/90 p-5 shadow-panel", className)}>
      {eyebrow ? <p className="text-xs uppercase tracking-[0.24em] text-pine">{eyebrow}</p> : null}
      <h2 className="mt-1 text-lg font-semibold">{title}</h2>
      <div className="mt-4 min-w-0">{children}</div>
    </section>
  );
}
