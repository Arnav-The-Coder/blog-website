import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur transition-colors duration-300 dark:border-slate-800/70 dark:bg-slate-950/80">
      <div className="mx-auto max-w-5xl px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="group flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-accent group-hover:scale-110 transition" />
          <span className="font-mono text-sm tracking-tight text-slate-950 dark:text-slate-100">
            field-notes
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <nav className="hidden sm:flex items-center gap-6 text-sm text-slate-600 dark:text-slate-300">
            <Link
              href="/"
              className="transition hover:text-slate-950 dark:hover:text-white"
            >
              Writing
            </Link>
            <Link
              href="/about"
              className="transition hover:text-slate-950 dark:hover:text-white"
            >
              About
            </Link>
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
