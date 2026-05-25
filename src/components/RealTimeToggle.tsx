"use client";

import { RefreshCw, Radio } from "lucide-react";
import { formatDate } from "@/utils/formatDate";

export function RealTimeToggle({
  enabled,
  interval,
  lastUpdated,
  onToggle,
  onRefresh
}: {
  enabled: boolean;
  interval: number;
  lastUpdated: string;
  onToggle: () => void;
  onRefresh: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={onToggle}
        className={`inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium transition ${
          enabled ? "bg-signal text-white" : "bg-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100"
        }`}
      >
        <Radio size={17} />
        Real-Time News: {enabled ? "ON" : "OFF"}
      </button>
      {!enabled && (
        <button onClick={onRefresh} className="secondary-button">
          <RefreshCw size={16} />
          Refresh News
        </button>
      )}
      <span className="text-xs text-zinc-500 dark:text-zinc-400">
        {enabled ? `Live updates enabled every ${interval}s` : "Live updates disabled"}
        {lastUpdated ? ` · Last updated ${formatDate(lastUpdated)}` : ""}
      </span>
    </div>
  );
}
