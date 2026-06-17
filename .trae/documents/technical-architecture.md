## 1. 架构设计

应用采用分层模块化架构，前端纯 React + Vite 实现，数据全部在客户端处理，支持 CSV 上传与内置 Stub 数据。

```mermaid
graph TB
    subgraph "视图层 View"
        V1["总览仪表盘"]
        V2["关键词分析页"]
        V3["排名监控页"]
        V4["流量来源页"]
        V5["内容机会页"]
        V6["技术健康页"]
        V7["预警中心页"]
        V8["报告导出页"]
        V9["数据接入页"]
    end

    subgraph "分析模块层 Analysis Modules"
        A1["关键词分析模块"]
        A2["排名监控模块"]
        A3["流量来源模块"]
        A4["内容机会模块"]
        A5["技术健康模块"]
        A6["预警模块"]
    end

    subgraph "指标计算层 Metrics"
        M1["指标计算引擎"]
        M2["中间表示 (IR)"]
    end

    subgraph "数据层 Data"
        D1["数据接入 (CSV/Stub)"]
        D2["数据清洗与标准化"]
        D3["数据存储 (Zustand)"]
    end

    subgraph "工具层 Utils"
        U1["CSV 解析器"]
        U2["报告生成器"]
        U3["图表组件库"]
    end

    D1 --> D2 --> D3
    D3 --> M1
    M1 --> M2
    M2 --> A1
    M2 --> A2
    M2 --> A3
    M2 --> A4
    M2 --> A5
    M2 --> A6
    A1 --> V2
    A2 --> V3
    A3 --> V4
    A4 --> V5
    A5 --> V6
    A6 --> V7
    V1 --> A1
    V1 --> A3
    V8 --> U2
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript + Vite
- **样式方案**：TailwindCSS@3 + CSS Variables
- **状态管理**：Zustand
- **路由**：react-router-dom
- **图表库**：recharts（React 图表库，支持折线/柱状/饼图/面积图等）
- **CSV 解析**：papaparse
- **图标**：lucide-react
- **报告导出**：html2canvas + jspdf（PDF）、原生 Blob（CSV）
- **数据**：内置 Stub 数据 + CSV 文件上传解析

## 3. 目录结构

```
src/
├── data/                       # 数据接入与清洗层
│   ├── stub/                   # Stub 演示数据
│   │   ├── keywords.ts
│   │   ├── rankings.ts
│   │   ├── traffic.ts
│   │   ├── health.ts
│   │   └── competitors.ts
│   ├── loaders/                # 数据加载器
│   │   ├── csvLoader.ts        # CSV 解析与字段映射
│   │   └── stubLoader.ts       # Stub 数据加载
│   └── cleaners/               # 数据清洗与标准化
│       ├── keywordCleaner.ts
│       ├── rankingCleaner.ts
│       ├── trafficCleaner.ts
│       └── healthCleaner.ts
│
├── metrics/                    # 指标计算与中间表示层 (核心)
│   ├── types.ts                # 中间表示类型定义
│   ├── index.ts                # 指标计算入口
│   ├── keywordMetrics.ts       # 关键词维度指标
│   ├── rankingMetrics.ts       # 排名维度指标
│   ├── trafficMetrics.ts       # 流量维度指标
│   └── healthMetrics.ts        # 健康度指标
│
├── modules/                    # 业务分析模块
│   ├── keywordAnalysis/        # 关键词分析模块
│   │   ├── index.ts
│   │   ├── brandLongTail.ts    # 品牌词 vs 长尾词
│   │   └── landingPageDrill.ts # 落地页下钻
│   ├── rankingMonitor/         # 排名监控模块
│   │   ├── index.ts
│   │   ├── rankTrend.ts
│   │   ├── top10Changes.ts
│   │   └── competitorShare.ts
│   ├── trafficSource/          # 流量来源模块
│   │   ├── index.ts
│   │   ├── channelDistribution.ts
│   │   └── landingPagePerf.ts
│   ├── contentOpportunity/     # 内容机会模块
│   │   ├── index.ts
│   │   ├── highImpLowClick.ts  # 高展示低点击
│   │   └── pushOpportunity.ts  # 11-20 名再推一把
│   ├── technicalHealth/        # 技术健康模块
│   │   ├── index.ts
│   │   ├── crawlErrors.ts
│   │   └── indexingTrend.ts
│   ├── alerting/               # 预警模块
│   │   ├── index.ts
│   │   ├── rules.ts
│   │   └── thresholds.ts
│   └── reportExport/           # 报告导出模块
│       ├── index.ts
│       ├── pdfGenerator.ts
│       └── csvExporter.ts
│
├── store/                      # 状态管理
│   └── useSeoStore.ts
│
├── components/                 # 通用 UI 组件
│   ├── charts/                 # 图表组件
│   │   ├── LineChart.tsx
│   │   ├── BarChart.tsx
│   │   ├── PieChart.tsx
│   │   └── AreaChart.tsx
│   ├── layout/                 # 布局组件
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   └── Card.tsx
│   ├── tables/                 # 数据表格
│   │   └── DataTable.tsx
│   └── widgets/                # 小组件
│       ├── MetricCard.tsx
│       ├── StatusBadge.tsx
│       └── TrendArrow.tsx
│
├── pages/                      # 页面
│   ├── Dashboard.tsx
│   ├── Keywords.tsx
│   ├── Rankings.tsx
│   ├── Traffic.tsx
│   ├── Opportunities.tsx
│   ├── Health.tsx
│   ├── Alerts.tsx
│   ├── Reports.tsx
│   └── DataSource.tsx
│
├── hooks/                      # 自定义 Hooks
│   ├── useMetrics.ts
│   ├── useAlertRules.ts
│   └── useChartAnimation.ts
│
├── utils/                      # 工具函数
│   ├── format.ts               # 数字/百分比/日期格式化
│   ├── sort.ts                 # 排序工具
│   └── filter.ts               # 过滤工具
│
├── types/                      # 全局类型
│   └── index.ts
│
└── extension/                  # 扩展点
    └── AnalysisViewRegistry.ts # 分析视图注册中心
