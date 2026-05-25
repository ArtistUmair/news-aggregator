"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Article, NewsFilters, NewsResponse, UserSettings } from "@/types/news";
import { removeDuplicateArticles } from "@/utils/removeDuplicateArticles";
import { useRealtimeNews } from "./useRealtimeNews";

const initialFilters: NewsFilters = {
  query: "",
  includeKeywords: "",
  excludeKeywords: "",
  category: "all",
  selectedSources: [],
  country: "all",
  language: "en",
  dateRange: "all",
  sortBy: "latest",
  page: 1,
  sourceQuality: true
};

export function useNews(settings: UserSettings) {
  const [filters, setFilters] = useState<NewsFilters>({
    ...initialFilters,
    category: settings.defaultCategory,
    country: settings.defaultCountry,
    language: settings.defaultLanguage
  });
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [provider, setProvider] = useState<NewsResponse["provider"]>("mock");
  const [limitReached, setLimitReached] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("");
  const [newArticleCount, setNewArticleCount] = useState(0);
  const [aiSummaryEnabled, setAiSummaryEnabled] = useState(false);

  useEffect(() => {
    setFilters((current) => ({
      ...current,
      category: settings.defaultCategory,
      country: settings.defaultCountry,
      language: settings.defaultLanguage
    }));
  }, [settings.defaultCategory, settings.defaultCountry, settings.defaultLanguage]);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set("query", filters.query);
    params.set("includeKeywords", filters.includeKeywords);
    params.set("excludeKeywords", filters.excludeKeywords);
    params.set("category", filters.category);
    params.set("country", filters.country);
    params.set("language", filters.language);
    params.set("dateRange", filters.dateRange);
    params.set("sortBy", filters.sortBy);
    params.set("page", String(filters.page));
    params.set("sourceQuality", String(filters.sourceQuality));
    params.set("realtime", String(settings.realTimeEnabled));
    if (filters.selectedSources.length) params.set("sources", filters.selectedSources.join(","));
    if (settings.disabledSourceIds.length) params.set("disabledSources", settings.disabledSourceIds.join(","));
    return params.toString();
  }, [filters, settings.disabledSourceIds, settings.realTimeEnabled]);

  const refresh = useCallback(
    async (merge = false) => {
      if (!merge) setLoading(true);
      setError("");

      try {
        const response = await fetch(`/api/news?${queryString}`);
        const payload = (await response.json()) as NewsResponse;

        if (!response.ok) {
          throw new Error(payload.errors?.[0] || "Unable to fetch news.");
        }

        setProvider(payload.provider);
        setLimitReached(payload.limitReached);
        setLastUpdated(payload.fetchedAt);
        setAiSummaryEnabled(payload.aiSummaryEnabled);

        setArticles((current) => {
          if (!merge) return payload.articles;
          const currentIds = new Set(current.map((article) => article.id));
          const incoming = payload.articles.filter((article) => !currentIds.has(article.id));
          setNewArticleCount(incoming.length);
          return removeDuplicateArticles([...incoming, ...current]);
        });
      } catch (fetchError) {
        setError(fetchError instanceof Error ? fetchError.message : "Unable to fetch news.");
      } finally {
        setLoading(false);
      }
    },
    [queryString]
  );

  useEffect(() => {
    refresh(false);
  }, [refresh]);

  useRealtimeNews({
    enabled: settings.realTimeEnabled,
    intervalSeconds: settings.refreshInterval,
    onTick: () => refresh(true)
  });

  return {
    articles,
    loading,
    error,
    provider,
    limitReached,
    lastUpdated,
    newArticleCount,
    aiSummaryEnabled,
    filters,
    setFilters,
    refresh
  };
}
