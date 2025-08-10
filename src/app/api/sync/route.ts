import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import NewsItem from '@/models/NewsItem';
import { fetchHackerNewsRSS, extractHNIdFromGuid, extractPointsFromTitle, extractCommentsFromDescription } from '@/lib/rss-reader';
import { categorizeNewsWithClaude } from '@/lib/categorization-agent';
import { analyzeNewsWithClaude } from '@/lib/claude-agent';

export async function POST() {
  try {
    await dbConnect();
    
    const rssItems = await fetchHackerNewsRSS();
    const results = {
      processed: 0,
      skipped: 0,
      filtered: 0,
      errors: 0,
      total: rssItems.length
    };

    for (const item of rssItems) {
      try {
        const hnId = extractHNIdFromGuid(item.guid || '');
        
        if (!hnId) {
          results.skipped++;
          continue;
        }

        const existingItem = await NewsItem.findOne({ hnId });
        if (existingItem) {
          results.skipped++;
          continue;
        }

        const categorization = await categorizeNewsWithClaude(
          item.title,
          item.link,
          item.contentSnippet
        );

        if (!categorization.isRelevant || !categorization.category) {
          results.filtered++;
          continue;
        }
        
        const analysis = await analyzeNewsWithClaude(
          item.title,
          item.link,
          item.contentSnippet
        );

        const points = extractPointsFromTitle(item.title);
        const commentsCount = extractCommentsFromDescription(item.contentSnippet);

        const newsItem = new NewsItem({
          hnId,
          title: item.title,
          url: item.link,
          author: item.creator || 'Unknown',
          publishedAt: new Date(item.pubDate),
          points,
          commentsCount,
          summary: analysis.summary,
          category: categorization.category,
          sentiment: analysis.sentiment,
          keyInsights: analysis.keyInsights,
          tags: analysis.tags
        });

        await newsItem.save();
        results.processed++;
      } catch (error) {
        console.error('Error processing item:', error);
        results.errors++;
      }
    }

    return NextResponse.json({
      message: 'Sync completed',
      results
    });
  } catch (error) {
    console.error('Sync error:', error);
    return NextResponse.json(
      { error: 'Sync failed' },
      { status: 500 }
    );
  }
}