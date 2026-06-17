// 排名监控模块 - 入口

import type { SEODataset } from "@/types";
import {
  getRankTrend,
  analyzeTop10Changes,
  analyzeCompetitorShare,
} from "./rankTrend";

export * from "./rankTrend";

export interface RankingMonitorResult {
  trend: ReturnType<typeof getRankTrend>;
  top10Changes: ReturnType<typeof analyzeTop10Changes>;
  competitorShare: ReturnType<typeof analyzeCompetitorShare>;
  totalTrackedKeywords: number;
}

export function analyzeRankings(dataset: SEODataset): RankingMonitorResult {
  return {
    trend: getRankTrend(dataset),
    top10Changes: analyzeTop10Changes(dataset),
    competitorShare: analyzeCompetitorShare(dataset),
    totalTrackedKeywords: dataset.rankingHistory.length,
  };
}
