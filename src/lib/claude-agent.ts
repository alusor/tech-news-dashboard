import { query } from '@anthropic-ai/claude-code';

export interface NewsAnalysis {
  summary: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  keyInsights: string[];
  tags: string[];
}

export async function analyzeNewsWithClaude(
  title: string,
  url: string,
  contentSnippet?: string
): Promise<NewsAnalysis> {
  const prompt = `
Analyze this tech news article about AI/LLMs:

Title: ${title}
URL: ${url}
Content Preview: ${contentSnippet || 'N/A'}

Please provide:
1. A 2-3 sentence summary of the news
2. Sentiment analysis (positive/neutral/negative)
3. 3-5 key insights or takeaways
4. Relevant tags (e.g., "new-model", "api-update", "research", "partnership", etc.)

Format your response as JSON with these fields:
{
  "summary": "...",
  "sentiment": "...",
  "keyInsights": ["...", "..."],
  "tags": ["...", "..."]
}
`;

  try {
    let result = '';
    
    for await (const message of query({
      prompt,
      options: {
        allowedTools: ['WebSearch'],
        maxConversationTurns: 10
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
      summary: 'Unable to analyze article',
      sentiment: 'neutral',
      keyInsights: [],
      tags: []
    };
  } catch (error) {
    console.error('Error analyzing with Claude:', error);
    return {
      summary: 'Analysis failed',
      sentiment: 'neutral',
      keyInsights: [],
      tags: []
    };
  }
}