// ============================================================
// Self-Evolution System — 自主迭代核心
// 这是一个自反馈循环系统，持续分析表现并优化策略
// ============================================================

import { db } from '@/lib/db';
import { aiStudio } from '@/lib/ai/ai-studio';
import { contentEngine } from '@/lib/engine/content-engine';
import type { EvolutionRecord, ContentStrategy, PlatformStats } from '@/types';

interface EvolutionCycleResult {
  cycleId: string;
  timestamp: string;
  insights: EvolutionRecord[];
  strategyUpdates: string[];
  recommendations: string[];
  performanceDelta: number;
}

interface PerformanceSnapshot {
  totalViews: number;
  totalEngagement: number;
  avgCompletionRate: number;
  topCategory: string;
  worstCategory: string;
  platformStats: PlatformStats[];
}

export class SelfEvolve {
  private cycleInterval: number; // ms between evolution cycles
  private isRunning: boolean = false;
  private cycleCount: number = 0;
  private lastPerformanceSnapshot: PerformanceSnapshot | null = null;

  constructor(cycleIntervalMs: number = 3600000) { // Default: 1 hour
    this.cycleInterval = cycleIntervalMs;
  }

  /**
   * Start the self-evolution loop
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('[SelfEvolve] Already running');
      return;
    }

    this.isRunning = true;
    console.log(`[SelfEvolve] Started — cycle interval: ${this.cycleInterval}ms`);

    // Run first cycle immediately
    await this.runEvolutionCycle();

    // Schedule subsequent cycles
    while (this.isRunning) {
      await this.sleep(this.cycleInterval);
      await this.runEvolutionCycle();
    }
  }

  /**
   * Stop the evolution loop
   */
  stop(): void {
    this.isRunning = false;
    console.log('[SelfEvolve] Stopped');
  }

  /**
   * Run one evolution cycle
   */
  async runEvolutionCycle(): Promise<EvolutionCycleResult> {
    this.cycleCount++;
    const cycleId = `cycle_${this.cycleCount}_${Date.now()}`;
    console.log(`[SelfEvolve] Running evolution cycle #${this.cycleCount} (${cycleId})`);

    const insights: EvolutionRecord[] = [];
    const strategyUpdates: string[] = [];
    const recommendations: string[] = [];

    try {
      // Step 1: Gather performance data
      const currentSnapshot = await this.gatherPerformanceData();
      const performanceDelta = this.calculatePerformanceDelta(currentSnapshot);

      // Step 2: Generate insights from data
      const dataInsights = await this.analyzePerformanceData(currentSnapshot);
      insights.push(...dataInsights);

      // Step 3: Optimize content strategies
      const strategyChanges = await this.optimizeStrategies(currentSnapshot, dataInsights);
      strategyUpdates.push(...strategyChanges);

      // Step 4: Generate recommendations
      const newRecommendations = this.generateRecommendations(currentSnapshot, performanceDelta);
      recommendations.push(...newRecommendations);

      // Step 5: Store evolution record
      const evolutionResult: EvolutionCycleResult = {
        cycleId,
        timestamp: new Date().toISOString(),
        insights,
        strategyUpdates,
        recommendations,
        performanceDelta,
      };

      await this.storeEvolutionRecord(evolutionResult);

      // Step 6: Update last snapshot
      this.lastPerformanceSnapshot = currentSnapshot;

      console.log(`[SelfEvolve] Cycle #${this.cycleCount} complete — ${insights.length} insights, ${strategyUpdates.length} strategy changes, delta: ${performanceDelta.toFixed(2)}%`);

      return evolutionResult;
    } catch (error: any) {
      console.error(`[SelfEvolve] Cycle #${this.cycleCount} failed:`, error.message);
      return {
        cycleId,
        timestamp: new Date().toISOString(),
        insights: [{
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          type: 'failure',
          title: 'Evolution cycle failed',
          description: error.message,
          impact: 'medium',
          applied: false,
        }],
        strategyUpdates: [],
        recommendations: ['Check system logs for error details'],
        performanceDelta: 0,
      };
    }
  }

