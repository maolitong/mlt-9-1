// 内容机会模块 - 高展示低点击 & 排名 11-20 机会

import type { SEODataset, OpportunityItem, KeywordRow } from "@/types";
import { calculateKeywordSummary } from "@/metrics/keywordMetrics";

export interface HighImpLowClickResult {
  opportunities: OpportunityItem[];
  avgCtr: number;
  totalImpressions: number;
  potentialClicks: number;
}

export function findHighImpLowClickOpportunities(
  dataset: SEODataset,
  threshold?: number
): HighImpLowClickResult {
  const stats = calculateKeywordSummary(dataset.keywords);
  const ctrThreshold = threshold ?? stats.avgCtr * 0.6;

  const candidates = dataset.keywords.filter(
    (kw) =>
      kw.impressions > 100 &&
      kw.ctr < ctrThreshold &&
      kw.avgPosition <= 20
  );

  const opportunities: OpportunityItem[] = candidates.map((kw) => {
    const expectedClicks = kw.impressions * stats.avgCtr;
    const potentialGain = Math.max(0, expectedClicks - kw.clicks);
    const priority = calculateOpportunityPriority(
      kw.impressions,
      stats.avgCtr - kw.ctr,
      kw.avgPosition
    );

    return {
      id: `hilc-${kw.keyword}`,
      type: "high_imp_low_click" as const,
      title: "高展示低点击机会",
      description: `该关键词展示量较高但 CTR 低于平均水平 ${(
        (stats.avgCtr - kw.ctr) *
        100
      ).toFixed(1)}个百分点，优化标题和描述可提升点击`,
      keyword: kw.keyword,
      landingPage: kw.landingPage,
      currentImpressions: kw.impressions,
      currentClicks: kw.clicks,
      currentCtr: kw.ctr,
      currentPosition: kw.avgPosition,
      estimatedGain: {
        clicks: Math.round(potentialGain),
        impressions: 0,
      },
      difficulty: kw.avgPosition <= 10 ? "easy" : "medium",
      priority,
    };
  });

  const totalImpressions = opportunities.reduce(
    (sum, o) => sum + o.currentImpressions,
    0
  );
  const potentialClicks = opportunities.reduce(
    (sum, o) => sum + o.estimatedGain.clicks,
    0
  );

  return {
    opportunities: opportunities.sort((a, b) => b.priority - a.priority),
    avgCtr: stats.avgCtr,
    totalImpressions,
    potentialClicks,
  };
}

export interface PushOpportunityResult {
  opportunities: OpportunityItem[];
  totalCount: number;
  avgPosition: number;
  estimatedGain: { clicks: number; impressions: number };
}

export function findPushOpportunities(
  dataset: SEODataset,
  minRank: number = 11,
  maxRank: number = 20
): PushOpportunityResult {
  const candidates = dataset.keywords.filter(
    (kw) => kw.avgPosition >= minRank && kw.avgPosition <= maxRank
  );

  const opportunities: OpportunityItem[] = candidates.map((kw) => {
    const currentClicks = kw.clicks;
    const positionImprovement = kw.avgPosition - 10;
    const estimatedCtrGain = positionImprovement * 0.02;
    const estimatedClicks = kw.impressions * estimatedCtrGain;
    const priority = calculateOpportunityPriority(
      kw.impressions,
      estimatedCtrGain,
      kw.avgPosition
    );

    return {
      id: `push-${kw.keyword}`,
      type: "push_rank_11_20" as const,
      title: "再推一把机会",
      description: `当前排名第 ${kw.avgPosition.toFixed(1)} 位，进入前 10 名有较大流量提升空间`,
      keyword: kw.keyword,
      landingPage: kw.landingPage,
      currentImpressions: kw.impressions,
      currentClicks: kw.clicks,
      currentCtr: kw.ctr,
      currentPosition: kw.avgPosition,
      estimatedGain: {
        clicks: Math.round(estimatedClicks),
        impressions: Math.round(kw.impressions * 0.15),
      },
      difficulty: kw.avgPosition <= 15 ? "easy" : "medium",
      priority,
    };
  });

  const totalGain = opportunities.reduce(
    (acc, o) => ({
      clicks: acc.clicks + o.estimatedGain.clicks,
      impressions: acc.impressions + o.estimatedGain.impressions,
    }),
    { clicks: 0, impressions: 0 }
  );

  const avgPos =
    candidates.length > 0
      ? candidates.reduce((sum, c) => sum + c.avgPosition, 0) /
        candidates.length
      : 0;

  return {
    opportunities: opportunities.sort((a, b) => b.priority - a.priority),
    totalCount: opportunities.length,
    avgPosition: avgPos,
    estimatedGain: totalGain,
  };
}

function calculateOpportunityPriority(
  impressions: number,
  ctrGap: number,
  position: number
): number {
  const impScore = Math.min(impressions / 10000, 1) * 40;
  const ctrScore = Math.min(ctrGap * 100, 1) * 30;
  const posScore = position <= 10 ? 30 : position <= 20 ? 20 : 10;

  return impScore + ctrScore + posScore;
}
