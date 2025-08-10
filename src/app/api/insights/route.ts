import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import NewsItem from '@/models/NewsItem';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    const searchParams = request.nextUrl.searchParams;
    const days = parseInt(searchParams.get('days') || '7');
    
    // Filter by date (last N days)
    const dateThreshold = new Date();
    dateThreshold.setDate(dateThreshold.getDate() - days);
    const dateFilter = { publishedAt: { $gte: dateThreshold } };

    const [
      totalCount,
      categoryCounts,
      sentimentCounts,
      recentNews,
      topTags
    ] = await Promise.all([
      NewsItem.countDocuments(dateFilter),
      NewsItem.aggregate([
        { $match: dateFilter },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      NewsItem.aggregate([
        { $match: dateFilter },
        { $group: { _id: '$sentiment', count: { $sum: 1 } } }
      ]),
      NewsItem.find(dateFilter).sort({ publishedAt: -1 }).limit(5).lean(),
      NewsItem.aggregate([
        { $match: dateFilter },
        { $unwind: '$tags' },
        { $group: { _id: '$tags', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ])
    ]);

    return NextResponse.json({
      totalNews: totalCount,
      byCategory: categoryCounts.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {} as Record<string, number>),
      bySentiment: sentimentCounts.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {} as Record<string, number>),
      recentNews,
      topTags: topTags.map(tag => ({ name: tag._id, count: tag.count }))
    });
  } catch (error) {
    console.error('Error fetching insights:', error);
    return NextResponse.json(
      { error: 'Failed to fetch insights' },
      { status: 500 }
    );
  }
}