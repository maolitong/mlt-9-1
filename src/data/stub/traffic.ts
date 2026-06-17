// 流量 Stub 数据

import type {
  TrafficChannelData,
  TrafficChannel,
  LandingPagePerf,
  TimeSeriesPoint,
} from "@/types";
import {
  seededRandom,
  randomBetween,
  randomFloat,
  generateDateList,
  generateTrendValues,
} from "./helpers";

const rand = seededRandom(456);

const channels: TrafficChannel[] = [
  "organic",
  "direct",
  "referral",
  "social",
  "paid",
  "email",
];

const channelNames: Record<TrafficChannel, string> = {
  organic: "自然搜索",
  direct: "直接访问",
  referral: "引荐流量",
  social: "社交媒体",
  paid: "付费广告",
  email: "邮件营销",
  other: "其他",
};

const landingPageList = [
  { page: "/", views: 15000, bounceRate: 0.45, duration: 120 },
  { page: "/products/seo-analyzer", views: 8500, bounceRate: 0.35, duration: 180 },
  { page: "/products/ranking-tracker", views: 6200, bounceRate: 0.38, duration: 160 },
  { page: "/products/traffic-analytics", views: 5800, bounceRate: 0.4, duration: 150 },
  { page: "/products/content-optimizer", views: 4200, bounceRate: 0.42, duration: 140 },
  { page: "/pricing", views: 7200, bounceRate: 0.55, duration: 90 },
  { page: "/blog", views: 12000, bounceRate: 0.6, duration: 200 },
  { page: "/blog/seo-guide", views: 5500, bounceRate: 0.5, duration: 240 },
  { page: "/blog/traffic-strategy", views: 4800, bounceRate: 0.48, duration: 220 },
  { page: "/blog/keyword-research", views: 4200, bounceRate: 0.52, duration: 210 },
  { page: "/blog/technical-seo", views: 3600, bounceRate: 0.55, duration: 190 },
  { page: "/docs", views: 3200, bounceRate: 0.3, duration: 300 },
  { page: "/about", views: 2800, bounceRate: 0.65, duration: 80 },
  { page: "/case-studies", views: 1900, bounceRate: 0.4, duration: 250 },
  { page: "/contact", views: 1500, bounceRate: 0.7, duration: 60 },
];

export function generateStubTrafficChannels(): TrafficChannelData[] {
  return channels.map((channel) => {
    const baseSessions =
      channel === "organic"
        ? 35000
        : channel === "direct"
        ? 22000
        : channel === "referral"
        ? 12000
        : channel === "social"
        ? 8500
        : channel === "paid"
        ? 6000
        : 3500;

    const sessions = baseSessions + randomBetween(rand, -2000, 2000);
    const users = Math.round(sessions * randomFloat(rand, 0.7, 0.85));
    const pageviews = Math.round(sessions * randomFloat(rand, 2.2, 3.5));
    const bounceRate = randomFloat(rand, 0.3, 0.65);
    const avgDuration = randomFloat(rand, 60, 240);

    return {
      channel,
      sessions,
      users,
      pageviews,
      bounceRate,
      avgDuration,
      newUsers: Math.round(users * randomFloat(rand, 0.5, 0.8)),
    };
  });
}

export function generateTrafficTimeSeries(days: number = 30): TimeSeriesPoint[] {
  const dates = generateDateList(days);
  const result: TimeSeriesPoint[] = [];

  for (let i = 0; i < days; i++) {
    const base = 2800 + Math.sin(i / 7) * 500;
    const organic = Math.round(base * 1.2 + randomBetween(rand, -200, 200));
    const direct = Math.round(base * 0.8 + randomBetween(rand, -150, 150));
    const referral = Math.round(base * 0.4 + randomBetween(rand, -80, 80));
    const social = Math.round(base * 0.3 + randomBetween(rand, -60, 60));
    const paid = Math.round(base * 0.2 + randomBetween(rand, -40, 40));
    const email = Math.round(base * 0.12 + randomBetween(rand, -20, 20));

    result.push({
      date: dates[i],
      organic,
      direct,
      referral,
      social,
      paid,
      email,
      total: organic + direct + referral + social + paid + email,
    });
  }

  return result;
}

export function generateStubLandingPages(): LandingPagePerf[] {
  return landingPageList.map((item) => {
    const pageviews = item.views + randomBetween(rand, -1000, 1000);
    const uniquePageviews = Math.round(pageviews * randomFloat(rand, 0.75, 0.9));
    const entrances = Math.round(pageviews * randomFloat(rand, 0.4, 0.7));
    const exitRate = randomFloat(rand, 0.2, 0.5);

    return {
      page: item.page,
      pageviews,
      uniquePageviews,
      entrances,
      bounceRate: item.bounceRate + randomFloat(rand, -0.05, 0.05),
      avgDuration: item.duration + randomBetween(rand, -20, 20),
      exitRate,
      conversions: Math.round(pageviews * randomFloat(rand, 0.02, 0.08)),
    };
  });
}

export { channelNames };
