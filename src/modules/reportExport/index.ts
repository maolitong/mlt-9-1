// 报告导出模块 - 入口

import type { SEODataset, ReportConfig } from "@/types";
import {
  exportKeywordsCSV,
  exportTrafficCSV,
  exportLandingPagesCSV,
  exportHealthCSV,
  exportFullReportCSV,
} from "./csvExporter";
import { downloadPDFReport } from "./pdfGenerator";

export * from "./csvExporter";
export * from "./pdfGenerator";

export interface ExportResult {
  success: boolean;
  filename?: string;
  error?: string;
}

export async function exportReport(
  dataset: SEODataset,
  config: ReportConfig
): Promise<ExportResult> {
  try {
    const baseFilename = `seo_report_${config.dateRange.start}_${config.dateRange.end}`;

    if (config.format === "csv") {
      if (config.modules.length === 1) {
        switch (config.modules[0]) {
          case "keywords":
            exportKeywordsCSV(dataset, `${baseFilename}_keywords.csv`);
            break;
          case "traffic":
            exportTrafficCSV(dataset, `${baseFilename}_traffic.csv`);
            break;
          default:
            exportFullReportCSV(dataset, `${baseFilename}.csv`);
        }
      } else {
        exportFullReportCSV(dataset, `${baseFilename}.csv`);
      }

      return { success: true, filename: `${baseFilename}.csv` };
    }

    if (config.format === "pdf") {
      const success = await downloadPDFReport(
        dataset,
        {
          title: config.title,
          dateRange: config.dateRange,
          includeCharts: config.includeCharts,
          modules: config.modules,
        },
        `${baseFilename}.pdf`
      );

      return {
        success,
        filename: success ? `${baseFilename}.pdf` : undefined,
        error: success ? undefined : "PDF 生成失败",
      };
    }

    return { success: false, error: "不支持的导出格式" };
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "导出失败",
    };
  }
}
