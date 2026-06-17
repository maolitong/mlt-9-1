// 关键词分析模块 - 品牌词 vs 长尾词

import type { SEODataset, KeywordRow, KeywordCategory } from "@/types";
import {
  calculateBrandVsLongTail,
  groupKeywordsByLandingPage,
  getTopKeywords,
} from "@/metrics/keywordMetrics";

export interface BrandLongTailResult {
  categories: Record<
    KeywordCategory,
    {
      count: number;
      impressions: number;
      clicks: number;
      ctr: number;
      avgPosition: number;
      impressionShare: number;
    }
  >;
  topBrand: KeywordRow[];
  topLongTail: KeywordRow[];
  topOther: KeywordRow[];
}

export function analyzeBrandVsLongTail(
  dataset: SEODataset
): BrandLongTailResult {
  const stats = calculateBrandVsLongTail(dataset.keywords);
  const totalImpressions = dataset.keywords.reduce(
    (sum, kw) => sum + kw.impressions,
    0
  );

  const calcShare = (imp: number) =>
    totalImpressions > 0 ? imp / totalImpressions : 0;

  const byCategory: Record<string, KeywordRow[]> = {
    brand: [],
    "long-tail": [],
    other: [],
  };

  dataset.keywords.forEach((kw) => {
    const cat = kw.category || "other";
    byCategory[cat].push(kw);
  });

  return {
    categories: {
      brand: {
        ...stats.brand,
        impressionShare: calcShare(stats.brand.impressions),
      },
      "long-tail": {
        ...stats["long-tail"],
        impressionShare: calcShare(stats["long-tail"].impressions),
      },
      other: {
        ...stats.other,
        impressionShare: calcShare(stats.other.impressions),
      },
    },
    topBrand: getTopKeywords(byCategory.brand, "impressions", 10),
    topLongTail: getTopKeywords(byCategory["long-tail"], "impressions", 10),
    topOther: getTopKeywords(byCategory.other, "impressions", 10),
  };
}

export interface LandingPageDrillResult {
  pages: Array<{
    page: string;
    keywordCount: number;
    totalImpressions: number;
    totalClicks: number;
    avgCtr: number;
    avgPosition: number;
    topKeywords: KeywordRow[];
  }>;
}

export function drillByLandingPage(
  dataset: SEODataset
): LandingPageDrillResult {
  const groups = groupKeywordsByLandingPage(dataset.keywords);

  const pages = Object.entries(groups).map(([page, keywords]) => {
    const totalImpressions = keywords.reduce(
      (sum, kw) => sum + kw.impressions,
      0
    );
    const totalClicks = keywords.reduce((sum, kw) => sum + kw.clicks, 0);
    const weightedPos = keywords.reduce(
      (sum, kw) => sum + kw.avgPosition * kw.impressions,
      0
    );

    return {
      page,
      keywordCount: keywords.length,
      totalImpressions,
      totalClicks,
      avgCtr: totalImpressions > 0 ? totalClicks / totalImpressions : 0,
      avgPosition:
        totalImpressions > 0 ? weightedPos / totalImpressions : 99,
      topKeywords: getTopKeywords(keywords, "impressions", 5),
    };
  });

  return {
    pages: pages.sort((a, b) => b.totalImpressions - a.totalImpressions),
  };
}