  /**
   * Gather performance data from all sources
   */
  private async gatherPerformanceData(): Promise<PerformanceSnapshot> {
    const publications = await db.select('publications');
    const accounts = await db.select('platform_accounts');
    const contents = await db.select('contents');

    const pubs = publications.data || [];
    const accs = accounts.data || [];
    const conts = contents.data || [];

    // Calculate aggregate metrics
    const totalViews = pubs.reduce((sum: number, p: any) => sum + (p.views || 0), 0);
    const totalLikes = pubs.reduce((sum: number, p: any) => sum + (p.likes || 0), 0);
    const totalComments = pubs.reduce((sum: number, p: any) => sum + (p.comments || 0), 0);
    const totalShares = pubs.reduce((sum: number, p: any) => sum + (p.shares || 0), 0);
    const totalEngagement = totalLikes + totalComments + totalShares;

    const totalCompletionRate = pubs
      .filter((p: any) => p.completion_rate > 0)
      .reduce((sum: number, p: any) => sum + (p.completion_rate || 0), 0);
    const avgCompletionRate = pubs.length > 0 ? totalCompletionRate / pubs.length : 0;

    // Category performance
    const categoryPerformance: Record<string, number> = {};
    for (const pub of pubs) {
      const content = conts.find((c: any) => c.id === pub.content_id);
      if (content?.category) {
        categoryPerformance[content.category] = (categoryPerformance[content.category] || 0) + (pub.views || 0);
      }
    }

    const sortedCategories = Object.entries(categoryPerformance)
      .sort(([, a], [, b]) => b - a);
    const topCategory = sortedCategories[0]?.[0] || 'unknown';
    const worstCategory = sortedCategories[sortedCategories.length - 1]?.[0] || 'unknown';

    // Platform stats
    const platformStats: PlatformStats[] = accs.map((a: any) => ({
      platform: a.platform,
      followers: a.followers || 0,
      views: pubs.filter((p: any) => p.platform === a.platform).reduce((s: number, p: any) => s + (p.views || 0), 0),
      engagement: pubs.filter((p: any) => p.platform === a.platform).reduce((s: number, p: any) => s + (p.likes || 0) + (p.comments || 0) + (p.shares || 0), 0),
      postsCount: pubs.filter((p: any) => p.platform === a.platform).length,
      growthRate: 0,
    }));

    return {
      totalViews,
      totalEngagement,
      avgCompletionRate,
      topCategory,
      worstCategory,
      platformStats,
    };
  }

  /**
   * Calculate performance delta from last snapshot
   */
  private calculatePerformanceDelta(current: PerformanceSnapshot): number {
    if (!this.lastPerformanceSnapshot) return 0;
    if (this.lastPerformanceSnapshot.totalViews === 0) return current.totalViews > 0 ? 100 : 0;

    return ((current.totalViews - this.lastPerformanceSnapshot.totalViews) / this.lastPerformanceSnapshot.totalViews) * 100;
  }

  /**
   * Analyze performance data and generate insights
   */
  private async analyzePerformanceData(snapshot: PerformanceSnapshot): Promise<EvolutionRecord[]> {
    const insights: EvolutionRecord[] = [];

    // Insight 1: Category performance
    if (snapshot.topCategory !== 'unknown') {
      insights.push({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        type: 'insight',
        title: `Top-performing category: ${snapshot.topCategory}`,
        description: `Category "${snapshot.topCategory}" is driving the most views. Consider producing more content in this category.`,
        impact: 'high',
        applied: false,
      });
    }

    // Insight 2: Worst-performing category
    if (snapshot.worstCategory !== 'unknown' && snapshot.worstCategory !== snapshot.topCategory) {
      insights.push({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        type: 'insight',
        title: `Low-performing category: ${snapshot.worstCategory}`,
        description: `Category "${snapshot.worstCategory}" has the lowest view count. Consider pausing or reformatting this content type.`,
        impact: 'medium',
        applied: false,
      });
    }

    // Insight 3: Platform comparison
    if (snapshot.platformStats.length > 1) {
      const bestPlatform = snapshot.platformStats.sort((a, b) => b.engagement - a.engagement)[0];
      insights.push({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        type: 'insight',
        title: `Best platform: ${bestPlatform.platform}`,
        description: `${bestPlatform.platform} shows the highest engagement (${bestPlatform.engagement}). Consider prioritizing this platform.`,
        impact: 'high',
        applied: false,
      });
    }

    // Insight 4: Engagement rate analysis
    if (snapshot.totalViews > 0) {
      const engagementRate = (snapshot.totalEngagement / snapshot.totalViews) * 100;
      if (engagementRate < 3) {
        insights.push({
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          type: 'optimization',
          title: 'Low engagement rate detected',
          description: `Overall engagement rate is ${engagementRate.toFixed(1)}% (target: >5%). Recommendations: improve call-to-action, add interactive elements, optimize posting time.`,
          impact: 'high',
          applied: false,
        });
      }
    }

    return insights;
  }

