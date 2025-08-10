import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import CrawledArticle from '@/models/CrawledArticle';
import { searchHackerNews, crawlAndAnalyze } from '@/lib/claude-crawler';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const body = await request.json();
    const { days = 7, limit = 10, skipExisting = true } = body;
    
    // Step 1: Search for articles
    console.log(`Searching for ${limit} articles from last ${days} days...`);
    const searchResults = await searchHackerNews(days, limit);
    
    if (!searchResults || searchResults.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'No articles found'
      });
    }
    
    const results = {
      searched: searchResults.length,
      crawled: 0,
      skipped: 0,
      failed: 0,
      articles: [] as any[]
    };
    
    // Step 2: Process each article
    for (const article of searchResults) {
      try {
        const hnId = article.hnUrl.match(/id=(\d+)/)?.[1] || Date.now().toString();
        
        // Check if already exists and skip if requested
        if (skipExisting) {
          const existing = await CrawledArticle.findOne({ hnId });
          if (existing) {
            const hoursSinceLastCrawl = (Date.now() - existing.crawledAt.getTime()) / (1000 * 60 * 60);
            if (hoursSinceLastCrawl < 24) {
              results.skipped++;
              results.articles.push(existing);
              continue;
            }
          }
        }
        
        // Crawl and analyze
        console.log(`Crawling: ${article.title}`);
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
        
        results.crawled++;
        results.articles.push(crawledArticle);
        
        // Add delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));
        
      } catch (error) {
        console.error(`Failed to crawl article: ${article.title}`, error);
        results.failed++;
      }
    }
    
    return NextResponse.json({
      success: true,
      results
    });
  } catch (error) {
    console.error('Batch crawl error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to batch crawl articles' 
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    const searchParams = request.nextUrl.searchParams;
    const days = parseInt(searchParams.get('days') || '7');
    const limit = parseInt(searchParams.get('limit') || '20');
    const page = parseInt(searchParams.get('page') || '1');
    const skip = (page - 1) * limit;
    
    // Filter by date
    const dateThreshold = new Date();
    dateThreshold.setDate(dateThreshold.getDate() - days);
    
    const query = { publishedAt: { $gte: dateThreshold } };
    
    const articles = await CrawledArticle
      .find(query)
      .sort({ publishedAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean();
    
    const total = await CrawledArticle.countDocuments(query);
    
    return NextResponse.json({
      success: true,
      articles,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching crawled articles:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch crawled articles' 
      },
      { status: 500 }
    );
  }
}