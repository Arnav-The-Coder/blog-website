"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export function AdminTopBar({ email }: { email: string }) {
  return (
    <header className="border-b border-slate-200/80 bg-slate-50/80 backdrop-blur transition-colors duration-300 dark:border-slate-800/70 dark:bg-slate-950/80">
      <div className="mx-auto max-w-6xl px-6 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link
            href="/admin"
            className="font-mono text-sm text-slate-950 dark:text-slate-100"
          >
            field-notes / admin
          </Link>
          <Link
            href="/"
            className="font-mono text-xs text-slate-500 transition hover:text-slate-950 dark:hover:text-white"
          >
            ↗ view site
          </Link>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono hidden sm:inline">{email}</span>
          <ThemeToggle />
          <button
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-slate-700 transition hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:border-slate-600"
          >
            <LogOut className="h-3 w-3" />
            sign out
          </button>
        </div>
      </div>
    </header>
  );
}
