import { topNewsSources } from "@/config/newsSources";
import { getMockArticles } from "@/data/mockArticles";
import type { Article, FetchNewsParams, NewsResponse, NewsSource } from "@/types/news";
import { normalizeArticle } from "@/utils/normalizeArticle";
import { passesSourceQuality } from "@/utils/qualityFilter";
import { removeDuplicateArticles } from "@/utils/removeDuplicateArticles";
import { fetchRssForSource } from "./rssService";

const pageSize = 40;

function getSources(params: FetchNewsParams) {
  const selected = new Set(params.selectedSources || []);
  const disabled = new Set(params.disabledSourceIds || []);
  const sourceCategoryFilter = topNewsSources.some((source) => source.category === params.category);

  return topNewsSources
    .filter((source) => source.isEnabled)
    .filter((source) => !disabled.has(source.id))
    .filter((source) => !selected.size || selected.has(source.id))
    .filter((source) => !sourceCategoryFilter || source.category === params.category)
    .filter((source) => !params.country || params.country === "all" || source.country === params.country)
    .filter((source) => !params.language || params.language === "all" || source.language === params.language)
    .sort((a, b) => b.priorityScore - a.priorityScore);
}

function splitKeywords(value?: string) {
  return (value || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function applyClientFilters(articles: Article[], params: FetchNewsParams) {
  const query = (params.query || "").trim().toLowerCase();
  const include = splitKeywords(params.includeKeywords);
  const exclude = splitKeywords(params.excludeKeywords);

  return articles.filter((article) => {
    const haystack = `${article.title} ${article.description} ${article.contentPreview} ${article.sourceName} ${article.category}`.toLowerCase();
    const category = (params.category || "all").toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    const matchesInclude = include.length === 0 || include.some((word) => haystack.includes(word));
    const matchesExclude = exclude.length === 0 || exclude.every((word) => !haystack.includes(word));
    const matchesCategory =
      category === "all" ||
      category === "general" ||
      haystack.includes(category) ||
      (category === "world news" && haystack.includes("global news")) ||
      (category === "ai" && haystack.includes("technology")) ||
      (category === "local news" && ["pakistan", "india", "middle east", "europe", "north america", "asia"].some((region) => haystack.includes(region)));
    const matchesQuality = params.sourceQuality === false || passesSourceQuality(article);
    const from = params.dateFrom ? new Date(params.dateFrom).getTime() : 0;
    const to = params.dateTo ? new Date(params.dateTo).getTime() : Number.MAX_SAFE_INTEGER;
    const published = new Date(article.publishedAt).getTime();
    return matchesQuery && matchesInclude && matchesExclude && matchesCategory && matchesQuality && published >= from && published <= to;
  });
}

function sortArticles(articles: Article[], sortBy?: string) {
  if (sortBy === "popular") {
    return [...articles].sort((a, b) => b.sourceName.localeCompare(a.sourceName));
  }

  if (sortBy === "relevant") {
    return [...articles].sort((a, b) => b.description.length - a.description.length);
  }

  return [...articles].sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}

function chunk<T>(items: T[], size: number) {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

async function fetchFromNewsApi(sources: NewsSource[], params: FetchNewsParams) {
  const key = process.env.NEWS_API_KEY;
  if (!key) return { articles: [] as Article[], errors: [] as string[], limitReached: false };

  const errors: string[] = [];
  const domainGroups = chunk(sources.map((source) => source.domain.replace(/^www\./, "")), 18).slice(0, 2);
  const categoryQuery = params.category && !["all", "General"].includes(params.category) ? params.category : "";
  const query = [params.query, params.includeKeywords, categoryQuery].filter(Boolean).join(" OR ") || "news";
  const sortMap = { latest: "publishedAt", relevant: "relevancy", popular: "popularity" } as const;

  const settled = await Promise.allSettled(
    domainGroups.map(async (domains) => {
      const url = new URL("https://newsapi.org/v2/everything");
      url.searchParams.set("q", query);
      url.searchParams.set("domains", domains.join(","));
      url.searchParams.set("sortBy", sortMap[params.sortBy || "latest"]);
      url.searchParams.set("pageSize", String(pageSize));
      url.searchParams.set("page", String(params.page || 1));
      if (params.language && params.language !== "all") url.searchParams.set("language", params.language);
      if (params.dateFrom) url.searchParams.set("from", params.dateFrom);
      if (params.dateTo) url.searchParams.set("to", params.dateTo);

      const response = await fetch(url, {
        headers: { "x-api-key": key },
        next: { revalidate: params.realtimeEnabled ? 0 : 120 }
      });

      if (response.status === 429) {
        throw new Error("NewsAPI rate limit reached");
      }

      if (!response.ok) {
        throw new Error(`NewsAPI failed with ${response.status}`);
      }

      const payload = (await response.json()) as {
        articles?: Array<{
          title?: string;
          description?: string;
          content?: string;
          url?: string;
          urlToImage?: string;
          author?: string;
          publishedAt?: string;
          source?: { name?: string };
        }>;
      };

      return (payload.articles || []).map((item) => {
        const matchingSource = sources.find((source) => {
          const url = item.url || "";
          return url.includes(source.domain.replace(/^www\./, ""));
        });

        return normalizeArticle({
          title: item.title,
          description: item.description,
          content: item.content,
          url: item.url,
          imageUrl: item.urlToImage,
          author: item.author,
          publishedAt: item.publishedAt,
          sourceName: item.source?.name,
          source: matchingSource
        });
      });
    })
  );

  const articles = settled.flatMap((result) => {
    if (result.status === "fulfilled") return result.value;
    errors.push(result.reason instanceof Error ? result.reason.message : "NewsAPI request failed");
    return [];
  });

  return {
    articles,
    errors,
    limitReached: errors.some((error) => error.toLowerCase().includes("limit"))
  };
}

async function fetchFromGNews(sources: NewsSource[], params: FetchNewsParams) {
  const key = process.env.GNEWS_API_KEY;
  if (!key) return { articles: [] as Article[], errors: [] as string[], limitReached: false };

  const errors: string[] = [];
  const domainGroups = chunk(sources.map((source) => `site:${source.domain.replace(/^www\./, "")}`), 8).slice(0, 2);
  const categoryQuery = params.category && !["all", "General"].includes(params.category) ? params.category : "";
  const query = [params.query || "news", params.includeKeywords, categoryQuery, ...domainGroups[0]].filter(Boolean).join(" ");
  const url = new URL("https://gnews.io/api/v4/search");
  url.searchParams.set("q", query);
  url.searchParams.set("max", "50");
  url.searchParams.set("apikey", key);
  if (params.language && params.language !== "all") url.searchParams.set("lang", params.language);
  if (params.country && params.country !== "all") url.searchParams.set("country", params.country);
  if (params.dateFrom) url.searchParams.set("from", params.dateFrom);
  if (params.dateTo) url.searchParams.set("to", params.dateTo);

  try {
    const response = await fetch(url, { next: { revalidate: params.realtimeEnabled ? 0 : 120 } });
    if (response.status === 429) throw new Error("GNews rate limit reached");
    if (!response.ok) throw new Error(`GNews failed with ${response.status}`);

    const payload = (await response.json()) as {
      articles?: Array<{
        title?: string;
        description?: string;
        content?: string;
        url?: string;
        image?: string;
        publishedAt?: string;
        source?: { name?: string; url?: string };
      }>;
    };

    const articles = (payload.articles || []).map((item) => {
      const matchingSource = sources.find((source) => item.url?.includes(source.domain.replace(/^www\./, "")));
      return normalizeArticle({
        title: item.title,
        description: item.description,
        content: item.content,
        url: item.url,
        imageUrl: item.image,
        publishedAt: item.publishedAt,
        sourceName: item.source?.name,
        sourceDomain: item.source?.url,
        source: matchingSource
      });
    });

    return { articles, errors, limitReached: false };
  } catch (error) {
    const message = error instanceof Error ? error.message : "GNews request failed";
    errors.push(message);
    return { articles: [], errors, limitReached: message.toLowerCase().includes("limit") };
  }
}

async function fetchFromRss(sources: NewsSource[]) {
  if (process.env.ENABLE_RSS_FALLBACK === "false") {
    return { articles: [] as Article[], errors: [] as string[] };
  }

  const settled = await Promise.allSettled(sources.slice(0, 20).map(fetchRssForSource));
  const errors: string[] = [];
  const articles = settled.flatMap((result) => {
    if (result.status === "fulfilled") return result.value;
    errors.push(result.reason instanceof Error ? result.reason.message : "RSS source failed");
    return [];
  });

  return { articles, errors };
}

export async function fetchNewsFromTopSources(params: FetchNewsParams = {}): Promise<NewsResponse> {
  const sources = getSources(params);
  const fetchedAt = new Date().toISOString();

  if (sources.length === 0) {
    return {
      articles: [],
      provider: "mock",
      errors: [],
      limitReached: false,
      aiSummaryEnabled: Boolean(process.env.OPENAI_API_KEY),
      fetchedAt
    };
  }

  const newsApi = await fetchFromNewsApi(sources, params);
  let provider: NewsResponse["provider"] = "newsapi";
  let articles = newsApi.articles;
  const errors = [...newsApi.errors];
  let limitReached = newsApi.limitReached;

  if (articles.length === 0) {
    const gnews = await fetchFromGNews(sources, params);
    provider = "gnews";
    articles = gnews.articles;
    errors.push(...gnews.errors);
    limitReached = limitReached || gnews.limitReached;
  }

  if (articles.length === 0) {
    const rss = await fetchFromRss(sources);
    provider = "rss";
    articles = rss.articles;
    errors.push(...rss.errors.slice(0, 5));
  }

  if (articles.length === 0) {
    provider = "mock";
    articles = getMockArticles(params);
  }

  const filtered = applyClientFilters(articles, params);
  const deduped = removeDuplicateArticles(filtered);

  return {
    articles: sortArticles(deduped, params.sortBy).slice(0, pageSize),
    provider,
    errors,
    limitReached,
    aiSummaryEnabled: Boolean(process.env.OPENAI_API_KEY),
    fetchedAt
  };
}
