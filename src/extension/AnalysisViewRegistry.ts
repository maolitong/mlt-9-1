// 扩展点 - 分析视图注册中心
// 新增一种分析视图时，只需在这里注册，导航和路由会自动生效

import React from "react";
import type { LucideIcon } from "lucide-react";

export type MenuGroup = "overview" | "analysis" | "monitoring" | "tools";

export interface AnalysisViewConfig {
  id: string;
  path: string;
  label: string;
  icon: LucideIcon;
  component: React.ComponentType;
  order: number;
  menuGroup: MenuGroup;
  badge?: string;

  dataDependencies?: string[];

  exportConfig?: {
    csvFields: string[];
    pdfSections: string[];
  };
}

class AnalysisViewRegistry {
  private views: Map<string, AnalysisViewConfig> = new Map();

  register(config: AnalysisViewConfig): void {
    if (this.views.has(config.id)) {
      console.warn(`[AnalysisViewRegistry] View '${config.id}' already exists, overwriting`);
    }
    this.views.set(config.id, config);
  }

  unregister(id: string): void {
    this.views.delete(id);
  }

  get(id: string): AnalysisViewConfig | undefined {
    return this.views.get(id);
  }

  list(group?: MenuGroup): AnalysisViewConfig[] {
    let list = Array.from(this.views.values());
    if (group) {
      list = list.filter((v) => v.menuGroup === group);
    }
    return list.sort((a, b) => a.order - b.order);
  }

  getRoutes(): Array<{ path: string; element: React.ReactElement; id: string }> {
    return Array.from(this.views.values()).map((config) => ({
      path: config.path,
      element: React.createElement(config.component),
      id: config.id,
    }));
  }

  getMenuItems(group?: MenuGroup): Array<{
    id: string;
    label: string;
    icon: LucideIcon;
    path: string;
    badge?: string;
  }> {
    return this.list(group).map((v) => ({
      id: v.id,
      label: v.label,
      icon: v.icon,
      path: v.path,
      badge: v.badge,
    }));
  }

  getGroups(): MenuGroup[] {
    const groups = new Set<MenuGroup>();
    this.views.forEach((v) => groups.add(v.menuGroup));
    return Array.from(groups);
  }
}

export const viewRegistry = new AnalysisViewRegistry();

export default viewRegistry;
