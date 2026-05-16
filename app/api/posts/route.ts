import { NextResponse } from 'next/server';
import slugify from 'slugify';
import { z } from 'zod';
import { dbConnect } from '@/lib/mongodb';
import { Post } from '@/lib/models/Post';
import { requireAdmin, badRequest } from '@/lib/api';
import { sanitizeHtml } from '@/lib/sanitize';
import { readingMinutesFromHtml } from '@/lib/visitor';

export const dynamic = 'force-dynamic';

const McqOption = z.object({
  text: z.string().min(1),
  isCorrect: z.boolean(),
});

const Mcq = z.object({
  question: z.string().min(1),
  options: z.array(McqOption).min(2).max(6),
  explanation: z.string().optional().default(''),
});

const CreatePost = z.object({
  title: z.string().min(1).max(200),
  excerpt: z.string().max(400).optional().default(''),
  contentHtml: z.string().default(''),
  tags: z.array(z.string()).optional().default([]),
  published: z.boolean().optional().default(false),
  mcqs: z.array(Mcq).optional().default([]),
});

export async function GET(req: Request) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const admin = searchParams.get('admin') === '1';

  if (admin) {
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;
    const posts = await Post.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ posts });
  }

  const posts = await Post.find({ published: true })
    .sort({ publishedAt: -1, createdAt: -1 })
    .select('title slug excerpt tags publishedAt readingMinutes views upvotes createdAt')
    .lean();
  return NextResponse.json({ posts });
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  await dbConnect();

  const json = await req.json().catch(() => null);
  const parsed = CreatePost.safeParse(json);
  if (!parsed.success) return badRequest(parsed.error.message);

  const data = parsed.data;
  const baseSlug = slugify(data.title, { lower: true, strict: true }).slice(0, 80) || 'post';
  let slug = baseSlug;
  let i = 1;
  while (await Post.exists({ slug })) {
    i += 1;
    slug = `${baseSlug}-${i}`;
  }

  const contentHtml = sanitizeHtml(data.contentHtml);
  const post = await Post.create({
    ...data,
    slug,
    contentHtml,
    readingMinutes: readingMinutesFromHtml(contentHtml),
    publishedAt: data.published ? new Date() : null,
  });
  return NextResponse.json({ post }, { status: 201 });
}
