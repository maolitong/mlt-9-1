// Stub 数据加载器 - 生成完整的 SEODataset

import type { SEODataset } from "@/types";
import { generateStubKeywords, generateKeywordTimeSeries, stubBrandKeywords } from "../stub/keywords";
import { generateStubRankingHistory, generateStubCompetitors } from "../stub/rankings";
import {
  generateStubTrafficChannels,
  generateTrafficTimeSeries,
  generateStubLandingPages,
} from "../stub/traffic";
import { generateStubHealthHistory, generateStubCrawlErrors } from "../stub/health";

export function loadStubDataset(days: number = 30): SEODataset {
  const today = new Date();
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - (days - 1));

  const keywords = generateStubKeywords();
  const rankingHistory = generateStubRankingHistory(days);
  const trafficChannels = generateStubTrafficChannels();
  const trafficTimeSeries = generateTrafficTimeSeries(days);
  const landingPages = generateStubLandingPages();
  const healthHistory = generateStubHealthHistory(days);
  const crawlErrors = generateStubCrawlErrors();
  const competitors = generateStubCompetitors();
  const keywordTimeSeries = generateKeywordTimeSeries(days);

  const formatDate = (d: Date) => d.toISOString().split("T")[0];

  const dataset: SEODataset = {
    dateRange: {
      start: formatDate(startDate),
      end: formatDate(today),
    },
    keywords,
    keywordTimeSeries,
    rankingHistory,
    trafficChannels,
    trafficTimeSeries,
    landingPages,
    healthHistory,
    crawlErrors,
    competitors,
    metadata: {
      totalKeywords: keywords.length,
      totalPages: landingPages.length,
      dataSource: "stub",
      lastUpdated: new Date().toISOString(),
      brandKeywords: stubBrandKeywords,
    },
  };

  return dataset;
}

export { stubBrandKeywords };
