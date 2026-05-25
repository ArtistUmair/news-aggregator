"use client";

import Link from "next/link";
import { SavedArticleCard } from "@/components/SavedArticleCard";
import { useSavedArticles } from "@/hooks/useSavedArticles";

export default function SavedPage() {
  const { savedArticles, removeSaved } = useSavedArticles();

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Saved Articles</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{savedArticles.length} bookmarked articles</p>
        </div>
        <Link href="/" className="secondary-button w-fit">Back to feed</Link>
      </div>

      {savedArticles.length ? (
        <div className="space-y-4">
          {savedArticles.map((article) => (
            <SavedArticleCard key={article.id} article={article} onRemove={removeSaved} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
          <h2 className="text-lg font-semibold">No saved articles yet</h2>
          <p className="mt-2 text-sm text-zinc-500">Use the bookmark button on any article card.</p>
        </div>
      )}
    </main>
  );
}
