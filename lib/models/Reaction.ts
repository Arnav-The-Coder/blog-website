import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

const ReactionSchema = new Schema(
  {
    postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    visitorHash: { type: String, required: true, index: true },
    type: { type: String, enum: ['upvote'], default: 'upvote' },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

ReactionSchema.index({ postId: 1, visitorHash: 1 }, { unique: true });

export type ReactionDoc = InferSchemaType<typeof ReactionSchema>;
export const Reaction: Model<ReactionDoc> =
  (models.Reaction as Model<ReactionDoc>) || model<ReactionDoc>('Reaction', ReactionSchema);
