// ============================================================
// Content Engine — 内容管理核心
// ============================================================

import { db } from '@/lib/db';
import type {
  ContentItem, ContentCategory, ContentStatus,
  SourceType, VideoAsset, PipelineJob, PipelineStep,
} from '@/types';

export class ContentEngine {
  /**
   * Create a new content item
   */
  async createContent(params: {
    title: string;
    description?: string;
    sourceType?: SourceType;
    category: ContentCategory;
    tags?: string[];
    sourceUrl?: string;
  }): Promise<ContentItem> {
    const content: ContentItem = {
      id: crypto.randomUUID(),
      title: params.title,
      description: params.description || '',
      sourceType: params.sourceType || 'original',
      sourceUrl: params.sourceUrl,
      originalLanguage: 'zh',
      status: 'draft',
      tags: params.tags || [],
      category: params.category,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.insert('contents', content);
    return content;
  }

  /**
   * Get content by ID
   */
  async getContent(id: string): Promise<ContentItem | null> {
    const result = await db.select('contents', { id });
    return result.data?.[0] || null;
  }

  /**
   * List content with optional filters
   */
  async listContent(filters?: {
    status?: ContentStatus;
    category?: ContentCategory;
    limit?: number;
    offset?: number;
  }): Promise<ContentItem[]> {
    const result = await db.select('contents', {
      status: filters?.status,
      category: filters?.category,
    });
    const data = result.data || [];
    const offset = filters?.offset || 0;
    const limit = filters?.limit || 50;
    return data.slice(offset, offset + limit)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  /**
   * Update content status
   */
  async updateStatus(id: string, status: ContentStatus): Promise<void> {
    await db.update('contents', id, { status, updated_at: new Date().toISOString() });
  }

  /**
   * Create a pipeline job for content processing
   */
  async createPipelineJob(contentId: string, type: PipelineJob['type']): Promise<PipelineJob> {
    const steps: PipelineStep[] = this.getStepsForJobType(type);
    const job: PipelineJob = {
      id: crypto.randomUUID(),
      type,
      contentId,
      status: 'queued',
      progress: 0,
      steps,
      createdAt: new Date().toISOString(),
    };

    await db.insert('pipeline_jobs', job);
    return job;
  }

  private getStepsForJobType(type: PipelineJob['type']): PipelineStep[] {
    const common: PipelineStep[] = [{ name: 'initialize', status: 'pending' }];

    switch (type) {
      case 'content_create':
        return [
          ...common,
          { name: 'validate_source', status: 'pending' },
          { name: 'transcode_video', status: 'pending' },
          { name: 'generate_thumbnail', status: 'pending' },
          { name: 'extract_metadata', status: 'pending' },
        ];
      case 'ai_process':
        return [
          ...common,
          { name: 'generate_caption', status: 'pending' },
          { name: 'translate_caption', status: 'pending' },
          { name: 'generate_voiceover', status: 'pending' },
          { name: 'generate_subtitles', status: 'pending' },
          { name: 'generate_hashtags', status: 'pending' },
        ];
      case 'publish':
        return [
          ...common,
          { name: 'validate_content', status: 'pending' },
          { name: 'platform_authenticate', status: 'pending' },
          { name: 'upload_video', status: 'pending' },
          { name: 'set_metadata', status: 'pending' },
          { name: 'confirm_publication', status: 'pending' },
        ];
      case 'analyze':
        return [
          ...common,
          { name: 'fetch_metrics', status: 'pending' },
          { name: 'calculate_performance', status: 'pending' },
          { name: 'generate_recommendations', status: 'pending' },
        ];
      default:
        return common;
    }
  }

  /**
   * Update pipeline job progress
   */
  async updatePipelineJob(
    jobId: string,
    updates: Partial<Pick<PipelineJob, 'status' | 'progress' | 'error'>> & { steps?: PipelineStep[] }
  ): Promise<void> {
    const updateData: any = {};
    if (updates.status) updateData.status = updates.status;
    if (updates.progress !== undefined) updateData.progress = updates.progress;
    if (updates.error) updateData.error = updates.error;
    if (updates.steps) updateData.steps = JSON.stringify(updates.steps);
    if (updates.status === 'completed') updateData.completed_at = new Date().toISOString();

    await db.update('pipeline_jobs', jobId, updateData);
  }

  /**
   * Get video asset by content ID
   */
  async getVideoAsset(contentId: string): Promise<VideoAsset | null> {
    const result = await db.select('video_assets', { content_id: contentId });
    return result.data?.[0] || null;
  }

  /**
   * Search content by keyword
   */
  async searchContent(keyword: string): Promise<ContentItem[]> {
    const result = await db.select('contents');
    const data = result.data || [];
    const lowerKeyword = keyword.toLowerCase();
    return data.filter(
      (item: ContentItem) =>
        item.title.toLowerCase().includes(lowerKeyword) ||
        item.description.toLowerCase().includes(lowerKeyword) ||
        item.tags.some(t => t.toLowerCase().includes(lowerKeyword))
    ).slice(0, 20);
  }
}

export const contentEngine = new ContentEngine();
