"use client";

import { useState } from "react";
import { Bookmark, BookmarkCheck, ExternalLink, Share2, Sparkles } from "lucide-react";
import type { Article } from "@/types/news";
import { formatDate } from "@/utils/formatDate";

export function NewsCard({
  article,
  isSaved,
  onToggleSaved,
  aiSummaryEnabled
}: {
  article: Article;
  isSaved: boolean;
  onToggleSaved: (article: Article) => void;
  aiSummaryEnabled: boolean;
}) {
  const [summary, setSummary] = useState<string[]>([]);
  const [summaryError, setSummaryError] = useState("");
  const [summarizing, setSummarizing] = useState(false);
  const [copied, setCopied] = useState(false);

  async function summarize() {
    setSummarizing(true);
    setSummaryError("");

    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(article)
      });
      const payload = (await response.json()) as { bullets?: string[]; error?: string };
      if (!response.ok) throw new Error(payload.error || "Summary failed.");
      setSummary(payload.bullets || []);
    } catch (error) {
      setSummaryError(error instanceof Error ? error.message : "Summary failed.");
    } finally {
      setSummarizing(false);
    }
  }

  async function copyLink() {
    await navigator.clipboard.writeText(article.articleUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1300);
  }

  return (
    <article className="article-card group">
      <div className="relative aspect-[16/9] overflow-hidden rounded-t-lg bg-zinc-200 dark:bg-zinc-800">
        <img
          src={article.imageUrl}
          alt=""
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-md bg-white/92 px-2 py-1 text-xs font-semibold text-zinc-800 shadow-sm dark:bg-zinc-950/85 dark:text-zinc-100">
          {article.category}
        </span>
      </div>
      <div className="flex min-h-[300px] flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="source-badge">{article.sourceName}</span>
          <span>{formatDate(article.publishedAt)}</span>
        </div>
        <h2 className="line-clamp-3 text-lg font-semibold leading-snug">{article.title}</h2>
        <p className="line-clamp-3 text-sm leading-6 text-zinc-600 dark:text-zinc-300">{article.description}</p>

        {summary.length > 0 && (
          <div className="rounded-lg border border-cobalt/20 bg-blue-50 p-3 text-sm dark:border-blue-900 dark:bg-blue-950/30">
            <ul className="space-y-1.5">
              {summary.map((item) => (
                <li key={item}>- {item}</li>
              ))}
            </ul>
          </div>
        )}
        {summaryError && <p className="text-sm text-red-600 dark:text-red-400">{summaryError}</p>}

        <div className="mt-auto flex flex-wrap items-center gap-2">
          <a href={article.articleUrl} target="_blank" rel="noreferrer" className="primary-button">
            Read More
            <ExternalLink size={15} />
          </a>
          <button className="icon-button" onClick={() => onToggleSaved(article)} aria-label="Save article" title="Save article">
            {isSaved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
          </button>
          <button className="icon-button" onClick={copyLink} aria-label="Copy article link" title="Copy article link">
            <Share2 size={18} />
          </button>
          <button
            className="secondary-button"
            onClick={summarize}
            disabled={!aiSummaryEnabled || summarizing}
            title={aiSummaryEnabled ? "Summarize article" : "Set OPENAI_API_KEY to enable summaries"}
          >
            <Sparkles size={16} />
            {summarizing ? "Summarizing" : "Summarize"}
          </button>
          {copied && <span className="text-xs text-signal">Copied</span>}
        </div>
      </div>
    </article>
  );
}
