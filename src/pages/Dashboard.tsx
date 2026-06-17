// 总览仪表盘页面

import React from "react";
import {
  Eye,
  MousePointerClick,
  Target,
  TrendingUp,
  Users,
  Activity,
  FileWarning,
} from "lucide-react";
import MetricCard from "@/components/widgets/MetricCard";
import Card from "@/components/layout/Card";
import LineChart from "@/components/charts/LineChart";
import BarChart from "@/components/charts/BarChart";
import PieChart from "@/components/charts/PieChart";
import DataTable from "@/components/tables/DataTable";
import useSeoStore from "@/store/useSeoStore";
import { formatNumber, formatPercent, formatDecimal } from "@/utils/format";
import { getTopKeywords } from "@/metrics/keywordMetrics";
import StatusBadge from "@/components/widgets/StatusBadge";

const Dashboard: React.FC = () => {
  const { dataset, isLoading } = useSeoStore();

  if (!dataset && !isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Activity className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">数据加载中...</p>
        </div>
      </div>
    );
  }

  const totalImpressions = dataset?.keywordTimeSeries.reduce(
    (sum, d) => sum + (d.impressions as number),
    0
  ) || 0;
  const totalClicks = dataset?.keywordTimeSeries.reduce(
    (sum, d) => sum + (d.clicks as number),
    0
  ) || 0;
  const avgCtr = totalImpressions > 0 ? totalClicks / totalImpressions : 0;
  const avgPosition = dataset?.keywords.length
    ? dataset.keywords.reduce((sum, kw) => sum + kw.avgPosition, 0) /
      dataset.keywords.length
    : 0;

  const totalSessions = dataset?.trafficChannels.reduce(
    (sum, ch) => sum + ch.sessions,
    0
  ) || 0;
  const totalUsers = dataset?.trafficChannels.reduce(
    (sum, ch) => sum + ch.users,
    0
  ) || 0;
  const totalIndexed = dataset?.healthHistory.length
    ? dataset.healthHistory[dataset.healthHistory.length - 1].indexedPages
    : 0;
  const totalErrors = dataset?.healthHistory.length
    ? dataset.healthHistory[dataset.healthHistory.length - 1].crawlErrors
    : 0;

  const topKeywords = dataset ? getTopKeywords(dataset.keywords, "impressions", 10) : [];

  const trafficChartData = dataset?.trafficTimeSeries.map((d) => ({
    date: d.date,
    自然搜索: d.organic || 0,
    直接访问: d.direct || 0,
    引荐流量: d.referral || 0,
    社交媒体: d.social || 0,
  })) || [];

  const keywordTrendData = dataset?.keywordTimeSeries.map((d) => ({
    date: d.date,
    展示量: d.impressions || 0,
    点击量: d.clicks || 0,
  })) || [];

  const channelPieData = dataset?.trafficChannels.map((ch) => {
    const names: Record<string, string> = {
      organic: "自然搜索",
      direct: "直接访问",
      referral: "引荐流量",
      social: "社交媒体",
      paid: "付费广告",
      email: "邮件营销",
      other: "其他",
    };
    const colors: Record<string, string> = {
      organic: "#0D9488",
      direct: "#3B82F6",
      referral: "#F59E0B",
      social: "#8B5CF6",
      paid: "#F43F5E",
      email: "#10B981",
      other: "#94A3B8",
    };
    return {
      name: names[ch.channel] || ch.channel,
      value: ch.sessions,
      color: colors[ch.channel],
    };
  }) || [];

  const keywordColumns = [
    {
      key: "keyword",
      title: "关键词",
      dataIndex: "keyword" as const,
      sortable: true,
      render: (val: string) => (
        <span className="font-medium text-gray-800">{val}</span>
      ),
    },
    {
      key: "impressions",
      title: "展示",
      dataIndex: "impressions" as const,
      sortable: true,
      align: "right" as const,
      format: "number" as const,
    },
    {
      key: "clicks",
      title: "点击",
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
      title: "排名",
      dataIndex: "avgPosition" as const,
      sortable: true,
      align: "right" as const,
      format: "decimal" as const,
    },
    {
      key: "category",
      title: "类型",
      dataIndex: "category" as const,
      render: (val: string) => (
        <StatusBadge variant={val === "brand" ? "info" : "success"} size="sm">
          {val === "brand" ? "品牌词" : val === "long-tail" ? "长尾词" : "其他"}
        </StatusBadge>
      ),
    },
  ];

  return (
    <div className="space-y-6 p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="总展示量"
          value={totalImpressions}
          format="number"
          change={0.052}
          icon={<Eye className="w-5 h-5" />}
        />
        <MetricCard
          title="总点击量"
          value={totalClicks}
          format="number"
          change={0.087}
          icon={<MousePointerClick className="w-5 h-5" />}
        />
        <MetricCard
          title="平均 CTR"
          value={avgCtr}
          format="percent"
          change={0.003}
          changeIsPercentage={false}
          icon={<Target className="w-5 h-5" />}
        />
        <MetricCard
          title="平均排名"
          value={avgPosition}
          format="decimal"
          change={0.8}
          changeIsPercentage={false}
          invertChange
          icon={<TrendingUp className="w-5 h-5" />}
          suffix=" 名"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          title="总会话数"
          value={totalSessions}
          format="number"
          change={0.063}
          icon={<Users className="w-5 h-5" />}
        />
        <MetricCard
          title="已收录页面"
          value={totalIndexed}
          format="number"
          change={0.021}
          icon={<Activity className="w-5 h-5" />}
        />
        <MetricCard
          title="抓取错误"
          value={totalErrors}
          format="number"
          change={-0.12}
          invertChange
          icon={<FileWarning className="w-5 h-5" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="搜索表现趋势" className="lg:col-span-2">
          <LineChart
            data={keywordTrendData}
            xAxisKey="date"
            height={260}
            series={[
              { key: "展示量", name: "展示量", color: "#0D9488", type: "area" },
              { key: "点击量", name: "点击量", color: "#3B82F6" },
            ]}
          />
        </Card>

        <Card title="流量渠道分布">
          <PieChart
            data={channelPieData}
            height={260}
            innerRadius={55}
            outerRadius={85}
            centerLabel="总流量"
            centerValue={formatNumber(totalSessions)}
          />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="流量渠道趋势" className="lg:col-span-2">
          <BarChart
            data={trafficChartData}
            xAxisKey="date"
            height={260}
            series={[
              { key: "自然搜索", name: "自然搜索", color: "#0D9488" },
              { key: "直接访问", name: "直接访问", color: "#3B82F6" },
              { key: "引荐流量", name: "引荐流量", color: "#F59E0B" },
              { key: "社交媒体", name: "社交媒体", color: "#8B5CF6" },
            ]}
          />
        </Card>

        <Card title="收录与错误趋势">
          <LineChart
            data={dataset?.healthHistory.map((h) => ({
              date: h.date,
              收录数: h.indexedPages || 0,
              错误数: h.crawlErrors || 0,
            })) || []}
            xAxisKey="date"
            height={260}
            series={[
              { key: "收录数", name: "收录数", color: "#10B981", type: "area" },
              { key: "错误数", name: "错误数", color: "#F43F5E" },
            ]}
          />
        </Card>
      </div>

      <Card title="Top 10 关键词" subtitle="按展示量排序">
        <DataTable
          columns={keywordColumns}
          data={topKeywords}
          pagination={false}
          striped={false}
          initialSortField="impressions"
          initialSortDirection="desc"
        />
      </Card>
    </div>
  );
};

export default Dashboard;
