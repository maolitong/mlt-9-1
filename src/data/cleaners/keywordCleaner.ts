// 数据清洗与标准化 - 关键词数据

import type { KeywordRow } from "@/types";

export interface RawKeywordRow {
  keyword?: string;
  query?: string;
  landingPage?: string;
  page?: string;
  impressions?: number | string;
  clicks?: number | string;
  ctr?: number | string;
  position?: number | string;
  avgPosition?: number | string;
  device?: string;
  country?: string;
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

function categorizeKeyword(
  keyword: string,
  brandKeywords: string[] = []
): "brand" | "long-tail" | "other" {
  const kwLower = keyword.toLowerCase();

  const isBrand = brandKeywords.some(
    (brand) => kwLower.includes(brand.toLowerCase())
  );
  if (isBrand) return "brand";

  const wordCount = keyword.split(/\s+/).length;
  if (wordCount >= 3) return "long-tail";

  return "other";
}

export function cleanKeywordData(
  rawData: RawKeywordRow[],
  brandKeywords: string[] = []
): KeywordRow[] {
  const cleaned: KeywordRow[] = [];
  const seen = new Set<string>();

  for (const raw of rawData) {
    const keyword = (raw.keyword || raw.query || "").trim();
    const landingPage = (raw.landingPage || raw.page || "/").trim();
    const impressions = parseNumber(raw.impressions);
    const clicks = parseNumber(raw.clicks);
    const ctr = parsePercent(raw.ctr);
    const avgPosition = parseNumber(raw.position || raw.avgPosition);

    if (!keyword || impressions <= 0) continue;

    const key = `${keyword.toLowerCase()}-${landingPage.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const category = categorizeKeyword(keyword, brandKeywords);

    cleaned.push({
      keyword,
      landingPage,
      impressions: Math.round(impressions),
      clicks: Math.round(clicks),
      ctr: ctr > 0 ? ctr : (impressions > 0 ? clicks / impressions : 0),
      avgPosition: avgPosition > 0 ? avgPosition : 99,
      device: raw.device as any,
      country: raw.country,
      category,
    });
  }

  return cleaned.sort((a, b) => b.impressions - a.impressions);
}

export function validateKeywordData(data: KeywordRow[]): {
  valid: boolean;
  issues: string[];
  count: number;
} {
  const issues: string[] = [];

  if (data.length === 0) {
    issues.push("数据为空");
  }

  const zeroImpressions = data.filter((d) => d.impressions <= 0).length;
  if (zeroImpressions > 0) {
    issues.push(`${zeroImpressions} 条数据展示量为 0`);
  }

  const invalidCtr = data.filter((d) => d.ctr > 1 || d.ctr < 0).length;
  if (invalidCtr > 0) {
    issues.push(`${invalidCtr} 条数据 CTR 异常`);
  }

  return {
    valid: issues.length === 0,
    issues,
    count: data.length,
  };
}
