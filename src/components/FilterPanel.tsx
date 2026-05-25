"use client";

import { useMemo, useState } from "react";
import { CheckSquare, SlidersHorizontal, Square } from "lucide-react";
import { newsCategories, sourceCountries, sourceLanguages, topNewsSources } from "@/config/newsSources";
import type { NewsFilters } from "@/types/news";

const dateOptions = [
  ["all", "Any time"],
  ["today", "Today"],
  ["24h", "Last 24 hours"],
  ["7d", "Last 7 days"],
  ["month", "This month"]
];

const sortOptions = [
  ["latest", "Latest"],
  ["relevant", "Most relevant"],
  ["popular", "Most popular"]
];

function isNoneSelected(selectedSources: string[]) {
  return selectedSources.includes("__none__");
}

export function FilterPanel({
  filters,
  onChange,
  disabledSourceIds
}: {
  filters: NewsFilters;
  onChange: (filters: NewsFilters) => void;
  disabledSourceIds: string[];
}) {
  const [sourceSearch, setSourceSearch] = useState("");
  const activeSources = useMemo(
    () => topNewsSources.filter((source) => !disabledSourceIds.includes(source.id)),
    [disabledSourceIds]
  );

  const visibleSources = activeSources.filter((source) => {
    const text = `${source.name} ${source.domain} ${source.category} ${source.country} ${source.language}`.toLowerCase();
    return text.includes(sourceSearch.toLowerCase());
  });

  const selectedCount = isNoneSelected(filters.selectedSources)
    ? 0
    : filters.selectedSources.length || activeSources.length;

  function setField<K extends keyof NewsFilters>(key: K, value: NewsFilters[K]) {
    onChange({ ...filters, [key]: value, page: 1 });
  }

  function toggleSource(sourceId: string) {
    const current = isNoneSelected(filters.selectedSources) ? [] : filters.selectedSources;
    const next = current.includes(sourceId)
      ? current.filter((id) => id !== sourceId)
      : [...current, sourceId];
    setField("selectedSources", next.length ? next : ["__none__"]);
  }

  return (
    <aside className="space-y-4 lg:sticky lg:top-20">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">
          <SlidersHorizontal size={16} />
          Filters
        </h2>
        <span className="rounded-md bg-ink px-2 py-1 text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950">
          Top 50 Sources
        </span>
      </div>

      <div className="filter-block">
        <label className="label">Include keywords</label>
        <input className="input" value={filters.includeKeywords} onChange={(event) => setField("includeKeywords", event.target.value)} placeholder="AI, crypto" />
        <label className="label mt-3">Exclude keywords</label>
        <input className="input" value={filters.excludeKeywords} onChange={(event) => setField("excludeKeywords", event.target.value)} placeholder="rumor, opinion" />
      </div>

      <div className="filter-block grid gap-3">
        <label className="label">Category</label>
        <select className="input" value={filters.category} onChange={(event) => setField("category", event.target.value)}>
          <option value="all">All categories</option>
          {newsCategories.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
        <label className="label">Country</label>
        <select className="input" value={filters.country} onChange={(event) => setField("country", event.target.value)}>
          <option value="all">All countries</option>
          {sourceCountries.map((country) => (
            <option key={country} value={country}>{country.toUpperCase()}</option>
          ))}
        </select>
        <label className="label">Language</label>
        <select className="input" value={filters.language} onChange={(event) => setField("language", event.target.value)}>
          <option value="all">All languages</option>
          {sourceLanguages.map((language) => (
            <option key={language} value={language}>{language.toUpperCase()}</option>
          ))}
        </select>
        <label className="label">Date</label>
        <select className="input" value={filters.dateRange} onChange={(event) => setField("dateRange", event.target.value as NewsFilters["dateRange"])}>
          {dateOptions.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <label className="label">Sort</label>
        <select className="input" value={filters.sortBy} onChange={(event) => setField("sortBy", event.target.value as NewsFilters["sortBy"])}>
          {sortOptions.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={filters.sourceQuality} onChange={(event) => setField("sourceQuality", event.target.checked)} />
          Hide low-quality articles
        </label>
      </div>

      <div className="filter-block">
        <div className="mb-3 flex items-center justify-between gap-2">
          <label className="label">News Sources</label>
          <span className="text-xs text-zinc-500">{selectedCount} selected</span>
        </div>
        <input className="input mb-3" value={sourceSearch} onChange={(event) => setSourceSearch(event.target.value)} placeholder="Search source" />
        <div className="mb-3 flex gap-2">
          <button className="mini-button" onClick={() => setField("selectedSources", [])}>Select all</button>
          <button className="mini-button" onClick={() => setField("selectedSources", ["__none__"])}>Unselect all</button>
        </div>
        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {visibleSources.map((source) => {
            const checked = !isNoneSelected(filters.selectedSources) && (!filters.selectedSources.length || filters.selectedSources.includes(source.id));
            return (
              <button
                key={source.id}
                onClick={() => toggleSource(source.id)}
                className="flex w-full items-center gap-2 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-left text-sm hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
              >
                {checked ? <CheckSquare size={16} className="text-signal" /> : <Square size={16} className="text-zinc-400" />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{source.name}</span>
                  <span className="block truncate text-xs text-zinc-500">{source.category} - {source.country.toUpperCase()} - Score {source.priorityScore}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
