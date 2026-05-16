export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200/80 bg-slate-50/70 dark:border-slate-800/70 dark:bg-slate-950/80 mt-24">
      <div className="mx-auto max-w-5xl px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-slate-500 dark:text-slate-400">
        <p className="font-mono">
          © {new Date().getFullYear()} — field notes, written by hand.
        </p>
        <p className="text-slate-400 dark:text-slate-500">
          Built with Next.js · MongoDB · Tailwind · Framer Motion
        </p>
      </div>
    </footer>
  );
}
