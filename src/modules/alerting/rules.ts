// 预警模块 - 规则与阈值

import type {
  Alert,
  AlertType,
  AlertSeverity,
  AlertThreshold,
  SEODataset,
  RankChangeItem,
} from "@/types";

export const defaultThresholds: AlertThreshold[] = [
  {
    type: "rank_drop",
    name: "排名大跌",
    defaultValue: 5,
    currentValue: 5,
    severity: "warning",
    unit: "名次",
  },
  {
    type: "traffic_drop",
    name: "流量下跌",
    defaultValue: 20,
    currentValue: 20,
    severity: "critical",
    unit: "%",
  },
  {
    type: "ctr_drop",
    name: "CTR 下降",
    defaultValue: 15,
    currentValue: 15,
    severity: "warning",
    unit: "%",
  },
  {
    type: "impression_drop",
    name: "展示量下降",
    defaultValue: 25,
    currentValue: 25,
    severity: "warning",
    unit: "%",
  },
  {
    type: "crawl_error_spike",
    name: "抓取错误激增",
    defaultValue: 30,
    currentValue: 30,
    severity: "critical",
    unit: "%",
  },
  {
    type: "indexing_drop",
    name: "收录量下降",
    defaultValue: 5,
    currentValue: 5,
    severity: "critical",
    unit: "%",
  },
];

export interface AlertRule {
  type: AlertType;
  check: (dataset: SEODataset, threshold: number) => Alert[];
}

function createAlert(
  type: AlertType,
  severity: AlertSeverity,
  title: string,
  description: string,
  value: number,
  threshold: number,
  changePercent: number,
  date: string,
  relatedKeywords?: string[],
  relatedPages?: string[]
): Alert {
  return {
    id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    severity,
    title,
    description,
    value,
    threshold,
    changePercent,
    date,
    relatedKeywords,
    relatedPages,
    resolved: false,
  };
}

export const alertRules: AlertRule[] = [
  {
    type: "rank_drop",
    check: (dataset, threshold) => {
      const alerts: Alert[] = [];
      const rankChanges = dataset.rankChanges || [];

      rankChanges.forEach((change) => {
        if (change.direction === "down" && Math.abs(change.change) >= threshold) {
          alerts.push(
            createAlert(
              "rank_drop",
              "warning",
              `「${change.keyword}」排名大跌`,
              `该关键词排名从第 ${change.prevPosition.toFixed(1)} 位跌至第 ${change.currPosition.toFixed(1)} 位，下跌了 ${Math.abs(change.change).toFixed(1)} 个名次`,
              Math.abs(change.change),
              threshold,
              -Math.abs(change.change) / Math.max(1, change.prevPosition),
              dataset.dateRange.end,
              [change.keyword]
            )
          );
        }
      });

      return alerts;
    },
  },
  {
    type: "traffic_drop",
    check: (dataset, threshold) => {
      const alerts: Alert[] = [];
      const ts = dataset.trafficTimeSeries;

      if (ts.length >= 14) {
        const last7 = ts.slice(-7);
        const prev7 = ts.slice(-14, -7);

        const lastTotal = last7.reduce(
          (sum, p) => sum + (p.total as number),
          0
        );
        const prevTotal = prev7.reduce(
          (sum, p) => sum + (p.total as number),
          0
        );

        const changePercent = prevTotal > 0
          ? (lastTotal - prevTotal) / prevTotal
          : 0;

        if (changePercent < -threshold / 100) {
          alerts.push(
            createAlert(
              "traffic_drop",
              "critical",
              "整体流量显著下跌",
              `近 7 天流量较前 7 天下降了 ${Math.abs(changePercent * 100).toFixed(1)}%`,
              lastTotal,
              threshold,
              changePercent,
              dataset.dateRange.end
            )
          );
        }
      }

      return alerts;
    },
  },
  {
    type: "impression_drop",
    check: (dataset, threshold) => {
      const alerts: Alert[] = [];
      const ts = dataset.keywordTimeSeries;

      if (ts.length >= 14) {
        const last7 = ts.slice(-7);
        const prev7 = ts.slice(-14, -7);

        const lastImp = last7.reduce(
          (sum, p) => sum + (p.impressions as number),
          0
        );
        const prevImp = prev7.reduce(
          (sum, p) => sum + (p.impressions as number),
          0
        );

        const changePercent = prevImp > 0
          ? (lastImp - prevImp) / prevImp
          : 0;

        if (changePercent < -threshold / 100) {
          alerts.push(
            createAlert(
              "impression_drop",
              "warning",
              "搜索展示量明显下降",
              `近 7 天展示量较前 7 天下降了 ${Math.abs(changePercent * 100).toFixed(1)}%`,
              lastImp,
              threshold,
              changePercent,
              dataset.dateRange.end
            )
          );
        }
      }

      return alerts;
    },
  },
  {
    type: "crawl_error_spike",
    check: (dataset, threshold) => {
      const alerts: Alert[] = [];
      const history = dataset.healthHistory;

      if (history.length >= 7) {
        const latest = history[history.length - 1];
        const prevWeek = history[history.length - 8] || history[0];

        const changePercent = prevWeek.crawlErrors > 0
          ? (latest.crawlErrors - prevWeek.crawlErrors) / prevWeek.crawlErrors
          : 0;

        if (changePercent > threshold / 100) {
          alerts.push(
            createAlert(
              "crawl_error_spike",
              "critical",
              "抓取错误数量激增",
              `抓取错误数量从 ${prevWeek.crawlErrors} 增加到 ${latest.crawlErrors}，增长了 ${(changePercent * 100).toFixed(1)}%`,
              latest.crawlErrors,
              threshold,
              changePercent,
              latest.date
            )
          );
        }
      }

      return alerts;
    },
  },
  {
    type: "indexing_drop",
    check: (dataset, threshold) => {
      const alerts: Alert[] = [];
      const history = dataset.healthHistory;

      if (history.length >= 7) {
        const latest = history[history.length - 1];
        const prevWeek = history[history.length - 8] || history[0];

        const changePercent = prevWeek.indexedPages > 0
          ? (latest.indexedPages - prevWeek.indexedPages) / prevWeek.indexedPages
          : 0;

        if (changePercent < -threshold / 100) {
          alerts.push(
            createAlert(
              "indexing_drop",
              "critical",
              "收录页面数量下降",
              `收录页面数量从 ${prevWeek.indexedPages} 减少到 ${latest.indexedPages}，下降了 ${Math.abs(changePercent * 100).toFixed(1)}%`,
              latest.indexedPages,
              threshold,
              changePercent,
              latest.date
            )
          );
        }
      }

      return alerts;
    },
  },
];

export function runAllAlerts(
  dataset: SEODataset,
  thresholds: AlertThreshold[] = defaultThresholds
): Alert[] {
  const allAlerts: Alert[] = [];

  thresholds.forEach((th) => {
    const rule = alertRules.find((r) => r.type === th.type);
    if (rule) {
      const alerts = rule.check(dataset, th.currentValue);
      allAlerts.push(...alerts);
    }
  });

  return allAlerts.sort((a, b) => {
    const severityOrder = { critical: 0, warning: 1, info: 2 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });
}
