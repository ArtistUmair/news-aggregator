# TopSource News Aggregator

A full-stack Next.js news aggregator that fetches from a curated list of 50 high-authority sources, supports search and filters, saves bookmarks in `localStorage`, and can auto-refresh news when real-time mode is enabled.

## Features

- Curated top-50 source system in `src/config/newsSources.ts`
- Backend API route for news fetching so API keys stay server-side
- NewsAPI, GNews, RSS, then mock-data fallback
- Source filtering, category/country/language/date/sort filters
- Source quality filter for clickbait titles, missing URLs, missing sources, and short descriptions
- Real-time ON/OFF toggle with safe refresh intervals
- Saved articles page using `localStorage`
- Settings page for defaults, theme, real-time interval, and enabled sources
- Optional AI 3-bullet summaries using `OPENAI_API_KEY`
- Light/dark mode and responsive Tailwind UI

## Setup

1. Install dependencies:

```bash
npm install
```

If `npm` is not recognized, install Node.js LTS from `nodejs.org`, then reopen the terminal.

2. Create a local environment file:

```bash
cp .env.example .env.local
```

3. Add optional API keys:

```bash
NEWS_API_KEY=your_newsapi_key
GNEWS_API_KEY=your_gnews_key
OPENAI_API_KEY=your_openai_key
OPENAI_SUMMARY_MODEL=gpt-4.1-mini
ENABLE_RSS_FALLBACK=true
```

The app works without keys by using RSS when available and mock articles when live providers return no usable data.

4. Run locally:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Real-Time ON/OFF

Real-time mode is controlled by `settings.realTimeEnabled`. When ON, `useRealtimeNews` starts a `setInterval` using the selected refresh interval, with a minimum of 30 seconds to avoid unnecessary API pressure. Each refresh fetches the current filters, merges new articles at the top, and removes duplicates. When OFF, the interval is cleaned up and users refresh manually.

## Filters

Search and filters are sent to `/api/news` as query parameters. The server validates sort/date values, restricts sources to `src/config/newsSources.ts`, fetches higher-priority sources first, normalizes articles, filters client-side where provider support is limited, removes duplicates, and applies the source quality filter.

## API Limitations

- NewsAPI and GNews plans may limit requests, source support, or historical date ranges.
- RSS feeds differ by publisher and may not always include images, authors, or full descriptions.
- Some premium publishers may expose limited RSS/API metadata.
- AI summaries are disabled unless `OPENAI_API_KEY` is present.
- Mock data is intentionally realistic enough for development, but it is not live news.
