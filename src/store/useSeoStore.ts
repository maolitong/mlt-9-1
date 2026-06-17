// Zustand Store - SEO 数据状态管理

import { create } from "zustand";
import type {
  SEODataset,
  DateRange,
  DataSource,
  AlertThreshold,
} from "@/types";
import { loadStubDataset } from "@/data/loaders/stubLoader";
import { loadCSVDataset } from "@/data/loaders/csvLoader";
import { computeDatasetMetrics, getSummaryMetrics } from "@/metrics";
import { runAllAlerts, defaultThresholds } from "@/modules/alerting/rules";
import { analyzeOpportunities } from "@/modules/contentOpportunity";
import { analyzeHealth } from "@/modules/technicalHealth";
import { analyzeAlerts } from "@/modules/alerting";

interface SeoState {
  dataset: SEODataset | null;
  dataSource: DataSource;
  isLoading: boolean;
  error: string | null;

  dateRange: DateRange;
  selectedKeywords: string[];
  selectedChannel: string | null;

  alertThresholds: AlertThreshold[];
  cachedAnalysis: Record<string, any>;

  loadStubData: () => Promise<void>;
  loadCsvData: (files: File[]) => Promise<void>;
  setDateRange: (start: string, end: string) => void;
  toggleKeyword: (keyword: string) => void;
  setSelectedKeywords: (keywords: string[]) => void;
  updateAlertThreshold: (type: string, value: number) => void;
  clearData: () => void;
}

export const useSeoStore = create<SeoState>((set, get) => ({
  dataset: null,
  dataSource: "stub",
  isLoading: false,
  error: null,

  dateRange: {
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    end: new Date().toISOString().split("T")[0],
  },
  selectedKeywords: [],
  selectedChannel: null,

  alertThresholds: defaultThresholds,

  cachedAnalysis: {},

  loadStubData: async () => {
    set({ isLoading: true, error: null });
    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      const rawDataset = loadStubDataset(30);
      const dataset = computeDatasetMetrics(rawDataset);

      const alerts = runAllAlerts(dataset, get().alertThresholds);
      const datasetWithAlerts = { ...dataset, alerts };

      const opportunities = analyzeOpportunities(dataset);
      const datasetWithOpportunities = {
        ...datasetWithAlerts,
        opportunities: opportunities.allOpportunities,
      };

      set({
        dataset: datasetWithOpportunities,
        dataSource: "stub",
        isLoading: false,
        dateRange: dataset.dateRange,
      });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "加载数据失败",
        isLoading: false,
      });
    }
  },

  loadCsvData: async (files: File[]) => {
    set({ isLoading: true, error: null });
    try {
      const dataset = await loadCSVDataset(files);
      const computed = computeDatasetMetrics(dataset);
      set({
        dataset: computed,
        dataSource: "csv",
        isLoading: false,
      });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "解析 CSV 失败",
        isLoading: false,
      });
    }
  },

  setDateRange: (start, end) => {
    set({ dateRange: { start, end } });
  },

  toggleKeyword: (keyword) => {
    const { selectedKeywords } = get();
    const newSelected = selectedKeywords.includes(keyword)
      ? selectedKeywords.filter((k) => k !== keyword)
      : [...selectedKeywords, keyword];
    set({ selectedKeywords: newSelected });
  },

  setSelectedKeywords: (keywords) => {
    set({ selectedKeywords: keywords });
  },

  updateAlertThreshold: (type, value) => {
    const { alertThresholds } = get();
    const newThresholds = alertThresholds.map((th) =>
      th.type === type ? { ...th, currentValue: value } : th
    );
    set({ alertThresholds: newThresholds });

    const { dataset } = get();
    if (dataset) {
      const newAlerts = runAllAlerts(dataset, newThresholds);
      set({
        dataset: { ...dataset, alerts: newAlerts },
      });
    }
  },

  clearData: () => {
    set({ dataset: null, error: null });
  },
}));

export default useSeoStore;
