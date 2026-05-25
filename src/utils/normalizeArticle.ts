import type { Article, NewsSource } from "@/types/news";

const fallbackImage =
  "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80";

function hash(value: string) {
  let result = 0;
  for (let index = 0; index < value.length; index += 1) {
    result = (result << 5) - result + value.charCodeAt(index);
    result |= 0;
  }
  return Math.abs(result).toString(36);
}

function stripHtml(value?: string) {
  return (value || "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeArticle(input: {
  title?: string;
  description?: string;
  content?: string;
  url?: string;
  imageUrl?: string;
  sourceName?: string;
  sourceDomain?: string;
  author?: string;
  publishedAt?: string;
  source?: NewsSource;
}): Article {
  const source = input.source;
  const title = stripHtml(input.title) || "Untitled article";
  const description = stripHtml(input.description || input.content).slice(0, 280);
  const articleUrl = input.url || "";
  const sourceName = input.sourceName || source?.name || "Unknown source";
  const sourceDomain = input.sourceDomain || source?.domain || "";
  const publishedAt = input.publishedAt || new Date().toISOString();

  return {
    id: hash(`${articleUrl}-${title}-${publishedAt}`),
    title,
    description,
    contentPreview: stripHtml(input.content || input.description).slice(0, 420),
    sourceName,
    sourceDomain,
    author: stripHtml(input.author) || "News desk",
    imageUrl: input.imageUrl || fallbackImage,
    articleUrl,
    publishedAt,
    category: source?.category || "General",
    country: source?.country || "global",
    language: source?.language || "en",
    isBookmarked: false
  };
}
