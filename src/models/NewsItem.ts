import mongoose, { Document, Schema } from 'mongoose';

export interface INewsItem extends Document {
  hnId: string;
  title: string;
  url: string;
  author: string;
  publishedAt: Date;
  points: number;
  commentsCount: number;
  summary: string;
  category: 'anthropic' | 'openai' | 'meta' | 'google' | 'general-ai' | 'other';
  sentiment: 'positive' | 'neutral' | 'negative';
  keyInsights: string[];
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const NewsItemSchema = new Schema<INewsItem>(
  {
    hnId: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    url: { type: String, required: true },
    author: { type: String, required: true },
    publishedAt: { type: Date, required: true },
    points: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    summary: { type: String, default: '' },
    category: {
      type: String,
      enum: ['anthropic', 'openai', 'meta', 'google', 'general-ai', 'other'],
      default: 'other'
    },
    sentiment: {
      type: String,
      enum: ['positive', 'neutral', 'negative'],
      default: 'neutral'
    },
    keyInsights: [{ type: String }],
    tags: [{ type: String }]
  },
  {
    timestamps: true
  }
);

NewsItemSchema.index({ publishedAt: -1 });
NewsItemSchema.index({ category: 1 });
NewsItemSchema.index({ tags: 1 });

export default mongoose.models.NewsItem || mongoose.model<INewsItem>('NewsItem', NewsItemSchema);