// 流量来源模块 - 入口

import type { SEODataset } from "@/types";
import {
  analyzeChannelDistribution,
  analyzeLandingPages,
} from "./channelDistribution";

export * from "./channelDistribution";

export interface TrafficSourceResult {
  channels: ReturnType<typeof analyzeChannelDistribution>;
  landingPages: ReturnType<typeof analyzeLandingPages>;
}

export function analyzeTraffic(dataset: SEODataset): TrafficSourceResult {
  return {
    channels: analyzeChannelDistribution(dataset),
    landingPages: analyzeLandingPages(dataset),
  };
}
