"use client";

import { useEffect } from "react";
import type { UserSettings } from "@/types/news";
import { useLocalStorage } from "./useLocalStorage";

export const defaultSettings: UserSettings = {
  realTimeEnabled: false,
  refreshInterval: 60,
  defaultCategory: "all",
  defaultCountry: "all",
  defaultLanguage: "en",
  darkMode: false,
  disabledSourceIds: []
};

export function useSettings() {
  const [settings, setSettings, ready] = useLocalStorage<UserSettings>("news-settings", defaultSettings);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.classList.toggle("dark", settings.darkMode);
  }, [ready, settings.darkMode]);

  return { settings, setSettings, ready };
}
