import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

const McqOptionSchema = new Schema(
  {
    text: { type: String, required: true },
    isCorrect: { type: Boolean, default: false },
  },
  { _id: true },
);

const McqSchema = new Schema(
  {
    question: { type: String, required: true },
    options: { type: [McqOptionSchema], default: [] },
    explanation: { type: String, default: '' },
  },
  { _id: true },
);

const PostSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    excerpt: { type: String, default: '', trim: true },
    contentHtml: { type: String, default: '' },
    tags: { type: [String], default: [] },
    published: { type: Boolean, default: false, index: true },
    publishedAt: { type: Date, default: null },
    mcqs: { type: [McqSchema], default: [] },
    views: { type: Number, default: 0 },
    upvotes: { type: Number, default: 0 },
    readingMinutes: { type: Number, default: 1 },
  },
  { timestamps: true },
);

PostSchema.index({ createdAt: -1 });
PostSchema.index({ publishedAt: -1 });

export type PostDoc = InferSchemaType<typeof PostSchema> & { _id: string };
export type McqDoc = InferSchemaType<typeof McqSchema> & { _id: string };

export const Post: Model<PostDoc> =
  (models.Post as Model<PostDoc>) || model<PostDoc>('Post', PostSchema);
