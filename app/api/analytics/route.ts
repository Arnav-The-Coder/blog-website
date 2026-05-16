import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/mongodb';
import { Post } from '@/lib/models/Post';
import { View } from '@/lib/models/View';
import { Reaction } from '@/lib/models/Reaction';
import { requireAdmin } from '@/lib/api';

export const dynamic = 'force-dynamic';

// CSV export of impact data — for college-app proof.
export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  await dbConnect();

  const posts = await Post.find().sort({ createdAt: -1 }).lean();
  const totalViews = await View.countDocuments();
  const totalUpvotes = await Reaction.countDocuments();

  const rows = [
    ['title', 'slug', 'published', 'publishedAt', 'views', 'upvotes', 'readingMinutes'].join(','),
    ...posts.map((p) =>
      [
        JSON.stringify(p.title),
        p.slug,
        p.published ? 'true' : 'false',
        p.publishedAt ? new Date(p.publishedAt).toISOString() : '',
        p.views ?? 0,
        p.upvotes ?? 0,
        p.readingMinutes ?? 1,
      ].join(','),
    ),
  ];

  return new NextResponse(rows.join('\n'), {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="impact-${Date.now()}.csv"`,
      'x-totals': JSON.stringify({ totalViews, totalUpvotes, postCount: posts.length }),
    },
  });
}
