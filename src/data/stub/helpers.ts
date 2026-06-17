// Stub 数据生成辅助函数

export function seededRandom(seed: number): () => number {
  let s = seed;
  return function () {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function randomBetween(rand: () => number, min: number, max: number): number {
  return Math.floor(rand() * (max - min + 1)) + min;
}

export function randomFloat(rand: () => number, min: number, max: number, decimals = 2): number {
  const val = rand() * (max - min) + min;
  return Math.round(val * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

export function pickRandom<T>(rand: () => number, arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

export function generateDateList(days: number): string[] {
  const dates: string[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
}

export function generateTrendValues(
  rand: () => number,
  days: number,
  base: number,
  volatility: number,
  trend: number = 0
): number[] {
  const values: number[] = [];
  let current = base;
  for (let i = 0; i < days; i++) {
    const change = (rand() - 0.5) * 2 * volatility + trend;
    current = Math.max(0, current + change);
    values.push(Math.round(current));
  }
  return values;
}
