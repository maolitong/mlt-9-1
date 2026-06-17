// 指标计算 - 流量维度

import type { TrafficChannelData, LandingPagePerf, TrafficChannel } from "@/types";

export function calculateTrafficSummary(channels: TrafficChannelData[]): {
  totalSessions: number;
  totalUsers: number;
  totalPageviews: number;
  avgBounceRate: number;
  avgDuration: number;
  newUserRate: number;
} {
  const totalSessions = channels.reduce((sum, ch) => sum + ch.sessions, 0);
  const totalUsers = channels.reduce((sum, ch) => sum + ch.users, 0);
  const totalPageviews = channels.reduce((sum, ch) => sum + ch.pageviews, 0);
  const totalNewUsers = channels.reduce(
    (sum, ch) => sum + (ch.newUsers || 0),
    0
  );

  const weightedBounce = channels.reduce(
    (sum, ch) => sum + ch.bounceRate * ch.sessions,
    0
  );
  const weightedDuration = channels.reduce(
    (sum, ch) => sum + ch.avgDuration * ch.sessions,
    0
  );

  return {
    totalSessions,
    totalUsers,
    totalPageviews,
    avgBounceRate: totalSessions > 0 ? weightedBounce / totalSessions : 0,
    avgDuration: totalSessions > 0 ? weightedDuration / totalSessions : 0,
    newUserRate: totalUsers > 0 ? totalNewUsers / totalUsers : 0,
  };
}

export function calculateChannelShare(
  channels: TrafficChannelData[],
  metric: keyof TrafficChannelData = "sessions"
): Record<TrafficChannel, number> {
  const total = channels.reduce(
    (sum, ch) => sum + (ch[metric] as number),
    0
  );

  const shares = {} as Record<TrafficChannel, number>;

  channels.forEach((ch) => {
    shares[ch.channel] =
      total > 0 ? ((ch[metric] as number) / total) * 100 : 0;
  });

  return shares;
}

export function getTopLandingPages(
  pages: LandingPagePerf[],
  metric: keyof LandingPagePerf = "pageviews",
  n: number = 10
): LandingPagePerf[] {
  return [...pages]
    .sort((a, b) => (b[metric] as number) - (a[metric] as number))
    .slice(0, n);
}

export function calculatePagesByBounceRate(
  pages: LandingPagePerf[],
  threshold: number = 0.7
): {
  highBounce: LandingPagePerf[];
  lowBounce: LandingPagePerf[];
} {
  return {
    highBounce: pages.filter((p) => p.bounceRate >= threshold),
    lowBounce: pages.filter((p) => p.bounceRate < threshold),
  };
}

export function calculateTrafficPeriodChange(
  current: TrafficChannelData[],
  previous: TrafficChannelData[]
): {
  sessionsChange: number;
  usersChange: number;
  pageviewsChange: number;
  bounceRateChange: number;
  durationChange: number;
} {
  const curr = calculateTrafficSummary(current);
  const prev = calculateTrafficSummary(previous);

  const calcChange = (currVal: number, prevVal: number) =>
    prevVal > 0 ? (currVal - prevVal) / prevVal : 0;

  return {
    sessionsChange: calcChange(curr.totalSessions, prev.totalSessions),
    usersChange: calcChange(curr.totalUsers, prev.totalUsers),
    pageviewsChange: calcChange(curr.totalPageviews, prev.totalPageviews),
    bounceRateChange: curr.avgBounceRate - prev.avgBounceRate,
    durationChange: calcChange(curr.avgDuration, prev.avgDuration),
  };
}
