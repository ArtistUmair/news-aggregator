import type { Article } from "@/types/news";

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/^https?:\/\/(www\.)?/, "")
    .replace(/[?#].*$/, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function removeDuplicateArticles(articles: Article[]) {
  const seen = new Set<string>();

  return articles.filter((article) => {
    const key = article.articleUrl
      ? normalize(article.articleUrl)
      : `${normalize(article.title)}-${article.sourceDomain}`;

    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
