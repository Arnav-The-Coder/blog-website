"use client";

import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") ?? "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl,
    });
    setLoading(false);
    if (!res || res.error) {
      setError("Invalid email or password.");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6 dark:bg-slate-950">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition dark:border-slate-700 dark:bg-slate-950/95"
      >
        <div className="flex items-center gap-2 mb-6">
          <span className="h-2.5 w-2.5 rounded-full bg-accent" />
          <span className="font-mono text-sm text-slate-500 dark:text-slate-400">
            field-notes / admin
          </span>
        </div>
        <h1 className="font-serif text-2xl text-slate-950 dark:text-white mb-1">
          Sign in
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Admin access only.
        </p>

        <label className="block text-xs font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">
          email
        </label>
        <input
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full mb-4 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />

        <label className="block text-xs font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">
          password
        </label>
        <input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full mb-6 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />

        {error && (
          <p className="mb-4 text-sm text-rose-600 font-mono">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50 transition"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
