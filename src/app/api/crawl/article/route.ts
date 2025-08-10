import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import CrawledArticle from '@/models/CrawledArticle';
import { crawlAndAnalyze } from '@/lib/claude-crawler';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const body = await request.json();
    const { article } = body;
    
    if (!article || !article.url) {
      return NextResponse.json(
        { error: 'Article URL is required' },
        { status: 400 }
      );
    }
    
    // Check if already crawled
    const hnId = article.url.match(/id=(\d+)/)?.[1] || Date.now().toString();
    const existing = await CrawledArticle.findOne({ hnId });
    
    if (existing) {
      // Check if it's been more than 24 hours since last crawl
      const hoursSinceLastCrawl = (Date.now() - existing.crawledAt.getTime()) / (1000 * 60 * 60);
      
      if (hoursSinceLastCrawl < 24) {
        return NextResponse.json({
          success: true,
          cached: true,
          article: existing
        });
      }
    }
    
    // Crawl and analyze the article
    console.log(`Crawling article: ${article.title}`);
    const crawledData = await crawlAndAnalyze(article);
    
    // Save to database
    const crawledArticle = await CrawledArticle.findOneAndUpdate(
      { hnId },
      {
        ...crawledData,
        hnId,
        crawledAt: new Date()
      },
      { upsert: true, new: true }
    );
    
    return NextResponse.json({
      success: true,
      cached: false,
      article: crawledArticle
    });
  } catch (error) {
    console.error('Crawl error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to crawl article' 
      },
      { status: 500 }
    );
  }
}