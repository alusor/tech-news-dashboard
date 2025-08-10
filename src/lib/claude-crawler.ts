import { query } from '@anthropic-ai/claude-code';

export interface HNSearchResult {
  title: string;
  url: string;
  hnUrl: string;
  points: number;
  comments: number;
  author: string;
  publishedAt: string;
}

export interface CrawledContent {
  fullContent: string;
  codeSnippets: string[];
  images: string[];
  sources: string[];
  readingTime: number;
  technicalLevel: 'beginner' | 'intermediate' | 'advanced';
  mainTopics: string[];
}

export interface DeepAnalysis {
  summary: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  keyInsights: string[];
  category: string;
  tags: string[];
  technicalDetails: string[];
  implications: string[];
  relatedCompanies: string[];
}

/**
 * Search HackerNews for AI/LLM related articles using Claude Code
 */
export async function searchHackerNews(
  days: number = 7,
  limit: number = 30
): Promise<HNSearchResult[]> {
  const prompt = `
Search HackerNews for the most relevant AI/LLM articles from the last ${days} days.
Focus on:
- Anthropic, Claude, OpenAI, GPT, ChatGPT
- Meta/Llama, Google/Gemini, Mistral
- Major AI model releases and updates
- AI research papers and breakthroughs
- AI industry news and partnerships

For each article, extract:
1. Title
2. URL to the actual article
3. HackerNews discussion URL
4. Points/upvotes
5. Number of comments
6. Author username
7. Published date

Return the top ${limit} most relevant articles as JSON array:
[{
  "title": "...",
  "url": "...",
  "hnUrl": "...",
  "points": 0,
  "comments": 0,
  "author": "...",
  "publishedAt": "..."
}]
`;

  try {
    let result = '';
    
    for await (const message of query({
      prompt,
      options: {
        allowedTools: ['WebSearch'],
        maxConversationTurns: 10,
        systemPrompt: 'You are a tech news researcher specializing in AI/LLM developments. Search and extract article information from HackerNews.'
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
    console.error('Error searching HackerNews:', error);
    return [];
  }
}

/**
 * Crawl and extract full content from an article URL
 */
export async function crawlArticle(url: string): Promise<CrawledContent> {
  const prompt = `
Crawl and extract the full content from this article: ${url}

Please extract:
1. Full article text content (main body)
2. Any code snippets or examples
3. Image URLs referenced
4. External source links
5. Estimated reading time in minutes
6. Technical level (beginner/intermediate/advanced)
7. Main topics discussed

Format your response as JSON:
{
  "fullContent": "...",
  "codeSnippets": ["...", "..."],
  "images": ["...", "..."],
  "sources": ["...", "..."],
  "readingTime": 0,
  "technicalLevel": "...",
  "mainTopics": ["...", "..."]
}
`;

  try {
    let result = '';
    
    for await (const message of query({
      prompt,
      options: {
        allowedTools: ['WebSearch', 'Read'],
        maxConversationTurns: 10,
        systemPrompt: 'You are a web content extractor. Crawl the provided URL and extract structured information from the article.'
      }
    })) {
      if (message.type === 'result') {
        result = message.result;
        break;
      }
    }

    const jsonMatch = result.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    return {
      fullContent: '',
      codeSnippets: [],
      images: [],
      sources: [],
      readingTime: 0,
      technicalLevel: 'intermediate',
      mainTopics: []
    };
  } catch (error) {
    console.error('Error crawling article:', error);
    return {
      fullContent: '',
      codeSnippets: [],
      images: [],
      sources: [],
      readingTime: 0,
      technicalLevel: 'intermediate',
      mainTopics: []
    };
  }
}

/**
 * Perform deep analysis on crawled content
 */
export async function deepAnalyzeContent(
  title: string,
  url: string,
  fullContent: string,
  mainTopics: string[]
): Promise<DeepAnalysis> {
  const prompt = `
Perform a deep analysis of this AI/LLM article:

Title: ${title}
URL: ${url}
Topics: ${mainTopics.join(', ')}

Full Content:
${fullContent.substring(0, 8000)} // Limit for context window

Please provide a comprehensive analysis:
1. Executive summary (3-4 sentences)
2. Overall sentiment (positive/neutral/negative)
3. 5-7 key insights and takeaways
4. Main category (anthropic/openai/meta/google/general-ai/other)
5. Relevant tags for categorization
6. Technical details and specifications mentioned
7. Business/industry implications
8. Companies and organizations mentioned

Format as JSON:
{
  "summary": "...",
  "sentiment": "...",
  "keyInsights": ["...", "..."],
  "category": "...",
  "tags": ["...", "..."],
  "technicalDetails": ["...", "..."],
  "implications": ["...", "..."],
  "relatedCompanies": ["...", "..."]
}
`;

  try {
    let result = '';
    
    for await (const message of query({
      prompt,
      options: {
        allowedTools: [],
        maxConversationTurns: 5,
        systemPrompt: 'You are an AI industry analyst. Provide deep, insightful analysis of AI/LLM news and developments.'
      }
    })) {
      if (message.type === 'result') {
        result = message.result;
        break;
      }
    }

    const jsonMatch = result.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    return {
      summary: 'Analysis pending',
      sentiment: 'neutral',
      keyInsights: [],
      category: 'other',
      tags: [],
      technicalDetails: [],
      implications: [],
      relatedCompanies: []
    };
  } catch (error) {
    console.error('Error analyzing content:', error);
    return {
      summary: 'Analysis failed',
      sentiment: 'neutral',
      keyInsights: [],
      category: 'other',
      tags: [],
      technicalDetails: [],
      implications: [],
      relatedCompanies: []
    };
  }
}

/**
 * Complete crawling pipeline for a single article
 */
export async function crawlAndAnalyze(searchResult: HNSearchResult) {
  console.log(`Crawling: ${searchResult.title}`);
  
  // Step 1: Crawl the full article
  const crawledContent = await crawlArticle(searchResult.url);
  
  // Step 2: Perform deep analysis
  const analysis = await deepAnalyzeContent(
    searchResult.title,
    searchResult.url,
    crawledContent.fullContent,
    crawledContent.mainTopics
  );
  
  return {
    ...searchResult,
    ...crawledContent,
    ...analysis
  };
}