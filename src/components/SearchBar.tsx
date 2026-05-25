"use client";

import { Search } from "lucide-react";

export function SearchBar({
  value,
  onChange,
  onSubmit
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}) {
  return (
    <form
      className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <Search size={18} className="shrink-0 text-zinc-500" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search Bitcoin ETF, AI, Pakistan..."
        className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-400"
      />
    </form>
  );
}
