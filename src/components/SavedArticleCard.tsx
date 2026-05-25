"use client";

import { ExternalLink, Trash2 } from "lucide-react";
import type { Article } from "@/types/news";
import { formatDate } from "@/utils/formatDate";

export function SavedArticleCard({ article, onRemove }: { article: Article; onRemove: (id: string) => void }) {
  return (
    <article className="article-card p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap gap-2 text-xs text-zinc-500">
            <span className="source-badge">{article.sourceName}</span>
            <span>{formatDate(article.publishedAt)}</span>
          </div>
          <h2 className="text-lg font-semibold">{article.title}</h2>
          <a href={article.articleUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-cobalt">
            Open article <ExternalLink size={14} />
          </a>
        </div>
        <button className="secondary-button text-red-600 dark:text-red-300" onClick={() => onRemove(article.id)}>
          <Trash2 size={16} />
          Remove
        </button>
      </div>
    </article>
  );
}
