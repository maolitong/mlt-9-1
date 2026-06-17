// 过滤工具函数

import type {
  KeywordRow,
  FilterConfig,
  TrafficChannelData,
  LandingPagePerf,
  TrafficChannel,
} from "@/types";

export function filterKeywords(
  keywords: KeywordRow[],
  config: FilterConfig
): KeywordRow[] {
  return keywords.filter((kw) => {
    if (config.search) {
      const searchLower = config.search.toLowerCase();
      if (
        !kw.keyword.toLowerCase().includes(searchLower) &&
        !kw.landingPage.toLowerCase().includes(searchLower)
      ) {
        return false;
      }
    }

    if (config.categories && config.categories.length > 0) {
      if (!kw.category || !config.categories.includes(kw.category)) {
        return false;
      }
    }

    if (config.minImpressions !== undefined) {
      if (kw.impressions < config.minImpressions) {
        return false;
      }
    }

    if (config.maxPosition !== undefined) {
      if (kw.avgPosition > config.maxPosition) {
        return false;
      }
    }

    return true;
  });
}

export function filterTrafficChannels(
  channels: TrafficChannelData[],
  channelFilter?: TrafficChannel[]
): TrafficChannelData[] {
  if (!channelFilter || channelFilter.length === 0) {
    return channels;
  }
  return channels.filter((ch) => channelFilter.includes(ch.channel));
}

export function filterLandingPages(
  pages: LandingPagePerf[],
  search?: string,
  minPageviews?: number
): LandingPagePerf[] {
  return pages.filter((page) => {
    if (search && !page.page.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    if (minPageviews !== undefined && page.pageviews < minPageviews) {
      return false;
    }
    return true;
  });
}

export function paginate<T>(
  items: T[],
  page: number,
  pageSize: number
): { items: T[]; total: number; totalPages: number } {
  const total = items.length;
  const totalPages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  return {
    items: items.slice(start, end),
    total,
    totalPages,
  };
}
