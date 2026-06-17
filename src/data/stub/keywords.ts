// 关键词 Stub 数据

import type { KeywordRow, TimeSeriesPoint } from "@/types";
import {
  seededRandom,
  randomBetween,
  randomFloat,
  generateDateList,
  generateTrendValues,
} from "./helpers";

const rand = seededRandom(42);

const brandKeywords = [
  "猫狸通",
  "猫狸通官网",
  "猫狸通 ai",
  "猫狸通 智能体",
  "mlt maolitong",
  "maolitong 平台",
  "猫狸通 客服",
  "猫狸通 招聘",
  "猫狸通 怎么样",
  "猫狸通 收费",
];

const longTailKeywords = [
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
  "robots.txt 写法",
  "网站收录慢原因",
  "移动端 seo 优化技巧",
  "页面加载速度优化方法",
  "结构化数据标记教程",
  "反向链接建设策略",
  "竞争对手 seo 分析",
  "本地 seo 优化指南",
  "电商 seo 运营方法",
  "博客 seo 怎么写",
  "seo 关键词布局技巧",
  "网站权重提升方法",
  "301 重定向使用场景",
  "404 页面优化方法",
  "canonical 标签作用",
  "meta description 写法",
  "title 标签优化技巧",
  "图片 seo 优化方法",
  "视频 seo 优化策略",
  "语音搜索 seo 趋势",
  "ai seo 工具对比",
  "seo 自动化工具推荐",
  "网站 seo 审计模板",
  "seo 转化率优化",
  "用户体验 seo 关系",
  "核心 Web 指标优化",
  "lcp 优化方法",
  "cls 优化技巧",
  "fid 优化方案",
];

const landingPages = [
  "/",
  "/products/seo-analyzer",
  "/products/ranking-tracker",
  "/products/traffic-analytics",
  "/products/content-optimizer",
  "/pricing",
  "/blog",
  "/blog/seo-guide",
  "/blog/traffic-strategy",
  "/blog/keyword-research",
  "/blog/technical-seo",
  "/docs",
  "/about",
  "/contact",
  "/case-studies",
];

function generateKeywordRow(
  keyword: string,
  isBrand: boolean
): KeywordRow {
  const landingPage = isBrand
    ? landingPages[0]
    : landingPages[randomBetween(rand, 1, landingPages.length - 1)];

  const baseImpressions = isBrand
    ? randomBetween(rand, 5000, 50000)
    : randomBetween(rand, 100, 10000);

  const baseCtr = isBrand
    ? randomFloat(rand, 0.15, 0.45)
    : randomFloat(rand, 0.01, 0.15);

  const basePosition = isBrand
    ? randomFloat(rand, 1.0, 3.5, 1)
    : randomFloat(rand, 3.0, 30.0, 1);

  const clicks = Math.round(baseImpressions * baseCtr);

  return {
    keyword,
    landingPage,
    impressions: baseImpressions,
    clicks,
    ctr: baseCtr,
    avgPosition: basePosition,
    category: isBrand ? "brand" : "long-tail",
    device: "desktop",
    country: "CN",
  };
}

export function generateStubKeywords(): KeywordRow[] {
  const keywords: KeywordRow[] = [];

  brandKeywords.forEach((kw) => {
    keywords.push(generateKeywordRow(kw, true));
  });

  longTailKeywords.forEach((kw) => {
    keywords.push(generateKeywordRow(kw, false));
  });

  return keywords;
}

export function generateKeywordTimeSeries(days: number = 30): TimeSeriesPoint[] {
  const dates = generateDateList(days);
  const impressions = generateTrendValues(rand, days, 85000, 8000, 200);
  const clicks = generateTrendValues(rand, days, 6500, 800, 30);

  return dates.map((date, i) => ({
    date,
    impressions: impressions[i],
    clicks: clicks[i],
    ctr: impressions[i] > 0 ? clicks[i] / impressions[i] : 0,
  }));
}

export const stubBrandKeywords = brandKeywords;
