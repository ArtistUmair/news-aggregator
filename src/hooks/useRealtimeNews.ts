"use client";

import { useEffect } from "react";

export function useRealtimeNews({
  enabled,
  intervalSeconds,
  onTick
}: {
  enabled: boolean;
  intervalSeconds: number;
  onTick: () => void;
}) {
  useEffect(() => {
    if (!enabled) return;

    const safeInterval = Math.max(intervalSeconds, 30) * 1000;
    const timer = window.setInterval(onTick, safeInterval);

    return () => window.clearInterval(timer);
  }, [enabled, intervalSeconds, onTick]);
}
