// 卡片组件

import React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  hoverable?: boolean;
  gradient?: boolean;
  className?: string;
}

export function Card({
  children,
  title,
  subtitle,
  hoverable = false,
  gradient = false,
  className = "",
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "bg-white rounded-xl shadow-card border border-gray-100 overflow-hidden",
        hoverable && "card-hover cursor-pointer",
        gradient &&
          "bg-gradient-to-br from-primary-50 to-white border-primary-100",
        className
      )}
      {...props}
    >
      {(title || subtitle) && (
        <div className="px-6 py-4 border-b border-gray-100">
          {title && (
            <h3 className="font-display font-semibold text-gray-900 text-base">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
          )}
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
}

export default Card;
