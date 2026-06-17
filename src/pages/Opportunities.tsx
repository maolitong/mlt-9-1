// 内容机会页面

import React, { useState, useMemo } from "react";
import { Lightbulb, TrendingUp, Target, Zap, ArrowRight, Star } from "lucide-react";
import Card from "@/components/layout/Card";
import MetricCard from "@/components/widgets/MetricCard";
import DataTable from "@/components/tables/DataTable";
import StatusBadge from "@/components/widgets/StatusBadge";
import useSeoStore from "@/store/useSeoStore";
import {
  findHighImpLowClickOpportunities,
  findPushOpportunities,
} from "@/modules/contentOpportunity/opportunities";
import { formatNumber, formatPercent, formatDecimal } from "@/utils/format";
import type { OpportunityItem, OpportunityType } from "@/types";

const typeLabels: Record<OpportunityType, string> = {
  high_imp_low_click: "高展示低点击",
  push_rank_11_20: "再推一把",
  long_tail_gap: "长尾词缺口",
  low_ctr_high_pos: "低CTR高排名",
};

const difficultyLabels = {
  easy: "简单",
  medium: "中等",
  hard: "困难",
};

const difficultyColors = {
  easy: "success",
  medium: "warning",
  hard: "critical",
} as const;

const Opportunities: React.FC = () => {
  const { dataset } = useSeoStore();
  const [activeTab, setActiveTab] = useState<"all" | "high_imp_low_click" | "push_rank_11_20">("all");

  const highImpLowClick = useMemo(() => {
    if (!dataset) return null;
    return findHighImpLowClickOpportunities(dataset);
  }, [dataset]);

  const pushOpportunities = useMemo(() => {
    if (!dataset) return null;
    return findPushOpportunities(dataset);
  }, [dataset]);

  const allOpportunities = useMemo(() => {
    const list: OpportunityItem[] = [];
    if (highImpLowClick) list.push(...highImpLowClick.opportunities);
    if (pushOpportunities) list.push(...pushOpportunities.opportunities);
    return list.sort((a, b) => b.priority - a.priority);
  }, [highImpLowClick, pushOpportunities]);

  const filteredOpportunities = useMemo(() => {
    if (activeTab === "all") return allOpportunities;
    if (activeTab === "high_imp_low_click") return highImpLowClick?.opportunities || [];
    return pushOpportunities?.opportunities || [];
  }, [activeTab, allOpportunities, highImpLowClick, pushOpportunities]);

  const columns = [
    {
      key: "priority",
      title: "优先级",
      dataIndex: "priority" as const,
      sortable: true,
      width: 80,
      render: (val: number) => {
        const stars = Math.ceil(val / 20);
        return (
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${
                  i < stars
                    ? "text-amber-400 fill-amber-400"
                    : "text-gray-200"
                }`}
              />
            ))}
          </div>
        );
      },
    },
    {
      key: "type",
      title: "机会类型",
      dataIndex: "type" as const,
      sortable: true,
      width: 130,
      render: (val: OpportunityType) => (
        <StatusBadge
          variant={val === "high_imp_low_click" ? "warning" : "info"}
          size="sm"
        >
          {typeLabels[val]}
        </StatusBadge>
      ),
    },
    {
      key: "keyword",
      title: "关键词",
      dataIndex: "keyword" as const,
      sortable: true,
      width: 220,
      render: (val: string) => (
        <span className="font-medium text-gray-800">{val}</span>
      ),
    },
    {
      key: "landingPage",
      title: "落地页",
      dataIndex: "landingPage" as const,
      width: 200,
      render: (val: string) => (
        <span className="text-sm text-gray-500 font-mono truncate max-w-[200px] inline-block align-bottom">
          {val}
        </span>
      ),
    },
    {
      key: "currentImpressions",
      title: "展示量",
      dataIndex: "currentImpressions" as const,
      sortable: true,
      align: "right" as const,
      format: "number" as const,
    },
    {
      key: "currentCtr",
      title: "当前 CTR",
      dataIndex: "currentCtr" as const,
      sortable: true,
      align: "right" as const,
      format: "percent" as const,
    },
    {
      key: "currentPosition",
      title: "当前排名",
      dataIndex: "currentPosition" as const,
      sortable: true,
      align: "right" as const,
      format: "decimal" as const,
    },
    {
      key: "estimatedGain",
      title: "预计点击增长",
      dataIndex: "estimatedGain" as const,
      sortable: true,
      align: "right" as const,
      render: (val: { clicks: number; impressions: number }) => (
        <span className="text-emerald-600 font-medium">
          +{formatNumber(val.clicks)}
        </span>
      ),
    },
    {
      key: "difficulty",
      title: "难度",
      dataIndex: "difficulty" as const,
      sortable: true,
      align: "center" as const,
      render: (val: string) => (
        <StatusBadge
          variant={difficultyColors[val as keyof typeof difficultyColors] || "neutral"}
          size="sm"
        >
          {difficultyLabels[val as keyof typeof difficultyLabels]}
        </StatusBadge>
      ),
    },
    {
      key: "action",
      title: "操作",
      dataIndex: "keyword" as const,
      align: "center" as const,
      render: () => (
        <button className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 text-sm font-medium">
          优化 <ArrowRight className="w-3.5 h-3.5" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6 p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="机会总数"
          value={allOpportunities.length}
          format="number"
          icon={<Lightbulb className="w-5 h-5 text-amber-500" />}
          gradient="linear-gradient(135deg, #FFF7ED, #FEF3C7)"
        />
        <MetricCard
          title="高展示低点击"
          value={highImpLowClick?.opportunities.length || 0}
          format="number"
          icon={<Target className="w-5 h-5" />}
        />
        <MetricCard
          title="再推一把 (11-20名)"
          value={pushOpportunities?.totalCount || 0}
          format="number"
          icon={<TrendingUp className="w-5 h-5" />}
        />
        <MetricCard
          title="预计可获点击"
          value={
            (highImpLowClick?.potentialClicks || 0) +
            (pushOpportunities?.estimatedGain.clicks || 0)
          }
          format="number"
          change={0.12}
          icon={<Zap className="w-5 h-5 text-amber-500" />}
        />
      </div>

      <div className="flex gap-1 p-1 bg-gray-100 rounded-lg w-fit">
        {[
          { key: "all", label: "全部机会" },
          { key: "high_imp_low_click", label: "高展示低点击" },
          { key: "push_rank_11_20", label: "再推一把" },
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="高展示低点击机会" subtitle="CTR 低于均值，优化标题和描述可提升点击" className="lg:col-span-1">
          <div className="space-y-3">
            {highImpLowClick?.opportunities.slice(0, 5).map((opp, idx) => (
              <div
                key={opp.id}
                className="p-3 bg-amber-50/50 rounded-lg border border-amber-100 hover:border-amber-200 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="font-medium text-gray-800 text-sm truncate max-w-[180px]">
                    {opp.keyword}
                  </span>
                  <StatusBadge variant="warning" size="sm">
                    高展示低点击
                  </StatusBadge>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>展示 {formatNumber(opp.currentImpressions)}</span>
                  <span className="text-emerald-600 font-medium">
                    +{formatNumber(opp.estimatedGain.clicks)} 点击
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="再推一把机会" subtitle="排名 11-20，进入前 10 名有较大流量提升" className="lg:col-span-1">
          <div className="space-y-3">
            {pushOpportunities?.opportunities.slice(0, 5).map((opp) => (
              <div
                key={opp.id}
                className="p-3 bg-blue-50/50 rounded-lg border border-blue-100 hover:border-blue-200 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="font-medium text-gray-800 text-sm truncate max-w-[180px]">
                    {opp.keyword}
                  </span>
                  <StatusBadge variant="info" size="sm">
                    第{opp.currentPosition.toFixed(0)}名
                  </StatusBadge>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>当前 {formatNumber(opp.currentClicks)} 点击</span>
                  <span className="text-emerald-600 font-medium">
                    +{formatNumber(opp.estimatedGain.clicks)} 点击
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="机会价值概览" subtitle="按优先级排序的前 5 个机会" className="lg:col-span-1">
          <div className="space-y-3">
            {allOpportunities.slice(0, 5).map((opp, idx) => (
              <div
                key={opp.id}
                className="flex items-center gap-3 p-3 bg-gradient-to-r from-primary-50 to-transparent rounded-lg border border-primary-100/50"
              >
                <div className="w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center font-bold text-sm">
                  {idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 text-sm truncate">
                    {opp.keyword}
                  </p>
                  <p className="text-xs text-gray-500">
                    {typeLabels[opp.type]}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-emerald-600">
                    +{formatNumber(opp.estimatedGain.clicks)}
                  </p>
                  <p className="text-xs text-gray-400">预计点击</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="全部机会" subtitle={`共 ${filteredOpportunities.length} 个优化机会`}>
        <DataTable
          columns={columns}
          data={filteredOpportunities}
          searchable
          searchKey="keyword"
          pagination
          pageSize={15}
          striped
          initialSortField="priority"
          initialSortDirection="desc"
        />
      </Card>
    </div>
  );
};

export default Opportunities;
