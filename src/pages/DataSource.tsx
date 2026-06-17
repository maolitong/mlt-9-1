// 数据接入页面

import React, { useState, useRef } from "react";
import {
  Upload,
  Database,
  FileText,
  Check,
  RefreshCw,
  UploadCloud,
  FileSpreadsheet,
  AlertCircle,
} from "lucide-react";
import Card from "@/components/layout/Card";
import MetricCard from "@/components/widgets/MetricCard";
import StatusBadge from "@/components/widgets/StatusBadge";
import useSeoStore from "@/store/useSeoStore";
import { formatDate } from "@/utils/format";

const DataSource: React.FC = () => {
  const { dataset, dataSource, loadStubData, loadCsvData, isLoading } =
    useSeoStore();
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files).filter((f) =>
        f.name.toLowerCase().endsWith(".csv")
      );
      setUploadedFiles(files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setUploadedFiles(Array.from(e.target.files));
    }
  };

  const handleUpload = async () => {
    if (uploadedFiles.length > 0) {
      await loadCsvData(uploadedFiles);
    }
  };

  const dataSources = [
    {
      id: "stub",
      name: "演示数据",
      desc: "内置模拟数据，用于快速体验",
      icon: Database,
      active: dataSource === "stub",
    },
    {
      id: "csv",
      name: "CSV 导入",
      desc: "上传 GSC / GA 导出的 CSV 文件",
      icon: FileSpreadsheet,
      active: dataSource === "csv",
    },
  ];

  return (
    <div className="space-y-6 p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="数据源选择">
          <div className="space-y-3">
            {dataSources.map((source) => (
              <button
                key={source.id}
                onClick={() => source.id === "stub" && loadStubData()}
                className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                  source.active
                    ? "border-primary-500 bg-primary-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      source.active
                        ? "bg-primary-500 text-white"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    <source.icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <p
                      className={`font-display font-semibold ${
                        source.active
                          ? "text-primary-700"
                          : "text-gray-800"
                      }`}
                    >
                      {source.name}
                    </p>
                    <p className="text-sm text-gray-500">{source.desc}</p>
                  </div>
                  {source.active && (
                    <StatusBadge variant="success" size="sm">
                      当前
                    </StatusBadge>
                  )}
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card title="当前数据状态">
          {dataset ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <MetricCard
                  title="关键词数"
                  value={dataset.metadata.totalKeywords}
                  format="number"
                />
                <MetricCard
                  title="页面数"
                  value={dataset.metadata.totalPages}
                  format="number"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">数据来源</span>
                  <span className="font-medium text-gray-800">
                    {dataset.metadata.dataSource === "stub"
                      ? "演示数据"
                      : "CSV 上传"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">数据范围</span>
                  <span className="font-medium text-gray-800">
                    {formatDate(dataset.dateRange.start)} -{" "}
                    {formatDate(dataset.dateRange.end)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">最后更新</span>
                  <span className="font-medium text-gray-800">
                    {formatDate(dataset.metadata.lastUpdated)}
                  </span>
                </div>
              </div>

              <button
                onClick={loadStubData}
                disabled={isLoading}
                className="w-full mt-2 py-2.5 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-gray-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`}
                />
                刷新数据
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <AlertCircle className="w-10 h-10 text-gray-300 mb-3" />
              <p className="text-gray-500">暂无数据</p>
              <p className="text-sm text-gray-400 mt-1">
                请选择数据源以开始分析
              </p>
            </div>
          )}
        </Card>
      </div>

      <Card
        title="CSV 上传"
        subtitle="支持 Google Search Console 和 Google Analytics 导出的 CSV 文件"
      >
        <div
          className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all ${
            dragActive
              ? "border-primary-500 bg-primary-50"
              : "border-gray-200 hover:border-gray-300 bg-gray-50/50"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div className="flex flex-col items-center">
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${
                dragActive ? "bg-primary-100" : "bg-white shadow-sm"
              }`}
            >
              <UploadCloud
                className={`w-8 h-8 ${
                  dragActive ? "text-primary-600" : "text-gray-400"
                }`}
              />
            </div>
            <p className="text-gray-700 font-medium mb-1">
              拖拽 CSV 文件到此处
            </p>
            <p className="text-sm text-gray-400 mb-4">
              或点击下方按钮选择文件
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              multiple
              onChange={handleFileInput}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-5 py-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-medium rounded-lg transition-colors text-sm"
            >
              选择文件
            </button>
          </div>
        </div>

        {uploadedFiles.length > 0 && (
          <div className="mt-4 space-y-2">
            {uploadedFiles.map((file, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-100"
              >
                <FileText className="w-5 h-5 text-primary-500" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-400">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <StatusBadge variant="success" size="sm">
                  已选择
                </StatusBadge>
              </div>
            ))}

            <button
              onClick={handleUpload}
              disabled={isLoading}
              className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Upload className="w-5 h-5" />
              导入数据
            </button>
          </div>
        )}

        <div className="mt-6 p-4 bg-blue-50/50 rounded-xl border border-blue-100">
          <h4 className="font-medium text-blue-800 text-sm mb-2">支持的 CSV 格式</h4>
          <ul className="text-xs text-blue-600 space-y-1">
            <li>• Google Search Console - 搜索效果数据</li>
            <li>• Google Search Console - 索引覆盖数据</li>
            <li>• Google Analytics - 渠道获取数据</li>
            <li>• Google Analytics - 着陆页数据</li>
          </ul>
        </div>
      </Card>

      <Card title="数据清洗说明">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: "字段映射",
              desc: "自动识别 CSV 表头并映射到标准字段",
              icon: "🔗",
            },
            {
              title: "去重与清洗",
              desc: "去除重复数据，填充缺失值，处理异常值",
              icon: "🧹",
            },
            {
              title: "指标计算",
              desc: "自动计算 CTR、平均排名、跳出率等衍生指标",
              icon: "📊",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-4 bg-gray-50 rounded-xl"
            >
              <div className="text-2xl mb-2">{item.icon}</div>
              <h4 className="font-medium text-gray-800 text-sm">{item.title}</h4>
              <p className="text-xs text-gray-500 mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default DataSource;
