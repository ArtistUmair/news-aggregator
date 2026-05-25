import type { Article, NewsSource } from "@/types/news";
import { normalizeArticle } from "@/utils/normalizeArticle";

function getTagValue(item: string, tag: string) {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = item.match(regex);
  if (!match) return "";
  return match[1].replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "").trim();
}

function getAttributeValue(item: string, tag: string, attribute: string) {
  const regex = new RegExp(`<${tag}[^>]*${attribute}=["']([^"']+)["'][^>]*>`, "i");
  return item.match(regex)?.[1] || "";
}

export async function fetchRssForSource(source: NewsSource): Promise<Article[]> {
  if (!source.rssUrl) return [];

  const response = await fetch(source.rssUrl, {
    headers: {
      "user-agent": "TopSourceNewsAggregator/1.0"
    },
    next: { revalidate: 300 }
  });

  if (!response.ok) {
    throw new Error(`${source.name} RSS failed with ${response.status}`);
  }

  const xml = await response.text();
  const items = xml.match(/<item[\s\S]*?<\/item>/gi) || xml.match(/<entry[\s\S]*?<\/entry>/gi) || [];

  return items.slice(0, 8).map((item) =>
    normalizeArticle({
      title: getTagValue(item, "title"),
      description: getTagValue(item, "description") || getTagValue(item, "summary"),
      content: getTagValue(item, "content:encoded") || getTagValue(item, "content"),
      url: getTagValue(item, "link") || getTagValue(item, "guid"),
      imageUrl:
        getAttributeValue(item, "media:content", "url") ||
        getAttributeValue(item, "media:thumbnail", "url") ||
        getAttributeValue(item, "enclosure", "url"),
      author: getTagValue(item, "author") || getTagValue(item, "dc:creator"),
      publishedAt: getTagValue(item, "pubDate") || getTagValue(item, "published") || getTagValue(item, "updated"),
      source
    })
  );
}
