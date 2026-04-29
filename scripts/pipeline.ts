#!/usr/bin/env tsx
// ============================================================
// Content Pipeline — 全自动内容生产管线
// 从素材到多平台发布的完整流程自动化
// 使用: npx tsx scripts/pipeline.ts
// ============================================================

import { contentEngine } from '../src/lib/engine/content-engine';
import { aiStudio } from '../src/lib/ai/ai-studio';
import { publisher } from '../src/lib/publisher/publisher';
import { selfEvolve } from '../src/lib/self-evolve';
import { db } from '../src/lib/db';
import type { ContentCategory, TargetPlatform, PipelineStep } from '../src/types';

interface PipelineConfig {
  sourceDir: string;
  outputDir: string;
  platforms: { platform: TargetPlatform; accountId: string }[];
  languages: string[];
  defaultCategory: ContentCategory;
  staggerMinutes: number;
}

class ContentPipeline {
  private config: PipelineConfig;

  constructor(config: Partial<PipelineConfig> = {}) {
    this.config = {
      sourceDir: config.sourceDir || './content/source',
      outputDir: config.outputDir || './content/processed',
      platforms: config.platforms || [],
      languages: config.languages || ['en', 'ja', 'ko'],
      defaultCategory: config.defaultCategory || 'nature',
      staggerMinutes: config.staggerMinutes || 60,
    };
  }

  /**
   * Run the full pipeline for a single content item
   */
  async processSingle(params: {
    title: string;
    description: string;
    category: ContentCategory;
    videoPath: string;
    tags?: string[];
  }): Promise<{ success: boolean; contentId?: string; error?: string }> {
    console.log(`\n========== Pipeline: Processing "${params.title}" ==========\n`);

    try {
      // Step 1: Create content entry
      console.log('[1/4] Creating content entry...');
      const content = await contentEngine.createContent({
        title: params.title,
        description: params.description,
        category: params.category,
        tags: params.tags,
      });
      const contentId = content.id;
      console.log(`  -> Created content: ${contentId}`);

      // Step 2: AI processing
      console.log('[2/4] AI processing...');
      const strategy = await aiStudio.generateContentStrategy({
        videoTitle: params.title,
        videoDescription: params.description,
        category: params.category,
        targetPlatform: 'tiktok',
        targetLanguages: this.config.languages,
      });
      console.log(`  -> Generated captions for: ${Object.keys(strategy.captions).join(', ')}`);
      console.log(`  -> Hashtags: ${strategy.hashtags.slice(0, 5).join(', ')}...`);

      // Step 3: Update content status
      console.log('[3/4] Finalizing content...');
      await contentEngine.updateStatus(contentId, 'ready');

      // Step 4: Publish if platforms configured
      if (this.config.platforms.length > 0) {
        console.log('[4/4] Publishing...');
        const publications = await publisher.batchPublish({
          contentId,
          platforms: this.config.platforms,
          videoPath: params.videoPath,
          title: strategy.title || params.title,
          description: strategy.seoDescription || params.description,
          hashtags: strategy.hashtags,
          staggerMinutes: this.config.staggerMinutes,
        });
        console.log(`  -> Published to ${publications.length} platforms`);
        publications.forEach(p => {
          console.log(`     ${p.platform}: ${p.status}${p.platformUrl ? ` (${p.platformUrl})` : ''}`);
        });
      } else {
        console.log('[4/4] Skipping publish (no platforms configured) — content ready for manual publish');
      }

      console.log(`\n========== Pipeline complete: "${params.title}" ==========\n`);
      return { success: true, contentId };

    } catch (error: any) {
      console.error(`\n========== Pipeline FAILED: ${error.message} ==========\n`);
      return { success: false, error: error.message };
    }
  }

