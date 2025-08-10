'use client';

import { useState } from 'react';
import { getRelativeTime } from '@/utils/dateUtils';

interface NewsCardProps {
  title: string;
  url: string;
  author: string;
  publishedAt: string;
  summary: string;
  category: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  keyInsights: string[];
  tags: string[];
  commentsCount?: number;
  points?: number;
  isCompact?: boolean;
}

export default function NewsCard({
  title,
  url,
  author,
  publishedAt,
  summary,
  category,
  sentiment,
  keyInsights,
  tags,
  commentsCount = 0,
  points = 0,
  isCompact = false
}: NewsCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const sentimentConfig = {
    positive: {
      color: 'text-green-400',
      bg: 'bg-green-400/20',
      label: 'Positive'
    },
    neutral: {
      color: 'text-gray-300',
      bg: 'bg-gray-400/20',
      label: 'Neutral'
    },
    negative: {
      color: 'text-red-400',
      bg: 'bg-red-400/20',
      label: 'Negative'
    }
  };

  const categoryLabels: Record<string, string> = {
    anthropic: 'Anthropic',
    openai: 'OpenAI',
    meta: 'Meta',
    google: 'Google',
    'general-ai': 'AI',
    other: 'Other'
  };

  const config = sentimentConfig[sentiment];
  const categoryLabel = categoryLabels[category] || 'Other';

  if (isCompact) {
    return (
      <div className="glass glass-hover rounded-xl p-4 hover:scale-[1.01] transition-all focus-within:ring-2 focus-within:ring-purple-500/50">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-medium text-gray-100 mb-2 line-clamp-2 hover:text-purple-400 transition-colors">
              <a 
                href={url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="focus:outline-none focus:text-purple-400"
              >
                {title}
              </a>
            </h3>
            <div className="flex items-center gap-3 text-sm text-gray-400">
              <span className={`${config.color}`}>{config.label}</span>
              <span>•</span>
              <span>{categoryLabel}</span>
              <span>•</span>
              <span>{getRelativeTime(publishedAt)}</span>
              {(commentsCount > 0 || points > 0) && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-2">
                    {points > 0 && <span>↑ {points}</span>}
                    {commentsCount > 0 && <span>💬 {commentsCount}</span>}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass glass-hover rounded-2xl p-6 hover:scale-[1.01] transition-all focus-within:ring-2 focus-within:ring-purple-500/50">
      {/* Simplified Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-lg text-sm font-medium ${config.bg} ${config.color}`}>
            {config.label}
          </span>
          {(commentsCount > 0 || points > 0) && (
            <div className="flex items-center gap-3 text-sm text-gray-400">
              {points > 0 && (
                <span className="flex items-center gap-1">
                  <span>↑</span>
                  <span>{points}</span>
                </span>
              )}
              {commentsCount > 0 && (
                <span className="flex items-center gap-1">
                  <span>💬</span>
                  <span>{commentsCount}</span>
                </span>
              )}
            </div>
          )}
        </div>
        <span className="text-sm text-gray-300">
          {getRelativeTime(publishedAt)}
        </span>
      </div>

      {/* Title - Larger and more prominent */}
      <h3 className="text-xl font-semibold text-gray-100 mb-3 line-clamp-2 hover:text-purple-400 transition-colors">
        <a 
          href={url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="focus:outline-none focus:text-purple-400"
        >
          {title}
        </a>
      </h3>

      {/* Summary - Better contrast and size */}
      <p className="text-base text-gray-300 mb-4 line-clamp-3 leading-relaxed">
        {summary || 'No summary available'}
      </p>

      {/* Expandable Details */}
      {(keyInsights.length > 0 || tags.length > 0) && (
        <div className="mb-4">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-sm text-purple-400 hover:text-purple-300 focus:outline-none focus:underline transition-colors"
            aria-expanded={isExpanded}
            aria-label={isExpanded ? 'Show less' : 'Show more details'}
          >
            {isExpanded ? '− Show less' : '+ Show insights'} 
            {keyInsights.length > 0 && ` (${keyInsights.length})`}
          </button>
          
          {isExpanded && (
            <div className="mt-3 space-y-3 animate-fadeIn">
              {keyInsights.length > 0 && (
                <div>
                  <div className="text-sm font-medium text-gray-200 mb-2">Key Insights</div>
                  <ul className="space-y-2">
                    {keyInsights.map((insight, idx) => (
                      <li key={idx} className="text-sm text-gray-300 flex items-start">
                        <span className="text-purple-400 mr-2 mt-0.5">•</span>
                        <span>{insight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-white/5 rounded-lg text-sm text-gray-300 hover:bg-white/10 transition-colors"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Footer - Simplified */}
      <div className="flex items-center justify-between pt-4 border-t border-white/10">
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <span>{categoryLabel}</span>
          <span>•</span>
          <span>{author}</span>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-purple-400 hover:text-purple-300 focus:outline-none focus:underline transition-colors"
          aria-label={`Read full article: ${title}`}
        >
          Read more →
        </a>
      </div>
    </div>
  );
}