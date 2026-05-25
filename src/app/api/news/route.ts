import { NextRequest, NextResponse } from "next/server";
import { topNewsSources } from "@/config/newsSources";
import { fetchNewsFromTopSources } from "@/services/newsService";
import type { DateRange, SortBy } from "@/types/news";
import { getDateRange } from "@/utils/formatDate";

const allowedSort: SortBy[] = ["latest", "popular", "relevant"];
const allowedDateRanges: DateRange[] = ["today", "24h", "7d", "month", "all"];

function csv(value: string | null) {
  return (value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams;
  const sourceIds = new Set(topNewsSources.map((source) => source.id));
  const rawSources = csv(search.get("sources"));
  const selectedSources = rawSources.includes("__none__") ? ["__none__"] : rawSources.filter((id) => sourceIds.has(id));
  const disabledSourceIds = csv(search.get("disabledSources")).filter((id) => sourceIds.has(id));
  const dateRange = allowedDateRanges.includes(search.get("dateRange") as DateRange)
    ? (search.get("dateRange") as DateRange)
    : "all";
  const sortBy = allowedSort.includes(search.get("sortBy") as SortBy) ? (search.get("sortBy") as SortBy) : "latest";
  const { dateFrom, dateTo } = getDateRange(dateRange);

  try {
    const response = await fetchNewsFromTopSources({
      selectedSources,
      disabledSourceIds,
      query: search.get("query") || "",
      includeKeywords: search.get("includeKeywords") || "",
      excludeKeywords: search.get("excludeKeywords") || "",
      category: search.get("category") || "all",
      country: search.get("country") || "all",
      language: search.get("language") || "all",
      dateFrom,
      dateTo,
      sortBy,
      page: Number(search.get("page") || 1),
      realtimeEnabled: search.get("realtime") === "true",
      sourceQuality: search.get("sourceQuality") !== "false"
    });

    return NextResponse.json(response);
  } catch (error) {
    return NextResponse.json(
      {
        articles: [],
        provider: "mock",
        errors: [error instanceof Error ? error.message : "Unable to fetch news"],
        limitReached: false,
        aiSummaryEnabled: Boolean(process.env.OPENAI_API_KEY),
        fetchedAt: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}
