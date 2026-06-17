// 格式化工具函数

export function padZero(num: number, len = 2): string {
  return num.toString().padStart(len, "0");
}

export function formatNumber(num: number): string {
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1) + "M";
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(1) + "K";
  }
  return Math.round(num).toLocaleString();
}

export function formatInt(num: number): string {
  return Math.round(num).toLocaleString();
}

export function formatPercent(value: number, decimals = 1): string {
  return (value * 100).toFixed(decimals) + "%";
}

export function formatDecimal(num: number, decimals = 2): string {
  return num.toFixed(decimals);
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${Math.round(seconds)}s`;
  }
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  if (mins < 60) {
    return `${mins}m ${padZero(secs)}s`;
  }
  const hours = Math.floor(mins / 60);
  const remainMins = mins % 60;
  return `${hours}h ${padZero(remainMins)}m`;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${padZero(date.getMonth() + 1)}-${padZero(date.getDate())}`;
}

export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr);
  return `${padZero(date.getMonth() + 1)}/${padZero(date.getDate())}`;
}

export function formatDateRange(start: string, end: string): string {
  return `${formatDate(start)} - ${formatDate(end)}`;
}

export function formatChange(value: number, isPercentage = true): {
  text: string;
  direction: "up" | "down" | "stable";
} {
  const direction = value > 0 ? "up" : value < 0 ? "down" : "stable";
  const sign = value > 0 ? "+" : "";
  const text = isPercentage
    ? `${sign}${(value * 100).toFixed(1)}%`
    : `${sign}${value.toFixed(1)}`;
  return { text, direction };
}

export function getDateDaysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return formatDate(date.toISOString().split("T")[0]);
}

export function getDateRangeFromDays(days: number): {
  start: string;
  end: string;
} {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - days);
  return {
    start: formatDate(start.toISOString().split("T")[0]),
    end: formatDate(end.toISOString().split("T")[0]),
  };
}

export function generateDateList(start: string, end: string): string[] {
  const dates: string[] = [];
  const startDate = new Date(start);
  const endDate = new Date(end);
  const current = new Date(startDate);
  while (current <= endDate) {
    dates.push(formatDate(current.toISOString().split("T")[0]));
    current.setDate(current.getDate() + 1);
  }
  return dates;
}
