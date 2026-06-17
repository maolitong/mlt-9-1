// 数据表格组件

import React, { useState, useMemo } from "react";
import { ChevronUp, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatNumber, formatPercent, formatDecimal, formatDuration } from "@/utils/format";

export interface ColumnDef<T> {
  key: keyof T | string;
  title: string;
  dataIndex?: keyof T;
  width?: number | string;
  sortable?: boolean;
  align?: "left" | "center" | "right";
  format?: "number" | "percent" | "decimal" | "duration" | "text";
  render?: (value: any, record: T, index: number) => React.ReactNode;
}

interface DataTableProps<T extends Record<string, any>> {
  columns: ColumnDef<T>[];
  data: T[];
  searchable?: boolean;
  searchKey?: keyof T;
  pagination?: boolean;
  pageSize?: number;
  striped?: boolean;
  loading?: boolean;
  emptyText?: string;
  className?: string;
  onRowClick?: (record: T, index: number) => void;
  initialSortField?: string;
  initialSortDirection?: "asc" | "desc";
}

function DataTableInner<T extends Record<string, any>>({
  columns,
  data,
  searchable = false,
  searchKey,
  pagination = true,
  pageSize = 10,
  striped = true,
  loading = false,
  emptyText = "暂无数据",
  className = "",
  onRowClick,
  initialSortField,
  initialSortDirection = "desc",
}: DataTableProps<T>) {
  const [sortField, setSortField] = useState<string | null>(
    initialSortField || null
  );
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">(
    initialSortDirection
  );
  const [searchText, setSearchText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredData = useMemo(() => {
    if (!searchable || !searchText || !searchKey) return data;
    return data.filter((item) =>
      String(item[searchKey])
        .toLowerCase()
        .includes(searchText.toLowerCase())
    );
  }, [data, searchable, searchKey, searchText]);

  const sortedData = useMemo(() => {
    if (!sortField) return filteredData;

    return [...filteredData].sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];

      if (typeof valA === "number" && typeof valB === "number") {
        return sortDirection === "asc" ? valA - valB : valB - valA;
      }

      const strA = String(valA || "");
      const strB = String(valB || "");
      return sortDirection === "asc"
        ? strA.localeCompare(strB)
        : strB.localeCompare(strA);
    });
  }, [filteredData, sortField, sortDirection]);

  const paginatedData = useMemo(() => {
    if (!pagination) return sortedData;
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, pagination, currentPage, pageSize]);

  const totalPages = pagination ? Math.ceil(sortedData.length / pageSize) : 1;

  const handleSort = (col: ColumnDef<T>) => {
    if (!col.sortable) return;

    const field = String(col.key);
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const formatValue = (value: any, format?: string) => {
    if (value === null || value === undefined) return "-";
    switch (format) {
      case "number":
        return formatNumber(value as number);
      case "percent":
        return formatPercent(value as number);
      case "decimal":
        return formatDecimal(value as number, 1);
      case "duration":
        return formatDuration(value as number);
      default:
        return value;
    }
  };

  return (
    <div className={cn("bg-white rounded-xl border border-gray-100 overflow-hidden", className)}>
      {searchable && (
        <div className="p-4 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索..."
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors"
            />
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {columns.map((col) => (
                <th
                  key={String(col.key)}
                  className={cn(
                    "px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap",
                    col.align === "center" && "text-center",
                    col.align === "right" && "text-right",
                    col.sortable && "cursor-pointer select-none hover:bg-gray-100 transition-colors"
                  )}
                  style={{ width: col.width }}
                  onClick={() => handleSort(col)}
                >
                  <div
                    className={cn(
                      "flex items-center gap-1",
                      col.align === "center" && "justify-center",
                      col.align === "right" && "justify-end"
                    )}
                  >
                    {col.title}
                    {col.sortable && (
                      <span className="flex flex-col">
                        <ChevronUp
                          className={cn(
                            "w-3 h-3 -mb-1 transition-colors",
                            sortField === col.key && sortDirection === "asc"
                              ? "text-primary-600"
                              : "text-gray-300"
                          )}
                        />
                        <ChevronDown
                          className={cn(
                            "w-3 h-3 transition-colors",
                            sortField === col.key && sortDirection === "desc"
                              ? "text-primary-600"
                              : "text-gray-300"
                          )}
                        />
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-gray-400">
                  加载中...
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-gray-400">
                  {emptyText}
                </td>
              </tr>
            ) : (
              paginatedData.map((record, idx) => (
                <tr
                  key={idx}
                  className={cn(
                    "transition-colors",
                    striped && idx % 2 === 1 && "bg-gray-50/50",
                    onRowClick && "cursor-pointer hover:bg-primary-50/50"
                  )}
                  onClick={() => onRowClick?.(record, idx)}
                >
                  {columns.map((col) => {
                    const dataIndex = col.dataIndex || (col.key as keyof T);
                    const value = record[dataIndex];
                    const content = col.render
                      ? col.render(value, record, idx)
                      : formatValue(value, col.format);

                    return (
                      <td
                        key={String(col.key)}
                        className={cn(
                          "px-4 py-3 text-sm text-gray-700 whitespace-nowrap",
                          col.align === "center" && "text-center",
                          col.align === "right" && "text-right font-medium"
                        )}
                      >
                        {content}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && totalPages > 1 && (
        <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
          <span className="text-sm text-gray-500">
            共 {sortedData.length} 条，第 {currentPage} / {totalPages} 页
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              上一页
            </button>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              下一页
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export const DataTable = DataTableInner as typeof DataTableInner & {
  <T extends Record<string, any>>(props: DataTableProps<T>): React.ReactElement;
};

export default DataTable;
