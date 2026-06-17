// 流量来源页面

import React, { useState, useMemo } from "react";
import { Users, Globe, Clock, LogOut } from "lucide-react";
import Card from "@/components/layout/Card";
import MetricCard from "@/components/widgets/MetricCard";
import AreaChart from "@/components/charts/AreaChart";
import PieChart from "@/components/charts/PieChart";
import BarChart from "@/components/charts/BarChart";
import DataTable from "@/components/tables/DataTable";
import useSeoStore from "@/store/useSeoStore";
import {
  analyzeChannelDistribution,
  analyzeLandingPages,
} from "@/modules/trafficSource/channelDistribution";
import { formatNumber, formatPercent, formatDuration } from "@/utils/format";

const channelNames: Record<string, string> = {
  organic: "自然搜索",
  direct: "直接访问",
  referral: "引荐流量",
  social: "社交媒体",
  paid: "付费广告",
  email: "邮件营销",
  other: "其他",
};

const channelColors: Record<string, string> = {
  organic: "#0D9488",
  direct: "#3B82F6",
  referral: "#F59E0B",
  social: "#8B5CF6",
  paid: "#F43F5E",
  email: "#10B981",
  other: "#94A3B8",
};

const Traffic: React.FC = () => {
  const { dataset } = useSeoStore();
  const [activeTab, setActiveTab] = useState<"channels" | "pages">("channels");

  const channelAnalysis = useMemo(() => {
    if (!dataset) return null;
    return analyzeChannelDistribution(dataset);
  }, [dataset]);

  const landingPageAnalysis = useMemo(() => {
    if (!dataset) return null;
    return analyzeLandingPages(dataset);
  }, [dataset]);

  const pieData = channelAnalysis
    ? channelAnalysis.channels.map((ch) => ({
        name: channelNames[ch.channel] || ch.channel,
        value: ch.sessions,
        color: channelColors[ch.channel],
      }))
    : [];

  const trendChartData = dataset?.trafficTimeSeries.map((d) => ({
    date: d.date,
    自然搜索: d.organic || 0,
    直接访问: d.direct || 0,
    引荐流量: d.referral || 0,
    社交媒体: d.social || 0,
    付费广告: d.paid || 0,
  })) || [];

  const channelColumns = [
    {
      key: "channel",
      title: "渠道",
      dataIndex: "channel" as const,
      sortable: true,
      render: (val: string) => (
        <div className="flex items-center gap-2">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: channelColors[val] }}
          />
          <span className="font-medium text-gray-800">
            {channelNames[val] || val}
          </span>
        </div>
      ),
    },
    {
      key: "sessions",
      title: "会话数",
      dataIndex: "sessions" as const,
      sortable: true,
      align: "right" as const,
      format: "number" as const,
    },
    {
      key: "users",
      title: "用户数",
      dataIndex: "users" as const,
      sortable: true,
      align: "right" as const,
      format: "number" as const,
    },
    {
      key: "pageviews",
      title: "页面浏览",
      dataIndex: "pageviews" as const,
      sortable: true,
      align: "right" as const,
      format: "number" as const,
    },
    {
      key: "bounceRate",
      title: "跳出率",
      dataIndex: "bounceRate" as const,
      sortable: true,
      align: "right" as const,
      format: "percent" as const,
    },
    {
      key: "avgDuration",
      title: "平均时长",
      dataIndex: "avgDuration" as const,
      sortable: true,
      align: "right" as const,
      format: "duration" as const,
    },
    {
      key: "share",
      title: "占比",
      dataIndex: "sessions" as const,
      align: "right" as const,
      render: (val: number) => {
        const total = channelAnalysis?.summary.totalSessions || 1;
        const share = ((val / total) * 100).toFixed(1);
        return (
          <span className="text-gray-600">{share}%</span>
        );
      },
    },
  ];

  const pageColumns = [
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
      key: "pageviews",
      title: "页面浏览",
      dataIndex: "pageviews" as const,
      sortable: true,
      align: "right" as const,
      format: "number" as const,
    },
    {
      key: "uniquePageviews",
      title: "唯一浏览",
      dataIndex: "uniquePageviews" as const,
      sortable: true,
      align: "right" as const,
      format: "number" as const,
    },
    {
      key: "entrances",
      title: "入口数",
      dataIndex: "entrances" as const,
      sortable: true,
      align: "right" as const,
      format: "number" as const,
    },
    {
      key: "bounceRate",
      title: "跳出率",
      dataIndex: "bounceRate" as const,
      sortable: true,
      align: "right" as const,
      format: "percent" as const,
    },
    {
      key: "avgDuration",
      title: "平均停留",
      dataIndex: "avgDuration" as const,
      sortable: true,
      align: "right" as const,
      format: "duration" as const,
    },
    {
      key: "exitRate",
      title: "退出率",
      dataIndex: "exitRate" as const,
      sortable: true,
      align: "right" as const,
      format: "percent" as const,
    },
  ];

  return (
    <div className="space-y-6 p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="总会话数"
          value={channelAnalysis?.summary.totalSessions || 0}
          format="number"
          change={0.063}
          icon={<Users className="w-5 h-5" />}
        />
        <MetricCard
          title="总用户数"
          value={channelAnalysis?.summary.totalUsers || 0}
          format="number"
          change={0.048}
          icon={<Globe className="w-5 h-5" />}
        />
        <MetricCard
          title="平均跳出率"
          value={channelAnalysis?.summary.avgBounceRate || 0}
          format="percent"
          change={-0.02}
          changeIsPercentage={false}
          invertChange
          icon={<LogOut className="w-5 h-5" />}
        />
        <MetricCard
          title="平均停留时长"
          value={channelAnalysis?.summary.avgDuration || 0}
          format="duration"
          change={0.08}
          icon={<Clock className="w-5 h-5" />}
        />
      </div>

      <div className="flex gap-1 p-1 bg-gray-100 rounded-lg w-fit">
        {[
          { key: "channels", label: "渠道分析" },
          { key: "pages", label: "落地页表现" },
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

      {activeTab === "channels" && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card title="流量趋势" subtitle="各渠道会话数随时间变化" className="lg:col-span-2">
              <AreaChart
                data={trendChartData}
                xAxisKey="date"
                height={300}
                series={[
                  { key: "自然搜索", name: "自然搜索", color: "#0D9488" },
                  { key: "直接访问", name: "直接访问", color: "#3B82F6" },
                  { key: "引荐流量", name: "引荐流量", color: "#F59E0B" },
                  { key: "社交媒体", name: "社交媒体", color: "#8B5CF6" },
                ]}
              />
            </Card>

            <Card title="渠道占比">
              <PieChart
                data={pieData}
                height={300}
                innerRadius={55}
                outerRadius={90}
                centerLabel="会话数"
                centerValue={formatNumber(
                  channelAnalysis?.summary.totalSessions || 0
                )}
              />
            </Card>
          </div>

          <Card title="渠道详情">
            <DataTable
              columns={channelColumns}
              data={channelAnalysis?.channels || []}
              pagination={false}
              striped
              initialSortField="sessions"
              initialSortDirection="desc"
            />
          </Card>
        </>
      )}

      {activeTab === "pages" && (
        <Card title="落地页表现" subtitle="按页面浏览量排序">
          <DataTable
            columns={pageColumns}
            data={landingPageAnalysis?.pages || []}
            searchable
            searchKey="page"
            pagination
            pageSize={15}
            striped
            initialSortField="pageviews"
            initialSortDirection="desc"
          />
        </Card>
      )}
    </div>
  );
};

export default Traffic;
