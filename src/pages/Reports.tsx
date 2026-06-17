// 报告导出页面

import React, { useState } from "react";
import {
  FileText,
  Download,
  FileSpreadsheet,
  Check,
  Calendar,
  Settings,
  Loader2,
} from "lucide-react";
import Card from "@/components/layout/Card";
import MetricCard from "@/components/widgets/MetricCard";
import StatusBadge from "@/components/widgets/StatusBadge";
import useSeoStore from "@/store/useSeoStore";
import { formatDateRange } from "@/utils/format";
import type { ReportModule, ReportFormat } from "@/types";

const moduleOptions: { id: ReportModule; label: string; icon: string }[] = [
  { id: "overview", label: "总览概览", icon: "📊" },
  { id: "keywords", label: "关键词分析", icon: "🔍" },
  { id: "rankings", label: "排名监控", icon: "📈" },
  { id: "traffic", label: "流量来源", icon: "🌐" },
  { id: "opportunities", label: "内容机会", icon: "💡" },
  { id: "health", label: "技术健康", icon: "❤️" },
  { id: "alerts", label: "预警中心", icon: "🔔" },
];

const Reports: React.FC = () => {
  const { dataset, dateRange } = useSeoStore();
  const [format, setFormat] = useState<ReportFormat>("pdf");
  const [selectedModules, setSelectedModules] = useState<ReportModule[]>([
    "overview",
    "keywords",
    "traffic",
  ]);
  const [reportTitle, setReportTitle] = useState("SEO 分析报告");
  const [includeCharts, setIncludeCharts] = useState(true);
  const [includeRawData, setIncludeRawData] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<string | null>(null);

  const toggleModule = (moduleId: ReportModule) => {
    setSelectedModules((prev) =>
      prev.includes(moduleId)
        ? prev.filter((m) => m !== moduleId)
        : [...prev, moduleId]
    );
  };

  const generateReport = async () => {
    setIsGenerating(true);
    setGeneratedReport(null);

    await new Promise((resolve) => setTimeout(resolve, 1500));

    const fileName = `${reportTitle}_${dateRange.start}_${dateRange.end}.${format}`;
    setGeneratedReport(fileName);
    setIsGenerating(false);
  };

  const downloadReport = () => {
    if (!dataset) return;

    if (format === "csv") {
      const headers = ["关键词", "展示量", "点击量", "CTR", "平均排名", "分类"];
      const rows = dataset.keywords.slice(0, 50).map((kw) => [
        kw.keyword,
        kw.impressions,
        kw.clicks,
        (kw.ctr * 100).toFixed(2) + "%",
        kw.avgPosition.toFixed(1),
        kw.category === "brand" ? "品牌词" : kw.category === "long-tail" ? "长尾词" : "其他",
      ]);

      const csvContent = [
        headers.join(","),
        ...rows.map((row) => row.join(",")),
      ].join("\n");

      const blob = new Blob(["\uFEFF" + csvContent], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = generatedReport || "seo_report.csv";
      link.click();
      URL.revokeObjectURL(url);
    } else {
      alert("PDF 导出功能需要 html2canvas + jspdf 配合实现，这里演示核心数据流。CSV 导出已可用。");
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card title="报告设置">
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  报告标题
                </label>
                <input
                  type="text"
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  报告范围
                </label>
                <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 rounded-lg text-sm text-gray-600">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span>{formatDateRange(dateRange.start, dateRange.end)}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  导出格式
                </label>
                <div className="flex gap-3">
                  {[
                    {
                      id: "pdf",
                      label: "PDF 报告",
                      desc: "适合打印和分享",
                      icon: FileText,
                    },
                    {
                      id: "csv",
                      label: "CSV 数据",
                      desc: "原始数据导出",
                      icon: FileSpreadsheet,
                    },
                  ].map((fmt) => (
                    <button
                      key={fmt.id}
                      onClick={() => setFormat(fmt.id as ReportFormat)}
                      className={`flex-1 p-4 rounded-xl border-2 text-left transition-all ${
                        format === fmt.id
                          ? "border-primary-500 bg-primary-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            format === fmt.id
                              ? "bg-primary-500 text-white"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          <fmt.icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p
                            className={`font-medium ${
                              format === fmt.id
                                ? "text-primary-700"
                                : "text-gray-800"
                            }`}
                          >
                            {fmt.label}
                          </p>
                          <p className="text-xs text-gray-500">{fmt.desc}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  包含模块
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {moduleOptions.map((mod) => (
                    <button
                      key={mod.id}
                      onClick={() => toggleModule(mod.id)}
                      className={`flex items-center gap-2 p-3 rounded-lg border transition-all ${
                        selectedModules.includes(mod.id)
                          ? "border-primary-300 bg-primary-50 text-primary-700"
                          : "border-gray-200 hover:border-gray-300 text-gray-600"
                      }`}
                    >
                      <span className="text-lg">{mod.icon}</span>
                      <span className="text-sm font-medium">{mod.label}</span>
                      {selectedModules.includes(mod.id) && (
                        <Check className="w-4 h-4 ml-auto" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeCharts}
                    onChange={(e) => setIncludeCharts(e.target.checked)}
                    className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700">包含图表</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeRawData}
                    onChange={(e) => setIncludeRawData(e.target.checked)}
                    className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700">包含原始数据</span>
                </label>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="报告预览">
            <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-display font-bold text-gray-900">
                    {reportTitle}
                  </p>
                  <p className="text-sm text-gray-500">
                    {formatDateRange(dateRange.start, dateRange.end)}
                  </p>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                {selectedModules.map((mod) => {
                  const opt = moduleOptions.find((m) => m.id === mod);
                  return (
                    <div
                      key={mod}
                      className="flex items-center gap-2 text-sm text-gray-600"
                    >
                      <span>{opt?.icon}</span>
                      <span>{opt?.label}</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-400 pt-3 border-t border-gray-200">
                <Settings className="w-3.5 h-3.5" />
                <span>
                  {includeCharts ? "含图表" : "无图表"} ·{" "}
                  {includeRawData ? "含原始数据" : "无原始数据"}
                </span>
              </div>
            </div>

            {generatedReport && (
              <div className="mt-4 p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-emerald-600" />
                  <span className="text-sm font-medium text-emerald-700">
                    报告已生成
                  </span>
                </div>
                <p className="text-xs text-emerald-600 mt-1 font-mono">
                  {generatedReport}
                </p>
              </div>
            )}
          </Card>

          <Card>
            <button
              onClick={generateReport}
              disabled={isGenerating || selectedModules.length === 0}
              className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  生成中...
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  生成报告
                </>
              )}
            </button>

            {generatedReport && (
              <button
                onClick={downloadReport}
                className="w-full mt-3 py-3 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                下载报告
              </button>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Reports;
