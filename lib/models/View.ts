import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

const ViewSchema = new Schema(
  {
    postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    visitorHash: { type: String, required: true, index: true },
    userAgent: { type: String, default: '' },
    referrer: { type: String, default: '' },
    country: { type: String, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

ViewSchema.index({ postId: 1, visitorHash: 1, createdAt: -1 });

export type ViewDoc = InferSchemaType<typeof ViewSchema>;
export const View: Model<ViewDoc> =
  (models.View as Model<ViewDoc>) || model<ViewDoc>('View', ViewSchema);
