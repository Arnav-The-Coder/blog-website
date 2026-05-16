import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { headers } from 'next/headers';
import { dbConnect } from '@/lib/mongodb';
import { Post } from '@/lib/models/Post';
import { View } from '@/lib/models/View';
import { getVisitorHash } from '@/lib/visitor';
import { notFound } from '@/lib/api';

export const dynamic = 'force-dynamic';

// Dedupe window: only count one view per visitor per post per 12 hours.
const DEDUPE_MS = 12 * 60 * 60 * 1000;

function filter(idOrSlug: string) {
  return mongoose.isValidObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug };
}

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  await dbConnect();
  const post = await Post.findOne(filter(params.id)).select('_id views');
  if (!post) return notFound('post not found');

  const visitorHash = getVisitorHash();
  const since = new Date(Date.now() - DEDUPE_MS);
  const recent = await View.findOne({
    postId: post._id,
    visitorHash,
    createdAt: { $gte: since },
  }).select('_id');

  if (recent) {
    return NextResponse.json({ counted: false, views: post.views });
  }

  const h = headers();
  await View.create({
    postId: post._id,
    visitorHash,
    userAgent: h.get('user-agent') ?? '',
    referrer: h.get('referer') ?? '',
    country: h.get('x-vercel-ip-country') ?? h.get('cf-ipcountry') ?? '',
  });

  const updated = await Post.findByIdAndUpdate(
    post._id,
    { $inc: { views: 1 } },
    { new: true, select: 'views' },
  );

  return NextResponse.json({ counted: true, views: updated?.views ?? post.views + 1 });
}
