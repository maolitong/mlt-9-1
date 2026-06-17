// 顶部 Header 组件

import React from "react";
import { Calendar, RefreshCw, Download, Bell, Moon, Sun } from "lucide-react";
import { formatDateRange } from "@/utils/format";

interface HeaderProps {
  title: string;
  subtitle?: string;
  dateRange: { start: string; end: string };
  onDateRangeChange?: () => void;
  onRefresh?: () => void;
  onExport?: () => void;
  isRefreshing?: boolean;
}

export function Header({
  title,
  subtitle,
  dateRange,
  onDateRangeChange,
  onRefresh,
  onExport,
  isRefreshing = false,
}: HeaderProps) {
  return (
    <header className="h-16 bg-white/80 backdrop-blur-sm border-b border-gray-100 flex items-center justify-between px-6 sticky top-0 z-30">
      <div>
        <h1 className="font-display font-bold text-xl text-gray-900">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onDateRangeChange}
          className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Calendar className="w-4 h-4" />
          <span>{formatDateRange(dateRange.start, dateRange.end)}</span>
        </button>

        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          title="刷新数据"
        >
          <RefreshCw
            className={`w-5 h-5 ${isRefreshing ? "animate-spin" : ""}`}
          />
        </button>

        <button
          onClick={onExport}
          className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>导出</span>
        </button>
      </div>
    </header>
  );
}

export default Header;
