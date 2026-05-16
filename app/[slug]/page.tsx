import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { dbConnect } from "@/lib/mongodb";
import { Post } from "@/lib/models/Post";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Quiz } from "@/components/Quiz";
import { UpvoteButton } from "@/components/UpvoteButton";
import { ViewPing } from "@/components/ViewPing";

export const revalidate = 30;

type PageProps = { params: { slug: string } };

async function getPost(slug: string) {
  await dbConnect();
  const post = await Post.findOne({ slug, published: true }).lean();
  if (!post) return null;
  return JSON.parse(JSON.stringify(post)) as {
    _id: string;
    title: string;
    slug: string;
    excerpt: string;
    contentHtml: string;
    tags: string[];
    publishedAt: string | null;
    readingMinutes: number;
    views: number;
    upvotes: number;
    mcqs: {
      _id: string;
      question: string;
      options: { _id: string; text: string; isCorrect: boolean }[];
      explanation: string;
    }[];
  };
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const post = await getPost(params.slug);
  if (!post) return { title: "Not found" };
  return {
    title: post.title,
    description: post.excerpt || undefined,
    openGraph: {
      title: post.title,
      description: post.excerpt || undefined,
      type: "article",
      publishedTime: post.publishedAt ?? undefined,
    },
  };
}

export default async function PostPage({ params }: PageProps) {
  const post = await getPost(params.slug);
  if (!post) notFound();

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <ViewPing slug={post.slug} />
      <article className="flex-1">
        <header className="bg-grain border-b border-slate-200/80 dark:border-slate-800/70">
          <div className="mx-auto max-w-3xl px-6 py-16 sm:py-24">
            <div className="flex items-center gap-3 font-mono text-xs text-slate-500 dark:text-slate-400 mb-6">
              <time>
                {post.publishedAt
                  ? new Date(post.publishedAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })
                  : "—"}
              </time>
              <span>·</span>
              <span>{post.readingMinutes} min read</span>
              {post.tags.length > 0 && (
                <>
                  <span>·</span>
                  <span>{post.tags.join(" / ")}</span>
                </>
              )}
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-slate-950 dark:text-white leading-[1.1]">
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="mt-5 text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {post.excerpt}
              </p>
            )}
          </div>
        </header>

        <div className="mx-auto max-w-3xl px-6 py-12">
          <div
            className="post-body"
            dangerouslySetInnerHTML={{ __html: post.contentHtml || "" }}
          />

          {post.mcqs.length > 0 && <Quiz mcqs={post.mcqs} />}

          <div className="mt-16 pt-8 border-t border-slate-200/80 dark:border-slate-800/70 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400 font-mono">
              <span>{post.views} views</span>
              <span>·</span>
              <span>{post.upvotes} upvotes</span>
            </div>
            <UpvoteButton slug={post.slug} initialCount={post.upvotes} />
          </div>
        </div>
      </article>
      <SiteFooter />
    </div>
  );
}
