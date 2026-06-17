// 指标卡片组件

import React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatNumber, formatPercent, formatDecimal } from "@/utils/format";

interface MetricCardProps {
  title: string;
  value?: number;
  format?: "number" | "percent" | "decimal" | "duration";
  children?: React.ReactNode;
  change?: number;
  changeIsPercentage?: boolean;
  prefix?: string;
  suffix?: string;
  icon?: React.ReactNode;
  trend?: "up" | "down" | "stable";
  gradient?: string;
  className?: string;
  miniChart?: React.ReactNode;
  invertChange?: boolean;
}

export function MetricCard({
  title,
  value,
  format = "number",
  change,
  changeIsPercentage = true,
  prefix = "",
  suffix = "",
  icon,
  trend,
  gradient,
  className = "",
  miniChart,
  invertChange = false,
  children,
}: MetricCardProps) {
  const formatValue = () => {
    switch (format) {
      case "percent":
        return formatPercent(value);
      case "decimal":
        return formatDecimal(value, 1);
      case "duration":
        const mins = Math.floor(value / 60);
        const secs = Math.round(value % 60);
        return `${mins}m ${secs}s`;
      default:
        return formatNumber(value);
    }
  };

  const getTrendIcon = () => {
    if (trend === "up" || (change !== undefined && change > 0)) {
      return <TrendingUp className="w-4 h-4" />;
    }
    if (trend === "down" || (change !== undefined && change < 0)) {
      return <TrendingDown className="w-4 h-4" />;
    }
    return <Minus className="w-4 h-4" />;
  };

  const getTrendColor = () => {
    const isPositive = trend === "up" || (change !== undefined && change > 0);
    const isNegative = trend === "down" || (change !== undefined && change < 0);

    if (invertChange) {
      if (isNegative) return "text-emerald-500";
      if (isPositive) return "text-rose-500";
    } else {
      if (isPositive) return "text-emerald-500";
      if (isNegative) return "text-rose-500";
    }
    return "text-gray-500";
  };

  const formatChange = () => {
    if (change === undefined) return null;
    const sign = change > 0 ? "+" : "";
    if (changeIsPercentage) {
      return `${sign}${(change * 100).toFixed(1)}%`;
    }
    return `${sign}${change.toFixed(1)}`;
  };

  return (
    <div
      className={cn(
        "bg-white rounded-xl shadow-card border border-gray-100 p-5 relative overflow-hidden",
        className
      )}
      style={gradient ? { background: gradient } : undefined}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-sm font-medium text-gray-500">{title}</span>
        {icon && (
          <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600">
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-end justify-between">
        <div className="flex-1">
          {children ? (
            children
          ) : (
            <>
              <div className="font-display font-bold text-2xl text-gray-900 number-roll">
                {prefix}
                {formatValue()}
                {suffix}
              </div>
              {change !== undefined && (
                <div
                  className={cn(
                    "flex items-center gap-1 mt-2 text-xs font-medium",
                    getTrendColor()
                  )}
                >
                  {getTrendIcon()}
                  <span>{formatChange()}</span>
                  <span className="text-gray-400 font-normal"> 较上期</span>
                </div>
              )}
            </>
          )}
        </div>
        {miniChart && !children && <div className="w-24 h-12">{miniChart}</div>}
      </div>
    </div>
  );
}

export default MetricCard;
