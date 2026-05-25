export type SourceCategory =
  | "Global News"
  | "Business"
  | "Finance"
  | "Politics"
  | "Technology"
  | "Crypto"
  | "Sports"
  | "Science"
  | "Health"
  | "Pakistan"
  | "India"
  | "Middle East"
  | "Europe"
  | "North America"
  | "Asia";

export type DateRange = "today" | "24h" | "7d" | "month" | "all";
export type SortBy = "latest" | "relevant" | "popular";

export interface NewsSource {
  id: string;
  name: string;
  domain: string;
  rssUrl?: string;
  apiSourceId?: string;
  category: SourceCategory;
  country: string;
  language: string;
  priorityScore: number;
  isEnabled: boolean;
}

export interface Article {
  id: string;
  title: string;
  description: string;
  contentPreview: string;
  sourceName: string;
  sourceDomain: string;
  author: string;
  imageUrl: string;
  articleUrl: string;
  publishedAt: string;
  category: string;
  country: string;
  language: string;
  isBookmarked: boolean;
}

export interface NewsFilters {
  query: string;
  includeKeywords: string;
  excludeKeywords: string;
  category: string;
  selectedSources: string[];
  country: string;
  language: string;
  dateRange: DateRange;
  sortBy: SortBy;
  page: number;
  sourceQuality: boolean;
}

export interface FetchNewsParams {
  selectedSources?: string[];
  query?: string;
  includeKeywords?: string;
  excludeKeywords?: string;
  category?: string;
  country?: string;
  language?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: SortBy;
  page?: number;
  realtimeEnabled?: boolean;
  sourceQuality?: boolean;
  disabledSourceIds?: string[];
}

export interface NewsResponse {
  articles: Article[];
  provider: "newsapi" | "gnews" | "rss" | "mock";
  errors: string[];
  limitReached: boolean;
  aiSummaryEnabled: boolean;
  fetchedAt: string;
}

export interface UserSettings {
  realTimeEnabled: boolean;
  refreshInterval: number;
  defaultCategory: string;
  defaultCountry: string;
  defaultLanguage: string;
  darkMode: boolean;
  disabledSourceIds: string[];
}
