import mongoose, { Document, Schema } from 'mongoose';

export interface ICrawledArticle extends Document {
  // Basic info from search
  hnId: string;
  title: string;
  url: string;
  hnUrl: string;
  author: string;
  publishedAt: Date;
  points: number;
  commentsCount: number;
  
  // Crawled content
  fullContent: string;
  codeSnippets: string[];
  images: string[];
  sources: string[];
  readingTime: number;
  technicalLevel: 'beginner' | 'intermediate' | 'advanced';
  mainTopics: string[];
  
  // Deep analysis
  summary: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  keyInsights: string[];
  category: 'anthropic' | 'openai' | 'meta' | 'google' | 'general-ai' | 'other';
  tags: string[];
  technicalDetails: string[];
  implications: string[];
  relatedCompanies: string[];
  
  // Metadata
  crawledAt: Date;
  lastUpdated: Date;
  contentLength: number;
  quality: 'high' | 'medium' | 'low';
}

const CrawledArticleSchema = new Schema<ICrawledArticle>(
  {
    // Basic info
    hnId: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    url: { type: String, required: true },
    hnUrl: { type: String, required: true },
    author: { type: String, required: true },
    publishedAt: { type: Date, required: true },
    points: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    
    // Crawled content
    fullContent: { type: String, default: '' },
    codeSnippets: [{ type: String }],
    images: [{ type: String }],
    sources: [{ type: String }],
    readingTime: { type: Number, default: 0 },
    technicalLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'intermediate'
    },
    mainTopics: [{ type: String }],
    
    // Deep analysis
    summary: { type: String, default: '' },
    sentiment: {
      type: String,
      enum: ['positive', 'neutral', 'negative'],
      default: 'neutral'
    },
    keyInsights: [{ type: String }],
    category: {
      type: String,
      enum: ['anthropic', 'openai', 'meta', 'google', 'general-ai', 'other'],
      default: 'other'
    },
    tags: [{ type: String }],
    technicalDetails: [{ type: String }],
    implications: [{ type: String }],
    relatedCompanies: [{ type: String }],
    
    // Metadata
    crawledAt: { type: Date, default: Date.now },
    lastUpdated: { type: Date, default: Date.now },
    contentLength: { type: Number, default: 0 },
    quality: {
      type: String,
      enum: ['high', 'medium', 'low'],
      default: 'medium'
    }
  },
  {
    timestamps: true
  }
);

// Indexes for efficient querying
CrawledArticleSchema.index({ publishedAt: -1 });
CrawledArticleSchema.index({ category: 1 });
CrawledArticleSchema.index({ tags: 1 });
CrawledArticleSchema.index({ technicalLevel: 1 });
CrawledArticleSchema.index({ quality: 1 });
CrawledArticleSchema.index({ relatedCompanies: 1 });

// Calculate content quality based on various factors
CrawledArticleSchema.pre('save', function(next) {
  if (this.fullContent) {
    this.contentLength = this.fullContent.length;
    
    // Simple quality scoring
    let qualityScore = 0;
    if (this.contentLength > 2000) qualityScore++;
    if (this.keyInsights.length >= 3) qualityScore++;
    if (this.technicalDetails.length > 0) qualityScore++;
    if (this.codeSnippets.length > 0) qualityScore++;
    if (this.sources.length > 2) qualityScore++;
    
    if (qualityScore >= 4) this.quality = 'high';
    else if (qualityScore >= 2) this.quality = 'medium';
    else this.quality = 'low';
  }
  
  this.lastUpdated = new Date();
  next();
});

export default mongoose.models.CrawledArticle || mongoose.model<ICrawledArticle>('CrawledArticle', CrawledArticleSchema);