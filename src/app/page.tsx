"use client";

import { AlertCircle, Radio } from "lucide-react";
import { BreakingNews } from "@/components/BreakingNews";
import { FilterPanel } from "@/components/FilterPanel";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { NewsCard } from "@/components/NewsCard";
import { RealTimeToggle } from "@/components/RealTimeToggle";
import { SearchBar } from "@/components/SearchBar";
import { TrendingKeywords } from "@/components/TrendingKeywords";
import { useNews } from "@/hooks/useNews";
import { useSavedArticles } from "@/hooks/useSavedArticles";
import { useSettings } from "@/hooks/useSettings";

export default function HomePage() {
  const { settings, setSettings } = useSettings();
  const news = useNews(settings);
  const saved = useSavedArticles();

  return (
    <main>
      <section className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-6 flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <SearchBar
              value={news.filters.query}
              onChange={(query) => news.setFilters((current) => ({ ...current, query }))}
              onSubmit={() => news.refresh(false)}
            />
            <RealTimeToggle
              enabled={settings.realTimeEnabled}
              interval={settings.refreshInterval}
              lastUpdated={news.lastUpdated}
              onToggle={() => setSettings((current) => ({ ...current, realTimeEnabled: !current.realTimeEnabled }))}
              onRefresh={() => news.refresh(false)}
            />
          </div>
          <TrendingKeywords
            onSelect={(keyword) => {
              news.setFilters((current) => ({ ...current, query: keyword, page: 1 }));
            }}
          />
        </div>

        {settings.realTimeEnabled && (
          <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 dark:border-green-900 dark:bg-green-950/40 dark:text-green-200">
            <Radio size={16} />
            <span className="font-semibold">Live</span>
            <span>Live from selected sources</span>
            {news.newArticleCount > 0 && <span className="rounded-md bg-green-600 px-2 py-1 text-xs font-semibold text-white">New articles found: {news.newArticleCount}</span>}
          </div>
        )}

        {news.limitReached && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertCircle size={16} />
            API limit reached. Showing available results or fallback data.
          </div>
        )}
      </section>

      <BreakingNews articles={news.articles} />

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[320px_1fr]">
        <FilterPanel filters={news.filters} onChange={news.setFilters} disabledSourceIds={settings.disabledSourceIds} />

        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Latest News</h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {news.articles.length} articles - Provider: {news.provider.toUpperCase()}
              </p>
            </div>
          </div>

          {news.error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
              {news.error}
            </div>
          )}

          {news.loading ? (
            <LoadingSkeleton />
          ) : news.articles.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {news.articles.map((article) => (
                <NewsCard
                  key={article.id}
                  article={{ ...article, isBookmarked: saved.isSaved(article.id) }}
                  isSaved={saved.isSaved(article.id)}
                  onToggleSaved={saved.toggleSaved}
                  aiSummaryEnabled={news.aiSummaryEnabled}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
              <h2 className="text-lg font-semibold">No news found</h2>
              <p className="mt-2 text-sm text-zinc-500">Try a broader search, select more sources, or disable strict quality filtering.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
