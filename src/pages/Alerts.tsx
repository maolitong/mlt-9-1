// 预警中心页面

import React, { useState, useMemo } from "react";
import { Bell, AlertTriangle, AlertCircle, Info, Settings, TrendingDown, BarChart3, Search } from "lucide-react";
import Card from "@/components/layout/Card";
import MetricCard from "@/components/widgets/MetricCard";
import StatusBadge from "@/components/widgets/StatusBadge";
import DataTable from "@/components/tables/DataTable";
import useSeoStore from "@/store/useSeoStore";
import { analyzeAlerts } from "@/modules/alerting";
import { defaultThresholds } from "@/modules/alerting/rules";
import { formatNumber, formatDate } from "@/utils/format";
import type { Alert, AlertSeverity, AlertType } from "@/types";

const typeLabels: Record<AlertType, string> = {
  rank_drop: "排名大跌",
  traffic_drop: "流量下跌",
  ctr_drop: "CTR 下降",
  impression_drop: "展示量下降",
  crawl_error_spike: "抓取错误激增",
  indexing_drop: "收录量下降",
  opportunity_detected: "机会发现",
};

const Alerts: React.FC = () => {
  const { dataset, alertThresholds, updateAlertThreshold } = useSeoStore();
  const [activeTab, setActiveTab] = useState<"all" | AlertSeverity>("all");
  const [showSettings, setShowSettings] = useState(false);

  const alertAnalysis = useMemo(() => {
    if (!dataset) return null;
    return analyzeAlerts(dataset, alertThresholds);
  }, [dataset, alertThresholds]);

  const filteredAlerts = useMemo(() => {
    if (!alertAnalysis) return [];
    if (activeTab === "all") return alertAnalysis.alerts;
    return alertAnalysis.alerts.filter((a) => a.severity === activeTab);
  }, [alertAnalysis, activeTab]);

  const alertColumns = [
    {
      key: "severity",
      title: "级别",
      dataIndex: "severity" as const,
      width: 80,
      align: "center" as const,
      render: (val: AlertSeverity) => (
        <StatusBadge
          variant={val}
          size="sm"
        >
          {val === "critical" ? "严重" : val === "warning" ? "警告" : "提示"}
        </StatusBadge>
      ),
    },
    {
      key: "type",
      title: "类型",
      dataIndex: "type" as const,
      width: 120,
      render: (val: AlertType) => (
        <span className="font-medium text-gray-700">{typeLabels[val]}</span>
      ),
    },
    {
      key: "title",
      title: "预警标题",
      dataIndex: "title" as const,
      sortable: true,
      render: (val: string) => (
        <span className="font-medium text-gray-800">{val}</span>
      ),
    },
    {
      key: "description",
      title: "详细描述",
      dataIndex: "description" as const,
      render: (val: string) => (
        <span className="text-sm text-gray-500">{val}</span>
      ),
    },
    {
      key: "changePercent",
      title: "变动幅度",
      dataIndex: "changePercent" as const,
      sortable: true,
      align: "right" as const,
      render: (val: number) => {
        const negative = val < 0;
        return (
          <span
            className={`font-medium ${
              negative ? "text-rose-600" : "text-emerald-600"
            }`}
          >
            {val > 0 ? "+" : ""}
            {(val * 100).toFixed(1)}%
          </span>
        );
      },
    },
    {
      key: "date",
      title: "日期",
      dataIndex: "date" as const,
      sortable: true,
      align: "right" as const,
      render: (val: string) => formatDate(val),
    },
  ];

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 flex-1">
          <MetricCard
            title="预警总数"
            value={alertAnalysis?.alerts.length || 0}
            format="number"
            icon={<Bell className="w-5 h-5" />}
          />
          <MetricCard
            title="严重预警"
            value={alertAnalysis?.criticalCount || 0}
            format="number"
            icon={<AlertCircle className="w-5 h-5 text-rose-500" />}
          />
          <MetricCard
            title="警告预警"
            value={alertAnalysis?.warningCount || 0}
            format="number"
            icon={<AlertTriangle className="w-5 h-5 text-amber-500" />}
          />
          <MetricCard
            title="提示信息"
            value={alertAnalysis?.infoCount || 0}
            format="number"
            icon={<Info className="w-5 h-5 text-blue-500" />}
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
          {[
            { key: "all", label: "全部" },
            { key: "critical", label: "严重" },
            { key: "warning", label: "警告" },
            { key: "info", label: "提示" },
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

        <button
          onClick={() => setShowSettings(!showSettings)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Settings className="w-4 h-4" />
          阈值设置
        </button>
      </div>

      {showSettings && (
        <Card title="预警阈值设置" subtitle="自定义各预警项的触发阈值">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {alertThresholds.map((th) => (
              <div
                key={th.type}
                className="p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium text-gray-800">{th.name}</span>
                  <StatusBadge variant={th.severity} size="sm">
                    {th.severity === "critical"
                      ? "严重"
                      : th.severity === "warning"
                      ? "警告"
                      : "提示"}
                  </StatusBadge>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={th.type.includes("rank") ? 1 : 5}
                    max={th.type.includes("rank") ? 20 : 50}
                    value={th.currentValue}
                    onChange={(e) =>
                      updateAlertThreshold(th.type, Number(e.target.value))
                    }
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-sm font-medium text-gray-800 min-w-[60px] text-right">
                    {th.currentValue}
                    {th.unit}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  默认值: {th.defaultValue}
                  {th.unit}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card title="预警列表" subtitle={`共 ${filteredAlerts.length} 条预警`}>
        <DataTable
          columns={alertColumns as any}
          data={filteredAlerts}
          searchable
          searchKey="title"
          pagination
          pageSize={15}
          striped
          initialSortField="severity"
          initialSortDirection="asc"
        />
      </Card>
    </div>
  );
};

export default Alerts;
