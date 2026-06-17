// 数据清洗 - 健康度数据

import type { HealthDataPoint, CrawlErrorItem, ErrorSeverity } from "@/types";

export interface RawHealthRow {
  date?: string;
  crawlErrors?: number | string;
  indexedPages?: number | string;
  submittedPages?: number | string;
  validPages?: number | string;
  excludedPages?: number | string;
  [key: string]: any;
}

function parseNumber(val: number | string | undefined): number {
  if (val === undefined || val === null) return 0;
  if (typeof val === "number") return val;
  const cleaned = String(val).replace(/[^0-9.-]/g, "");
  return parseFloat(cleaned) || 0;
}

const errorSeverityMap: Record<string, ErrorSeverity> = {
  server_error: "critical",
  "5xx": "critical",
  crawl_anomaly: "critical",
  not_found: "warning",
  "404": "warning",
  redirect_error: "warning",
  soft_404: "warning",
  invalid_url: "warning",
  blocked_by_robots: "info",
  duplicate_content: "info",
  "duplicate title": "info",
  "duplicate description": "info",
};

export function cleanHealthData(
  rawData: RawHealthRow[]
): HealthDataPoint[] {
  const cleaned: HealthDataPoint[] = [];

  for (const raw of rawData) {
    const date = (raw.date || "").trim();
    if (!date) continue;

    const errorTypes: Record<string, number> = {};
    Object.keys(raw).forEach((key) => {
      if (
        key !== "date" &&
        key !== "crawlErrors" &&
        key !== "indexedPages" &&
        key !== "submittedPages" &&
        key !== "validPages" &&
        key !== "excludedPages"
      ) {
        const val = parseNumber(raw[key]);
        if (val > 0) {
          errorTypes[key] = val;
        }
      }
    });

    cleaned.push({
      date,
      crawlErrors: parseNumber(raw.crawlErrors),
      indexedPages: parseNumber(raw.indexedPages),
      submittedPages: parseNumber(raw.submittedPages),
      validPages: parseNumber(raw.validPages),
      excludedPages: parseNumber(raw.excludedPages),
      errorTypes: Object.keys(errorTypes).length > 0 ? errorTypes : undefined,
    });
  }

  return cleaned.sort((a, b) => a.date.localeCompare(b.date));
}

export function extractCrawlErrorItems(
  healthHistory: HealthDataPoint[]
): CrawlErrorItem[] {
  if (healthHistory.length === 0) return [];

  const latest = healthHistory[healthHistory.length - 1];
  const previous =
    healthHistory.length > 1 ? healthHistory[healthHistory.length - 2] : null;

  const errorTypes = latest.errorTypes || {};
  const prevErrorTypes = previous?.errorTypes || {};

  return Object.entries(errorTypes).map(([type, count]) => {
    const prevCount = prevErrorTypes[type] || 0;
    const trend = prevCount > 0 ? (count - prevCount) / prevCount : 0;

    return {
      type,
      count,
      severity: errorSeverityMap[type] || "info",
      trend,
    };
  });
}
