'use client';

import { useState, useEffect } from 'react';
import NewsCard from './NewsCard';

interface NewsItem {
  _id: string;
  title: string;
  url: string;
  author: string;
  publishedAt: string;
  summary: string;
  category: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  keyInsights: string[];
  tags: string[];
  commentsCount: number;
  points: number;
}

interface Insights {
  totalNews: number;
  byCategory: Record<string, number>;
  bySentiment: Record<string, number>;
  topTags: { name: string; count: number }[];
}

export default function Dashboard() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'compact'>('grid');
  const [sortBy, setSortBy] = useState('publishedAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const fetchNews = async () => {
    try {
      const params = new URLSearchParams({ 
        category: selectedCategory,
        days: '7',
        sortBy: sortBy,
        sortOrder: sortOrder
      });
      const response = await fetch(`/api/news?${params}`);
      const data = await response.json();
      setNews(data.news);
    } catch (error) {
      console.error('Failed to fetch news:', error);
    }
  };

  const fetchInsights = async () => {
    try {
      const response = await fetch('/api/insights?days=7');
      const data = await response.json();
      setInsights(data);
    } catch (error) {
      console.error('Failed to fetch insights:', error);
    }
  };

  const syncNews = async () => {
    setSyncing(true);
    try {
      await fetch('/api/sync', { method: 'POST' });
      await fetchNews();
      await fetchInsights();
    } catch (error) {
      console.error('Sync failed:', error);
    }
    setSyncing(false);
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchNews(), fetchInsights()]);
      setLoading(false);
    };
    loadData();
  }, [selectedCategory, sortBy, sortOrder]);

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'anthropic', label: 'Anthropic' },
    { id: 'openai', label: 'OpenAI' },
    { id: 'meta', label: 'Meta' },
    { id: 'google', label: 'Google' },
    { id: 'general-ai', label: 'AI' }
  ];

  return (
    <div className="min-h-screen relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
        {/* Header */}
        <header className="mb-8 sm:mb-12">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight text-white mb-2">
                AI News <span className="font-medium text-purple-400">Insights</span>
              </h1>
              <p className="text-sm sm:text-base text-gray-300">
                Last 7 days from HackerNews
              </p>
            </div>
            <div className="flex items-center gap-3">
              {/* View Mode Toggle */}
              <div className="flex bg-white/5 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-1.5 rounded text-sm font-medium transition-all ${
                    viewMode === 'grid' 
                      ? 'bg-white/10 text-white' 
                      : 'text-gray-400 hover:text-white'
                  }`}
                  aria-label="Grid view"
                >
                  Grid
                </button>
                <button
                  onClick={() => setViewMode('compact')}
                  className={`px-3 py-1.5 rounded text-sm font-medium transition-all ${
                    viewMode === 'compact' 
                      ? 'bg-white/10 text-white' 
                      : 'text-gray-400 hover:text-white'
                  }`}
                  aria-label="Compact view"
                >
                  Compact
                </button>
              </div>
              
              {/* Sync Button */}
              <button
                onClick={syncNews}
                disabled={syncing}
                className="glass glass-hover px-4 sm:px-6 py-2 sm:py-3 rounded-full text-sm font-medium text-white disabled:opacity-50 transition-all focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {syncing ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></span>
                    <span className="hidden sm:inline">Syncing</span>
                  </span>
                ) : (
                  <span>Sync News</span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Stats Cards */}
        {insights && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
            <div className="glass p-4 sm:p-6 rounded-xl">
              <div className="text-2xl sm:text-3xl font-light mb-1 text-white">{insights.totalNews}</div>
              <div className="text-xs sm:text-sm text-gray-300">Total Articles</div>
            </div>
            <div className="glass p-4 sm:p-6 rounded-xl">
              <div className="text-2xl sm:text-3xl font-light mb-1 text-green-400">
                {insights.bySentiment.positive || 0}
              </div>
              <div className="text-xs sm:text-sm text-gray-300">Positive</div>
            </div>
            <div className="glass p-4 sm:p-6 rounded-xl">
              <div className="text-2xl sm:text-3xl font-light mb-1 text-gray-200">
                {insights.bySentiment.neutral || 0}
              </div>
              <div className="text-xs sm:text-sm text-gray-300">Neutral</div>
            </div>
            <div className="glass p-4 sm:p-6 rounded-xl">
              <div className="text-2xl sm:text-3xl font-light mb-1 text-red-400">
                {insights.bySentiment.negative || 0}
              </div>
              <div className="text-xs sm:text-sm text-gray-300">Negative</div>
            </div>
          </div>
        )}

        {/* Filters and Sorting */}
        <div className="mb-8">
          {/* Sort Controls */}
          <div className="flex flex-wrap gap-3 mb-4">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="glass px-4 py-2 rounded-lg text-sm text-white bg-white/5 border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="publishedAt">Sort by Date</option>
              <option value="commentsCount">Sort by Comments</option>
              <option value="points">Sort by Points</option>
            </select>
            
            <button
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="glass glass-hover px-4 py-2 rounded-lg text-sm text-white transition-all focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              {sortOrder === 'desc' ? '↓ Descending' : '↑ Ascending'}
            </button>
          </div>

          {/* Category Pills */}
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`
                px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all
                focus:outline-none focus:ring-2 focus:ring-purple-500
                ${selectedCategory === category.id
                  ? 'glass bg-purple-500/20 text-white border-purple-500/30'
                  : 'glass text-gray-300 hover:text-white hover:bg-white/10'
                }
              `}
            >
              {category.label}
              {insights && category.id !== 'all' && (
                <span className="ml-2 text-xs opacity-75">
                  {insights.byCategory[category.id] || 0}
                </span>
              )}
            </button>
          ))}
          </div>
        </div>

        {/* News Grid/List */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-500"></div>
            </div>
            <p className="mt-4 text-gray-300 text-sm">Loading insights...</p>
          </div>
        ) : news.length === 0 ? (
          <div className="text-center py-20 glass rounded-2xl">
            <div className="text-5xl mb-4">📰</div>
            <p className="text-gray-200 text-lg mb-2">No news found for this category</p>
            <p className="text-gray-400 text-sm">Click "Sync News" to fetch latest articles</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
            {news.map((item, index) => (
              <div
                key={item._id}
                className="fade-in"
                style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
              >
                <NewsCard {...item} />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {news.map((item, index) => (
              <div
                key={item._id}
                className="fade-in"
                style={{ animationDelay: `${Math.min(index * 30, 200)}ms` }}
              >
                <NewsCard {...item} isCompact={true} />
              </div>
            ))}
          </div>
        )}

        {/* Trending Topics */}
        {insights && insights.topTags.length > 0 && (
          <div className="mt-12 sm:mt-16">
            <h2 className="text-xl sm:text-2xl font-light text-white mb-4 sm:mb-6">
              Trending Topics
            </h2>
            <div className="flex flex-wrap gap-2">
              {insights.topTags.slice(0, 8).map(tag => (
                <button
                  key={tag.name}
                  className="glass glass-hover px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-sm text-gray-200 hover:text-white transition-all focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  #{tag.name}
                  <span className="ml-2 text-xs text-gray-400">({tag.count})</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}