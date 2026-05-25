"use client";

import type { Article } from "@/types/news";
import { useLocalStorage } from "./useLocalStorage";

export function useSavedArticles() {
  const [savedArticles, setSavedArticles, ready] = useLocalStorage<Article[]>("saved-articles", []);

  function isSaved(id: string) {
    return savedArticles.some((article) => article.id === id);
  }

  function toggleSaved(article: Article) {
    setSavedArticles((current) => {
      if (current.some((item) => item.id === article.id)) {
        return current.filter((item) => item.id !== article.id);
      }

      return [{ ...article, isBookmarked: true }, ...current];
    });
  }

  function removeSaved(id: string) {
    setSavedArticles((current) => current.filter((article) => article.id !== id));
  }

  return { savedArticles, setSavedArticles, isSaved, toggleSaved, removeSaved, ready };
}
