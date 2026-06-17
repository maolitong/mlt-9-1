// 技术健康模块 - 抓取错误与收录趋势

import type { SEODataset, HealthDataPoint, CrawlErrorItem } from "@/types";
import {
  calculateHealthSummary,
  getErrorBreakdown,
  calculateIndexingTrend,
  getHealthStatus,
} from "@/metrics/healthMetrics";

export interface CrawlErrorsResult {
  totalErrors: number;
  errorTrend: number;
  errorTypes: CrawlErrorItem[];
  criticalErrors: CrawlErrorItem[];
  warningErrors: CrawlErrorItem[];
  history: HealthDataPoint[];
}

export function analyzeCrawlErrors(
  dataset: SEODataset
): CrawlErrorsResult {
  const history = dataset.healthHistory;
  const summary = calculateHealthSummary(history);
  const errorTypes = getErrorBreakdown(history);

  const criticalErrors = errorTypes.filter((e) => e.severity === "critical");
  const warningErrors = errorTypes.filter((e) => e.severity === "warning");

  return {
    totalErrors: summary.latestErrors,
    errorTrend: summary.errorTrend,
    errorTypes: errorTypes.sort((a, b) => b.count - a.count),
    criticalErrors,
    warningErrors,
    history,
  };
}

export interface IndexingTrendResult {
  latestIndexed: number;
  latestSubmitted: number;
  coverageRate: number;
  trend: number;
  weeklyChange: number;
  weeklyChangePercent: number;
  history: HealthDataPoint[];
  status: "healthy" | "warning" | "critical";
}

export function analyzeIndexingTrend(
  dataset: SEODataset
): IndexingTrendResult {
  const history = dataset.healthHistory;
  const summary = calculateHealthSummary(history);
  const weeklyTrend = calculateIndexingTrend(history, 7);
  const status = getHealthStatus(history);

  return {
    latestIndexed: summary.latestIndexed,
    latestSubmitted: summary.latestSubmitted,
    coverageRate: summary.coverageRate,
    trend: summary.indexingTrend,
    weeklyChange: weeklyTrend.change,
    weeklyChangePercent: weeklyTrend.changePercent,
    history,
    status,
  };
}
