// 状态徽章组件

import React from "react";
import { cn } from "@/lib/utils";
import type { AlertSeverity, ErrorSeverity } from "@/types";

interface StatusBadgeProps {
  variant?: AlertSeverity | ErrorSeverity | "success" | "info" | "warning" | "neutral";
  children: React.ReactNode;
  size?: "sm" | "md";
  dot?: boolean;
  className?: string;
}

const variantStyles: Record<string, string> = {
  critical: "bg-rose-50 text-rose-700 border-rose-200",
  warning: "bg-amber-50 text-amber-700 border-amber-200",
  info: "bg-blue-50 text-blue-700 border-blue-200",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  neutral: "bg-gray-100 text-gray-600 border-gray-200",
};

const dotColors: Record<string, string> = {
  critical: "bg-rose-500",
  warning: "bg-amber-500",
  info: "bg-blue-500",
  success: "bg-emerald-500",
  neutral: "bg-gray-400",
};

export function StatusBadge({
  variant = "neutral",
  children,
  size = "md",
  dot = true,
  className = "",
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-medium",
        size === "sm" ? "text-xs" : "text-sm",
        variantStyles[variant] || variantStyles.neutral,
        className
      )}
    >
      {dot && (
        <span
          className={cn("w-1.5 h-1.5 rounded-full", dotColors[variant] || dotColors.neutral)}
        />
      )}
      {children}
    </span>
  );
}

export default StatusBadge;
