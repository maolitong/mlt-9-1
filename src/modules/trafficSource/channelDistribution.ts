// 流量来源模块 - 渠道分布与落地页表现

import type {
  SEODataset,
  TrafficChannelData,
  LandingPagePerf,
  TrafficChannel,
} from "@/types";
import {
  calculateTrafficSummary,
  calculateChannelShare,
  getTopLandingPages,
  calculatePagesByBounceRate,
} from "@/metrics/trafficMetrics";

export interface ChannelDistributionResult {
  channels: TrafficChannelData[];
  shares: Record<TrafficChannel, number>;
  summary: {
    totalSessions: number;
    totalUsers: number;
    totalPageviews: number;
    avgBounceRate: number;
    avgDuration: number;
  };
  topChannel: TrafficChannel;
}

export function analyzeChannelDistribution(
  dataset: SEODataset
): ChannelDistributionResult {
  const channels = dataset.trafficChannels;
  const shares = calculateChannelShare(channels, "sessions");
  const summary = calculateTrafficSummary(channels);

  let topChannel: TrafficChannel = "other";
  let maxSessions = 0;

  channels.forEach((ch) => {
    if (ch.sessions > maxSessions) {
      maxSessions = ch.sessions;
      topChannel = ch.channel;
    }
  });

  return {
    channels,
    shares,
    summary,
    topChannel,
  };
}

export interface LandingPageAnalysisResult {
  pages: LandingPagePerf[];
  topByViews: LandingPagePerf[];
  topByBounceRate: LandingPagePerf[];
  highBouncePages: LandingPagePerf[];
  lowBouncePages: LandingPagePerf[];
  avgBounceRate: number;
  avgDuration: number;
}

export function analyzeLandingPages(
  dataset: SEODataset
): LandingPageAnalysisResult {
  const pages = dataset.landingPages;
  const bounceAnalysis = calculatePagesByBounceRate(pages, 0.65);

  const summary = calculateTrafficSummary(dataset.trafficChannels);

  return {
    pages,
    topByViews: getTopLandingPages(pages, "pageviews", 10),
    topByBounceRate: getTopLandingPages(pages, "bounceRate", 10),
    highBouncePages: bounceAnalysis.highBounce,
    lowBouncePages: bounceAnalysis.lowBounce,
    avgBounceRate: summary.avgBounceRate,
    avgDuration: summary.avgDuration,
  };
}
