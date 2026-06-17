// 排名监控页面

import React, { useState, useMemo } from "react";
import { TrendingUp, TrendingDown, Trophy, Target, ArrowUp, ArrowDown } from "lucide-react";
import Card from "@/components/layout/Card";
import MetricCard from "@/components/widgets/MetricCard";
import LineChart from "@/components/charts/LineChart";
import DataTable from "@/components/tables/DataTable";
import StatusBadge from "@/components/widgets/StatusBadge";
import useSeoStore from "@/store/useSeoStore";
import {
  analyzeTop10Changes,
  analyzeCompetitorShare,
} from "@/modules/rankingMonitor/rankTrend";
import { formatNumber, formatDecimal } from "@/utils/format";
import { trackedKeywordList } from "@/data/stub/rankings";

const Rankings: React.FC = () => {
  const { dataset } = useSeoStore();
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"trend" | "changes" | "competitors">("trend");

  const top10Analysis = useMemo(() => {
    if (!dataset) return null;
    return analyzeTop10Changes(dataset);
  }, [dataset]);

  const competitorAnalysis = useMemo(() => {
    if (!dataset) return null;
    return analyzeCompetitorShare(dataset);
  }, [dataset]);

  const toggleKeyword = (keyword: string) => {
    setSelectedKeywords((prev) =>
      prev.includes(keyword)
        ? prev.filter((k) => k !== keyword)
        : prev.length < 5
        ? [...prev, keyword]
        : prev
    );
  };

  const trendChartData = useMemo(() => {
    if (!dataset || dataset.rankingHistory.length === 0) return [];

    const displayKeywords =
      selectedKeywords.length > 0
        ? selectedKeywords
        : dataset.rankingHistory.slice(0, 5).map((h) => h.keyword);

    const allDates = new Set<string>();
    dataset.rankingHistory.forEach((h) => {
      if (displayKeywords.includes(h.keyword)) {
        h.dates.forEach((d) => allDates.add(d));
      }
    });

    const sortedDates = Array.from(allDates).sort();

    return sortedDates.map((date) => {
      const point: Record<string, any> = { date };
      displayKeywords.forEach((kw) => {
        const history = dataset.rankingHistory.find(
          (h) => h.keyword === kw
        );
        if (history) {
          const idx = history.dates.indexOf(date);
          point[kw] = idx !== -1 ? history.positions[idx] : null;
        }
      });
      return point;
    });
  }, [dataset, selectedKeywords]);

  const series = useMemo(() => {
    const displayKeywords =
      selectedKeywords.length > 0
        ? selectedKeywords
        : dataset?.rankingHistory.slice(0, 5).map((h) => h.keyword) || [];

    const colors = [
      "#0D9488",
      "#3B82F6",
      "#F59E0B",
      "#8B5CF6",
      "#F43F5E",
    ];

    return displayKeywords.map((kw, idx) => ({
      key: kw,
      name: kw,
      color: colors[idx % colors.length],
    }));
  }, [dataset, selectedKeywords]);

  const changeColumns = [
    {
      key: "keyword",
      title: "关键词",
      dataIndex: "keyword" as const,
      sortable: true,
      width: 280,
      render: (val: string) => (
        <span className="font-medium text-gray-800">{val}</span>
      ),
    },
    {
      key: "prevPosition",
      title: "上期排名",
      dataIndex: "prevPosition" as const,
      sortable: true,
      align: "right" as const,
      format: "decimal" as const,
    },
    {
      key: "currPosition",
      title: "本期排名",
      dataIndex: "currPosition" as const,
      sortable: true,
      align: "right" as const,
      format: "decimal" as const,
    },
    {
      key: "change",
      title: "变动",
      dataIndex: "change" as const,
      sortable: true,
      align: "right" as const,
      render: (val: number) => {
        const positive = val > 0;
        const negative = val < 0;
        return (
          <span
            className={`inline-flex items-center gap-1 font-medium ${
              positive
                ? "text-emerald-600"
                : negative
                ? "text-rose-600"
                : "text-gray-500"
            }`}
          >
            {positive ? (
              <ArrowUp className="w-4 h-4" />
            ) : negative ? (
              <ArrowDown className="w-4 h-4" />
            ) : null}
            {val > 0 ? "+" : ""}
            {val.toFixed(1)}
          </span>
        );
      },
    },
    {
      key: "direction",
      title: "状态",
      dataIndex: "direction" as const,
      align: "center" as const,
      render: (val: string) => (
        <StatusBadge
          variant={val === "up" ? "success" : val === "down" ? "critical" : "neutral"}
          size="sm"
        >
          {val === "up" ? "上升" : val === "down" ? "下降" : "持平"}
        </StatusBadge>
      ),
    },
  ];

  const distributionData = competitorAnalysis
    ? [
        { name: "Top 3", value: competitorAnalysis.distribution.top3, color: "#10B981" },
        { name: "4-10", value: competitorAnalysis.distribution.top10, color: "#3B82F6" },
        { name: "11-20", value: competitorAnalysis.distribution.top20, color: "#F59E0B" },
        { name: "21-50", value: competitorAnalysis.distribution.top50, color: "#8B5CF6" },
        { name: "50+", value: competitorAnalysis.distribution.beyond, color: "#94A3B8" },
      ]
    : [];

  return (
    <div className="space-y-6 p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="监控关键词"
          value={dataset?.rankingHistory.length || 0}
          format="number"
          icon={<Target className="w-5 h-5" />}
        />
        <MetricCard
          title="Top 10 关键词"
          value={competitorAnalysis?.topKeywords.length || 0}
          format="number"
          change={0.1}
          icon={<Trophy className="w-5 h-5" />}
        />
        <MetricCard
          title="进入 Top10"
          value={top10Analysis?.entered.length || 0}
          format="number"
          icon={<TrendingUp className="w-5 h-5 text-emerald-500" />}
        />
        <MetricCard
          title="跌出 Top10"
          value={top10Analysis?.dropped.length || 0}
          format="number"
          icon={<TrendingDown className="w-5 h-5 text-rose-500" />}
        />
      </div>

      <div className="flex gap-1 p-1 bg-gray-100 rounded-lg w-fit">
        {[
          { key: "trend", label: "排名趋势" },
          { key: "changes", label: "排名变动" },
          { key: "competitors", label: "竞品占位" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
              activeTab === tab.key
                ? "bg-white text-primary-700 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "trend" && (
        <>
          <Card title="关键词选择" subtitle="最多选择 5 个关键词对比">
            <div className="flex flex-wrap gap-2">
              {trackedKeywordList.slice(0, 10).map((kw) => (
                <button
                  key={kw}
                  onClick={() => toggleKeyword(kw)}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-all ${
                    selectedKeywords.includes(kw)
                      ? "bg-primary-50 border-primary-300 text-primary-700"
                      : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"
                  }`}
                >
                  {kw.length > 15 ? kw.slice(0, 15) + "..." : kw}
                </button>
              ))}
            </div>
          </Card>

          <Card title="排名趋势" subtitle="Y 轴为排名，数值越低越好">
            <LineChart
              data={trendChartData}
              xAxisKey="date"
              height={360}
              series={series as any}
              showLegend
              smooth
              yAxisFormatter={(v) => `第${v}名`}
            />
          </Card>
        </>
      )}

      {activeTab === "changes" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="上升最快" subtitle="排名提升幅度最大的关键词">
            <DataTable
              columns={changeColumns}
              data={top10Analysis?.risers || []}
              pagination={false}
              striped
              initialSortField="change"
              initialSortDirection="desc"
            />
          </Card>

          <Card title="下降最多" subtitle="排名下滑最严重的关键词">
            <DataTable
              columns={changeColumns}
              data={top10Analysis?.fallers || []}
              pagination={false}
              striped
              initialSortField="change"
              initialSortDirection="asc"
            />
          </Card>

          <Card title="进入 Top 10" subtitle="新进入前 10 名的关键词">
            <DataTable
              columns={changeColumns}
              data={top10Analysis?.entered || []}
              pagination={false}
              striped
            />
          </Card>

          <Card title="跌出 Top 10" subtitle="从前 10 名跌落的关键词">
            <DataTable
              columns={changeColumns}
              data={top10Analysis?.dropped || []}
              pagination={false}
              striped
            />
          </Card>
        </div>
      )}

      {activeTab === "competitors" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card title="排名分布" subtitle="关键词排名位置分布" className="lg:col-span-1">
            <div className="space-y-3">
              {distributionData.map((item) => (
                <div key={item.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">{item.name}</span>
                    <span className="font-medium text-gray-800">
                      {item.value} 个
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${(item.value / (dataset?.rankingHistory.length || 1)) * 100}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Top 10 关键词" subtitle="表现最好的关键词" className="lg:col-span-2">
            <DataTable
              columns={[
                {
                  key: "keyword",
                  title: "关键词",
                  dataIndex: "keyword" as const,
                  sortable: true,
                },
                {
                  key: "latest",
                  title: "最新排名",
                  dataIndex: "keyword" as const,
                  sortable: true,
                  align: "right" as const,
                  render: (_: any, record: any) => {
                    const history = dataset?.rankingHistory.find(
                      (h) => h.keyword === record.keyword
                    );
                    const latest = history
                      ? history.positions[history.positions.length - 1]
                      : 0;
                    return <span className="font-medium">{latest.toFixed(1)}</span>;
                  },
                },
                {
                  key: "best",
                  title: "最佳排名",
                  dataIndex: "keyword" as const,
                  sortable: true,
                  align: "right" as const,
                  render: (_: any, record: any) => {
                    const history = dataset?.rankingHistory.find(
                      (h) => h.keyword === record.keyword
                    );
                    const best = history ? Math.min(...history.positions) : 0;
                    return <span className="text-emerald-600">{best.toFixed(1)}</span>;
                  },
                },
              ]}
              data={competitorAnalysis?.topKeywords.map((h) => ({
                keyword: h.keyword,
              })) || []}
              pagination={false}
              striped
            />
          </Card>
        </div>
      )}
    </div>
  );
};

export default Rankings;
