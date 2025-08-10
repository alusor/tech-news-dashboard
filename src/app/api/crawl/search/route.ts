import { NextRequest, NextResponse } from 'next/server';
import { searchHackerNews } from '@/lib/claude-crawler';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { days = 7, limit = 30 } = body;
    
    console.log(`Searching HackerNews for articles from last ${days} days...`);
    
    const results = await searchHackerNews(days, limit);
    
    return NextResponse.json({
      success: true,
      count: results.length,
      articles: results
    });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to search HackerNews' 
      },
      { status: 500 }
    );
  }
}