// 核心类型定义 - 中间表示 (Intermediate Representation)

// ========== 基础类型 ==========

export type DateRange = {
  start: string;
  end: string;
};

export type DataSource = "stub" | "csv";

export type KeywordCategory = "brand" | "long-tail" | "other";

export type DeviceType = "desktop" | "mobile" | "tablet";

export type TrafficChannel =
  | "organic"
  | "direct"
  | "referral"
  | "social"
  | "paid"
  | "email"
  | "other";

// ========== 时间序列 ==========

export interface TimeSeriesPoint {
  date: string;
  [key: string]: number | string;
}

// ========== 关键词维度 ==========

export interface KeywordRow {
  keyword: string;
  landingPage: string;
  impressions: number;
  clicks: number;
  ctr: number;
  avgPosition: number;
  device?: DeviceType;
  country?: string;
  category?: KeywordCategory;
  queryCount?: number;
}

// ========== 排名历史 ==========

export interface RankingHistory {
  keyword: string;
  dates: string[];
  positions: number[];
}

export interface RankChangeItem {
  keyword: string;
  prevPosition: number;
  currPosition: number;
  change: number;
  direction: "up" | "down" | "stable";
  enteredTop10: boolean;
  droppedOutOfTop10: boolean;
}

// ========== 流量渠道 ==========

export interface TrafficChannelData {
  channel: TrafficChannel;
  sessions: number;
  users: number;
  pageviews: number;
  bounceRate: number;
  avgDuration: number;
  newUsers?: number;
}

// ========== 落地页表现 ==========

export interface LandingPagePerf {
  page: string;
  pageviews: number;
  uniquePageviews: number;
  entrances: number;
  bounceRate: number;
  avgDuration: number;
  exitRate: number;
  conversions?: number;
}

// ========== 技术健康 ==========

export interface HealthDataPoint {
  date: string;
  crawlErrors: number;
  indexedPages: number;
  submittedPages: number;
  validPages?: number;
  excludedPages?: number;
  errorTypes?: Record<string, number>;
}

export type ErrorSeverity = "critical" | "warning" | "info";

export interface CrawlErrorItem {
  type: string;
  count: number;
  severity: ErrorSeverity;
  trend: number;
  exampleUrls?: string[];
}

// ========== 竞品数据 ==========

export interface CompetitorRank {
  keyword: string;
  domain: string;
  position: number;
  previousPosition: number;
}

// ========== 预警 ==========

export type AlertSeverity = "critical" | "warning" | "info";

export type AlertType =
  | "rank_drop"
  | "traffic_drop"
  | "ctr_drop"
  | "impression_drop"
  | "crawl_error_spike"
  | "indexing_drop"
  | "opportunity_detected";

export interface Alert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  description: string;
  value: number;
  threshold: number;
  changePercent: number;
  date: string;
  relatedKeywords?: string[];
  relatedPages?: string[];
  resolved: boolean;
}

export interface AlertThreshold {
  type: AlertType;
  name: string;
  defaultValue: number;
  currentValue: number;
  severity: AlertSeverity;
  unit: string;
}

// ========== 机会 ==========

export type OpportunityType =
  | "high_imp_low_click"
  | "push_rank_11_20"
  | "long_tail_gap"
  | "low_ctr_high_pos";

export interface OpportunityItem {
  id: string;
  type: OpportunityType;
  title: string;
  description: string;
  keyword: string;
  landingPage: string;
  currentImpressions: number;
  currentClicks: number;
  currentCtr: number;
  currentPosition: number;
  estimatedGain: {
    clicks: number;
    impressions: number;
  };
  difficulty: "easy" | "medium" | "hard";
  priority: number;
}

// ========== 报告 ==========

export type ReportFormat = "pdf" | "csv";

export type ReportModule =
  | "overview"
  | "keywords"
  | "rankings"
  | "traffic"
  | "opportunities"
  | "health"
  | "alerts";

export interface ReportConfig {
  title: string;
  dateRange: DateRange;
  modules: ReportModule[];
  format: ReportFormat;
  includeCharts: boolean;
  includeRawData: boolean;
}

// ========== 统一中间表示 SEODataset ==========

export interface SEODataset {
  dateRange: DateRange;

  keywords: KeywordRow[];
  keywordTimeSeries: TimeSeriesPoint[];

  rankingHistory: RankingHistory[];
  rankChanges?: RankChangeItem[];

  trafficChannels: TrafficChannelData[];
  trafficTimeSeries: TimeSeriesPoint[];
  landingPages: LandingPagePerf[];

  healthHistory: HealthDataPoint[];
  crawlErrors?: CrawlErrorItem[];

  competitors?: CompetitorRank[];

  alerts?: Alert[];
  opportunities?: OpportunityItem[];

  metadata: {
    totalKeywords: number;
    totalPages: number;
    dataSource: DataSource;
    lastUpdated: string;
    brandKeywords?: string[];
  };
}

// ========== 聚合指标 ==========

export interface SummaryMetrics {
  totalImpressions: number;
  totalClicks: number;
  avgCtr: number;
  avgPosition: number;
  totalSessions: number;
  totalUsers: number;
  bounceRate: number;
  avgDuration: number;
  indexedPages: number;
  crawlErrors: number;

  impressionsChange: number;
  clicksChange: number;
  ctrChange: number;
  positionChange: number;
}

// ========== 排序/过滤参数 ==========

export interface SortConfig {
  field: string;
  direction: "asc" | "desc";
}

export interface FilterConfig {
  search?: string;
  categories?: KeywordCategory[];
  channels?: TrafficChannel[];
  minImpressions?: number;
  maxPosition?: number;
}
