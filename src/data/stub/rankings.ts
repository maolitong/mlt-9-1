// 排名 Stub 数据

import type { RankingHistory, CompetitorRank } from "@/types";
import {
  seededRandom,
  randomBetween,
  randomFloat,
  generateDateList,
  generateTrendValues,
} from "./helpers";
import { stubBrandKeywords } from "./keywords";

const rand = seededRandom(123);

const trackedKeywords = [
  "猫狸通",
  "seo 优化工具推荐",
  "网站流量分析怎么做",
  "关键词排名查询工具",
  "如何提升网站自然流量",
  "google search console 使用教程",
  "seo 数据分析方法",
  "网站跳出率高怎么办",
  "长尾关键词挖掘工具",
  "内容营销 seo 策略",
  "技术 seo 检查清单",
  "sitemap 生成工具",
  "结构化数据标记教程",
  "竞争对手 seo 分析",
  "核心 Web 指标优化",
];

const competitorDomains = [
  "competitor-a.com",
  "competitor-b.com",
  "competitor-c.com",
  "industry-leader.com",
];

export function generateStubRankingHistory(days: number = 30): RankingHistory[] {
  const dates = generateDateList(days);

  return trackedKeywords.map((keyword) => {
    const isBrand = stubBrandKeywords.some(
      (b) => keyword.includes(b) || b.includes(keyword)
    );

    const basePos = isBrand
      ? randomFloat(rand, 1.5, 3.0, 1)
      : randomFloat(rand, 5.0, 20.0, 1);

    const positions = generateTrendValues(
      rand,
      days,
      basePos,
      isBrand ? 0.3 : 2.5,
      isBrand ? -0.02 : -0.05
    ).map((v) => Math.max(1, Math.round(v * 10) / 10));

    return {
      keyword,
      dates,
      positions,
    };
  });
}

export function generateStubCompetitors(): CompetitorRank[] {
  const competitors: CompetitorRank[] = [];

  trackedKeywords.forEach((keyword, idx) => {
    const basePos = stubBrandKeywords.some(
      (b) => keyword.includes(b) || b.includes(keyword)
    )
      ? 2
      : 8;

    competitorDomains.forEach((domain, dIdx) => {
      const position = basePos + dIdx * 2 + randomBetween(rand, -1, 3);
      const previousPosition = position + randomBetween(rand, -2, 2);

      if (position > 0 && position <= 30) {
        competitors.push({
          keyword,
          domain,
          position,
          previousPosition: Math.max(1, previousPosition),
        });
      }
    });
  });

  return competitors;
}

export const trackedKeywordList = trackedKeywords;
