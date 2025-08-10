import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import CrawledArticle from '@/models/CrawledArticle';
import { fastSearchHackerNews, batchProcessArticles } from '@/lib/claude-crawler-optimized';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const body = await request.json();
    const { 
      days = 7, 
      limit = 10,  // Back to 10 articles
      skipExisting = true,
      concurrency = 5  // Process 5 articles at once for speed
    } = body;
    
    const startTime = Date.now();
    
    // Step 1: Fast search
    console.log(`Fast searching for ${limit} articles...`);
    const searchResults = await fastSearchHackerNews(days, limit);
    
    if (!searchResults || searchResults.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'No articles found',
        timeElapsed: Date.now() - startTime
      });
    }
    
    // Step 2: Filter existing if needed
    let articlesToProcess = searchResults;
    
    if (skipExisting) {
      const existingUrls = await CrawledArticle
        .find({ url: { $in: searchResults.map(a => a.url) } })
        .select('url crawledAt')
        .lean();
      
      const existingUrlSet = new Set(existingUrls.map(e => e.url));
      articlesToProcess = searchResults.filter(a => !existingUrlSet.has(a.url));
    }
    
    console.log(`Processing ${articlesToProcess.length} new articles...`);
    
    // Step 3: Batch process with parallel execution
    const processedArticles = await batchProcessArticles(articlesToProcess, concurrency);
    
    // Step 4: Save to database
    const savedArticles = [];
    for (const article of processedArticles) {
      if (article) {
        try {
          const hnId = article.hnUrl?.match(/id=(\d+)/)?.[1] || Date.now().toString();
          
          const saved = await CrawledArticle.findOneAndUpdate(
            { hnId },
            {
              ...article,
              hnId,
              crawledAt: new Date()
            },
            { upsert: true, new: true }
          );
          
          savedArticles.push(saved);
        } catch (err) {
          console.error('Save error:', err);
        }
      }
    }
    
    const timeElapsed = Date.now() - startTime;
    
    return NextResponse.json({
      success: true,
      results: {
        searched: searchResults.length,
        processed: processedArticles.length,
        saved: savedArticles.length,
        skipped: searchResults.length - articlesToProcess.length,
        timeElapsed: `${(timeElapsed / 1000).toFixed(1)}s`
      },
      articles: savedArticles
    });
  } catch (error) {
    console.error('Fast crawl error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Fast crawl failed' 
      },
      { status: 500 }
    );
  }
}