// ============================================================
// ChinaTravel AI Studio — Database Schema (Supabase)
// ============================================================

export const SCHEMA_SQL = `
-- Content Management
CREATE TABLE IF NOT EXISTS contents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  source_type TEXT CHECK(source_type IN ('original','authorized','cc_license','ai_generated','partner_submission')) DEFAULT 'original',
  source_url TEXT,
  original_language TEXT DEFAULT 'zh',
  status TEXT CHECK(status IN ('draft','processing','ready','published','failed','archived')) DEFAULT 'draft',
  tags TEXT[] DEFAULT '{}',
  category TEXT CHECK(category IN ('nature','food','heritage','culture','city','adventure','people','festival')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Video Assets
CREATE TABLE IF NOT EXISTS video_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id UUID REFERENCES contents(id) ON DELETE CASCADE,
  original_filename TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  duration REAL DEFAULT 0,
  resolution_width INT DEFAULT 0,
  resolution_height INT DEFAULT 0,
  file_size BIGINT DEFAULT 0,
  mime_type TEXT DEFAULT 'video/mp4',
  checksum TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Processed Versions of Videos
CREATE TABLE IF NOT EXISTS processed_videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID REFERENCES video_assets(id) ON DELETE CASCADE,
  platform TEXT CHECK(platform IN ('tiktok','youtube','youtube_shorts','instagram_reels')),
  format TEXT DEFAULT 'mp4',
  storage_path TEXT NOT NULL,
  duration REAL DEFAULT 0,
  resolution_width INT DEFAULT 0,
  resolution_height INT DEFAULT 0,
  file_size BIGINT DEFAULT 0,
  status TEXT CHECK(status IN ('pending','processing','ready','failed')) DEFAULT 'pending',
  error TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Platform Accounts
CREATE TABLE IF NOT EXISTS platform_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT CHECK(platform IN ('tiktok','youtube','youtube_shorts','instagram_reels')) NOT NULL,
  account_name TEXT NOT NULL,
  account_handle TEXT NOT NULL UNIQUE,
  auth_type TEXT CHECK(auth_type IN ('oauth','api_key','cookie')) DEFAULT 'oauth',
  auth_data JSONB DEFAULT '{}',
  status TEXT CHECK(status IN ('active','suspended','rate_limited','inactive')) DEFAULT 'active',
  followers INT DEFAULT 0,
  total_posts INT DEFAULT 0,
  total_views BIGINT DEFAULT 0,
  engagement_rate REAL DEFAULT 0,
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Publications
CREATE TABLE IF NOT EXISTS publications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id UUID REFERENCES contents(id) ON DELETE CASCADE,
  platform TEXT CHECK(platform IN ('tiktok','youtube','youtube_shorts','instagram_reels')),
  account_id UUID REFERENCES platform_accounts(id),
  platform_post_id TEXT,
  platform_url TEXT,
  status TEXT CHECK(status IN ('draft','scheduled','publishing','published','failed','deleted')) DEFAULT 'draft',
  scheduled_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  views INT DEFAULT 0,
  likes INT DEFAULT 0,
  comments INT DEFAULT 0,
  shares INT DEFAULT 0,
  saves INT DEFAULT 0,
  avg_watch_duration REAL DEFAULT 0,
  completion_rate REAL DEFAULT 0,
  error_log JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI Generation Requests
CREATE TABLE IF NOT EXISTS ai_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id UUID REFERENCES contents(id) ON DELETE CASCADE,
  request_type TEXT CHECK(request_type IN ('caption','translation','voiceover','subtitles','thumbnail','hashtags')),
  source_language TEXT DEFAULT 'zh',
  target_languages TEXT[] DEFAULT '{}',
  status TEXT CHECK(status IN ('pending','processing','completed','failed')) DEFAULT 'pending',
  results JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pipeline Jobs
CREATE TABLE IF NOT EXISTS pipeline_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_type TEXT CHECK(job_type IN ('content_create','ai_process','publish','bulk_publish','analyze')),
  content_id UUID REFERENCES contents(id),
  status TEXT CHECK(status IN ('queued','processing','completed','failed')) DEFAULT 'queued',
  progress INT DEFAULT 0,
  steps JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  error TEXT
);

-- Self-Evolution Records
CREATE TABLE IF NOT EXISTS evolution_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  record_type TEXT CHECK(record_type IN ('insight','optimization','failure','pivot','experiment')),
  title TEXT NOT NULL,
  description TEXT,
  impact TEXT CHECK(impact IN ('high','medium','low')),
  applied BOOLEAN DEFAULT false,
  metrics JSONB DEFAULT '{}'
);

-- Content Strategies
CREATE TABLE IF NOT EXISTS content_strategies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT CHECK(category IN ('nature','food','heritage','culture','city','adventure','people','festival')),
  platform TEXT CHECK(platform IN ('tiktok','youtube','youtube_shorts','instagram_reels')),
  formula TEXT NOT NULL,
  avg_performance REAL DEFAULT 0,
  active BOOLEAN DEFAULT true,
  last_optimized TIMESTAMPTZ DEFAULT NOW(),
  version INT DEFAULT 1
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_contents_status ON contents(status);
CREATE INDEX IF NOT EXISTS idx_contents_category ON contents(category);
CREATE INDEX IF NOT EXISTS idx_publications_status ON publications(status);
CREATE INDEX IF NOT EXISTS idx_publications_platform ON publications(platform);
CREATE INDEX IF NOT EXISTS idx_evolution_type ON evolution_records(record_type);
CREATE INDEX IF NOT EXISTS idx_strategies_active ON content_strategies(active);
`;

export const getCreateTableSQL = () => SCHEMA_SQL;