  /**
   * Optimize content strategies based on data
   */
  private async optimizeStrategies(
    snapshot: PerformanceSnapshot,
    insights: EvolutionRecord[]
  ): Promise<string[]> {
    const changes: string[] = [];

    try {
      const existingStrategies = await db.select('content_strategies', { active: true });
      const strategies = existingStrategies.data || [];

      for (const insight of insights) {
        if (insight.type === 'insight' && insight.impact === 'high') {
          // Create or update strategy
          const strategyName = `auto_${snapshot.topCategory}_${Date.now()}`;
          await db.insert('content_strategies', {
            id: crypto.randomUUID(),
            name: strategyName,
            category: snapshot.topCategory,
            platform: snapshot.platformStats[0]?.platform || 'tiktok',
            formula: `Focus on ${snapshot.topCategory} content with optimized posting schedule`,
            avg_performance: snapshot.totalViews > 0 ? (snapshot.totalEngagement / snapshot.totalViews) * 100 : 0,
            active: true,
            last_optimized: new Date().toISOString(),
            version: 1,
          });
          changes.push(`Created new strategy: ${strategyName}`);
        }
      }

      // Deactivate underperforming strategies
      for (const strategy of strategies) {
        if (strategy.category === snapshot.worstCategory) {
          await db.update('content_strategies', strategy.id, { active: false });
          changes.push(`Deactivated strategy "${strategy.name}" — low performance`);
        }
      }
    } catch (error: any) {
      console.error('[SelfEvolve] Strategy optimization error:', error.message);
    }

    return changes;
  }

  /**
   * Generate action recommendations
   */
  private generateRecommendations(
    snapshot: PerformanceSnapshot,
    delta: number
  ): string[] {
    const recommendations: string[] = [];

    if (snapshot.totalViews === 0) {
      recommendations.push('No data yet — focus on producing and publishing initial content');
      recommendations.push('Set up platform accounts and establish publishing schedule');
      return recommendations;
    }

    if (delta < 0) {
      recommendations.push('View count declining — review content quality and posting frequency');
    }

    if (snapshot.topCategory) {
      recommendations.push(`Produce 3-5 more pieces in "${snapshot.topCategory}" category this week`);
    }

    if (snapshot.avgCompletionRate < 0.5 && snapshot.avgCompletionRate > 0) {
      recommendations.push('Low completion rate — shorten video length and improve hook in first 3 seconds');
    }

    recommendations.push('Review competitor content for format and style inspiration');
    recommendations.push('Engage with commenters to boost algorithm ranking');

    return recommendations;
  }

  /**
   * Store evolution record
   */
  private async storeEvolutionRecord(result: EvolutionCycleResult): Promise<void> {
    for (const insight of result.insights) {
      await db.insert('evolution_records', insight);
    }
  }

  /**
   * Get evolution history for dashboard
   */
  async getEvolutionHistory(limit: number = 20): Promise<EvolutionRecord[]> {
    const result = await db.select('evolution_records');
    const records = result.data || [];
    return records
      .sort((a: EvolutionRecord, b: EvolutionRecord) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  }

  /**
   * Get active strategies
   */
  async getActiveStrategies(): Promise<ContentStrategy[]> {
    const result = await db.select('content_strategies', { active: true });
    return (result.data || [])
      .sort((a: ContentStrategy, b: ContentStrategy) => b.avgPerformance - a.avgPerformance);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const selfEvolve = new SelfEvolve(3600000); // 1 hour cycle
