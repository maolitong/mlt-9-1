// 关键词分析页面

import React, { useState, useMemo } from "react";
import { Search, Tag, Layers } from "lucide-react";
import Card from "@/components/layout/Card";
import DataTable from "@/components/tables/DataTable";
import MetricCard from "@/components/widgets/MetricCard";
import BarChart from "@/components/charts/BarChart";
import PieChart from "@/components/charts/PieChart";
import StatusBadge from "@/components/widgets/StatusBadge";
import useSeoStore from "@/store/useSeoStore";
import {
  analyzeBrandVsLongTail,
  drillByLandingPage,
} from "@/modules/keywordAnalysis/brandLongTail";
import { filterKeywords } from "@/utils/filter";
import type { KeywordCategory, KeywordRow } from "@/types";

const Keywords: React.FC = () => {
  const { dataset } = useSeoStore();
  const [activeTab, setActiveTab] = useState<"all" | "brand" | "long-tail">(
    "all"
  );
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<KeywordCategory[]>([]);
  const [expandedKeyword, setExpandedKeyword] = useState<string | null>(null);

  const brandAnalysis = useMemo(() => {
    if (!dataset) return null;
    return analyzeBrandVsLongTail(dataset);
  }, [dataset]);

  const landingPageAnalysis = useMemo(() => {
    if (!dataset) return null;
    return drillByLandingPage(dataset);
  }, [dataset]);

  const filteredKeywords = useMemo(() => {
    if (!dataset) return [];
    let kws = dataset.keywords;

    if (activeTab !== "all") {
      kws = kws.filter((kw) => kw.category === activeTab);
    }

    if (searchText) {
      kws = kws.filter(
        (kw) =>
          kw.keyword.toLowerCase().includes(searchText.toLowerCase()) ||
          kw.landingPage.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    return kws;
  }, [dataset, activeTab, searchText]);

  const columns = [
    {
      key: "keyword",
      title: "关键词",
      dataIndex: "keyword" as const,
      sortable: true,
      width: 240,
      render: (val: string, record: KeywordRow) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              setExpandedKeyword(
                expandedKeyword === val ? null : val
              )
            }
            className="text-gray-400 hover:text-gray-600 text-xs"
          >
            {expandedKeyword === val ? "▼" : "▶"}
          </button>
          <span className="font-medium text-gray-800">{val}</span>
        </div>
      ),
    },
    {
      key: "landingPage",
      title: "落地页",
      dataIndex: "landingPage" as const,
      sortable: true,
      width: 200,
      render: (val: string) => (
        <span className="text-sm text-gray-500 font-mono truncate max-w-[200px] inline-block align-bottom">
          {val}
        </span>
      ),
    },
    {
      key: "impressions",
      title: "展示量",
      dataIndex: "impressions" as const,
      sortable: true,
      align: "right" as const,
      format: "number" as const,
    },
    {
      key: "clicks",
      title: "点击量",
      dataIndex: "clicks" as const,
      sortable: true,
      align: "right" as const,
      format: "number" as const,
    },
    {
      key: "ctr",
      title: "CTR",
      dataIndex: "ctr" as const,
      sortable: true,
      align: "right" as const,
      format: "percent" as const,
    },
    {
      key: "avgPosition",
      title: "平均排名",
      dataIndex: "avgPosition" as const,
      sortable: true,
      align: "right" as const,
      format: "decimal" as const,
    },
    {
      key: "category",
      title: "分类",
      dataIndex: "category" as const,
      sortable: true,
      align: "center" as const,
      render: (val: string) => (
        <StatusBadge
          variant={val === "brand" ? "info" : val === "long-tail" ? "success" : "neutral"}
          size="sm"
        >
          {val === "brand" ? "品牌词" : val === "long-tail" ? "长尾词" : "其他"}
        </StatusBadge>
      ),
    },
  ];

  const brandLongTailChartData = brandAnalysis
    ? [
        {
          name: "品牌词",
          展示量: brandAnalysis.categories.brand.impressions,
          点击量: brandAnalysis.categories.brand.clicks,
        },
        {
          name: "长尾词",
          展示量: brandAnalysis.categories["long-tail"].impressions,
          点击量: brandAnalysis.categories["long-tail"].clicks,
        },
        {
          name: "其他",
          展示量: brandAnalysis.categories.other.impressions,
          点击量: brandAnalysis.categories.other.clicks,
        },
      ]
    : [];

  const categoryPieData = brandAnalysis
    ? [
        {
          name: "品牌词",
          value: brandAnalysis.categories.brand.impressionShare * 100,
          color: "#3B82F6",
        },
        {
          name: "长尾词",
          value: brandAnalysis.categories["long-tail"].impressionShare * 100,
          color: "#10B981",
        },
        {
          name: "其他",
          value: brandAnalysis.categories.other.impressionShare * 100,
          color: "#94A3B8",
        },
      ]
    : [];

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
            {[
              { key: "all", label: "全部" },
              { key: "brand", label: "品牌词" },
              { key: "long-tail", label: "长尾词" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                  activeTab === tab.key
                    ? "bg-white text-primary-700 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索关键词或页面..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="pl-9 pr-4 py-2 text-sm bg-white border border-gray-200 rounded-lg w-72 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="关键词总数"
          value={dataset?.keywords.length || 0}
          format="number"
          icon={<Tag className="w-5 h-5" />}
        />
        <MetricCard
          title="品牌词"
          value={brandAnalysis?.categories.brand.count || 0}
          format="number"
          change={0.02}
          icon={<Search className="w-5 h-5" />}
        />
        <MetricCard
          title="长尾词"
          value={brandAnalysis?.categories["long-tail"].count || 0}
          format="number"
          change={0.05}
          icon={<Layers className="w-5 h-5" />}
        />
        <MetricCard
          title="落地页数量"
          value={landingPageAnalysis?.pages.length || 0}
          format="number"
          icon={<Layers className="w-5 h-5" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="品牌词 vs 长尾词" subtitle="展示与点击对比" className="lg:col-span-2">
          <BarChart
            data={brandLongTailChartData}
            xAxisKey="name"
            height={260}
            series={[
              { key: "展示量", name: "展示量", color: "#0D9488" },
              { key: "点击量", name: "点击量", color: "#3B82F6" },
            ]}
          />
        </Card>

        <Card title="展示量分布">
          <PieChart
            data={categoryPieData}
            height={260}
            innerRadius={50}
            outerRadius={80}
            centerLabel="展示占比"
          />
        </Card>
      </div>

      <Card title="关键词详情" subtitle={`共 ${filteredKeywords.length} 个关键词`}>
        <DataTable
          columns={columns}
          data={filteredKeywords}
          searchable={false}
          pagination
          pageSize={15}
          striped
          initialSortField="impressions"
          initialSortDirection="desc"
        />
      </Card>

      <Card title="落地页下钻" subtitle="按页面聚合关键词表现">
        <DataTable
          columns={[
            {
              key: "page",
              title: "落地页",
              dataIndex: "page" as const,
              sortable: true,
              width: 320,
              render: (val: string) => (
                <span className="font-mono text-sm text-gray-700">{val}</span>
              ),
            },
            {
              key: "keywordCount",
              title: "关键词数",
              dataIndex: "keywordCount" as const,
              sortable: true,
              align: "right" as const,
              format: "number" as const,
            },
            {
              key: "totalImpressions",
              title: "总展示",
              dataIndex: "totalImpressions" as const,
              sortable: true,
              align: "right" as const,
              format: "number" as const,
            },
            {
              key: "totalClicks",
              title: "总点击",
              dataIndex: "totalClicks" as const,
              sortable: true,
              align: "right" as const,
              format: "number" as const,
            },
            {
              key: "avgCtr",
              title: "平均 CTR",
              dataIndex: "avgCtr" as const,
              sortable: true,
              align: "right" as const,
              format: "percent" as const,
            },
            {
              key: "avgPosition",
              title: "平均排名",
              dataIndex: "avgPosition" as const,
              sortable: true,
              align: "right" as const,
              format: "decimal" as const,
            },
          ]}
          data={landingPageAnalysis?.pages || []}
          searchable={false}
          pagination
          pageSize={10}
          striped
          initialSortField="totalImpressions"
          initialSortDirection="desc"
        />
      </Card>
    </div>
  );
};

export default Keywords;
