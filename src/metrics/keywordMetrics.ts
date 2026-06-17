// 指标计算 - 关键词维度

import type { KeywordRow, SummaryMetrics, DateRange } from "@/types";
import { sortByField } from "@/utils/sort";

export function calculateKeywordSummary(
  keywords: KeywordRow[]
): Pick<
  SummaryMetrics,
  "totalImpressions" | "totalClicks" | "avgCtr" | "avgPosition"
> {
  if (keywords.length === 0) {
    return {
      totalImpressions: 0,
      totalClicks: 0,
      avgCtr: 0,
      avgPosition: 0,
    };
  }

  const totalImpressions = keywords.reduce((sum, kw) => sum + kw.impressions, 0);
  const totalClicks = keywords.reduce((sum, kw) => sum + kw.clicks, 0);

  const weightedPositionSum = keywords.reduce(
    (sum, kw) => sum + kw.avgPosition * kw.impressions,
    0
  );
  const avgPosition =
    totalImpressions > 0 ? weightedPositionSum / totalImpressions : 0;

  return {
    totalImpressions,
    totalClicks,
    avgCtr: totalImpressions > 0 ? totalClicks / totalImpressions : 0,
    avgPosition,
  };
}

export function calculateBrandVsLongTail(keywords: KeywordRow[]): {
  brand: {
    count: number;
    impressions: number;
    clicks: number;
    ctr: number;
    avgPosition: number;
  };
  "long-tail": {
    count: number;
    impressions: number;
    clicks: number;
    ctr: number;
    avgPosition: number;
  };
  other: {
    count: number;
    impressions: number;
    clicks: number;
    ctr: number;
    avgPosition: number;
  };
} {
  const categories = {
    brand: [] as KeywordRow[],
    "long-tail": [] as KeywordRow[],
    other: [] as KeywordRow[],
  };

  keywords.forEach((kw) => {
    const cat = kw.category || "other";
    categories[cat].push(kw);
  });

  const calcStats = (kws: KeywordRow[]) => {
    const stats = calculateKeywordSummary(kws);
    return {
      count: kws.length,
      impressions: stats.totalImpressions,
      clicks: stats.totalClicks,
      ctr: stats.avgCtr,
      avgPosition: stats.avgPosition,
    };
  };

  return {
    brand: calcStats(categories.brand),
    "long-tail": calcStats(categories["long-tail"]),
    other: calcStats(categories.other),
  };
}

export function groupKeywordsByLandingPage(
  keywords: KeywordRow[]
): Record<string, KeywordRow[]> {
  const groups: Record<string, KeywordRow[]> = {};

  keywords.forEach((kw) => {
    if (!groups[kw.landingPage]) {
      groups[kw.landingPage] = [];
    }
    groups[kw.landingPage].push(kw);
  });

  return groups;
}

export function getTopKeywords(
  keywords: KeywordRow[],
  field: keyof KeywordRow = "impressions",
  n: number = 10
): KeywordRow[] {
  return sortByField(keywords, field, "desc").slice(0, n);
}

export function calculatePeriodChange(
  current: KeywordRow[],
  previous: KeywordRow[]
): {
  impressionsChange: number;
  clicksChange: number;
  ctrChange: number;
  positionChange: number;
} {
  const currStats = calculateKeywordSummary(current);
  const prevStats = calculateKeywordSummary(previous);

  const calcChange = (curr: number, prev: number) =>
    prev > 0 ? (curr - prev) / prev : 0;

  return {
    impressionsChange: calcChange(
      currStats.totalImpressions,
      prevStats.totalImpressions
    ),
    clicksChange: calcChange(currStats.totalClicks, prevStats.totalClicks),
    ctrChange: currStats.avgCtr - prevStats.avgCtr,
    positionChange: prevStats.avgPosition - currStats.avgPosition,
  };
}
