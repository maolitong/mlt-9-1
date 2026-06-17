// 排序工具函数

import type { SortConfig } from "@/types";

export function sortByField<T extends Record<string, any>>(
  items: T[],
  field: keyof T,
  direction: "asc" | "desc" = "desc"
): T[] {
  return [...items].sort((a, b) => {
    const valA = a[field];
    const valB = b[field];

    if (typeof valA === "number" && typeof valB === "number") {
      return direction === "asc" ? valA - valB : valB - valA;
    }

    if (typeof valA === "string" && typeof valB === "string") {
      return direction === "asc"
        ? valA.localeCompare(valB)
        : valB.localeCompare(valA);
    }

    return 0;
  });
}

export function sortByConfig<T extends Record<string, any>>(
  items: T[],
  config: SortConfig
): T[] {
  return sortByField(items, config.field as keyof T, config.direction);
}

export function getTopN<T extends Record<string, any>>(
  items: T[],
  field: keyof T,
  n: number,
  direction: "asc" | "desc" = "desc"
): T[] {
  return sortByField(items, field, direction).slice(0, n);
}
