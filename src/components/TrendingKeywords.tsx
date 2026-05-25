"use client";

const keywords = ["AI", "Crypto", "Pakistan", "Elections", "Business", "Sports", "Tech", "Bitcoin ETF"];

export function TrendingKeywords({ onSelect }: { onSelect: (keyword: string) => void }) {
  return (
    <section className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">Trending</span>
      {keywords.map((keyword) => (
        <button
          key={keyword}
          onClick={() => onSelect(keyword)}
          className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-sm transition hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
        >
          {keyword}
        </button>
      ))}
    </section>
  );
}
