import Link from "next/link";
import { dbConnect } from "@/lib/mongodb";
import { Post } from "@/lib/models/Post";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const revalidate = 30;

type PostListItem = {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  tags: string[];
  publishedAt: Date | null;
  readingMinutes: number;
  views: number;
  upvotes: number;
};

async function getPosts(): Promise<PostListItem[]> {
  try {
    await dbConnect();
    const posts = await Post.find({ published: true })
      .sort({ publishedAt: -1, createdAt: -1 })
      .select(
        "title slug excerpt tags publishedAt readingMinutes views upvotes",
      )
      .lean();
    return JSON.parse(JSON.stringify(posts));
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const posts = await getPosts();

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-slate-50/80 dark:border-slate-800/70 dark:bg-slate-950/80">
          <div className="mx-auto max-w-5xl px-6 py-24 sm:py-28">
            <div className="rounded-[2rem] border border-slate-200/80 bg-white/95 p-10 shadow-sm backdrop-blur dark:border-slate-800/70 dark:bg-slate-950/90">
              <p className="font-mono text-xs uppercase tracking-[0.35em] text-slate-500 dark:text-slate-400 mb-4">
                ~/writing
              </p>
              <h1 className="font-serif text-5xl sm:text-6xl font-semibold tracking-tight text-slate-950 dark:text-white max-w-3xl leading-tight">
                Software, AI, and the work in between.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                A working journal. Practical notes, structural thinking, and the
                logic behind real-world applications. Written carefully,
                published when it's ready.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6 py-16">
          {posts.length === 0 ? (
            <EmptyState />
          ) : (
            <ul className="grid gap-6">
              {posts.map((p) => (
                <li key={p._id}>
                  <Link
                    href={`/${p.slug}`}
                    className="group block overflow-hidden rounded-3xl border border-slate-200/70 bg-white/95 p-8 shadow-sm transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 dark:border-slate-800/70 dark:bg-slate-950/85"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 mb-3">
                      <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-slate-950 transition group-hover:text-accent dark:text-slate-100">
                        {p.title}
                      </h2>
                      <time className="text-xs font-mono uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
                        {p.publishedAt
                          ? new Date(p.publishedAt).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              },
                            )
                          : "—"}
                      </time>
                    </div>
                    {p.excerpt && (
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl mb-5">
                        {p.excerpt}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-500 dark:text-slate-400">
                      <span>{p.readingMinutes} min read</span>
                      <span>·</span>
                      <span>{p.views} views</span>
                      <span>·</span>
                      <span>{p.upvotes} upvotes</span>
                      {p.tags.length > 0 && (
                        <>
                          <span>·</span>
                          <span className="truncate">{p.tags.join(" / ")}</span>
                        </>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="border border-dashed border-slate-200 rounded-3xl bg-white/90 p-10 text-center shadow-sm dark:border-slate-700 dark:bg-slate-950/85">
      <p className="font-mono text-xs uppercase tracking-widest text-slate-400 mb-3">
        no posts yet
      </p>
      <p className="font-serif text-2xl text-slate-950 dark:text-slate-100 mb-2">
        The first entry is in draft.
      </p>
      <p className="text-slate-500 max-w-md mx-auto dark:text-slate-400">
        Head to{" "}
        <span className="font-mono text-slate-950 dark:text-slate-100">
          /admin
        </span>{" "}
        to write your first post. Until then, this space stays quiet.
      </p>
    </div>
  );
}
