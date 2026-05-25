"use client";

import Link from "next/link";
import { CheckSquare, Square } from "lucide-react";
import { newsCategories, sourceCountries, sourceLanguages, topNewsSources } from "@/config/newsSources";
import { useSettings } from "@/hooks/useSettings";

export default function SettingsPage() {
  const { settings, setSettings } = useSettings();
  const disabled = new Set(settings.disabledSourceIds);

  function toggleSource(sourceId: string) {
    setSettings((current) => {
      const next = new Set(current.disabledSourceIds);
      if (next.has(sourceId)) next.delete(sourceId);
      else next.add(sourceId);
      return { ...current, disabledSourceIds: Array.from(next) };
    });
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Preferences are stored locally in this browser.</p>
        </div>
        <Link href="/" className="secondary-button w-fit">Back to feed</Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <section className="space-y-4">
          <div className="filter-block space-y-3">
            <label className="flex items-center justify-between gap-3 text-sm font-medium">
              Real-time news
              <input
                type="checkbox"
                checked={settings.realTimeEnabled}
                onChange={(event) => setSettings((current) => ({ ...current, realTimeEnabled: event.target.checked }))}
              />
            </label>
            <label className="label">Refresh interval</label>
            <select
              className="input"
              value={settings.refreshInterval}
              onChange={(event) => setSettings((current) => ({ ...current, refreshInterval: Number(event.target.value) }))}
            >
              <option value={30}>30 seconds</option>
              <option value={60}>1 minute</option>
              <option value={300}>5 minutes</option>
              <option value={600}>10 minutes</option>
            </select>
            <label className="flex items-center justify-between gap-3 text-sm font-medium">
              Dark mode
              <input
                type="checkbox"
                checked={settings.darkMode}
                onChange={(event) => setSettings((current) => ({ ...current, darkMode: event.target.checked }))}
              />
            </label>
          </div>

          <div className="filter-block space-y-3">
            <label className="label">Default category</label>
            <select className="input" value={settings.defaultCategory} onChange={(event) => setSettings((current) => ({ ...current, defaultCategory: event.target.value }))}>
              <option value="all">All categories</option>
              {newsCategories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            <label className="label">Default country</label>
            <select className="input" value={settings.defaultCountry} onChange={(event) => setSettings((current) => ({ ...current, defaultCountry: event.target.value }))}>
              <option value="all">All countries</option>
              {sourceCountries.map((country) => (
                <option key={country} value={country}>{country.toUpperCase()}</option>
              ))}
            </select>
            <label className="label">Default language</label>
            <select className="input" value={settings.defaultLanguage} onChange={(event) => setSettings((current) => ({ ...current, defaultLanguage: event.target.value }))}>
              <option value="all">All languages</option>
              {sourceLanguages.map((language) => (
                <option key={language} value={language}>{language.toUpperCase()}</option>
              ))}
            </select>
          </div>
        </section>

        <section className="filter-block">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Enabled Sources</h2>
              <p className="text-sm text-zinc-500">{topNewsSources.length - settings.disabledSourceIds.length} of {topNewsSources.length} active</p>
            </div>
            <div className="flex gap-2">
              <button className="mini-button" onClick={() => setSettings((current) => ({ ...current, disabledSourceIds: [] }))}>Enable all</button>
              <button className="mini-button" onClick={() => setSettings((current) => ({ ...current, disabledSourceIds: topNewsSources.map((source) => source.id) }))}>Disable all</button>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {topNewsSources.map((source) => {
              const enabled = !disabled.has(source.id);
              return (
                <button
                  key={source.id}
                  onClick={() => toggleSource(source.id)}
                  className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-left text-sm transition hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
                >
                  {enabled ? <CheckSquare size={16} className="text-signal" /> : <Square size={16} className="text-zinc-400" />}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{source.name}</span>
                    <span className="block truncate text-xs text-zinc-500">{source.domain} - {source.category}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
