// 内容机会模块 - 入口

import type { SEODataset, OpportunityItem } from "@/types";
import {
  findHighImpLowClickOpportunities,
  findPushOpportunities,
} from "./opportunities";

export * from "./opportunities";

export interface ContentOpportunityResult {
  highImpLowClick: ReturnType<typeof findHighImpLowClickOpportunities>;
  pushOpportunities: ReturnType<typeof findPushOpportunities>;
  allOpportunities: OpportunityItem[];
  totalOpportunities: number;
}

export function analyzeOpportunities(
  dataset: SEODataset
): ContentOpportunityResult {
  const highImpLowClick = findHighImpLowClickOpportunities(dataset);
  const push = findPushOpportunities(dataset);

  const allOpportunities = [
    ...highImpLowClick.opportunities,
    ...push.opportunities,
  ].sort((a, b) => b.priority - a.priority);

  return {
    highImpLowClick,
    pushOpportunities: push,
    allOpportunities,
    totalOpportunities: allOpportunities.length,
  };
}
