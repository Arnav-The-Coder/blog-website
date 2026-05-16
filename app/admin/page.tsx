import Link from "next/link";
import { dbConnect } from "@/lib/mongodb";
import { Post } from "@/lib/models/Post";
import { View } from "@/lib/models/View";
import { Reaction } from "@/lib/models/Reaction";
import { PlusCircle, Download } from "lucide-react";

export const dynamic = "force-dynamic";

async function getDashboardData() {
  await dbConnect();
  const [posts, totalViews, totalUpvotes] = await Promise.all([
    Post.find().sort({ createdAt: -1 }).lean(),
    View.countDocuments(),
    Reaction.countDocuments(),
  ]);
  return {
    posts: JSON.parse(JSON.stringify(posts)) as Array<{
      _id: string;
      title: string;
      slug: string;
      published: boolean;
      publishedAt: string | null;
      createdAt: string;
      views: number;
      upvotes: number;
      mcqs: unknown[];
    }>,
    totalViews,
    totalUpvotes,
  };
}

export default async function AdminHomePage() {
  const { posts, totalViews, totalUpvotes } = await getDashboardData();
  const publishedCount = posts.filter((p) => p.published).length;

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-10">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-2">
            command center
          </p>
          <h1 className="font-serif text-3xl text-slate-950 dark:text-slate-100">
            Posts
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="/api/analytics"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-slate-300 transition dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200"
          >
            <Download className="h-4 w-4" />
            Export impact CSV
          </a>
          <Link
            href="/admin/posts/new"
            className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition"
          >
            <PlusCircle className="h-4 w-4" />
            New post
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
        <Stat label="Posts" value={posts.length} />
        <Stat label="Published" value={publishedCount} />
        <Stat label="Total views" value={totalViews} />
        <Stat label="Total upvotes" value={totalUpvotes} />
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden dark:border-slate-800/70 dark:bg-slate-950/85">
        {posts.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-serif text-xl text-slate-950 dark:text-slate-100 mb-2">
              No posts yet.
            </p>
            <p className="text-slate-500 dark:text-slate-400 mb-6 text-sm">
              Start your first entry — it&apos;ll save as a draft until you
              publish.
            </p>
            <Link
              href="/admin/posts/new"
              className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition"
            >
              <PlusCircle className="h-4 w-4" />
              Write first post
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-separate border-spacing-0">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-mono text-xs uppercase tracking-widest dark:bg-slate-900/80 dark:text-slate-400">
                  <th className="text-left px-6 py-3">Title</th>
                  <th className="text-left px-3 py-3">Status</th>
                  <th className="text-right px-3 py-3">Views</th>
                  <th className="text-right px-3 py-3">Upvotes</th>
                  <th className="text-right px-3 py-3">MCQs</th>
                  <th className="text-right px-6 py-3">Updated</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((p) => (
                  <tr
                    key={p._id}
                    className="border-t border-slate-200/80 hover:bg-slate-50/70 dark:border-slate-800/70 dark:hover:bg-slate-900/70"
                  >
                    <td className="px-6 py-3">
                      <Link
                        href={`/admin/posts/${p._id}`}
                        className="font-medium text-slate-950 hover:text-accent dark:text-slate-100 dark:hover:text-accent"
                      >
                        {p.title || (
                          <span className="italic text-slate-400 dark:text-slate-500">
                            Untitled
                          </span>
                        )}
                      </Link>
                      <div className="font-mono text-xs text-slate-400 dark:text-slate-500">
                        /{p.slug}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      {p.published ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-700 dark:text-emerald-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          live
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                          draft
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">
                      {p.views}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">
                      {p.upvotes}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">
                      {p.mcqs.length}
                    </td>
                    <td className="px-6 py-3 text-right font-mono text-xs text-slate-500 dark:text-slate-400">
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 transition dark:border-slate-700 dark:bg-slate-950/90">
      <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">
        {label}
      </p>
      <p className="font-serif text-2xl text-slate-950 dark:text-slate-100 tabular-nums">
        {value}
      </p>
    </div>
  );
}
