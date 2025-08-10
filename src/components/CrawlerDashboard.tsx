'use client';

import { useState, useEffect } from 'react';
import { getRelativeTime } from '@/utils/dateUtils';

interface CrawledArticle {
  _id: string;
  title: string;
  url: string;
  hnUrl: string;
  author: string;
  publishedAt: string;
  points: number;
  commentsCount: number;
  fullContent: string;
  summary: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  keyInsights: string[];
  category: string;
  tags: string[];
  technicalLevel: 'beginner' | 'intermediate' | 'advanced';
  readingTime: number;
  quality: 'high' | 'medium' | 'low';
  mainTopics: string[];
  technicalDetails: string[];
  implications: string[];
  relatedCompanies: string[];
}

interface CrawlProgress {
  searched: number;
  crawled: number;
  skipped: number;
  failed: number;
  timeElapsed?: string;
}

export default function CrawlerDashboard() {
  const [articles, setArticles] = useState<CrawledArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [crawling, setCrawling] = useState(false);
  const [progress, setProgress] = useState<CrawlProgress | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<CrawledArticle | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');
  const [filterLevel, setFilterLevel] = useState<string>('all');
  const [filterQuality, setFilterQuality] = useState<string>('all');

  const fetchCrawledArticles = async () => {
    setLoading(true);
    try {
      // Use 365 days to get all articles for now
      const response = await fetch('/api/crawl/batch?days=365&limit=50');
      const data = await response.json();
      console.log('Fetched crawled articles:', data);
      if (data.success) {
        setArticles(data.articles || []);
      }
    } catch (error) {
      console.error('Failed to fetch crawled articles:', error);
    }
    setLoading(false);
  };

  const startCrawling = async () => {
    setCrawling(true);
    setProgress({ searched: 0, crawled: 0, skipped: 0, failed: 0 });
    
    try {
      // Use fast crawl endpoint
      const response = await fetch('/api/crawl/fast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          days: 7, 
          limit: 10,  // Get 10 articles
          concurrency: 5  // Process 5 at once for speed
        })
      });
      
      const data = await response.json();
      console.log('Fast crawl results:', data);
      
      if (data.success) {
        setProgress({
          searched: data.results.searched,
          crawled: data.results.processed,
          skipped: data.results.skipped,
          failed: 0,
          timeElapsed: data.results.timeElapsed
        });
        
        // Refresh the articles list
        await fetchCrawledArticles();
      }
    } catch (error) {
      console.error('Crawling failed:', error);
    }
    
    setCrawling(false);
  };

  useEffect(() => {
    fetchCrawledArticles();
  }, []);

  const filteredArticles = articles.filter(article => {
    if (filterLevel !== 'all' && article.technicalLevel !== filterLevel) return false;
    if (filterQuality !== 'all' && article.quality !== filterQuality) return false;
    return true;
  });

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'text-green-400 bg-green-400/20';
      case 'intermediate': return 'text-yellow-400 bg-yellow-400/20';
      case 'advanced': return 'text-red-400 bg-red-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'high': return 'text-purple-400 bg-purple-400/20';
      case 'medium': return 'text-blue-400 bg-blue-400/20';
      case 'low': return 'text-gray-400 bg-gray-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  return (
    <div className="min-h-screen relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <header className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-light text-white mb-2">
                AI Crawler <span className="text-purple-400 font-medium">Deep Analysis</span>
              </h1>
              <p className="text-gray-300">
                Advanced content extraction and analysis
              </p>
            </div>
            <button
              onClick={startCrawling}
              disabled={crawling}
              className="glass glass-hover px-6 py-3 rounded-full text-white font-medium disabled:opacity-50 transition-all"
            >
              {crawling ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></span>
                  Crawling...
                </span>
              ) : (
                'Start Crawling'
              )}
            </button>
          </div>
        </header>

        {/* Progress Bar */}
        {progress && (
          <div className="glass rounded-xl p-6 mb-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-white">Crawl Progress</h3>
              {progress.timeElapsed && (
                <span className="text-sm text-purple-400">
                  Completed in {progress.timeElapsed}
                </span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-4">
              <div>
                <div className="text-2xl font-light text-white">{progress.searched}</div>
                <div className="text-sm text-gray-400">Searched</div>
              </div>
              <div>
                <div className="text-2xl font-light text-green-400">{progress.crawled}</div>
                <div className="text-sm text-gray-400">Crawled</div>
              </div>
              <div>
                <div className="text-2xl font-light text-yellow-400">{progress.skipped}</div>
                <div className="text-sm text-gray-400">Skipped</div>
              </div>
              <div>
                <div className="text-2xl font-light text-red-400">{progress.failed}</div>
                <div className="text-sm text-gray-400">Failed</div>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex gap-4 mb-8">
          <div className="flex gap-2">
            <label className="text-gray-400 text-sm">Level:</label>
            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
              className="glass px-3 py-1 rounded text-sm text-white bg-transparent border border-white/10 focus:outline-none focus:border-purple-500"
            >
              <option value="all">All</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <div className="flex gap-2">
            <label className="text-gray-400 text-sm">Quality:</label>
            <select
              value={filterQuality}
              onChange={(e) => setFilterQuality(e.target.value)}
              className="glass px-3 py-1 rounded text-sm text-white bg-transparent border border-white/10 focus:outline-none focus:border-purple-500"
            >
              <option value="all">All</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        {/* Articles List */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-500"></div>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="text-center py-20 glass rounded-2xl">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-gray-200 text-lg">No crawled articles yet</p>
            <p className="text-gray-400 text-sm mt-2">Click "Start Crawling" to begin</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredArticles.map((article) => (
              <div
                key={article._id}
                className="glass glass-hover rounded-xl p-6 cursor-pointer"
                onClick={() => setSelectedArticle(article)}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="text-xl font-medium text-white mb-2 hover:text-purple-400 transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-gray-300 text-sm mb-3 line-clamp-2">
                      {article.summary}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 ml-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getLevelColor(article.technicalLevel)}`}>
                      {article.technicalLevel}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getQualityColor(article.quality)}`}>
                      {article.quality} quality
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-400">
                  <span>{article.points} points</span>
                  <span>•</span>
                  <span>{article.commentsCount} comments</span>
                  <span>•</span>
                  <span>{article.readingTime} min read</span>
                  <span>•</span>
                  <span>{getRelativeTime(article.publishedAt)}</span>
                </div>

                {article.technicalDetails.length > 0 && (
                  <div className="mt-3">
                    <div className="text-xs text-gray-500 mb-1">Technical Details:</div>
                    <div className="flex flex-wrap gap-2">
                      {article.technicalDetails.slice(0, 3).map((detail, idx) => (
                        <span key={idx} className="text-xs text-gray-300 bg-white/5 px-2 py-1 rounded">
                          {detail}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {article.relatedCompanies.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {article.relatedCompanies.map((company, idx) => (
                      <span key={idx} className="text-xs text-purple-400 bg-purple-400/10 px-2 py-1 rounded">
                        {company}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Article Detail Modal */}
        {selectedArticle && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="glass rounded-2xl max-w-4xl max-h-[90vh] overflow-y-auto p-8">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-medium text-white pr-4">
                  {selectedArticle.title}
                </h2>
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-white mb-2">Summary</h3>
                  <p className="text-gray-300">{selectedArticle.summary}</p>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-white mb-2">Key Insights</h3>
                  <ul className="space-y-2">
                    {selectedArticle.keyInsights.map((insight, idx) => (
                      <li key={idx} className="text-gray-300 flex items-start">
                        <span className="text-purple-400 mr-2">•</span>
                        {insight}
                      </li>
                    ))}
                  </ul>
                </div>

                {selectedArticle.implications.length > 0 && (
                  <div>
                    <h3 className="text-lg font-medium text-white mb-2">Implications</h3>
                    <ul className="space-y-2">
                      {selectedArticle.implications.map((implication, idx) => (
                        <li key={idx} className="text-gray-300 flex items-start">
                          <span className="text-blue-400 mr-2">→</span>
                          {implication}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex gap-2 pt-4">
                  <a
                    href={selectedArticle.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass glass-hover px-4 py-2 rounded text-sm text-white"
                  >
                    Read Article
                  </a>
                  <a
                    href={selectedArticle.hnUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass glass-hover px-4 py-2 rounded text-sm text-white"
                  >
                    HN Discussion
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}