// 指标计算 - 排名维度

import type { RankingHistory, RankChangeItem } from "@/types";

export function calculateAvgPosition(history: RankingHistory): number {
  if (history.positions.length === 0) return 0;
  const sum = history.positions.reduce((a, b) => a + b, 0);
  return sum / history.positions.length;
}

export function getBestPosition(history: RankingHistory): number {
  if (history.positions.length === 0) return 0;
  return Math.min(...history.positions);
}

export function getWorstPosition(history: RankingHistory): number {
  if (history.positions.length === 0) return 0;
  return Math.max(...history.positions);
}

export function calculateRankChanges(
  allHistory: RankingHistory[]
): RankChangeItem[] {
  return allHistory
    .map((h) => {
      if (h.positions.length < 2) return null;

      const prevPos = h.positions[h.positions.length - 2];
      const currPos = h.positions[h.positions.length - 1];
      const change = prevPos - currPos;

      return {
        keyword: h.keyword,
        prevPosition: prevPos,
        currPosition: currPos,
        change,
        direction:
          change > 0 ? "up" : change < 0 ? "down" : "stable",
        enteredTop10: prevPos > 10 && currPos <= 10,
        droppedOutOfTop10: prevPos <= 10 && currPos > 10,
      } as RankChangeItem;
    })
    .filter(Boolean) as RankChangeItem[];
}

export function getEnteredTop10(changes: RankChangeItem[]): RankChangeItem[] {
  return changes.filter((c) => c.enteredTop10);
}

export function getDroppedOutOfTop10(changes: RankChangeItem[]): RankChangeItem[] {
  return changes.filter((c) => c.droppedOutOfTop10);
}

export function getTopRisers(
  changes: RankChangeItem[],
  n: number = 10
): RankChangeItem[] {
  return [...changes].sort((a, b) => b.change - a.change).slice(0, n);
}

export function getTopFallers(
  changes: RankChangeItem[],
  n: number = 10
): RankChangeItem[] {
  return [...changes].sort((a, b) => a.change - b.change).slice(0, n);
}

export function getKeywordsInTopN(
  allHistory: RankingHistory[],
  n: number = 10
): RankingHistory[] {
  return allHistory.filter((h) => {
    const latestPos = h.positions[h.positions.length - 1];
    return latestPos > 0 && latestPos <= n;
  });
}

export function calculatePositionDistribution(
  allHistory: RankingHistory[]
): {
  top3: number;
  top10: number;
  top20: number;
  top50: number;
  beyond: number;
} {
  let top3 = 0;
  let top10 = 0;
  let top20 = 0;
  let top50 = 0;
  let beyond = 0;

  allHistory.forEach((h) => {
    const latestPos = h.positions[h.positions.length - 1];
    if (latestPos <= 3) top3++;
    else if (latestPos <= 10) top10++;
    else if (latestPos <= 20) top20++;
    else if (latestPos <= 50) top50++;
    else beyond++;
  });

  return { top3, top10, top20, top50, beyond };
}
