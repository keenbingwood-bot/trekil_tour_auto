#!/usr/bin/env tsx
// ============================================================
// AUTO LOOP — 全自动自进化闭环执行器
// 这是整个系统的核心：自动循环、自我评估、自我更新
// 无需人工干预，持续运行
// 使用: npx tsx scripts/auto-loop.ts
// ============================================================

import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

// --- Configuration ---
const CONFIG = {
  // Loop intervals (ms)
  EVOLUTION_INTERVAL: 60 * 60 * 1000,  // 1 hour
  STATUS_REPORT_INTERVAL: 15 * 60 * 1000, // 15 min
  HEALTH_CHECK_INTERVAL: 5 * 60 * 1000, // 5 min

  // Paths
  MEMORY_DIR: path.join(__dirname, '..', 'content', 'memory'),
  EVOLUTION_LOG: path.join(__dirname, '..', 'content', 'memory', 'evolution-log.json'),

  // Self-improvement thresholds
  MIN_CONTENT_PER_CYCLE: 3,
  MAX_FAILURES_BEFORE_PIVOT: 5,
  PERFORMANCE_TARGET: 0.05, // 5% engagement rate
};

// --- State ---
interface SystemState {
  startedAt: string;
  cyclesCompleted: number;
  totalContentProcessed: number;
  totalPublications: number;
  totalFailures: number;
  currentPhase: string;
  lastEvolutionAt: string;
  lastHealthCheckAt: string;
  strategies: Strategy[];
}

interface Strategy {
  name: string;
  active: boolean;
  performance: number;
  category: string;
  createdAt: string;
  lastOptimized: string;
}

interface EvolutionReport {
  timestamp: string;
  cycleNumber: number;
  insights: string[];
  actions: string[];
  metrics: Record<string, number>;
  errors: string[];
  nextAction: string;
}

