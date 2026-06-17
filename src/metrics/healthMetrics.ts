// 指标计算 - 健康度维度

import type { HealthDataPoint, CrawlErrorItem } from "@/types";

export function calculateHealthSummary(history: HealthDataPoint[]): {
  latestIndexed: number;
  latestSubmitted: number;
  coverageRate: number;
  latestErrors: number;
  errorTrend: number;
  indexingTrend: number;
} {
  if (history.length === 0) {
    return {
      latestIndexed: 0,
      latestSubmitted: 0,
      coverageRate: 0,
      latestErrors: 0,
      errorTrend: 0,
      indexingTrend: 0,
    };
  }

  const latest = history[history.length - 1];
  const previous =
    history.length > 1 ? history[history.length - 2] : latest;

  const calcTrend = (curr: number, prev: number) =>
    prev > 0 ? (curr - prev) / prev : 0;

  return {
    latestIndexed: latest.indexedPages || 0,
    latestSubmitted: latest.submittedPages || 0,
    coverageRate:
      latest.submittedPages > 0
        ? (latest.indexedPages || 0) / latest.submittedPages
        : 0,
    latestErrors: latest.crawlErrors || 0,
    errorTrend: calcTrend(latest.crawlErrors || 0, previous.crawlErrors || 0),
    indexingTrend: calcTrend(
      latest.indexedPages || 0, previous.indexedPages || 0
    ),
  };
}

export function getErrorBreakdown(
  history: HealthDataPoint[]
): CrawlErrorItem[] {
  if (history.length === 0) return [];

  const latest = history[history.length - 1];
  const previous =
    history.length > 1 ? history[history.length - 2] : null;

  const errorTypes = latest.errorTypes || {};
  const prevTypes = previous?.errorTypes || {};

  return Object.entries(errorTypes).map(([type, count]) => {
    const prevCount = prevTypes[type] || 0;
    const trend = prevCount > 0 ? (count - prevCount) / prevCount : 0;

    let severity: "critical" | "warning" | "info" = "info";

    if (type.includes("server") || type.includes("5xx") || type.includes("anomaly")) {
      severity = "critical";
    } else if (
        type.includes("not_found") ||
        type.includes("404") ||
        type.includes("redirect") ||
        type.includes("invalid")
      ) {
      severity = "warning";
    }

    return {
      type,
      count,
      severity,
      trend,
    } as CrawlErrorItem;
  });
}

export function calculateIndexingTrend(
  history: HealthDataPoint[],
  days: number = 7
): {
  startIndexed: number;
  endIndexed: number;
  change: number;
  changePercent: number;
} {
  if (history.length === 0) {
    return { startIndexed: 0, endIndexed: 0, change: 0, changePercent: 0 };
  }

  const endIdx = history.length - 1;
  const startIdx = Math.max(0, endIdx - days + 1);

  const startIndexed = history[startIdx].indexedPages || 0;
  const endIndexed = history[endIdx].indexedPages || 0;

  return {
    startIndexed,
    endIndexed,
    change: endIndexed - startIndexed,
    changePercent:
      startIndexed > 0 ? (endIndexed - startIndexed) / startIndexed : 0,
  };
}

export function getHealthStatus(
  history: HealthDataPoint[]
): "healthy" | "warning" | "critical" {
  const summary = calculateHealthSummary(history);

  if (summary.errorTrend > 0.2 || summary.indexingTrend < -0.05) {
    return "critical";
  }
  if (summary.errorTrend > 0.05 || summary.indexingTrend < -0.02) {
    return "warning";
  }
  return "healthy";
}