```

## 4. 中间表示 (IR) 设计

### 4.1 设计原则

所有分析模块共享统一的中间表示（Intermediate Representation），避免各模块直接操作原始数据。中间表示是清洗后、计算前的标准化数据结构。

### 4.2 维度与指标分离

```
维度 (Dimensions)          指标 (Metrics)
├─ date                    ├─ impressions (展示)
├─ keyword                 ├─ clicks (点击)
├─ landingPage             ├─ ctr (点击率)
├─ device                  ├─ avgPosition (平均排名)
├─ country                 ├─ bounceRate (跳出率)
└─ channel                 ├─ avgDuration (平均停留)
                           ├─ pageviews (页面浏览)
                           └─ errors (错误数)
```

### 4.3 核心类型定义

```typescript
// 时间序列数据点
interface TimeSeriesPoint {
  date: string;           // ISO 日期
  [metricKey: string]: number | string;
}

// 关键词维度数据
interface KeywordRow {
  keyword: string;
  landingPage: string;
  impressions: number;
  clicks: number;
  ctr: number;            // 0~1
  avgPosition: number;
  device?: string;
  country?: string;
  category?: 'brand' | 'long-tail' | 'other';
}

// 排名历史数据
interface RankingHistory {
  keyword: string;
  dates: string[];
  positions: number[];    // 与 dates 一一对应
}

// 流量渠道数据
interface TrafficChannel {
  channel: 'organic' | 'direct' | 'referral' | 'social' | 'paid';
  sessions: number;
  users: number;
  pageviews: number;
  bounceRate: number;
  avgDuration: number;    // 秒
}

// 落地页表现
interface LandingPagePerf {
  page: string;
  pageviews: number;
  uniquePageviews: number;
  entrances: number;
  bounceRate: number;
  avgDuration: number;
  exitRate: number;
}

// 技术健康数据
interface HealthDataPoint {
  date: string;
  crawlErrors: number;
  indexedPages: number;
  submittedPages: number;
  errorTypes?: Record<string, number>;
}

// 统一的 SEODataset 中间表示
interface SEODataset {
  dateRange: { start: string; end: string };
  
  // 关键词数据（按天、按关键词）
  keywords: KeywordRow[];
  keywordTimeSeries: TimeSeriesPoint[];  // 按天汇总
  
  // 排名数据
  rankingHistory: RankingHistory[];
  
  // 流量数据
  trafficChannels: TrafficChannel[];
  trafficTimeSeries: TimeSeriesPoint[];
  landingPages: LandingPagePerf[];
  
  // 健康数据
  healthHistory: HealthDataPoint[];
  
