// ============================================================
// API: Analysis Dashboard Data
// ============================================================

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { selfEvolve } from '@/lib/self-evolve';

export async function GET() {
  try {
    const [contents, publications, accounts, evolutions, strategies] = await Promise.all([
      db.select('contents'),
      db.select('publications'),
      db.select('platform_accounts'),
      db.select('evolution_records'),
      db.select('content_strategies', { active: true }),
    ]);

    const contentData = contents.data || [];
    const pubData = publications.data || [];
    const accData = accounts.data || [];
    const evoData = evolutions.data || [];
    const stratData = strategies.data || [];

    // Calculate stats
    const publishedContent = pubData.filter((p: any) => p.status === 'published').length;
    const totalViews = pubData.reduce((s: number, p: any) => s + (p.views || 0), 0);
    const totalEngagement = pubData.reduce((s: number, p: any) => s + (p.likes || 0) + (p.comments || 0) + (p.shares || 0), 0);
    const totalFollowers = accData.reduce((s: number, a: any) => s + (a.followers || 0), 0);

    // Recent activity
    const recentActivity = evoData
      .sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10)
      .map((e: any) => ({
        action: e.title,
        detail: e.description?.slice(0, 100) || '',
        timestamp: e.timestamp,
        type: e.impact === 'high' ? 'success' : e.record_type === 'failure' ? 'error' : 'info',
      }));

    // Get cycle count from evolution records
    const cycleCount = evoData.filter((e: any) => e.title?.includes('Evolution cycle') || e.title?.includes('cycle')).length;

    return NextResponse.json({
      success: true,
      data: {
        totalContent: contentData.length,
        publishedContent,
        totalViews,
        totalFollowers,
        totalEngagement,
        cycleCount,
        activeStrategies: stratData.length,
        recentActivity,
      },
    });
  } catch (error: any) {
    console.error('[API/analyze] Error:', error.message);
    return NextResponse.json({
      success: false,
      error: error.message,
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    switch (action) {
      case 'start':
        // Start self-evolution in background
        selfEvolve.start().catch(console.error);
        return NextResponse.json({ success: true, message: 'Self-evolution started' });

      case 'stop':
        selfEvolve.stop();
        return NextResponse.json({ success: true, message: 'Self-evolution stopped' });

      case 'cycle':
        // Run a single evolution cycle
        const result = await selfEvolve.runEvolutionCycle();
        return NextResponse.json({ success: true, data: result });

      default:
        return NextResponse.json({
          success: false,
          message: 'Unknown action. Use: start, stop, or cycle',
        }, { status: 400 });
    }
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message,
    }, { status: 500 });
  }
}
