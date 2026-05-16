import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { dbConnect } from '@/lib/mongodb';
import { Post } from '@/lib/models/Post';
import { Reaction } from '@/lib/models/Reaction';
import { getVisitorHash } from '@/lib/visitor';
import { notFound } from '@/lib/api';

export const dynamic = 'force-dynamic';

function filter(idOrSlug: string) {
  return mongoose.isValidObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug };
}

// GET → has this visitor already upvoted?
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  await dbConnect();
  const post = await Post.findOne(filter(params.id)).select('_id upvotes');
  if (!post) return notFound('post not found');
  const visitorHash = getVisitorHash();
  const existing = await Reaction.findOne({ postId: post._id, visitorHash });
  return NextResponse.json({ upvotes: post.upvotes, hasReacted: Boolean(existing) });
}

// POST → toggle upvote
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  await dbConnect();
  const post = await Post.findOne(filter(params.id)).select('_id upvotes');
  if (!post) return notFound('post not found');
  const visitorHash = getVisitorHash();

  const existing = await Reaction.findOne({ postId: post._id, visitorHash });
  if (existing) {
    await Reaction.deleteOne({ _id: existing._id });
    const updated = await Post.findByIdAndUpdate(
      post._id,
      { $inc: { upvotes: -1 } },
      { new: true, select: 'upvotes' },
    );
    return NextResponse.json({
      upvotes: Math.max(0, updated?.upvotes ?? post.upvotes - 1),
      hasReacted: false,
    });
  }

  await Reaction.create({ postId: post._id, visitorHash, type: 'upvote' });
  const updated = await Post.findByIdAndUpdate(
    post._id,
    { $inc: { upvotes: 1 } },
    { new: true, select: 'upvotes' },
  );
  return NextResponse.json({
    upvotes: updated?.upvotes ?? post.upvotes + 1,
    hasReacted: true,
  });
}
