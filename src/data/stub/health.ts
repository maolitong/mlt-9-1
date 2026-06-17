// 技术健康 Stub 数据

import type { HealthDataPoint, CrawlErrorItem } from "@/types";
import {
  seededRandom,
  randomBetween,
  generateDateList,
  generateTrendValues,
} from "./helpers";

const rand = seededRandom(789);

const errorTypes = [
  { type: "server_error", severity: "critical" as const, baseCount: 12 },
  { type: "not_found", severity: "warning" as const, baseCount: 45 },
  { type: "redirect_error", severity: "warning" as const, baseCount: 28 },
  { type: "blocked_by_robots", severity: "info" as const, baseCount: 15 },
  { type: "soft_404", severity: "warning" as const, baseCount: 22 },
  { type: "duplicate_content", severity: "info" as const, baseCount: 35 },
  { type: "invalid_url", severity: "warning" as const, baseCount: 8 },
  { type: "crawl_anomaly", severity: "critical" as const, baseCount: 3 },
];

export function generateStubHealthHistory(days: number = 30): HealthDataPoint[] {
  const dates = generateDateList(days);
  const indexedPages = generateTrendValues(rand, days, 1250, 30, 5);
  const submittedPages = generateTrendValues(rand, days, 1580, 10, 2);
  const validPages = generateTrendValues(rand, days, 1180, 25, 4);
  const excludedPages = generateTrendValues(rand, days, 320, 15, -1);
  const crawlErrors = generateTrendValues(rand, days, 85, 20, -1);

  return dates.map((date, i) => {
    const errorTypesMap: Record<string, number> = {};
    errorTypes.forEach((err) => {
      errorTypesMap[err.type] = Math.max(
        0,
        err.baseCount + randomBetween(rand, -5, 5)
      );
    });

    return {
      date,
      crawlErrors: crawlErrors[i],
      indexedPages: indexedPages[i],
      submittedPages: submittedPages[i],
      validPages: validPages[i],
      excludedPages: excludedPages[i],
      errorTypes: errorTypesMap,
    };
  });
}

export function generateStubCrawlErrors(): CrawlErrorItem[] {
  return errorTypes.map((err) => ({
    type: err.type,
    count: err.baseCount + randomBetween(rand, -3, 5),
    severity: err.severity,
    trend: randomBetween(rand, -20, 20) / 100,
    exampleUrls: [
      `/example-${err.type}-1.html`,
      `/example-${err.type}-2.html`,
      `/example-${err.type}-3.html`,
    ],
  }));
}

export { errorTypes };
