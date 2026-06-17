// 面积图组件 - 基于 LineChart 封装

import React from "react";
import LineChart from "./LineChart";

interface AreaChartProps {
  data: any[];
  series: Array<{
    key: string;
    name: string;
    color: string;
    strokeWidth?: number;
  }>;
  xAxisKey?: string;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  smooth?: boolean;
  yAxisFormatter?: (value: number) => string;
  stacked?: boolean;
  className?: string;
}

export function AreaChart(props: AreaChartProps) {
  const areaSeries = props.series.map((s) => ({
    ...s,
    type: "area" as const,
  }));

  return (
    <LineChart
      {...props}
      series={areaSeries}
      className={props.className}
    />
  );
}

export default AreaChart;
