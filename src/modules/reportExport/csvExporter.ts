// CSV 导出器

import type {
  SEODataset,
  KeywordRow,
  LandingPagePerf,
  TrafficChannelData,
} from "@/types";

function toCSV(headers: string[], rows: (string | number)[][]): string {
  const csvRows = [
    headers.join(","),
    ...rows.map((row) =>
      row
        .map((cell) => {
          const str = String(cell);
          if (str.includes(",") || str.includes('"') || str.includes("\n")) {
            return `"${str.replace(/"/g, '""')}"`;
          }
          return str;
        })
        .join(",")
    ),
  ];
  return "\uFEFF" + csvRows.join("\n");
}

function downloadCSV(content: string, filename: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportKeywordsCSV(dataset: SEODataset, filename?: string): void {
  const headers = [
    "关键词",
    "落地页",
    "展示量",
    "点击量",
    "CTR",
    "平均排名",
    "分类",
  ];

  const rows = dataset.keywords.map((kw: KeywordRow) => [
    kw.keyword,
    kw.landingPage,
    kw.impressions,
    kw.clicks,
    (kw.ctr * 100).toFixed(2) + "%",
    kw.avgPosition.toFixed(1),
    kw.category === "brand"
      ? "品牌词"
      : kw.category === "long-tail"
      ? "长尾词"
      : "其他",
  ]);

  const csv = toCSV(headers, rows);
  downloadCSV(csv, filename || "keywords.csv");
}

export function exportTrafficCSV(dataset: SEODataset, filename?: string): void {
  const headers = [
    "渠道",
    "会话数",
    "用户数",
    "页面浏览",
    "跳出率",
    "平均停留时长(秒)",
  ];

  const channelNames: Record<string, string> = {
    organic: "自然搜索",
    direct: "直接访问",
    referral: "引荐流量",
    social: "社交媒体",
    paid: "付费广告",
    email: "邮件营销",
    other: "其他",
  };

  const rows = dataset.trafficChannels.map((ch: TrafficChannelData) => [
    channelNames[ch.channel] || ch.channel,
    ch.sessions,
    ch.users,
    ch.pageviews,
    (ch.bounceRate * 100).toFixed(2) + "%",
    ch.avgDuration.toFixed(1),
  ]);

  const csv = toCSV(headers, rows);
  downloadCSV(csv, filename || "traffic_channels.csv");
}

export function exportLandingPagesCSV(
  dataset: SEODataset,
  filename?: string
): void {
  const headers = [
    "页面",
    "页面浏览量",
    "唯一浏览量",
    "入口数",
    "跳出率",
    "平均停留时长(秒)",
    "退出率",
  ];

  const rows = dataset.landingPages.map((page: LandingPagePerf) => [
    page.page,
    page.pageviews,
    page.uniquePageviews,
    page.entrances,
    (page.bounceRate * 100).toFixed(2) + "%",
    page.avgDuration.toFixed(1),
    (page.exitRate * 100).toFixed(2) + "%",
  ]);

  const csv = toCSV(headers, rows);
  downloadCSV(csv, filename || "landing_pages.csv");
}

export function exportHealthCSV(dataset: SEODataset, filename?: string): void {
  const headers = [
    "日期",
    "抓取错误数",
    "已收录页面",
    "已提交页面",
    "有效页面",
    "排除页面",
  ];

  const rows = dataset.healthHistory.map((h) => [
    h.date,
    h.crawlErrors,
    h.indexedPages || 0,
    h.submittedPages || 0,
    h.validPages || 0,
    h.excludedPages || 0,
  ]);

  const csv = toCSV(headers, rows);
  downloadCSV(csv, filename || "health_data.csv");
}

export function exportFullReportCSV(dataset: SEODataset, filename?: string): void {
  let allContent = "";

  allContent += "=== 关键词数据 ===\n";
  allContent += ["关键词", "展示量", "点击量", "CTR", "平均排名"].join(",") + "\n";
  dataset.keywords.slice(0, 100).forEach((kw) => {
    allContent +=
      [kw.keyword, kw.impressions, kw.clicks, kw.ctr.toFixed(4), kw.avgPosition.toFixed(1)]
        .join(",") + "\n";
  });

  allContent += "\n=== 流量渠道 ===\n";
  allContent += ["渠道", "会话数", "用户数", "跳出率"].join(",") + "\n";
  dataset.trafficChannels.forEach((ch) => {
    allContent += [ch.channel, ch.sessions, ch.users, ch.bounceRate.toFixed(4)].join(",") + "\n";
  });

  allContent += "\n=== 技术健康 ===\n";
  allContent += ["日期", "收录数", "错误数"].join(",") + "\n";
  dataset.healthHistory.forEach((h) => {
    allContent += [h.date, h.indexedPages, h.crawlErrors].join(",") + "\n";
  });

  downloadCSV(allContent, filename || "seo_full_report.csv");
}
