import Link from "next/link";
import type { Route } from "next";
import { ReactNode } from "react";
import clsx from "clsx";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/submissions/new", label: "New Submission" },
  { href: "/evals", label: "Evals" }
] satisfies Array<{ href: Route; label: string }>;

export function AppShell({
  children,
  currentPath
}: {
  children: ReactNode;
  currentPath?: string;
}) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-ink/10 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-pine">Harper-shaped demo</p>
            <Link href="/dashboard" className="text-2xl font-semibold">
              MarketFit Submission Workbench
            </Link>
          </div>
          <nav className="flex gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "rounded-full px-4 py-2 text-sm transition",
                  currentPath === item.href
                    ? "bg-ink text-white"
                    : "bg-white text-ink shadow-panel hover:bg-fog"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}
