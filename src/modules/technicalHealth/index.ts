// 技术健康模块 - 入口

import type { SEODataset } from "@/types";
import {
  analyzeCrawlErrors,
  analyzeIndexingTrend,
} from "./healthAnalysis";

export * from "./healthAnalysis";

export interface TechnicalHealthResult {
  crawlErrors: ReturnType<typeof analyzeCrawlErrors>;
  indexing: ReturnType<typeof analyzeIndexingTrend>;
  overallStatus: "healthy" | "warning" | "critical";
}

export function analyzeHealth(dataset: SEODataset): TechnicalHealthResult {
  const crawlErrors = analyzeCrawlErrors(dataset);
  const indexing = analyzeIndexingTrend(dataset);

  let overallStatus: "healthy" | "warning" | "critical" = "healthy";
  if (
    crawlErrors.errorTrend > 0.1 ||
    indexing.weeklyChangePercent < -0.02
  ) {
    overallStatus = "warning";
  }
  if (
    crawlErrors.errorTrend > 0.3 ||
    indexing.weeklyChangePercent < -0.05
  ) {
    overallStatus = "critical";
  }

  return {
    crawlErrors,
    indexing,
    overallStatus,
  };
}
