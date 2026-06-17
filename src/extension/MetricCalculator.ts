// 指标计算插件扩展点
// 新增自定义指标时，只需实现 MetricCalculatorPlugin 接口并注册

import type { SEODataset } from "@/types";

export interface MetricCalculatorPlugin {
  id: string;
  name: string;
  description: string;

  inputDimensions: string[];
  outputMetrics: string[];

  calculate: (
    dataset: SEODataset,
    params?: Record<string, any>
  ) => Record<string, any>;
}

class MetricCalculatorRegistry {
  private plugins: Map<string, MetricCalculatorPlugin> = new Map();

  register(plugin: MetricCalculatorPlugin): void {
    if (this.plugins.has(plugin.id)) {
      console.warn(`[MetricCalculator] Plugin '${plugin.id}' already exists`);
    }
    this.plugins.set(plugin.id, plugin);
  }

  unregister(id: string): void {
    this.plugins.delete(id);
  }

  get(id: string): MetricCalculatorPlugin | undefined {
    return this.plugins.get(id);
  }

  list(): MetricCalculatorPlugin[] {
    return Array.from(this.plugins.values());
  }

  calculateAll(
    dataset: SEODataset,
    params?: Record<string, any>
  ): Record<string, any> {
    const results: Record<string, any> = {};

    this.plugins.forEach((plugin) => {
      try {
        const result = plugin.calculate(dataset, params);
        results[plugin.id] = result;
      } catch (e) {
        console.error(
          `[MetricCalculator] Plugin '${plugin.id}' failed:`,
          e
        );
      }
    });

    return results;
  }
}

export const metricRegistry = new MetricCalculatorRegistry();

export default metricRegistry;
