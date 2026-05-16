import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { z } from 'zod';
import { dbConnect } from '@/lib/mongodb';
import { Post } from '@/lib/models/Post';
import { requireAdmin, badRequest, notFound } from '@/lib/api';
import { sanitizeHtml } from '@/lib/sanitize';
import { readingMinutesFromHtml } from '@/lib/visitor';

export const dynamic = 'force-dynamic';

const McqOption = z.object({
  text: z.string().min(1),
  isCorrect: z.boolean(),
});

const Mcq = z.object({
  _id: z.string().optional(),
  question: z.string().min(1),
  options: z.array(McqOption).min(2).max(6),
  explanation: z.string().optional().default(''),
});

const UpdatePost = z.object({
  title: z.string().min(1).max(200).optional(),
  excerpt: z.string().max(400).optional(),
  contentHtml: z.string().optional(),
  tags: z.array(z.string()).optional(),
  published: z.boolean().optional(),
  mcqs: z.array(Mcq).optional(),
});

function findFilter(idOrSlug: string) {
  return mongoose.isValidObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug };
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  await dbConnect();
  const post = await Post.findOne(findFilter(params.id)).lean();
  if (!post) return notFound('post not found');
  return NextResponse.json({ post });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  await dbConnect();

  const json = await req.json().catch(() => null);
  const parsed = UpdatePost.safeParse(json);
  if (!parsed.success) return badRequest(parsed.error.message);

  const existing = await Post.findOne(findFilter(params.id));
  if (!existing) return notFound('post not found');

  const update: Record<string, unknown> = { ...parsed.data };
  if (typeof parsed.data.contentHtml === 'string') {
    const clean = sanitizeHtml(parsed.data.contentHtml);
    update.contentHtml = clean;
    update.readingMinutes = readingMinutesFromHtml(clean);
  }
  if (parsed.data.published === true && !existing.publishedAt) {
    update.publishedAt = new Date();
  }
  if (parsed.data.published === false) {
    update.publishedAt = null;
  }

  const post = await Post.findByIdAndUpdate(existing._id, update, { new: true }).lean();
  return NextResponse.json({ post });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  await dbConnect();
  const post = await Post.findOneAndDelete(findFilter(params.id)).lean();
  if (!post) return notFound('post not found');
  return NextResponse.json({ ok: true });
}
