// ============================================================
// AI Studio — AI内容生产核心
// ============================================================

import type { AIGenerationRequest, AIGenerationResult } from '@/types';

// Types of content strategies the AI can generate
interface ContentStrategyOutput {
  captions: Record<string, string>;       // language -> caption
  hashtags: string[];
  title: string;
  seoDescription: string;
  callToAction: string;
}

interface CulturalAdaptation {
  originalContext: string;
  adaptationNotes: string;
  targetAudienceNotes: string;
  tabooCheck: string[];
}

export class AIStudio {
  private apiKey: string;
  private model: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.AI_API_KEY || '';
    this.model = process.env.AI_MODEL || 'claude-sonnet-4-6';
    this.baseUrl = (process.env.AI_BASE_URL || 'https://api.anthropic.com').replace(/\/+$/, '');
  }

  /**
   * Generate culturally adapted content for a video
   */
  async generateContentStrategy(params: {
    videoTitle: string;
    videoDescription: string;
    category: string;
    targetPlatform: string;
    targetLanguages: string[];
  }): Promise<ContentStrategyOutput> {
    const prompt = this.buildContentStrategyPrompt(params);
    const response = await this.callAI(prompt);
    return this.parseContentStrategy(response, params.targetLanguages);
  }

  /**
   * Generate multi-language captions
   */
  async generateCaptions(params: {
    sourceText: string;
    sourceLanguage: string;
    targetLanguages: string[];
    platform: string;
  }): Promise<Record<string, string>> {
    const prompt = `You are a professional travel content translator and cultural consultant.

Source text (${params.sourceLanguage}): "${params.sourceText}"
Target languages: ${params.targetLanguages.join(', ')}
Platform: ${params.platform}

Please translate and culturally adapt this text for each target language.
For each translation, consider:
1. Natural phrasing for the target audience
2. Cultural references that need explanation
3. Platform-appropriate length (TikTok: max 150 chars, YouTube: max 500 chars)
4. Engaging hooks for international audiences

Return JSON format: { "en": "translation", "ja": "translation", ... }`;

    const response = await this.callAI(prompt);
    try {
      return JSON.parse(response);
    } catch {
      return { en: params.sourceText };
    }
  }

  /**
   * Generate platform-optimized hashtags
   */
  async generateHashtags(params: {
    topic: string;
    category: string;
    platform: string;
    count?: number;
  }): Promise<string[]> {
    const count = params.count || 8;
    const prompt = `Generate ${count} hashtags for a ${params.platform} post about "${params.topic}" (category: ${params.category}).
The post is about Chinese travel destinations for international audiences.
Mix popular and niche hashtags. Include location-based tags.
Return as a JSON array of strings.`;

    const response = await this.callAI(prompt);
    try {
      return JSON.parse(response);
    } catch {
      return [`#ChinaTravel`, `#VisitChina`, `#${params.category.replace(/\s+/g, '')}`];
    }
  }

  /**
   * Analyze content performance and provide optimization recommendations
   */
  async analyzePerformance(metrics: {
    views: number;
    likes: number;
    comments: number;
    shares: number;
    avgWatchDuration: number;
    completionRate: number;
  }): Promise<{
    score: number;
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
  }> {
    const engagementRate = ((metrics.likes + metrics.comments + metrics.shares) / metrics.views) * 100;

    const prompt = `Analyze this short video's performance and provide optimization recommendations:

Metrics:
- Views: ${metrics.views}
- Likes: ${metrics.likes}
- Comments: ${metrics.comments}
- Shares: ${metrics.shares}
- Avg Watch Duration: ${metrics.avgWatchDuration}s
- Completion Rate: ${metrics.completionRate}%
- Engagement Rate: ${engagementRate.toFixed(2)}%

Return JSON: { "score": 0-100, "strengths": [...], "weaknesses": [...], "recommendations": [...] }`;

    const response = await this.callAI(prompt);
    try {
      return JSON.parse(response);
    } catch {
      return {
        score: 50,
        strengths: ['Content published successfully'],
        weaknesses: ['Insufficient data for deep analysis'],
        recommendations: ['Continue publishing to gather more data'],
      };
    }
  }

  /**
   * Generate voiceover script for a video
   */
  async generateVoiceoverScript(params: {
    videoDescription: string;
    duration: number; // seconds
    language: string;
    tone: 'informative' | 'exciting' | 'calm' | 'mysterious';
  }): Promise<string> {
    const wordCount = Math.floor(params.duration * 2.5); // ~2.5 words per second

    const prompt = `Write a ${wordCount}-word voiceover script in ${params.language} for a short video about Chinese travel.
Tone: ${params.tone}
Topic: ${params.videoDescription}

The script should:
1. Hook the viewer in the first 3 seconds
2. Create emotional connection to the destination
3. End with a clear call to action
4. Use natural, conversational language (not promotional)

Return ONLY the script text, no formatting.`;

    return this.callAI(prompt);
  }

  // --- Private Methods ---

  private buildContentStrategyPrompt(params: {
    videoTitle: string;
    videoDescription: string;
    category: string;
    targetPlatform: string;
    targetLanguages: string[];
  }): string {
    return `You are an expert in cross-cultural travel content marketing.
Your role is to adapt Chinese tourism content for international audiences.

Content to adapt:
- Title: ${params.videoTitle}
- Description: ${params.videoDescription}
- Category: ${params.category}
- Target Platform: ${params.targetPlatform}
- Target Languages: ${params.targetLanguages.join(', ')}

Generate:
1. Culturally adapted captions for each target language
2. Platform-optimized hashtags (8-12)
3. An optimized English title
4. SEO description for YouTube
5. Call to action text
6. Cultural adaptation notes (what needs explanation for foreign audiences)

Return as JSON with keys: captions (object), hashtags (array), title (string), seoDescription (string), callToAction (string)`;
  }

  private parseContentStrategy(raw: string, languages: string[]): ContentStrategyOutput {
    try {
      const parsed = JSON.parse(raw);
      return {
        captions: parsed.captions || { en: '' },
        hashtags: parsed.hashtags || [],
        title: parsed.title || '',
        seoDescription: parsed.seoDescription || '',
        callToAction: parsed.callToAction || '',
      };
    } catch {
      return {
        captions: Object.fromEntries(languages.map(l => [l, raw])),
        hashtags: [],
        title: '',
        seoDescription: '',
        callToAction: '',
      };
    }
  }

  private async callAI(prompt: string): Promise<string> {
    const provider = process.env.AI_PROVIDER || 'anthropic';

    if (provider === 'anthropic') {
      return this.callAnthropic(prompt);
    } else {
      return this.callOpenAI(prompt);
    }
  }

  private async callAnthropic(prompt: string): Promise<string> {
    if (!this.apiKey) {
      return this.getMockAIResponse(prompt);
    }

    try {
      const isDirectAnthropic = this.baseUrl.includes('anthropic.com');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
      };
      // anthropic-version header is only needed for the real Anthropic API
      if (isDirectAnthropic) {
        headers['anthropic-version'] = '2023-06-01';
      }

      const response = await fetch(`${this.baseUrl}/v1/messages`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: this.model,
          max_tokens: 2000,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[AI] Anthropic API error ${response.status}: ${errorText}`);
        return this.getMockAIResponse(prompt);
      }

      const data = await response.json();
      // Find first text content block (handles APIs that return thinking blocks)
      const textBlock = data.content?.find((c: { type: string }) => c.type === 'text');
      return textBlock?.text || '';
    } catch (error) {
      console.error('[AI] Anthropic API call failed:', error);
      return this.getMockAIResponse(prompt);
    }
  }

  private async callOpenAI(prompt: string): Promise<string> {
    if (!this.apiKey) {
      return this.getMockAIResponse(prompt);
    }

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 2000,
        }),
      });

      const data = await response.json();
      return data.choices?.[0]?.message?.content || '';
    } catch (error) {
      console.error('[AI] OpenAI API call failed:', error);
      return this.getMockAIResponse(prompt);
    }
  }

  /**
   * Mock AI for development when no API key is configured
   */
  private getMockAIResponse(prompt: string): string {
    // Detect what type of response is needed from the prompt
    if (prompt.includes('JSON') || prompt.includes('json')) {
      if (prompt.includes('hashtag') || prompt.includes('hashtags')) {
        return JSON.stringify([
          '#ChinaTravel', '#VisitChina', '#ChineseCulture',
          '#TravelAsia', '#HiddenGems', '#WanderlustChina',
          '#ChineseFood', '#AncientChina'
        ]);
      }
      if (prompt.includes('captions') || prompt.includes('Captions')) {
        return JSON.stringify({
          captions: {
            en: 'Discover the hidden beauty of China! 🇨🇳 From ancient wonders to modern marvels, every corner tells a story.',
            ja: '中国の隠れた美しさを発見！古代の驚異から現代の驚異まで、あらゆる場所に物語があります。',
            ko: '중국의 숨겨진 아름다움을 발견하세요! 고대의 불가사의부터 현대의 경이까지, 모든 곳에 이야기가 있습니다.',
          },
          hashtags: ['#ChinaTravel', '#VisitChina', '#ChineseCulture'],
          title: 'Discover China: Where Ancient Meets Modern',
          seoDescription: 'Explore China most breathtaking destinations',
          callToAction: 'Follow for more China travel inspiration!',
        });
      }
      if (prompt.includes('performance') || prompt.includes('analyze')) {
        return JSON.stringify({
          score: 72,
          strengths: ['Strong hook in first 3 seconds', 'Good visual quality', 'Effective call to action'],
          weaknesses: ['Could improve caption length', 'Hashtag optimization needed'],
          recommendations: ['Shorten intro sequence', 'Add more location tags', 'Post at peak hours'],
        });
      }
    }

    if (prompt.includes('voiceover') || prompt.includes('Voiceover')) {
      return 'Welcome to a world where ancient history meets breathtaking natural beauty. Today, we are exploring one of China most incredible destinations. Get ready to be amazed by landscapes that have inspired poets and travelers for millennia.';
    }

    return JSON.stringify({
      en: 'Discover the beauty of China travel with our curated content.',
      caption: 'Experience the wonder of China',
    });
  }
}

export const aiStudio = new AIStudio();
