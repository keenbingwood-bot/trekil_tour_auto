// ============================================================
// ChinaTravel AI Studio — Core Type Definitions
// ============================================================

// --- Content Types ---

export interface ContentItem {
  id: string;
  title: string;
  description: string;
  sourceType: SourceType;
  sourceUrl?: string;
  originalLanguage: string;
  status: ContentStatus;
  tags: string[];
  category: ContentCategory;
  createdAt: string;
  updatedAt: string;
}

export type SourceType = 'original' | 'authorized' | 'cc_license' | 'ai_generated' | 'partner_submission';
export type ContentStatus = 'draft' | 'processing' | 'ready' | 'published' | 'failed' | 'archived';
export type ContentCategory = 'nature' | 'food' | 'heritage' | 'culture' | 'city' | 'adventure' | 'people' | 'festival';

// --- Video Asset Types ---

export interface VideoAsset {
  id: string;
  contentId: string;
  originalFilename: string;
  storagePath: string;
  duration: number;
  resolution: VideoResolution;
  fileSize: number;
  mimeType: string;
  checksum: string;
  processedVersions: ProcessedVideo[];
  createdAt: string;
}

export interface VideoResolution {
  width: number;
  height: number;
}

export interface ProcessedVideo {
  platform: TargetPlatform;
  format: string;
  storagePath: string;
  duration: number;
  resolution: VideoResolution;
  fileSize: number;
  status: 'pending' | 'processing' | 'ready' | 'failed';
  error?: string;
}

// --- Platform Types ---

export type TargetPlatform = 'tiktok' | 'youtube' | 'youtube_shorts' | 'instagram_reels';

export interface PlatformAccount {
  id: string;
  platform: TargetPlatform;
  accountName: string;
  accountHandle: string;
  authType: 'oauth' | 'api_key' | 'cookie';
  status: 'active' | 'suspended' | 'rate_limited' | 'inactive';
  metrics: AccountMetrics;
  lastSyncAt?: string;
}

export interface AccountMetrics {
  followers: number;
  totalPosts: number;
  totalViews: number;
  engagementRate: number;
}

// --- Publication Types ---

export interface Publication {
  id: string;
  contentId: string;
  platform: TargetPlatform;
  accountId: string;
  platformPostId?: string;
  platformUrl?: string;
  status: PublicationStatus;
  scheduledAt?: string;
  publishedAt?: string;
  metrics?: PublicationMetrics;
  errorLog?: string[];
  createdAt: string;
}

export type PublicationStatus = 'draft' | 'scheduled' | 'publishing' | 'published' | 'failed' | 'deleted';

export interface PublicationMetrics {
  views: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  avgWatchDuration?: number;
  completionRate?: number;
}

// --- AI Processing Types ---

export interface AIGenerationRequest {
  id: string;
  contentId: string;
  type: 'caption' | 'translation' | 'voiceover' | 'subtitles' | 'thumbnail' | 'hashtags';
  sourceLanguage: string;
  targetLanguages: string[];
  status: 'pending' | 'processing' | 'completed' | 'failed';
  results: AIGenerationResult[];
  createdAt: string;
}

export interface AIGenerationResult {
  language: string;
  content: string;
  model: string;
  qualityScore?: number;
  processingTime: number;
}

// --- Content Pipeline ---

export interface PipelineJob {
  id: string;
  type: PipelineJobType;
  contentId: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number; // 0-100
  steps: PipelineStep[];
  createdAt: string;
  completedAt?: string;
  error?: string;
}

export type PipelineJobType = 'content_create' | 'ai_process' | 'publish' | 'bulk_publish' | 'analyze';

export interface PipelineStep {
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt?: string;
  completedAt?: string;
  error?: string;
}

// --- Dashboard Analytics ---

export interface DashboardStats {
  totalContent: number;
  publishedContent: number;
  totalViews: number;
  totalFollowers: number;
  totalEngagement: number;
  topPerformingContent: Publication[];
  platformBreakdown: PlatformStats[];
  recentActivity: ActivityLog[];
}

export interface PlatformStats {
  platform: TargetPlatform;
  followers: number;
  views: number;
  engagement: number;
  postsCount: number;
  growthRate: number;
}

export interface ActivityLog {
  id: string;
  action: string;
  detail: string;
  timestamp: string;
  type: 'success' | 'warning' | 'error' | 'info';
}

// --- Self-Evolution Types ---

export interface EvolutionRecord {
  id: string;
  timestamp: string;
  type: 'insight' | 'optimization' | 'failure' | 'pivot' | 'experiment';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  applied: boolean;
  metrics?: Record<string, number>;
}

export interface ContentStrategy {
  id: string;
  name: string;
  category: ContentCategory;
  platform: TargetPlatform;
  formula: string;
  avgPerformance: number;
  active: boolean;
  lastOptimized: string;
  version: number;
}

// --- Environment Config ---

export interface AppConfig {
  supabase: {
    url: string;
    anonKey: string;
  };
  ai: {
    provider: 'openai' | 'anthropic';
    apiKey: string;
    model: string;
  };
  platforms: {
    youtube?: { apiKey: string; clientId: string; clientSecret: string };
    tiktok?: { apiKey: string; clientSecret: string };
  };
  storage: {
    provider: 'r2' | 'supabase' | 'local';
    bucket: string;
    endpoint?: string;
  };
}
