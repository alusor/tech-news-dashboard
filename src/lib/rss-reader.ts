import Parser from 'rss-parser';

const parser = new Parser();

export interface RSSItem {
  title: string;
  link: string;
  pubDate: string;
  creator: string;
  contentSnippet?: string;
  guid?: string;
  comments?: string;
}

export async function fetchHackerNewsRSS(): Promise<RSSItem[]> {
  const feedUrl = `https://hnrss.org/newest?points=10`;
  
  try {
    const feed = await parser.parseURL(feedUrl);
    
    return feed.items.map(item => ({
      title: item.title || '',
      link: item.link || '',
      pubDate: item.pubDate || '',
      creator: item.creator || '',
      contentSnippet: item.contentSnippet,
      guid: item.guid,
      comments: item.comments
    }));
  } catch (error) {
    console.error('Error fetching RSS feed:', error);
    return [];
  }
}

export function extractHNIdFromGuid(guid: string): string {
  const match = guid?.match(/id=(\d+)/);
  return match ? match[1] : '';
}

export function extractPointsFromTitle(title: string): number {
  const match = title?.match(/\((\d+) points?\)/);
  return match ? parseInt(match[1], 10) : 0;
}

export function extractCommentsFromDescription(description?: string): number {
  if (!description) return 0;
  const match = description.match(/<p># Comments: (\d+)<\/p>/);
  return match ? parseInt(match[1], 10) : 0;
}