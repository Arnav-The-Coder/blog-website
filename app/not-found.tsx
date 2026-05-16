import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-ink-500 mb-3">
          404 / nothing here
        </p>
        <h1 className="font-serif text-4xl text-ink-950 mb-3">This page hasn&apos;t been written.</h1>
        <p className="text-ink-500 mb-8">
          The URL doesn&apos;t match a post. Maybe it&apos;s still a draft.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-ink-950 px-5 py-2 text-sm font-medium text-white hover:bg-ink-800 transition"
        >
          ← Back to writing
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