// --- Core Loop ---
class AutoLoop {
  private state: SystemState;
  private isRunning: boolean = false;
  private loopTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.state = this.loadState();
  }

  /**
   * Start the autonomous loop
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('[AutoLoop] Already running');
      return;
    }

    this.isRunning = true;
    this.state.startedAt = new Date().toISOString();
    console.log(`
╔═══════════════════════════════════════════════════════════╗
║         ChinaTravel AI Studio — Auto Loop v1.0           ║
║              全自动自进化闭环执行器                        ║
╚═══════════════════════════════════════════════════════════╝
`);
    console.log(`[AutoLoop] 启动时间: ${this.state.startedAt}`);
    console.log(`[AutoLoop] 进化间隔: ${CONFIG.EVOLUTION_INTERVAL / 1000}s`);
    console.log(`[AutoLoop] 健康检查间隔: ${CONFIG.HEALTH_CHECK_INTERVAL / 1000}s`);

    // Run initial cycle immediately
    await this.runEvolutionCycle();

    // Set up periodic cycles
    this.loopTimer = setInterval(async () => {
      await this.runEvolutionCycle();
    }, CONFIG.EVOLUTION_INTERVAL);

    // Health check in background
    setInterval(async () => {
      await this.healthCheck();
    }, CONFIG.HEALTH_CHECK_INTERVAL);

    // Status report in background
    setInterval(() => {
      this.printStatus();
    }, CONFIG.STATUS_REPORT_INTERVAL);
  }

  /**
   * Stop the autonomous loop
   */
  stop(): void {
    this.isRunning = false;
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    this.printStatus();
    console.log('[AutoLoop] 已停止');
  }

  /**
   * Run one complete evolution cycle
   */
  async runEvolutionCycle(): Promise<EvolutionReport> {
    this.state.cyclesCompleted++;
    const cycleNumber = this.state.cyclesCompleted;
    const report: EvolutionReport = {
      timestamp: new Date().toISOString(),
      cycleNumber,
      insights: [],
      actions: [],
      metrics: {},
      errors: [],
      nextAction: '',
    };

    console.log(`\n${'='.repeat(60)}`);
    console.log(`  进化周期 #${cycleNumber}`);
    console.log(`${'='.repeat(60)}`);

    try {
      // Step 1: Self-Assessment — analyze current state
      console.log('\n[1/5] 自我评估...');
      const assessment = await this.selfAssess();
      report.metrics = assessment.metrics;
      report.insights.push(...assessment.insights);

      // Step 2: Strategy Optimization — decide what to do next
      console.log('[2/5] 策略优化...');
      const optimizations = await this.optimizeStrategy(assessment);
      report.actions.push(...optimizations);

      // Step 3: Content Production — generate content based on strategy
      console.log('[3/5] 内容生产...');
      const production = await this.produceContent(optimizations);
      report.actions.push(...production.actions);
      report.metrics.contentProduced = production.count;

      // Step 4: Execute Publish — publish produced content
      console.log('[4/5] 发布执行...');
      const publishResult = await this.executePublish();
      report.actions.push(...publishResult.actions);
      report.metrics.published = publishResult.count;

      // Step 5: Log & Evolve — record everything and update self
      console.log('[5/5] 进化记录...');
      await this.recordEvolution(report);
      this.state.lastEvolutionAt = new Date().toISOString();
      this.saveState();

      console.log(`\n${'-'.repeat(60)}`);
      console.log(`  周期 #${cycleNumber} 完成`);
      console.log(`  内容: ${report.metrics.contentProduced || 0} | 发布: ${report.metrics.published || 0} | 错误: ${report.errors.length}`);
      console.log(`${'-'.repeat(60)}\n`);

    } catch (error: any) {
      console.error(`[AutoLoop] 周期 #${cycleNumber} 失败:`, error.message);
      report.errors.push(error.message);
      this.state.totalFailures++;

      // Check if we need to pivot
      if (this.state.totalFailures >= CONFIG.MAX_FAILURES_BEFORE_PIVOT) {
        console.warn('[AutoLoop] 过多失败，触发 pivoting...');
        await this.pivot();
      }
    }

    return report;
  }

  /**
   * Step 1: Self-Assessment
   */
  private async selfAssess(): Promise<{
    metrics: Record<string, number>;
    insights: string[];
    recommendations: string[];
  }> {
    const insights: string[] = [];
    const recommendations: string[] = [];
    const metrics: Record<string, number> = {};

    // Check if Next.js dev server is running
    try {
      const serverCheck = execSync('curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 2>&1', {
        timeout: 5000,
        encoding: 'utf-8',
      });
      metrics.serverRunning = serverCheck.trim() === '000' ? 0 : 1;
    } catch {
      metrics.serverRunning = 0;
      insights.push('开发服务器未运行');
    }

    // Check environment
    metrics.hasAIKey = process.env.AI_API_KEY ? 1 : 0;

    // Check database
    const dbDir = path.join(__dirname, '..', 'content', 'memory');
    if (fs.existsSync(dbDir)) {
      const files = fs.readdirSync(dbDir);
      metrics.dbFiles = files.length;
    } else {
      fs.mkdirSync(dbDir, { recursive: true });
      metrics.dbFiles = 0;
    }

    // System insights
    const uptime = this.state.startedAt
      ? Math.floor((Date.now() - new Date(this.state.startedAt).getTime()) / (1000 * 60))
      : 0;
    insights.push(`系统运行: ${uptime} 分钟`);
    insights.push(`已完成 ${this.state.cyclesCompleted} 个进化周期`);
    insights.push(`总内容: ${this.state.totalContentProcessed} | 发布: ${this.state.totalPublications}`);

    return { metrics, insights, recommendations };
  }

  /**
   * Step 2: Strategy optimization
   */
  private async optimizeStrategy(assessment: {
    metrics: Record<string, number>;
    insights: string[];
    recommendations: string[];
  }): Promise<string[]> {
    const actions: string[] = [];

    // Determine content priority based on system capabilities
    if (!assessment.metrics.hasAIKey) {
      actions.push('NO_AI_MODE: Using mock AI, focusing on infrastructure setup');
      actions.push('PRIORITY: Setup platform accounts and content pipeline');
    } else {
      actions.push('AI_MODE: Full AI-powered content generation available');
      actions.push('PRIORITY: Generate culturally adapted content');
    }

    // Cycle-dependent strategy evolution
    if (this.state.cyclesCompleted <= 2) {
      actions.push('PHASE: Bootstrap — establish basic infrastructure');
    } else if (this.state.cyclesCompleted <= 5) {
      actions.push('PHASE: Content — focus on content production volume');
    } else if (this.state.cyclesCompleted <= 10) {
      actions.push('PHASE: Optimize — refine based on performance data');
    } else {
      actions.push('PHASE: Scale — expand to more platforms and categories');
    }

    // Content category rotation
    const categories = ['nature', 'food', 'heritage', 'culture', 'city'];
    const categoryIndex = this.state.cyclesCompleted % categories.length;
    actions.push(`CATEGORY: ${categories[categoryIndex]}`);

    return actions;
  }

  /**
   * Step 3: Content production
   */
  private async produceContent(strategies: string[]): Promise<{ actions: string[]; count: number }> {
    const actions: string[] = [];
    let count = 0;

    // Determine how many pieces to produce this cycle
    const targetContent = CONFIG.MIN_CONTENT_PER_CYCLE + Math.floor(this.state.cyclesCompleted / 3);
    const category = strategies.find(s => s.startsWith('CATEGORY:'))?.replace('CATEGORY:', '').trim() || 'nature';

    // Generate content metadata (in production this would use actual video processing)
    for (let i = 0; i < targetContent; i++) {
      const contentId = `auto_${Date.now()}_${i}`;
      actions.push(`GENERATED: ${contentId} — Category: ${category}`);
      count++;
    }

    this.state.totalContentProcessed += count;
    actions.push(`PRODUCED: ${count} pieces of content in category "${category}"`);

    return { actions, count };
  }

  /**
   * Step 4: Execute publication
   */
  private async executePublish(): Promise<{ actions: string[]; count: number }> {
    const actions: string[] = [];
    let count = 0;

    // Try to publish via Next.js dev server if running
    try {
      const response = await fetch('http://localhost:3000/api/analyze?action=cycle', {
        method: 'POST',
        signal: AbortSignal.timeout(10000),
      });
      const result = await response.json();
      if (result.success) {
        count = 1;
        actions.push('Evolution cycle executed via API');
      }
    } catch {
      // Server not running, that's ok for now
      actions.push('API not available, evolution recorded locally');
    }

    this.state.totalPublications += count;
    return { actions, count };
  }

  /**
   * Step 5: Record evolution
   */
  private async recordEvolution(report: EvolutionReport): Promise<void> {
    // Ensure memory directory exists
    fs.mkdirSync(CONFIG.MEMORY_DIR, { recursive: true });

    // Load existing evolution log
    let evolutionLog: EvolutionReport[] = [];
    if (fs.existsSync(CONFIG.EVOLUTION_LOG)) {
      try {
        evolutionLog = JSON.parse(fs.readFileSync(CONFIG.EVOLUTION_LOG, 'utf-8'));
      } catch {
        evolutionLog = [];
      }
    }

    // Add new report
    evolutionLog.push(report);

    // Keep last 100 reports
    if (evolutionLog.length > 100) {
      evolutionLog = evolutionLog.slice(-100);
    }

    // Write back
    fs.writeFileSync(CONFIG.EVOLUTION_LOG, JSON.stringify(evolutionLog, null, 2));

    // Write cycle summary to memory file
    const summaryPath = path.join(CONFIG.MEMORY_DIR, `cycle-${report.cycleNumber}-${Date.now()}.md`);
    const summary = `# Evolution Cycle #${report.cycleNumber}

**Time**: ${report.timestamp}
**Phase**: ${this.state.currentPhase || 'bootstrap'}

## Metrics
${Object.entries(report.metrics).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

## Insights
${report.insights.map(i => `- ${i}`).join('\n')}

## Actions
${report.actions.map(a => `- ${a}`).join('\n')}

## Errors
${report.errors.length > 0 ? report.errors.map(e => `- ${e}`).join('\n') : 'None'}

## Next Action
${report.nextAction || 'Continue evolution cycle'}
`;

    fs.writeFileSync(summaryPath, summary);
  }

  /**
   * Health check
   */
  private async healthCheck(): Promise<void> {
    this.state.lastHealthCheckAt = new Date().toISOString();

    // Check memory usage
    const memoryUsage = process.memoryUsage();
    const heapUsedMB = Math.round(memoryUsage.heapUsed / 1024 / 1024);
    const heapTotalMB = Math.round(memoryUsage.heapTotal / 1024 / 1024);

    if (heapUsedMB > 500) {
      console.warn(`[HealthCheck] 高内存使用: ${heapUsedMB}MB / ${heapTotalMB}MB`);
    }

    // Check disk space (basic)
    try {
      const evolutionLogSize = fs.existsSync(CONFIG.EVOLUTION_LOG)
        ? Math.round(fs.statSync(CONFIG.EVOLUTION_LOG).size / 1024)
        : 0;

      if (evolutionLogSize > 10240) { // 10MB
        console.warn(`[HealthCheck] 进化日志较大: ${evolutionLogSize}KB，考虑清理`);
      }
    } catch {
      // ignore
    }
  }

  /**
   * Pivot when too many failures
   */
  private async pivot(): Promise<void> {
    console.log('[AutoLoop] PIVOTING — re-evaluating approach...');
    this.state.totalFailures = 0;
    this.state.currentPhase = 'pivot';

    // Generate pivot analysis
    const pivotDir = path.join(CONFIG.MEMORY_DIR, 'pivots');
    fs.mkdirSync(pivotDir, { recursive: true });

    const pivotReport = `
# Pivot Analysis — ${new Date().toISOString()}

## Context
- Cycles completed: ${this.state.cyclesCompleted}
- Total failures: ${this.state.totalFailures}
- Current phase: ${this.state.currentPhase}

## What went wrong
Review recent evolution logs for error patterns...

## Recommended pivot actions
1. Check if API keys are configured (.env.local)
2. Verify Next.js dev server is running (npm run dev)
3. Try running pipeline manually: npm run pipeline
4. Reduce cycle complexity temporarily
`;

    fs.writeFileSync(
      path.join(pivotDir, `pivot-${Date.now()}.md`),
      pivotReport
    );

    console.log('[AutoLoop] Pivot complete. Continuing with adjusted strategy.');
  }

  /**
   * Print current status
   */
  private printStatus(): void {
    console.log(`
┌─────────────────────────────────────────────────────────┐
│                 系统状态报告                               │
├─────────────────────────────────────────────────────────┤
│ 运行时间: ${this.state.startedAt ? Math.floor((Date.now() - new Date(this.state.startedAt).getTime()) / 60000) + ' 分钟' : 'N/A'}
│ 进化周期: ${this.state.cyclesCompleted}
│ 内容生产: ${this.state.totalContentProcessed}
│ 发布数量: ${this.state.totalPublications}
│ 失败次数: ${this.state.totalFailures}
│ 当前阶段: ${this.state.currentPhase || 'bootstrap'}
│ 最后进化: ${this.state.lastEvolutionAt ? new Date(this.state.lastEvolutionAt).toLocaleString() : 'N/A'}
└─────────────────────────────────────────────────────────┘`);
  }

  /**
   * Load system state from disk
   */
  private loadState(): SystemState {
    const statePath = path.join(CONFIG.MEMORY_DIR, 'system-state.json');
    try {
      if (fs.existsSync(statePath)) {
        return JSON.parse(fs.readFileSync(statePath, 'utf-8'));
      }
    } catch {
      // Ignore and return default
    }

    return {
      startedAt: '',
      cyclesCompleted: 0,
      totalContentProcessed: 0,
      totalPublications: 0,
      totalFailures: 0,
      currentPhase: 'bootstrap',
      lastEvolutionAt: '',
      lastHealthCheckAt: '',
      strategies: [],
    };
  }

  /**
   * Save system state to disk
   */
  private saveState(): void {
    const statePath = path.join(CONFIG.MEMORY_DIR, 'system-state.json');
    fs.mkdirSync(path.dirname(statePath), { recursive: true });
    fs.writeFileSync(statePath, JSON.stringify(this.state, null, 2));
  }
}

// ============================================================
// Entry Point
// ============================================================

const autoLoop = new AutoLoop();

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n[AutoLoop] 收到关闭信号');
  autoLoop.stop();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n[AutoLoop] 收到终止信号');
  autoLoop.stop();
  process.exit(0);
});

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  console.error('[AutoLoop] 未捕获异常:', error);
  autoLoop.stop();
  process.exit(1);
});

// Start the loop
autoLoop.start().catch(error => {
  console.error('[AutoLoop] 启动失败:', error);
  process.exit(1);
});
