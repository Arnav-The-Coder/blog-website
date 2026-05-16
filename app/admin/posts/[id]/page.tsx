import { notFound } from 'next/navigation';
import mongoose from 'mongoose';
import { dbConnect } from '@/lib/mongodb';
import { Post } from '@/lib/models/Post';
import { PostForm } from '../PostForm';

export const dynamic = 'force-dynamic';

async function getPost(id: string) {
  if (!mongoose.isValidObjectId(id)) return null;
  await dbConnect();
  const post = await Post.findById(id).lean();
  if (!post) return null;
  return JSON.parse(JSON.stringify(post));
}

export default async function EditPostPage({ params }: { params: { id: string } }) {
  const post = await getPost(params.id);
  if (!post) notFound();

  return (
    <PostForm
      initial={{
        _id: post._id,
        title: post.title ?? '',
        slug: post.slug,
        excerpt: post.excerpt ?? '',
        contentHtml: post.contentHtml ?? '',
        tags: post.tags ?? [],
        published: Boolean(post.published),
        mcqs: (post.mcqs ?? []).map((m: {
          question: string;
          explanation?: string;
          options: { text: string; isCorrect: boolean }[];
        }) => ({
          question: m.question,
          explanation: m.explanation ?? '',
          options: m.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect })),
        })),
      }}
    />
  );
}
