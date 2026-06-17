// 数据清洗 - 流量数据

import type { TrafficChannelData, LandingPagePerf, TrafficChannel } from "@/types";

export interface RawTrafficRow {
  channel?: string;
  sessions?: number | string;
  users?: number | string;
  pageviews?: number | string;
  bounceRate?: number | string;
  avgDuration?: number | string;
  [key: string]: any;
}

export interface RawLandingPageRow {
  page?: string;
  landingPage?: string;
  pageviews?: number | string;
  uniquePageviews?: number | string;
  entrances?: number | string;
  bounceRate?: number | string;
  avgDuration?: number | string;
  exitRate?: number | string;
  [key: string]: any;
}

function parseNumber(val: number | string | undefined): number {
  if (val === undefined || val === null) return 0;
  if (typeof val === "number") return val;
  const cleaned = String(val).replace(/[^0-9.-]/g, "");
  return parseFloat(cleaned) || 0;
}

function parsePercent(val: number | string | undefined): number {
  if (val === undefined || val === null) return 0;
  if (typeof val === "number") return val;
  const cleaned = String(val).replace(/[^0-9.-]/g, "");
  const num = parseFloat(cleaned) || 0;
  return num > 1 ? num / 100 : num;
}

function parseDuration(val: number | string | undefined): number {
  if (val === undefined || val === null) return 0;
  if (typeof val === "number") return val;

  const str = String(val).trim();
  if (str.includes(":")) {
    const parts = str.split(":").map(Number);
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3)
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }

  return parseNumber(val);
}

function normalizeChannel(channel: string): TrafficChannel {
  const lower = channel.toLowerCase().trim();
  const map: Record<string, TrafficChannel> = {
    "organic search": "organic",
    organic: "organic",
    "自然搜索": "organic",
    direct: "direct",
    "(direct)": "direct",
    "直接访问": "direct",
    referral: "referral",
    "引荐": "referral",
    social: "social",
    "social media": "social",
    "社交媒体": "social",
    paid: "paid",
    "paid search": "paid",
    cpc: "paid",
    "付费广告": "paid",
    email: "email",
    "邮件营销": "email",
  };
  return map[lower] || "other";
}

export function cleanTrafficChannelData(
  rawData: RawTrafficRow[]
): TrafficChannelData[] {
  const cleaned: TrafficChannelData[] = [];

  for (const raw of rawData) {
    const channel = normalizeChannel(raw.channel || "");
    const sessions = parseNumber(raw.sessions);
    const users = parseNumber(raw.users);
    const pageviews = parseNumber(raw.pageviews);
    const bounceRate = parsePercent(raw.bounceRate);
    const avgDuration = parseDuration(raw.avgDuration);

    if (sessions <= 0) continue;

    cleaned.push({
      channel,
      sessions: Math.round(sessions),
      users: Math.round(users),
      pageviews: Math.round(pageviews),
      bounceRate,
      avgDuration,
    });
  }

  return cleaned.sort((a, b) => b.sessions - a.sessions);
}

export function cleanLandingPageData(
  rawData: RawLandingPageRow[]
): LandingPagePerf[] {
  const cleaned: LandingPagePerf[] = [];
  const seen = new Set<string>();

  for (const raw of rawData) {
    const page = (raw.page || raw.landingPage || "/").trim();
    const pageviews = parseNumber(raw.pageviews);
    const uniquePageviews = parseNumber(raw.uniquePageviews);
    const entrances = parseNumber(raw.entrances);
    const bounceRate = parsePercent(raw.bounceRate);
    const avgDuration = parseDuration(raw.avgDuration);
    const exitRate = parsePercent(raw.exitRate);

    if (!page || pageviews <= 0) continue;
    if (seen.has(page.toLowerCase())) continue;
    seen.add(page.toLowerCase());

    cleaned.push({
      page,
      pageviews: Math.round(pageviews),
      uniquePageviews: Math.round(uniquePageviews || pageviews * 0.8),
      entrances: Math.round(entrances || pageviews * 0.5),
      bounceRate,
      avgDuration,
      exitRate,
    });
  }

  return cleaned.sort((a, b) => b.pageviews - a.pageviews);
}
