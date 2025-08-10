# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Development
```bash
# Install dependencies
yarn install

# Run development server
yarn dev

# Build for production
yarn build

# Start production server
yarn start

# Run linting
yarn lint
```

## Architecture

### Tech Stack
- **Next.js 15.4.6** - React framework with App Router
- **MongoDB/Mongoose** - Database layer for storing news items
- **TypeScript** - Type safety throughout the codebase
- **Tailwind CSS** - Styling with custom glassmorphism effects
- **Claude Code SDK** - AI analysis integration for news insights

### Core Components

#### Data Flow
1. **RSS Ingestion**: `src/lib/rss-reader.ts` fetches AI news from HackerNews RSS feed
2. **AI Analysis**: `src/lib/claude-agent.ts` analyzes articles using Claude Code SDK to generate summaries, sentiment, and insights
3. **Data Storage**: MongoDB via Mongoose models in `src/models/NewsItem.ts`
4. **API Layer**: Next.js API routes in `src/app/api/` handle CRUD operations
5. **Frontend**: React components with real-time updates in `src/components/`

#### Key API Endpoints
- `POST /api/sync` - Fetches RSS feed, analyzes with Claude, stores in MongoDB
- `GET /api/news` - Retrieves news items with filtering (category, date range, pagination)
- `GET /api/insights` - Aggregates statistics (sentiment, categories, trending tags)
- `GET /api/cron` - Initializes scheduled sync (every 30 minutes)

#### Environment Variables Required
```
MONGODB_URI=<MongoDB connection string>
```

### News Item Schema
- Categories: `anthropic`, `openai`, `meta`, `google`, `general-ai`, `other`
- Sentiment: `positive`, `neutral`, `negative`
- Includes: title, URL, author, summary, key insights, tags, timestamps

### Path Aliases
- `@/*` maps to `./src/*` for clean imports

## Important Patterns

### MongoDB Connection
Uses singleton pattern with caching in `src/lib/mongodb.ts` to prevent connection issues in serverless environment.

### Claude Integration
The `analyzeNewsWithClaude` function uses the `@anthropic-ai/claude-code` package's `query` function with structured prompts to extract JSON-formatted analysis.

### Cron Job Implementation
Optional cron job in `src/lib/cron-job.ts` runs every 30 minutes. Initialize via `/api/cron` endpoint.

### Frontend State Management
Dashboard component (`src/components/Dashboard.tsx`) uses React hooks for local state management with manual data fetching.