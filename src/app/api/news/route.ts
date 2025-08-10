import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import NewsItem from '@/models/NewsItem';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category');
    const limit = parseInt(searchParams.get('limit') || '20');
    const page = parseInt(searchParams.get('page') || '1');
    const days = parseInt(searchParams.get('days') || '7');
    const sortBy = searchParams.get('sortBy') || 'publishedAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const skip = (page - 1) * limit;

    let query: any = {};
    
    // Filter by category
    if (category && category !== 'all') {
      query.category = category;
    }
    
    // Filter by date (last N days)
    const dateThreshold = new Date();
    dateThreshold.setDate(dateThreshold.getDate() - days);
    query.publishedAt = { $gte: dateThreshold };

    // Build sort object
    const validSortFields = ['publishedAt', 'commentsCount', 'points'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'publishedAt';
    const sortDirection = sortOrder === 'asc' ? 1 : -1;
    const sortOptions: any = { [sortField]: sortDirection };

    const news = await NewsItem
      .find(query)
      .sort(sortOptions)
      .limit(limit)
      .skip(skip)
      .lean();

    const total = await NewsItem.countDocuments(query);

    return NextResponse.json({
      news,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching news:', error);
    return NextResponse.json(
      { error: 'Failed to fetch news' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const body = await request.json();
    const newsItem = new NewsItem(body);
    await newsItem.save();
    
    return NextResponse.json(newsItem, { status: 201 });
  } catch (error) {
    console.error('Error creating news item:', error);
    return NextResponse.json(
      { error: 'Failed to create news item' },
      { status: 500 }
    );
  }
}