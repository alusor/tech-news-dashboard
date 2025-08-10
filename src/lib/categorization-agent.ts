import { query } from '@anthropic-ai/claude-code';

export type NewsCategory = 'anthropic' | 'openai' | 'meta' | 'google' | 'general-ai' | null;

export interface CategorizationResult {
  isRelevant: boolean;
  category: NewsCategory;
  confidence: number;
}

export async function categorizeNewsWithClaude(
  title: string,
  url: string,
  contentSnippet?: string
): Promise<CategorizationResult> {
  const prompt = `
Analyze if this article is relevant to AI/LLM/tech news and categorize it accordingly.

Title: ${title}
URL: ${url}
Content Preview: ${contentSnippet || 'N/A'}

Determine:
1. Is this article relevant to AI, machine learning, LLMs, or significant tech developments? (true/false)
2. If relevant, categorize into one of these categories:
   - "anthropic": News about Anthropic, Claude, or related technologies
   - "openai": News about OpenAI, GPT, ChatGPT, or related technologies
   - "meta": News about Meta AI, Llama, or related technologies
   - "google": News about Google AI, Gemini, Bard, DeepMind, or related technologies
   - "general-ai": Other AI/ML news (Mistral, Hugging Face, research papers, AI regulations, etc.)
   - null: Not relevant to AI/tech (return this if isRelevant is false)
3. Confidence level (0-1): How confident are you in this categorization?

Be selective - only mark as relevant if the article is primarily about AI/ML/LLMs or significant tech developments that impact the AI industry.

Format your response as JSON:
{
  "isRelevant": true/false,
  "category": "category_name" or null,
  "confidence": 0.XX
}
`;

  try {
    let result = '';
    
    for await (const message of query({
      prompt,
      options: {
        allowedTools: [],
        maxConversationTurns: 1
      }
    })) {
      if (message.type === 'result') {
        result = message.result;
        break;
      }
    }

    const jsonMatch = result.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        isRelevant: parsed.isRelevant === true,
        category: parsed.isRelevant ? parsed.category : null,
        confidence: parsed.confidence || 0.5
      };
    }

    return {
      isRelevant: false,
      category: null,
      confidence: 0
    };
  } catch (error) {
    console.error('Error categorizing with Claude:', error);
    return {
      isRelevant: false,
      category: null,
      confidence: 0
    };
  }
}