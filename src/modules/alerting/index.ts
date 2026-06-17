// 预警模块 - 入口

import type { SEODataset, Alert, AlertThreshold } from "@/types";
import { defaultThresholds, runAllAlerts } from "./rules";

export * from "./rules";

export interface AlertingResult {
  alerts: Alert[];
  criticalCount: number;
  warningCount: number;
  infoCount: number;
  thresholds: AlertThreshold[];
}

export function analyzeAlerts(
  dataset: SEODataset,
  customThresholds?: AlertThreshold[]
): AlertingResult {
  const thresholds = customThresholds || defaultThresholds;
  const alerts = runAllAlerts(dataset, thresholds);

  return {
    alerts,
    criticalCount: alerts.filter((a) => a.severity === "critical").length,
    warningCount: alerts.filter((a) => a.severity === "warning").length,
    infoCount: alerts.filter((a) => a.severity === "info").length,
    thresholds,
  };
}

export function updateThreshold(
  thresholds: AlertThreshold[],
  type: string,
  newValue: number
): AlertThreshold[] {
  return thresholds.map((th) =>
    th.type === type ? { ...th, currentValue: newValue } : th
  );
}
