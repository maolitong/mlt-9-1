// 技术健康页面

import React, { useMemo } from "react";
import { Activity, AlertTriangle, CheckCircle, Info, TrendingUp, Database } from "lucide-react";
import Card from "@/components/layout/Card";
import MetricCard from "@/components/widgets/MetricCard";
import LineChart from "@/components/charts/LineChart";
import DataTable from "@/components/tables/DataTable";
import StatusBadge from "@/components/widgets/StatusBadge";
import useSeoStore from "@/store/useSeoStore";
import { analyzeHealth } from "@/modules/technicalHealth";
import { formatNumber, formatPercent } from "@/utils/format";
import type { CrawlErrorItem } from "@/types";

const Health: React.FC = () => {
  const { dataset } = useSeoStore();

  const healthAnalysis = useMemo(() => {
    if (!dataset) return null;
    return analyzeHealth(dataset);
  }, [dataset]);

  const errorColumns = [
    {
      key: "type",
      title: "错误类型",
      dataIndex: "type" as const,
      sortable: true,
      render: (val: string) => (
        <span className="font-medium text-gray-800">
          {val.replace(/_/g, " ")}
        </span>
      ),
    },
    {
      key: "count",
      title: "错误数量",
      dataIndex: "count" as const,
      sortable: true,
      align: "right" as const,
      format: "number" as const,
    },
    {
      key: "severity",
      title: "严重程度",
      dataIndex: "severity" as const,
      sortable: true,
      align: "center" as const,
      render: (val: string) => (
        <StatusBadge
          variant={val === "critical" ? "critical" : val === "warning" ? "warning" : "info"}
          size="sm"
        >
          {val === "critical" ? "严重" : val === "warning" ? "警告" : "提示"}
        </StatusBadge>
      ),
    },
    {
      key: "trend",
      title: "趋势",
      dataIndex: "trend" as const,
      sortable: true,
      align: "right" as const,
      render: (val: number) => {
        const positive = val > 0;
        return (
          <span
            className={`inline-flex items-center gap-1 text-sm font-medium ${
          positive ? "text-rose-600" : "text-emerald-600"
        }`}
          >
            {positive ? "▲" : "▼"}
            {Math.abs(val * 100).toFixed(1)}%
          </span>
        );
      },
    },
  ];

  const indexingTrendData = dataset?.healthHistory.map((h) => ({
    date: h.date,
    已收录: h.indexedPages || 0,
    已提交: h.submittedPages || 0,
    抓取错误: h.crawlErrors || 0,
  })) || [];

  const errorTrendData = dataset?.healthHistory.map((h) => ({
      date: h.date,
      错误数: h.crawlErrors || 0,
    })) || [];

  const statusIcon =
    healthAnalysis?.overallStatus === "healthy"
      ? "success"
      : healthAnalysis?.overallStatus === "warning"
      ? "warning"
      : "critical";

  const statusText =
    healthAnalysis?.overallStatus === "healthy"
      ? "健康"
      : healthAnalysis?.overallStatus === "warning"
      ? "警告"
      : "严重";

  return (
    <div className="space-y-6 p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="整体健康状态"
          icon={<Activity className="w-5 h-5" />}
          className="relative overflow-hidden"
        >
          <div className="flex items-center gap-2">
            {healthAnalysis?.overallStatus === "healthy" ? (
            <CheckCircle className="w-6 h-6 text-emerald-500" />
          ) : healthAnalysis?.overallStatus === "warning" ? (
            <AlertTriangle className="w-6 h-6 text-amber-500" />
          ) : (
            <AlertTriangle className="w-6 h-6 text-rose-500" />
          )}
            <span className="font-display font-bold text-xl text-gray-900">
              {statusText}
            </span>
          </div>
        </MetricCard>
        <MetricCard
          title="已收录页面"
          value={healthAnalysis?.indexing.latestIndexed || 0}
          format="number"
          change={healthAnalysis?.indexing.weeklyChangePercent || 0}
          icon={<Database className="w-5 h-5" />}
        />
        <MetricCard
          title="索引覆盖率"
          value={healthAnalysis?.indexing.coverageRate || 0}
          format="percent"
          icon={<CheckCircle className="w-5 h-5 text-emerald-500" />}
        />
        <MetricCard
          title="抓取错误数"
          value={healthAnalysis?.crawlErrors.totalErrors || 0}
          format="number"
          change={healthAnalysis?.crawlErrors.errorTrend || 0}
          invertChange
          icon={<AlertTriangle className="w-5 h-5" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="收录趋势" subtitle="收录与提交页面数量变化" className="lg:col-span-2">
          <LineChart
            data={indexingTrendData}
            xAxisKey="date"
            height={280}
            series={[
              { key: "已收录", name: "已收录", color: "#10B981", type: "area" },
              { key: "已提交", name: "已提交", color: "#3B82F6" },
            ]}
          />
        </Card>

        <Card title="抓取错误趋势">
          <LineChart
            data={errorTrendData}
            xAxisKey="date"
            height={280}
            series={[
              { key: "错误数", name: "错误数", color: "#F43F5E", type: "area" },
            ]}
          />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="错误类型分布" subtitle="按严重程度分类" className="lg:col-span-2">
          <DataTable
            columns={errorColumns as any}
            data={healthAnalysis?.crawlErrors.errorTypes || []}
            pagination={false}
            striped
            initialSortField="count"
            initialSortDirection="desc"
          />
        </Card>

        <Card title="健康度指标">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500" />
                <span className="text-sm text-gray-600">严重错误</span>
              </div>
              <span className="font-medium text-gray-900">
                {healthAnalysis?.crawlErrors.criticalErrors.length} 类
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <span className="text-sm text-gray-600">警告错误</span>
              </div>
              <span className="font-medium text-gray-900">
                {healthAnalysis?.crawlErrors.warningErrors.length} 类
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="text-sm text-gray-600">提示信息</span>
              </div>
              <span className="font-medium text-gray-900">
                {healthAnalysis?.crawlErrors.errorTypes.filter(e => e.severity === "info").length} 类
              </span>
            </div>

            <div className="pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">收录增长率</span>
                <span className={`font-medium ${
                  (healthAnalysis?.indexing.weeklyChangePercent || 0) >= 0
                    ? "text-emerald-600"
                    : "text-rose-600"
                }`}>
                  {(healthAnalysis?.indexing.weeklyChangePercent || 0) >= 0
                    ? "+"
                    : ""}
                  {((healthAnalysis?.indexing.weeklyChangePercent || 0) * 100).toFixed(2)}%
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                  (healthAnalysis?.indexing.weeklyChangePercent || 0) >= 0
                    ? "bg-emerald-500"
                    : "bg-rose-500"
                }`}
                  style={{
                    width: `${Math.min(
                      Math.abs(healthAnalysis?.indexing.weeklyChangePercent || 0) * 10 * 100,
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100">
              <div className="flex items-center gap-2 mb-2">
                <Info className="w-4 h-4 text-blue-500" />
                <span className="text-sm text-gray-600">建议</span>
              </div>
              <ul className="text-sm text-gray-500 space-y-1">
                <li>• 优先修复严重错误</li>
                <li>• 定期检查 404 页面</li>
                <li>• 优化 sitemap 提交</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Health;
