"use client";

import type { Article } from "@/types/news";
import { formatDate } from "@/utils/formatDate";

export function BreakingNews({ articles }: { articles: Article[] }) {
  const headlines = articles.slice(0, 8);

  if (!headlines.length) return null;

  return (
    <section className="border-y border-zinc-200 bg-white py-3 dark:border-zinc-800 dark:bg-zinc-900/70">
      <div className="mx-auto flex max-w-7xl items-center gap-3 overflow-hidden px-4">
        <span className="shrink-0 rounded-md bg-red-600 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-white">
          Breaking News
        </span>
        <div className="no-scrollbar flex gap-3 overflow-x-auto">
          {headlines.map((article) => (
            <a
              key={article.id}
              href={article.articleUrl}
              target="_blank"
              rel="noreferrer"
              className="min-w-[280px] rounded-lg border border-zinc-200 px-3 py-2 text-sm hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800"
            >
              <span className="line-clamp-1 font-medium">{article.title}</span>
              <span className="text-xs text-zinc-500">{article.sourceName} - {formatDate(article.publishedAt)}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
