// 关键词分析模块 - 入口

import type { SEODataset, KeywordRow } from "@/types";
import { analyzeBrandVsLongTail, drillByLandingPage } from "./brandLongTail";
import {
  calculateKeywordSummary,
  getTopKeywords,
} from "@/metrics/keywordMetrics";

export * from "./brandLongTail";

export interface KeywordAnalysisResult {
  summary: {
    totalKeywords: number;
    totalImpressions: number;
    totalClicks: number;
    avgCtr: number;
    avgPosition: number;
  };
  topKeywords: KeywordRow[];
  brandLongTail: ReturnType<typeof analyzeBrandVsLongTail>;
  landingPages: ReturnType<typeof drillByLandingPage>;
}

export function analyzeKeywords(dataset: SEODataset): KeywordAnalysisResult {
  const summary = {
    ...calculateKeywordSummary(dataset.keywords),
    totalKeywords: dataset.keywords.length,
  };

  return {
    summary,
    topKeywords: getTopKeywords(dataset.keywords, "impressions", 20),
    brandLongTail: analyzeBrandVsLongTail(dataset),
    landingPages: drillByLandingPage(dataset),
  };
}
