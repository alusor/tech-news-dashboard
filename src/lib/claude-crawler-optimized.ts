import { query } from '@anthropic-ai/claude-code';

/**
 * Optimized version - combine crawl and analyze in a single Claude call
 */
export async function fastCrawlAndAnalyze(
  title: string,
  url: string,
  hnUrl: string
) {
  const prompt = `
Quickly analyze this AI/LLM article:
Title: ${title}
URL: ${url}

Provide a brief analysis with:
1. 2-sentence summary
2. Sentiment (positive/neutral/negative)
3. 2-3 key insights
4. Category (anthropic/openai/meta/google/general-ai/other)
5. 2-3 relevant tags
6. Technical level (beginner/intermediate/advanced)
7. Estimated reading time (minutes)

Return ONLY JSON:
{
  "summary": "...",
  "sentiment": "...",
  "keyInsights": ["..."],
  "category": "...",
  "tags": ["..."],
  "technicalLevel": "...",
  "readingTime": 5,
  "mainTopics": ["..."]
}
`;

  try {
    let result = '';
    
    // Keep 10 turns for better analysis quality
    for await (const message of query({
      prompt,
      options: {
        allowedTools: ['WebSearch'],
        maxConversationTurns: 10,  // Back to 10 for quality
        systemPrompt: 'You are a fast AI news analyzer. Provide quick, accurate analysis in JSON format only.'
      }
    })) {
      if (message.type === 'result') {
        result = message.result;
        break;
      }
    }

    const jsonMatch = result.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const analysis = JSON.parse(jsonMatch[0]);
      
      // Add default values for missing fields
      return {
        title,
        url,
        hnUrl,
        author: 'Unknown',
        publishedAt: new Date(),
        points: 0,
        commentsCount: 0,
        fullContent: analysis.summary || '',
        codeSnippets: [],
        images: [],
        sources: [],
        readingTime: analysis.readingTime || 5,
        technicalLevel: analysis.technicalLevel || 'intermediate',
        mainTopics: analysis.mainTopics || [],
        summary: analysis.summary || '',
        sentiment: analysis.sentiment || 'neutral',
        keyInsights: analysis.keyInsights || [],
        category: analysis.category || 'other',
        tags: analysis.tags || [],
        technicalDetails: [],
        implications: [],
        relatedCompanies: [],
        contentLength: (analysis.summary || '').length,
        quality: 'medium'
      };
    }

    return null;
  } catch (error) {
    console.error('Fast crawl error:', error);
    return null;
  }
}

/**
 * Batch search HackerNews - faster version
 */
export async function fastSearchHackerNews(
  days: number = 7,
  limit: number = 10
): Promise<any[]> {
  const prompt = `
Search HackerNews for top ${limit} AI/LLM articles from last ${days} days.
Focus: Anthropic, OpenAI, Meta, Google AI news.

Return JSON array with title and URL only:
[{"title": "...", "url": "...", "hnUrl": "https://news.ycombinator.com/item?id=..."}]
`;

  try {
    let result = '';
    
    for await (const message of query({
      prompt,
      options: {
        allowedTools: ['WebSearch'],
        maxConversationTurns: 10,  // Keep 10 for thorough search
        systemPrompt: 'Search HackerNews for AI articles. Return JSON only.'
      }
    })) {
      if (message.type === 'result') {
        result = message.result;
        break;
      }
    }

    const jsonMatch = result.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    return [];
  } catch (error) {
    console.error('Fast search error:', error);
    return [];
  }
}

/**
 * Process multiple articles in parallel
 */
export async function batchProcessArticles(
  articles: any[],
  concurrency: number = 5  // Increased default concurrency
): Promise<any[]> {
  const results = [];
  
  // Process in batches for better performance
  for (let i = 0; i < articles.length; i += concurrency) {
    const batch = articles.slice(i, i + concurrency);
    
    console.log(`Processing batch ${Math.floor(i/concurrency) + 1}: ${batch.length} articles...`);
    
    const batchResults = await Promise.all(
      batch.map(article => 
        fastCrawlAndAnalyze(
          article.title,
          article.url,
          article.hnUrl || `https://news.ycombinator.com/item?id=${article.hnId || ''}`
        ).catch(err => {
          console.error(`Failed to process: ${article.title}`, err);
          return null;
        })
      )
    );
    
    results.push(...batchResults.filter(r => r !== null));
    
    // No delay needed between batches - let Claude Code handle rate limiting
    // Only add delay if we're hitting rate limits
  }
  
  return results;
}