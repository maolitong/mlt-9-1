// 侧边栏导航组件

import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Search,
  TrendingUp,
  Users,
  Lightbulb,
  Activity,
  Bell,
  FileText,
  Database,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const menuGroups = [
  {
    group: "概览",
    items: [
      {
        id: "dashboard",
        label: "总览仪表盘",
        icon: LayoutDashboard,
        path: "/",
      },
    ],
  },
  {
    group: "分析",
    items: [
      {
        id: "keywords",
        label: "关键词分析",
        icon: Search,
        path: "/keywords",
      },
      {
        id: "rankings",
        label: "排名监控",
        icon: TrendingUp,
        path: "/rankings",
      },
      {
        id: "traffic",
        label: "流量来源",
        icon: Users,
        path: "/traffic",
      },
      {
        id: "opportunities",
        label: "内容机会",
        icon: Lightbulb,
        path: "/opportunities",
      },
    ],
  },
  {
    group: "监控",
    items: [
      {
        id: "health",
        label: "技术健康",
        icon: Activity,
        path: "/health",
      },
      {
        id: "alerts",
        label: "预警中心",
        icon: Bell,
        path: "/alerts",
        badge: "",
      },
    ],
  },
  {
    group: "工具",
    items: [
      {
        id: "reports",
        label: "报告导出",
        icon: FileText,
        path: "/reports",
      },
      {
        id: "data-source",
        label: "数据接入",
        icon: Database,
        path: "/data-source",
      },
    ],
  },
];

interface SidebarProps {
  alertCount?: number;
}

export function Sidebar({ alertCount = 0 }: SidebarProps) {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-screen bg-white border-r border-gray-200 transition-all duration-300 z-40 flex flex-col",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex items-center h-16 px-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center flex-shrink-0">
            <Search className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-display font-bold text-gray-900 text-base leading-tight">
                SEO 分析
              </span>
              <span className="text-xs text-gray-400">Search Insights</span>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        {menuGroups.map((group, gIdx) => (
          <div key={gIdx} className="mb-4">
            {!collapsed && (
              <div className="px-4 mb-2">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  {group.group}
                </span>
              </div>
            )}
            <div className="space-y-0.5 px-2">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <NavLink
                    key={item.id}
                    to={item.path}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-primary-50 text-primary-700"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                      collapsed && "justify-center px-0"
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon
                      className={cn(
                        "w-5 h-5 flex-shrink-0",
                        isActive ? "text-primary-600" : "text-gray-400"
                      )}
                    />
                    {!collapsed && (
                      <>
                        <span className="flex-1">{item.label}</span>
                        {item.id === "alerts" && alertCount > 0 && (
                          <span className="px-1.5 py-0.5 text-xs font-semibold bg-rose-500 text-white rounded-full min-w-[20px] text-center">
                            {alertCount > 99 ? "99+" : alertCount}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-center h-12 border-t border-gray-100 text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors"
        title={collapsed ? "展开侧边栏" : "收起侧边栏"}
      >
        {collapsed ? (
          <ChevronRight className="w-5 h-5" />
        ) : (
          <ChevronLeft className="w-5 h-5" />
        )}
      </button>
    </aside>
  );
}

export default Sidebar;
