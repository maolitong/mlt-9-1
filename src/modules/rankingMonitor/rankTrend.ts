// 排名监控模块 - 排名趋势与变动

import type { SEODataset, RankingHistory, RankChangeItem } from "@/types";
import {
  calculateRankChanges,
  getEnteredTop10,
  getDroppedOutOfTop10,
  getTopRisers,
  getTopFallers,
  getKeywordsInTopN,
  calculatePositionDistribution,
} from "@/metrics/rankingMetrics";

export interface RankTrendResult {
  history: RankingHistory[];
  trackedKeywords: string[];
  dateRange: { start: string; end: string };
}

export function getRankTrend(
  dataset: SEODataset,
  keywords?: string[]
): RankTrendResult {
  let history = dataset.rankingHistory;

  if (keywords && keywords.length > 0) {
    history = history.filter((h) => keywords.includes(h.keyword));
  }

  const allDates = new Set<string>();
  history.forEach((h) => h.dates.forEach((d) => allDates.add(d)));
  const sortedDates = Array.from(allDates).sort();

  return {
    history,
    trackedKeywords: history.map((h) => h.keyword),
    dateRange:
      sortedDates.length > 0
        ? { start: sortedDates[0], end: sortedDates[sortedDates.length - 1] }
        : { start: "", end: "" },
  };
}

export interface Top10ChangesResult {
  entered: RankChangeItem[];
  dropped: RankChangeItem[];
  risers: RankChangeItem[];
  fallers: RankChangeItem[];
  totalChanges: number;
}

export function analyzeTop10Changes(
  dataset: SEODataset
): Top10ChangesResult {
  const changes = dataset.rankChanges || calculateRankChanges(dataset.rankingHistory);

  return {
    entered: getEnteredTop10(changes),
    dropped: getDroppedOutOfTop10(changes),
    risers: getTopRisers(changes, 10),
    fallers: getTopFallers(changes, 10),
    totalChanges: changes.filter((c) => c.direction !== "stable").length,
  };
}

export interface CompetitorShareResult {
  distribution: { top3: number; top10: number; top20: number; top50: number; beyond: number };
  topKeywords: RankingHistory[];
  competitorCount: number;
}

export function analyzeCompetitorShare(
  dataset: SEODataset
): CompetitorShareResult {
  const distribution = calculatePositionDistribution(dataset.rankingHistory);
  const topKeywords = getKeywordsInTopN(dataset.rankingHistory, 10);

  return {
    distribution,
    topKeywords,
    competitorCount: dataset.competitors?.length || 0,
  };
}
