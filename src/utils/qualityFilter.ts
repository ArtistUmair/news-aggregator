import type { Article } from "@/types/news";

const clickbaitPatterns = [
  /you won't believe/i,
  /shocking/i,
  /jaw[- ]?dropping/i,
  /this one trick/i,
  /what happened next/i,
  /doctors hate/i,
  /secret revealed/i,
  /\bmust see\b/i,
  /\binsane\b/i
];

export function passesSourceQuality(article: Article) {
  if (!article.sourceName.trim()) return false;
  if (!article.articleUrl.trim()) return false;
  if (!article.description || article.description.trim().length < 45) return false;
  if (clickbaitPatterns.some((pattern) => pattern.test(article.title))) return false;
  return true;
}
