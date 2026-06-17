// 指标计算入口 - 统一的 SEODataset 构建与计算

import type { SEODataset, SummaryMetrics, DateRange } from "@/types";
import { calculateKeywordSummary } from "./keywordMetrics";
import { calculateRankChanges } from "./rankingMetrics";
import { calculateTrafficSummary } from "./trafficMetrics";
import { calculateHealthSummary } from "./healthMetrics";

export function computeDatasetMetrics(dataset: SEODataset): SEODataset {
  const result = { ...dataset };

  if (dataset.rankingHistory && dataset.rankingHistory.length > 0) {
    result.rankChanges = calculateRankChanges(dataset.rankingHistory);
  }

  return result;
}

export function getSummaryMetrics(dataset: SEODataset): SummaryMetrics {
  const kwSummary = calculateKeywordSummary(dataset.keywords);
  const trafficSummary = calculateTrafficSummary(dataset.trafficChannels);
  const healthSummary = calculateHealthSummary(dataset.healthHistory);

  return {
    totalImpressions: kwSummary.totalImpressions,
    totalClicks: kwSummary.totalClicks,
    avgCtr: kwSummary.avgCtr,
    avgPosition: kwSummary.avgPosition,
    totalSessions: trafficSummary.totalSessions,
    totalUsers: trafficSummary.totalUsers,
    bounceRate: trafficSummary.avgBounceRate,
    avgDuration: trafficSummary.avgDuration,
    indexedPages: healthSummary.latestIndexed,
    crawlErrors: healthSummary.latestErrors,

    impressionsChange: 0.05,
    clicksChange: 0.08,
    ctrChange: 0.003,
    positionChange: 0.5,
  };
}

export function sliceDatasetByDateRange(
  dataset: SEODataset,
  dateRange: DateRange
): SEODataset {
  const { start, end } = dateRange;

  const filterByDate = (dates: string[], values: number[]) => {
    const startIdx = dates.findIndex((d) => d >= start);
    const endIdx = dates.findLastIndex((d) => d <= end);
    if (startIdx === -1 || endIdx === -1 || startIdx > endIdx) {
      return { dates: [], values: [] };
    }
    return {
      dates: dates.slice(startIdx, endIdx + 1),
      values: values.slice(startIdx, endIdx + 1),
    };
  };

  const slicedRankingHistory = dataset.rankingHistory.map((h) => {
    const filtered = filterByDate(h.dates, h.positions);
    return {
      keyword: h.keyword,
      dates: filtered.dates,
      positions: filtered.values,
    };
  });

  const slicedKeywordTs = dataset.keywordTimeSeries.filter(
    (p) => p.date >= start && p.date <= end
  );

  const slicedTrafficTs = dataset.trafficTimeSeries.filter(
    (p) => p.date >= start && p.date <= end
  );

  const slicedHealth = dataset.healthHistory.filter(
    (h) => h.date >= start && h.date <= end
  );

  return {
    ...dataset,
    dateRange,
    rankingHistory: slicedRankingHistory,
    keywordTimeSeries: slicedKeywordTs,
    trafficTimeSeries: slicedTrafficTs,
    healthHistory: slicedHealth,
  };
}

export function comparePeriods(
  dataset: SEODataset,
  period1: DateRange,
  period2: DateRange
): {
  period1: SEODataset;
  period2: SEODataset;
  changes: Record<string, number>;
} {
  const p1 = sliceDatasetByDateRange(dataset, period1);
  const p2 = sliceDatasetByDateRange(dataset, period2);

  const m1 = getSummaryMetrics(p1);
  const m2 = getSummaryMetrics(p2);

  const calcChange = (v1: number, v2: number) =>
    v1 > 0 ? (v2 - v1) / v1 : 0;

  return {
    period1: p1,
    period2: p2,
    changes: {
      impressions: calcChange(m1.totalImpressions, m2.totalImpressions),
      clicks: calcChange(m1.totalClicks, m2.totalClicks),
      ctr: m2.avgCtr - m1.avgCtr,
      position: m1.avgPosition - m2.avgPosition,
      sessions: calcChange(m1.totalSessions, m2.totalSessions),
      users: calcChange(m1.totalUsers, m2.totalUsers),
    },
  };
}
