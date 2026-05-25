import { topNewsSources } from "@/config/newsSources";
import type { Article, FetchNewsParams } from "@/types/news";
import { normalizeArticle } from "@/utils/normalizeArticle";
import { passesSourceQuality } from "@/utils/qualityFilter";
import { removeDuplicateArticles } from "@/utils/removeDuplicateArticles";

const mockTopics = [
  {
    title: "Global markets steady as investors watch central bank signals",
    description: "Major financial markets opened cautiously as investors weighed inflation data, earnings updates, and policy comments from central banks.",
    category: "Finance",
    keywords: ["business", "finance", "markets"]
  },
  {
    title: "AI companies release new safety commitments ahead of policy summit",
    description: "Technology firms announced updated AI safety commitments as regulators prepare for a new round of international policy discussions.",
    category: "Technology",
    keywords: ["ai", "technology"]
  },
  {
    title: "Pakistan technology sector sees renewed investor interest",
    description: "Founders and investors say software exports, fintech products, and AI services are helping Pakistan's technology sector attract new attention.",
    category: "Pakistan",
    keywords: ["pakistan", "technology", "business"]
  },
  {
    title: "Bitcoin ETF inflows rise as crypto market volatility eases",
    description: "Digital asset funds reported stronger inflows as analysts tracked renewed institutional interest in Bitcoin ETF products.",
    category: "Crypto",
    keywords: ["crypto", "bitcoin", "business"]
  },
  {
    title: "World leaders call for faster climate adaptation financing",
    description: "Officials urged governments and lenders to speed up climate adaptation funding for countries facing floods, heatwaves, and food security risks.",
    category: "Global News",
    keywords: ["world", "science", "health"]
  },
  {
    title: "Sports leagues expand streaming partnerships for international fans",
    description: "Several major sports leagues are growing their streaming agreements to reach younger audiences and fans outside their home markets.",
    category: "Sports",
    keywords: ["sports", "business"]
  }
];

export function getMockArticles(params: FetchNewsParams = {}): Article[] {
  const selected = new Set(params.selectedSources || []);
  const disabled = new Set(params.disabledSourceIds || []);
  const query = (params.query || "").toLowerCase();
  const include = (params.includeKeywords || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  const exclude = (params.excludeKeywords || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  const activeSources = topNewsSources
    .filter((source) => source.isEnabled)
    .filter((source) => !disabled.has(source.id))
    .filter((source) => !selected.size || selected.has(source.id))
    .filter((source) => !params.country || params.country === "all" || source.country === params.country)
    .filter((source) => !params.language || params.language === "all" || source.language === params.language)
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .slice(0, 14);

  const articles = activeSources.flatMap((source, sourceIndex) =>
    mockTopics.map((topic, topicIndex) => {
      const publishedAt = new Date(Date.now() - (sourceIndex * 35 + topicIndex * 11) * 60_000).toISOString();
      return normalizeArticle({
        title: `${topic.title} | ${source.name}`,
        description: topic.description,
        content: `${topic.description} This mock article is shown because no configured provider returned live data yet.`,
        url: `https://${source.domain}/mock/${topic.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        imageUrl: `https://source.unsplash.com/1200x800/?news,${encodeURIComponent(topic.category)}`,
        source,
        publishedAt
      });
    })
  );

  const filtered = articles.filter((article) => {
    const haystack = `${article.title} ${article.description} ${article.category}`.toLowerCase();
    const category = (params.category || "all").toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    const matchesInclude = include.length === 0 || include.some((word) => haystack.includes(word));
    const matchesExclude = exclude.length === 0 || exclude.every((word) => !haystack.includes(word));
    const matchesCategory =
      category === "all" ||
      category === "general" ||
      haystack.includes(category) ||
      (category === "world news" && haystack.includes("global news")) ||
      (category === "ai" && haystack.includes("technology")) ||
      (category === "local news" && ["pakistan", "india", "middle east", "europe", "north america", "asia"].some((region) => haystack.includes(region)));
    return matchesQuery && matchesInclude && matchesExclude && matchesCategory;
  });

  return removeDuplicateArticles(filtered.filter((article) => (params.sourceQuality === false ? true : passesSourceQuality(article))));
}