  /**
   * Run bulk processing from a manifest file
   */
  async processBatch(items: Array<{
    title: string;
    description: string;
    category: ContentCategory;
    videoPath: string;
    tags?: string[];
  }>): Promise<{ success: number; failed: number; results: any[] }> {
    console.log(`\n========== Batch Pipeline: ${items.length} items ==========\n`);

    let success = 0;
    let failed = 0;
    const results: any[] = [];

    for (let i = 0; i < items.length; i++) {
      console.log(`[Item ${i + 1}/${items.length}]`);
      const result = await this.processSingle(items[i]);
      if (result.success) {
        success++;
      } else {
        failed++;
      }
      results.push(result);

      // Stagger between items
      if (i < items.length - 1) {
        console.log('Waiting 5 seconds before next item...');
        await this.sleep(5000);
      }
    }

    console.log(`\n========== Batch complete: ${success} succeeded, ${failed} failed ==========\n`);
    return { success, failed, results };
  }

  /**
   * Start the self-evolution loop
   */
  async startEvolution(): Promise<void> {
    console.log('[Pipeline] Starting self-evolution loop...');
    await selfEvolve.start();
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// ============================================================
// CLI Entry Point
// ============================================================

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  const pipeline = new ContentPipeline();

  switch (command) {
    case 'process':
      // Single item processing
      // Usage: npx tsx scripts/pipeline.ts process --title "..." --desc "..." --category nature --video "path.mp4"
      const title = getArg(args, '--title') || 'Untitled';
      const desc = getArg(args, '--desc') || '';
      const category = (getArg(args, '--category') || 'nature') as ContentCategory;
      const video = getArg(args, '--video') || '';
      const tags = (getArg(args, '--tags') || '').split(',').filter(Boolean);

      await pipeline.processSingle({ title, description: desc, category, videoPath: video, tags });
      break;

    case 'batch':
      // Batch processing from JSON file
      // Usage: npx tsx scripts/pipeline.ts batch manifest.json
      const manifestPath = args[1];
      if (!manifestPath) {
        console.error('Error: manifest path required');
        console.error('Usage: npx tsx scripts/pipeline.ts batch <manifest.json>');
        process.exit(1);
      }
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const manifest = require(require('path').resolve(manifestPath));
      await pipeline.processBatch(manifest.items || []);
      break;

    case 'evolve':
      // Start evolution loop
      // Usage: npx tsx scripts/pipeline.ts evolve
      console.log('[Pipeline] Starting self-evolution loop (Ctrl+C to stop)...');
      await pipeline.startEvolution();
      break;

    case 'status':
      // Show pipeline status
      const contents = await db.select('contents');
      const publications = await db.select('publications');
      const evolutions = await db.select('evolution_records');

      console.log('\n===== Pipeline Status =====');
      console.log(`Contents: ${(contents.data || []).length}`);
      console.log(`Publications: ${(publications.data || []).length}`);
      console.log(`Evolution cycles: ${(evolutions.data || []).length}`);
      break;

    case 'strategies':
      const strategies = await selfEvolve.getActiveStrategies();
      console.log('\n===== Active Strategies =====');
      strategies.forEach(s => {
        console.log(`  - ${s.name} (${s.category}/${s.platform}): ${s.formula}`);
        console.log(`    Performance: ${s.avgPerformance.toFixed(2)}% | Version: ${s.version}`);
      });
      break;

    default:
      console.log(`
ChinaTravel AI Studio — Content Pipeline

Usage:
  npx tsx scripts/pipeline.ts process --title "..." --desc "..." --category nature --video "path.mp4"
    Process a single content item through the full pipeline

  npx tsx scripts/pipeline.ts batch <manifest.json>
    Process multiple items from a JSON manifest file

  npx tsx scripts/pipeline.ts evolve
    Start the self-evolution loop (runs continuously)

  npx tsx scripts/pipeline.ts status
    Show current pipeline status

  npx tsx scripts/pipeline.ts strategies
    Show active content strategies
      `);
  }
}

function getArg(args: string[], name: string): string | undefined {
  const index = args.indexOf(name);
  if (index >= 0 && index < args.length - 1) {
    return args[index + 1];
  }
  return undefined;
}

main().catch(console.error);
