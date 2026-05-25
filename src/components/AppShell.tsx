"use client";

import Link from "next/link";
import { Bookmark, Moon, Newspaper, Settings, Sun } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { settings, setSettings } = useSettings();

  return (
    <div className="min-h-screen bg-paper text-ink transition-colors dark:bg-zinc-950 dark:text-zinc-50">
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-paper/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink text-paper dark:bg-zinc-50 dark:text-zinc-950">
              <Newspaper size={19} />
            </span>
            TopSource News
          </Link>
          <nav className="flex items-center gap-1">
            <Link className="nav-button" href="/">
              Feed
            </Link>
            <Link className="icon-button" href="/saved" aria-label="Saved articles" title="Saved articles">
              <Bookmark size={18} />
            </Link>
            <Link className="icon-button" href="/settings" aria-label="Settings" title="Settings">
              <Settings size={18} />
            </Link>
            <button
              className="icon-button"
              aria-label="Toggle color mode"
              title="Toggle color mode"
              onClick={() => setSettings((current) => ({ ...current, darkMode: !current.darkMode }))}
            >
              {settings.darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
