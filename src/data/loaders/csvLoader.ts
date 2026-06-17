// CSV 数据加载器

import Papa from "papaparse";
import type { SEODataset } from "@/types";

export type CSVDataType =
  | "gsc-keywords"
  | "gsc-ranking"
  | "ga-traffic"
  | "ga-landing-pages"
  | "gsc-health";

export interface CSVFieldMap {
  keyword?: string;
  landingPage?: string;
  impressions?: string;
  clicks?: string;
  ctr?: string;
  position?: string;
  date?: string;
  page?: string;
  sessions?: string;
  users?: string;
  pageviews?: string;
  bounceRate?: string;
  avgDuration?: string;
  channel?: string;
  errors?: string;
  indexed?: string;
  submitted?: string;
}

export interface CSVImportConfig {
  type: CSVDataType;
  fieldMap: CSVFieldMap;
  delimiter?: string;
  hasHeader?: boolean;
}

export async function parseCSVFile(
  file: File,
  config?: Partial<CSVImportConfig>
): Promise<any[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: config?.hasHeader ?? true,
      delimiter: config?.delimiter ?? ",",
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => {
        resolve(results.data as any[]);
      },
      error: (error) => {
        reject(error);
      },
    });
  });
}

export function detectCSVType(headers: string[]): CSVDataType {
  const headerStr = headers.join(" ").toLowerCase();

  if (
    headerStr.includes("query") ||
    (headerStr.includes("keyword") && headerStr.includes("impression"))
  ) {
    return "gsc-keywords";
  }
  if (headerStr.includes("position") && headerStr.includes("date")) {
    return "gsc-ranking";
  }
  if (headerStr.includes("channel") || headerStr.includes("default channel grouping")) {
    return "ga-traffic";
  }
  if (headerStr.includes("landing page") || headerStr.includes("page")) {
    return "ga-landing-pages";
  }
  if (headerStr.includes("error") || headerStr.includes("indexed")) {
    return "gsc-health";
  }

  return "gsc-keywords";
}

export function autoMapFields(
  headers: string[],
  type: CSVDataType
): CSVFieldMap {
  const map: CSVFieldMap = {};
  const lowerHeaders = headers.map((h) => h.toLowerCase());

  const findField = (keywords: string[]): string | undefined => {
    for (const kw of keywords) {
      const idx = lowerHeaders.findIndex((h) => h.includes(kw.toLowerCase()));
      if (idx !== -1) return headers[idx];
    }
    return undefined;
  };

  switch (type) {
    case "gsc-keywords":
      map.keyword = findField(["query", "keyword", "搜索查询"]);
      map.landingPage = findField(["page", "landing page", "页面"]);
      map.impressions = findField(["impressions", "impression", "展示次数"]);
      map.clicks = findField(["clicks", "click", "点击次数"]);
      map.ctr = findField(["ctr", "点击率"]);
      map.position = findField(["position", "排名", "平均排名"]);
      break;

    case "gsc-ranking":
      map.keyword = findField(["query", "keyword"]);
      map.date = findField(["date", "日期"]);
      map.position = findField(["position", "排名"]);
      break;

    case "ga-traffic":
      map.channel = findField([
        "channel",
        "default channel grouping",
        "默认渠道分组",
      ]);
      map.sessions = findField(["sessions", "会话", "会话数"]);
      map.users = findField(["users", "用户", "用户数"]);
      map.pageviews = findField(["pageviews", "page views", "页面浏览"]);
      map.bounceRate = findField(["bounce rate", "跳出率"]);
      map.avgDuration = findField([
        "avg. session duration",
        "average session duration",
        "平均会话时长",
      ]);
      break;

    case "ga-landing-pages":
      map.page = findField(["landing page", "page", "页面", "落地页"]);
      map.pageviews = findField(["pageviews", "页面浏览"]);
      map.sessions = findField(["sessions", "会话"]);
      map.bounceRate = findField(["bounce rate", "跳出率"]);
      map.avgDuration = findField([
        "avg. time on page",
        "平均停留时间",
      ]);
      break;

    case "gsc-health":
      map.date = findField(["date", "日期"]);
      map.errors = findField(["errors", "错误", "错误数"]);
      map.indexed = findField(["indexed", "已收录", "索引页"]);
      map.submitted = findField(["submitted", "已提交"]);
      break;
  }

  return map;
}

export async function loadCSVDataset(
  files: File[],
  configs?: CSVImportConfig[]
): Promise<SEODataset> {
  const today = new Date();
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - 29);

  const formatDate = (d: Date) => d.toISOString().split("T")[0];

  return {
    dateRange: {
      start: formatDate(startDate),
      end: formatDate(today),
    },
    keywords: [],
    keywordTimeSeries: [],
    rankingHistory: [],
    trafficChannels: [],
    trafficTimeSeries: [],
    landingPages: [],
    healthHistory: [],
    metadata: {
      totalKeywords: 0,
      totalPages: 0,
      dataSource: "csv",
      lastUpdated: new Date().toISOString(),
    },
  };
}
