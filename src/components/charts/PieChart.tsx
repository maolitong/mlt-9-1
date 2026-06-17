// 饼图/环形图组件

import React from "react";
import {
  PieChart as RechartsPie,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { formatNumber } from "@/utils/format";

interface PieChartProps {
  data: Array<{
    name: string;
    value: number;
    color?: string;
  }>;
  height?: number;
  innerRadius?: number;
  outerRadius?: number;
  showLegend?: boolean;
  showLabels?: boolean;
  centerLabel?: string;
  centerValue?: string;
  className?: string;
}

const DEFAULT_COLORS = [
  "#0D9488",
  "#3B82F6",
  "#F59E0B",
  "#8B5CF6",
  "#F43F5E",
  "#10B981",
  "#6366F1",
  "#EC4899",
];

export function PieChart({
  data,
  height = 280,
  innerRadius = 60,
  outerRadius = 90,
  showLegend = true,
  showLabels = false,
  centerLabel,
  centerValue,
  className = "",
}: PieChartProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0);

  const customTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0];
      const percent = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0;
      return (
        <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm">
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="font-medium text-gray-900">{item.name}</span>
          </div>
          <div className="mt-1.5 flex justify-between gap-4">
            <span className="text-gray-500">数值</span>
            <span className="font-medium text-gray-900">
              {formatNumber(item.value)}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-gray-500">占比</span>
            <span className="font-medium text-gray-900">{percent}%</span>
          </div>
        </div>
      );
    }
    return null;
  };

  const renderCustomLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
  }: any) => {
    if (percent < 0.05) return null;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor="middle"
        dominantBaseline="central"
        className="text-xs font-medium"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className={className} style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsPie>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={1}
            dataKey="value"
            label={showLabels ? renderCustomLabel : undefined}
            labelLine={false}
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip content={customTooltip as any} />
          {showLegend && (
            <Legend
              iconType="circle"
              iconSize={8}
              layout="vertical"
              verticalAlign="middle"
              align="right"
              wrapperStyle={{ fontSize: "12px" }}
            />
          )}
          {(centerLabel || centerValue) && (
            <text
              x="50%"
              y="50%"
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-gray-500"
            >
              {centerLabel && (
                <tspan x="50%" dy="-0.8em" className="text-xs">
                  {centerLabel}
                </tspan>
              )}
              {centerValue && (
                <tspan x="50%" dy="1em" className="text-xl font-bold fill-gray-800">
                  {centerValue}
                </tspan>
              )}
            </text>
          )}
        </RechartsPie>
      </ResponsiveContainer>
    </div>
  );
}

export default PieChart;