  // 元数据
  metadata: {
    totalKeywords: number;
    totalPages: number;
    dataSource: 'stub' | 'csv';
    lastUpdated: string;
  };
}
```

## 5. 扩展点设计

### 5.1 新增分析视图扩展点

通过 `AnalysisViewRegistry` 注册中心实现扩展，新增一种分析视图只需：

1. 定义视图配置
2. 注册到注册表
3. 导航与路由自动生效

```typescript
// extension/AnalysisViewRegistry.ts

interface AnalysisViewConfig {
  id: string;           // 唯一标识
  path: string;         // 路由路径
  label: string;        // 导航名称
  icon: IconComponent;  // 图标组件
  component: React.ComponentType;  // 页面组件
  order: number;        // 排序权重
  menuGroup: 'analysis' | 'monitoring' | 'tools';
  
  // 可选：数据依赖声明，用于自动注入指标
  dataDependencies?: string[];
  
  // 可选：导出配置
  exportConfig?: {
    csvFields: string[];
    pdfSections: string[];
  };
}

class AnalysisViewRegistry {
  private views: Map<string, AnalysisViewConfig> = new Map();
  
  register(config: AnalysisViewConfig): void;
  unregister(id: string): void;
  get(id: string): AnalysisViewConfig | undefined;
  list(group?: string): AnalysisViewConfig[];
  getRoutes(): { path: string; element: React.ReactNode }[];
  getMenuItems(): { label: string; icon: any; path: string }[];
}
```

### 5.2 新增指标计算扩展点

通过 `MetricCalculator` 插件机制扩展：

```typescript
interface MetricCalculatorPlugin {
  id: string;
  name: string;
  
  // 输入维度
  inputDimensions: string[];
  // 输出指标
  outputMetrics: string[];
  
  calculate(dataset: SEODataset, params?: Record<string, any>): Record<string, any>;
}
```

### 5.3 新增预警规则扩展点

```typescript
interface AlertRule {
  id: string;
  name: string;
  description: string;
  defaultThreshold: number;
  severity: 'warning' | 'critical';
  
  check(dataset: SEODataset, threshold: number): Alert[];
}
```

## 6. 路由定义

| 路由路径 | 页面组件 | 说明 |
|----------|----------|------|
| `/` | Dashboard | 总览仪表盘（默认页） |
| `/keywords` | Keywords | 关键词分析 |
| `/rankings` | Rankings | 排名监控 |
| `/traffic` | Traffic | 流量来源 |
| `/opportunities` | Opportunities | 内容机会 |
| `/health` | Health | 技术健康 |
| `/alerts` | Alerts | 预警中心 |
| `/reports` | Reports | 报告导出 |
| `/data-source` | DataSource | 数据接入管理 |

## 7. 状态管理 (Zustand Store)

```typescript
interface SeoStore {
  // 原始数据
  rawData: RawSeoData | null;
  dataSource: 'stub' | 'csv';
  
  // 中间表示
  dataset: SEODataset | null;
  
  // 计算后的指标缓存
  metricsCache: Record<string, any>;
  
  // 视图状态
  dateRange: { start: string; end: string };
  selectedKeywords: string[];
  selectedChannel: string | null;
  
  // Actions
  loadStubData: () => Promise<void>;
  loadCsvData: (file: File) => Promise<void>;
  setDateRange: (start: string, end: string) => void;
  toggleKeyword: (keyword: string) => void;
  exportReport: (format: 'pdf' | 'csv', modules: string[]) => Promise<void>;
}
```

## 8. 模块职责说明

| 模块 | 输入 | 输出 | 核心职责 |
|------|------|------|----------|
| 数据接入层 | CSV 文件 / Stub | 原始数据对象 | 文件解析、字段映射、格式校验 |
| 数据清洗层 | 原始数据 | 标准化数据 | 去重、补缺、类型转换、异常值处理 |
| 指标计算层 | 标准化数据 | 中间表示 (IR) | CTR 计算、环比计算、分类打标 |
| 关键词分析模块 | IR | 关键词分析结果 | 品牌/长尾分类、Top N、下钻聚合 |
| 排名监控模块 | IR | 排名分析结果 | 趋势计算、Top10 变动、竞品对比 |
| 流量来源模块 | IR | 流量分析结果 | 渠道分布、落地页表现、跳出率 |
| 内容机会模块 | IR | 机会列表 | 机会挖掘规则匹配、评分排序 |
| 技术健康模块 | IR | 健康度数据 | 错误统计、收录趋势、覆盖率 |
| 预警模块 | IR + 规则 | 预警列表 | 规则匹配、异常检测、通知生成 |
| 报告导出模块 | 各模块结果 | PDF/CSV 文件 | 数据格式化、文档生成 |
