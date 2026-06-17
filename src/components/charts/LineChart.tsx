// 折线图组件

import React from "react";
import {
  LineChart as RechartsLine,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Area,
  AreaChart as RechartsArea,
} from "recharts";
import { formatDateShort, formatNumber } from "@/utils/format";

interface ChartDataPoint {
  date?: string;
  name?: string;
  [key: string]: any;
}

interface LineChartProps {
  data: ChartDataPoint[];
  series: Array<{
    key: string;
    name: string;
    color: string;
    strokeWidth?: number;
    type?: "line" | "area";
  }>;
  xAxisKey?: string;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  smooth?: boolean;
  yAxisFormatter?: (value: number) => string;
  className?: string;
}

export function LineChart({
  data,
  series,
  xAxisKey = "date",
  height = 280,
  showGrid = true,
  showLegend = true,
  smooth = true,
  yAxisFormatter,
  className = "",
}: LineChartProps) {
  const formatXAxis = (value: string) => {
    if (xAxisKey === "date" || value.match(/^\d{4}-\d{2}-\d{2}$/)) {
      return formatDateShort(value);
    }
    return value;
  };

  const customTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm">
          <p className="font-medium text-gray-900 mb-2">
            {formatXAxis(label)}
          </p>
          {payload.map((entry: any, idx: number) => (
            <div key={idx} className="flex items-center gap-2 mb-1">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-gray-600">{entry.name}</span>
              <span className="font-medium text-gray-900 ml-auto">
                {yAxisFormatter
                  ? yAxisFormatter(entry.value)
                  : formatNumber(entry.value)}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const hasArea = series.some((s) => s.type === "area");

  const ChartComponent = hasArea ? RechartsArea : RechartsLine;

  return (
    <div className={className} style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ChartComponent data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          {showGrid && (
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          )}
          <XAxis
            dataKey={xAxisKey}
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            axisLine={{ stroke: "#e2e8f0" }}
            tickLine={false}
            tickFormatter={formatXAxis as any}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#94a3b8" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={yAxisFormatter || formatNumber}
            width={50}
          />
          <Tooltip content={customTooltip as any} />
          {showLegend && (
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{
                fontSize: "12px",
                paddingTop: "10px",
              }}
            />
          )}
          {series.map((s) =>
            s.type === "area" ? (
              <Area
                key={s.key}
                type={smooth ? "monotone" : "linear"}
                dataKey={s.key}
                name={s.name}
                stroke={s.color}
                strokeWidth={s.strokeWidth || 2}
                fill={`${s.color}20`}
              />
            ) : (
              <Line
                key={s.key}
                type={smooth ? "monotone" : "linear"}
                dataKey={s.key}
                name={s.name}
                stroke={s.color}
                strokeWidth={s.strokeWidth || 2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            )
          )}
        </ChartComponent>
      </ResponsiveContainer>
    </div>
  );
}

export default LineChart;
