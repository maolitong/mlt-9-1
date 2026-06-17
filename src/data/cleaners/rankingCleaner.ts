// 数据清洗 - 排名数据

import type { RankingHistory, RankChangeItem } from "@/types";

export interface RawRankingRow {
  keyword?: string;
  date?: string;
  position?: number | string;
  [key: string]: any;
}

function parseNumber(val: number | string | undefined): number {
  if (val === undefined || val === null) return 0;
  if (typeof val === "number") return val;
  const cleaned = String(val).replace(/[^0-9.-]/g, "");
  return parseFloat(cleaned) || 0;
}

export function cleanRankingData(
  rawData: RawRankingRow[]
): RankingHistory[] {
  const keywordMap = new Map<string, { date: string; position: number }[]>();

  for (const raw of rawData) {
    const keyword = (raw.keyword || "").trim();
    const date = (raw.date || "").trim();
    const position = parseNumber(raw.position);

    if (!keyword || !date || position <= 0) continue;

    if (!keywordMap.has(keyword)) {
      keywordMap.set(keyword, []);
    }
    keywordMap.get(keyword)!.push({ date, position });
  }

  const result: RankingHistory[] = [];

  for (const [keyword, points] of keywordMap) {
    points.sort((a, b) => a.date.localeCompare(b.date));
    result.push({
      keyword,
      dates: points.map((p) => p.date),
      positions: points.map((p) => p.position),
    });
  }

  return result;
}

export function calculateRankChanges(
  history: RankingHistory[]
): RankChangeItem[] {
  return history
    .map((h) => {
      const positions = h.positions;
      if (positions.length < 2) return null;

      const prevPosition = positions[positions.length - 2];
      const currPosition = positions[positions.length - 1];
      const change = prevPosition - currPosition;

      const enteredTop10 = prevPosition > 10 && currPosition <= 10;
      const droppedOutOfTop10 = prevPosition <= 10 && currPosition > 10;

      return {
        keyword: h.keyword,
        prevPosition,
        currPosition,
        change,
        direction:
          change > 0 ? "up" : change < 0 ? "down" : "stable",
        enteredTop10,
        droppedOutOfTop10,
      };
    })
    .filter(Boolean) as RankChangeItem[];
}
